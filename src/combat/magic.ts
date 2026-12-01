import { canBeAnimated } from "../rules/monsters";
import { INDEFINITE, type SpellDef, spellRange } from "../rules/spells";
import { blobOn, bolt, cloud } from "./area";
import { type Point, adjacent, distance, distance2 } from "./battlefield";
import type { Combat } from "./combat";
import { type Casting, type Combatant, effect, fromMonster, has, isHelpless, levelFor, removeEffect } from "./combatant";

/**
 * What each spell does in a fight. [FAQ 8.2], [FAQ 8.3] The engine calls
 * `resolveSpell` when a spell goes off; the screen and the computer use
 * the questions further down to know what may be aimed at.
 */

/** The strength Enlarge gives by caster level, as score times 1000 plus the percentage. [FAQ 8.3.1] */
const ENLARGE = [18000, 18000, 18001, 18051, 18076, 18091, 18100];

/** What a sleeper costs of the 4d4 points, by hit dice; 20 means it cannot be put to sleep. [FAQ 8.3.1] */
function sleepCost(c: Combatant): number {
  if (c.undead) return 20;
  if (c.hitDice <= 1) return 1;
  if (c.hitDice === 2) return 2;
  if (c.hitDice === 3) return 4;
  if (c.hitDice === 4) return 6;
  if (c.hitDice === 5) return c.monster?.race === "monster" ? 10 : 20;
  return 20;
}

function standingOn(combat: Combat, squares: readonly Point[]): Combatant[] {
  const out: Combatant[] = [];
  for (const p of squares) {
    const c = combat.at(p.x, p.y);
    if (c && !out.includes(c)) out.push(c);
  }
  return out;
}

/** The creatures a spell with an area touches, by the side the spell is meant for. */
function touched(combat: Combat, caster: Combatant, spell: SpellDef, squares: readonly Point[]): Combatant[] {
  const all = standingOn(combat, squares);
  if (spell.side === "allies") return all.filter((c) => c.side === caster.side);
  if (spell.side === "enemies") return all.filter((c) => c.side !== caster.side);
  return all;
}

/** Sleep and charm slide off elves and half-elves most of the time. [FAQ 7.6] */
function resists(combat: Combat, c: Combatant): boolean {
  return c.charmResistance > 0 && combat.rng.int(1, 100) <= c.charmResistance;
}

/**
 * A spell aimed at one creature may strike one of its mirror images
 * instead; the image is gone and the spell is spent. [FAQ 8.3.2]
 */
function hitsImage(combat: Combat, target: Combatant): boolean {
  const images = effect(target, "mirror-image");
  if (!images || !images.n) return false;
  if (combat.rng.int(0, images.n) === 0) return false;
  images.n--;
  if (images.n <= 0) removeEffect(target, "mirror-image");
  combat.note(target, ["AN IMAGE", "VANISHES"]);
  return true;
}

function unaffected(combat: Combat, c: Combatant): void {
  combat.note(c, ["IS UNAFFECTED"]);
}

/** Fire is halved for whoever is under Resist Fire. [FAQ 8.2.2] */
function fire(c: Combatant, damage: number): number {
  return has(c, "resist-fire") ? Math.floor(damage / 2) : damage;
}

/** A spell goes off. */
export function resolveSpell(combat: Combat, caster: Combatant, casting: Casting): void {
  const { spell } = casting;
  const { rng, field } = combat;
  const level = levelFor(caster, spell);
  const rounds = spell.duration(level);
  const at = casting.at ?? casting.targets?.[0] ?? caster;
  const one = casting.targets?.[0] ?? combat.at(at.x, at.y) ?? caster;
  /** The single target, unless it has gone or an image took the spell. */
  const aimed = (): Combatant | undefined => {
    if (one.state !== "active") return undefined;
    if (one !== caster && one.side !== caster.side && hitsImage(combat, one)) return undefined;
    return one;
  };
  const buff = (kind: string, n?: number) => {
    const t = one.state === "active" ? one : caster;
    combat.addEffect(t, kind, rounds, level, n);
  };

  switch (spell.effect) {
    case "bless": {
      // Only allies with no enemy alongside. [FAQ 8.2.1]
      const squares = blobOn(field, at, 5);
      for (const c of touched(combat, caster, spell, squares)) {
        if (combat.enemiesOf(c).some((e) => adjacent(e, c))) continue;
        combat.addEffect(c, "bless", rounds, level);
      }
      break;
    }
    case "curse":
      for (const c of touched(combat, caster, spell, blobOn(field, at, 5))) combat.addEffect(c, "curse", rounds, level);
      break;
    case "cure-light": {
      const t = one.state === "active" ? one : caster;
      combat.heal(t, rng.int(1, 8));
      break;
    }
    case "cause-light": {
      const t = aimed();
      if (!t) break;
      if (combat.touch(caster, t)) combat.hurt(t, rng.int(1, 8));
      else unaffected(combat, t);
      break;
    }
    case "prot-evil":
    case "prot-good":
    case "prot-evil-10":
    case "prot-good-10":
    case "resist-cold":
    case "resist-fire":
    case "prot-missiles":
      buff(spell.effect);
      break;
    case "detect-magic":
    case "detect-invisible":
    case "shield":
    case "blink":
      combat.addEffect(caster, spell.effect, rounds, level);
      break;
    case "friends":
      combat.addEffect(caster, "friends", rounds, level, rng.roll(2, 4));
      break;
    case "mirror-image":
      combat.addEffect(caster, "mirror-image", rounds, level, rng.int(1, 4));
      break;
    case "spiritual-hammer":
      combat.addEffect(caster, "spiritual-hammer", rounds, level);
      caster.weapon = "SPIRITUAL HAMMER";
      break;
    case "hold": {
      // Fewer targets are harder to shake off: the cleric's spell is 1 worse at two and 2 at one,
      // the magic-user's 1 worse at two and 3 at one. [FAQ 8.2.2], [FAQ 8.3.3]
      const targets = (casting.targets ?? [one]).filter((t) => t.state === "active");
      const penalty = targets.length >= 3 ? 0 : targets.length === 2 ? 1 : spell.cls === "cleric" ? 2 : 3;
      for (const t of targets) {
        if (hitsImage(combat, t)) continue;
        if (!t.person || t.undead || combat.save(t, "spell", -penalty)) unaffected(combat, t);
        else {
          combat.addEffect(t, "held", rounds, level);
          combat.note(t, ["IS HELD"]);
        }
      }
      break;
    }
    case "silence": {
      const t = aimed();
      if (!t) break;
      if (combat.save(t, "spell")) unaffected(combat, t);
      else {
        combat.addEffect(t, "silence", rounds, level);
        t.casting = undefined;
      }
      break;
    }
    case "snake-charm": {
      // Any number of snakes whose hit points together do not pass the caster's. [FAQ 8.2.2]
      let room = caster.hp;
      for (const t of combat.enemiesOf(caster)) {
        if (t.monster?.race !== "snake" || t.hp > room) continue;
        room -= t.hp;
        combat.charm(t, caster.side, level);
        combat.addEffect(t, "charmed", rounds + rng.int(1, 4), level);
        combat.note(t, ["IS CHARMED"]);
      }
      break;
    }
    case "animate-dead":
      animate(combat, caster, level);
      break;
    case "cure-blindness":
      removeEffect(one, "blind");
      break;
    case "remove-curse":
      removeEffect(one, "bestow-curse");
      break;
    case "slow-poison":
      break;
    case "cause-blindness":
    case "cause-disease":
    case "bestow-curse": {
      const t = aimed();
      if (!t) break;
      const kind = spell.effect === "cause-blindness" ? "blind" : spell.effect === "cause-disease" ? "diseased" : "bestow-curse";
      if (!combat.touch(caster, t) || combat.save(t, "spell")) unaffected(combat, t);
      else {
        combat.addEffect(t, kind, kind === "diseased" ? rng.int(1, 6) * 10 : rounds, level);
        if (kind === "blind") combat.note(t, ["IS BLIND"]);
      }
      break;
    }
    case "dispel":
      for (const t of standingOn(combat, blobOn(field, at, 3))) dispel(combat, t, level);
      break;
    case "prayer":
      // Friends and foes within six squares of the caster. [FAQ 8.2.3]
      for (const c of combat.combatants) {
        if (c.state !== "active" || distance(c, caster) > 6) continue;
        combat.addEffect(c, c.side === caster.side ? "prayer" : "unprayer", rounds, level);
      }
      break;
    case "burning-hands": {
      const t = aimed();
      if (t) combat.hurt(t, fire(t, level));
      break;
    }
    case "charm": {
      const t = aimed();
      if (!t) break;
      if (!t.person || t.undead || resists(combat, t) || combat.save(t, "spell")) unaffected(combat, t);
      else {
        combat.charm(t, caster.side, level);
        combat.note(t, ["IS CHARMED"]);
      }
      break;
    }
    case "enlarge":
      buff("enlarge", ENLARGE[Math.min(level, ENLARGE.length - 1)]);
      break;
    case "reduce": {
      const t = aimed();
      if (t && has(t, "enlarge") && !combat.save(t, "spell")) removeEffect(t, "enlarge");
      else if (t) unaffected(combat, t);
      break;
    }
    case "magic-missile": {
      const t = aimed();
      if (!t) break;
      // The Shield spell stops them. [FAQ 8.3.1]
      if (has(t, "shield")) {
        unaffected(combat, t);
        break;
      }
      let damage = 0;
      for (let i = 0; i < Math.floor((level + 1) / 2); i++) damage += rng.int(1, 4) + 1;
      combat.hurt(t, damage);
      break;
    }
    case "shocking-grasp": {
      const t = aimed();
      if (!t) break;
      if (combat.touch(caster, t)) combat.hurt(t, level + rng.int(1, 8));
      else unaffected(combat, t);
      break;
    }
    case "sleep": {
      let points = rng.roll(4, 4);
      const inArea = standingOn(combat, blobOn(field, at, 3)).sort((a, b) => distance2(a, at) - distance2(b, at));
      for (const t of inArea) {
        const cost = sleepCost(t);
        if (cost >= 20 || isHelpless(t) || resists(combat, t)) {
          if (cost >= 20) unaffected(combat, t);
          continue;
        }
        if (cost > points) continue;
        points -= cost;
        combat.addEffect(t, "asleep", rounds, level);
        combat.note(t, ["FALLS ASLEEP"]);
      }
      break;
    }
    case "invisible": {
      const targets = spell.aim.kind === "area" ? standingOn(combat, blobOn(field, at, 3)) : [one.state === "active" ? one : caster];
      for (const t of targets) combat.addEffect(t, "invisible", INDEFINITE, level);
      break;
    }
    case "enfeeble": {
      const t = aimed();
      if (!t) break;
      if (combat.save(t, "spell")) unaffected(combat, t);
      else combat.addEffect(t, "enfeeble", rounds, level);
      break;
    }
    case "stinking-cloud": {
      const squares = cloud(field, at);
      combat.clouds.push({ squares, rounds });
      for (const t of standingOn(combat, squares)) combat.cloudCheck(t);
      break;
    }
    case "fireball": {
      // Five squares across in the open, seven between walls. [FAQ 8.3.3]
      for (const t of standingOn(combat, blobOn(field, at, combat.options.indoors ? 7 : 5))) {
        const damage = rng.roll(level, 6);
        combat.hurt(t, fire(t, combat.save(t, "spell", 0, true) ? Math.floor(damage / 2) : damage));
      }
      break;
    }
    case "lightning-bolt": {
      // A creature the bolt passes twice is struck twice. [FAQ 8.3.3]
      for (const p of bolt(field, caster, at, spell.aim.kind === "bolt" ? spell.aim.length : 8)) {
        const t = combat.at(p.x, p.y);
        if (!t) continue;
        const damage = rng.roll(level, 6);
        combat.hurt(t, combat.save(t, "spell") ? Math.floor(damage / 2) : damage);
      }
      break;
    }
    case "haste":
      for (const t of touched(combat, caster, spell, blobOn(field, at, 5))) {
        removeEffect(t, "slow");
        combat.addEffect(t, "haste", rounds, level);
        // Haste ages whoever it speeds up by a year. [FAQ 8.3.3]
        if (t.character) t.character.age++;
      }
      break;
    case "slow": {
      // Up to one enemy for each level of the caster. [FAQ 8.3.3]
      const targets = touched(combat, caster, spell, blobOn(field, at, 5)).slice(0, level);
      for (const t of targets) {
        removeEffect(t, "haste");
        combat.addEffect(t, "slow", rounds, level);
      }
      break;
    }
    default:
      break;
  }
}

/**
 * Dispel Magic: each kind of magic on the target goes with a chance of 50
 * in a hundred, 5 more for each level the caster is above the one who
 * cast it and 2 less for each level below. [FAQ 8.2.3]
 */
function dispel(combat: Combat, t: Combatant, level: number): void {
  for (const e of [...t.effects]) {
    if (e.kind === "animated" || e.kind === "coughing" || e.kind === "nauseous") continue;
    const chance = level >= e.level ? 50 + 5 * (level - e.level) : 50 - 2 * (e.level - level);
    if (combat.rng.int(1, 100) > chance) continue;
    if (e.kind === "charmed") combat.uncharm(t);
    else removeEffect(t, e.kind);
  }
}

/**
 * Animate Dead in a fight: fallen enemies, one for each level of the
 * caster, rise with all their hit points to fight for the caster's side.
 * They count as zombies, move 6 and are done for at 0. [FAQ 8.2.3]
 */
function animate(combat: Combat, caster: Combatant, level: number): void {
  const fallen = combat.combatants.filter(
    (c) => c.side !== caster.side && c.monster && canBeAnimated(c.monster) && ["dead", "dying", "unconscious"].includes(c.state),
  );
  let nextId = Math.max(...combat.combatants.map((c) => c.id)) + 1;
  let raised = 0;
  for (const body of fallen) {
    if (raised >= level) break;
    const spot = freeNear(combat, body);
    if (!spot || has(body, "risen")) continue;
    const def = { ...body.monster!, movement: 6, spells: undefined, undead: "zombie" as const, exp: 0 };
    const risen = fromMonster(nextId++, def);
    risen.side = caster.side;
    (risen as { home: Combatant["home"] }).home = caster.side;
    risen.x = spot.x;
    risen.y = spot.y;
    risen.effects.push({ kind: "animated", rounds: INDEFINITE, level });
    body.effects.push({ kind: "risen", rounds: INDEFINITE, level });
    if (body.state !== "dead") {
      body.state = "dead";
      body.hp = -10;
    }
    combat.combatants.push(risen);
    combat.note(risen, ["RISES"]);
    raised++;
  }
}

/** The square a body lay on, or a free one beside it. */
function freeNear(combat: Combat, p: Point): Point | undefined {
  for (let r = 0; r <= 2; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const q = { x: p.x + dx, y: p.y + dy };
        if (!combat.field.isWall(q.x, q.y) && !combat.at(q.x, q.y)) return q;
      }
    }
  }
  return undefined;
}

// ---------------------------------------------------------------- aiming

/** True if a square is within a spell's reach and in the caster's sight. */
export function inReach(combat: Combat, caster: Combatant, spell: SpellDef, at: Point): boolean {
  const range = spellRange(spell, levelFor(caster, spell));
  if (distance(caster, at) > range) return false;
  return combat.field.lineOfSight(caster, at);
}

/** True if a spell that is aimed at creatures can be aimed at this one. */
export function canAimAt(combat: Combat, caster: Combatant, spell: SpellDef, target: Combatant): boolean {
  if (target.state !== "active") return false;
  if (target !== caster && !combat.canSee(caster, target)) return false;
  return inReach(combat, caster, spell, target);
}

/** The squares a spell would cover if aimed at a square, for showing and for the computer's choice. */
export function covered(combat: Combat, caster: Combatant, spell: SpellDef, at: Point): Point[] {
  const aim = spell.aim;
  if (aim.kind === "area") {
    const diameter = spell.effect === "fireball" && combat.options.indoors ? 7 : aim.diameter;
    return blobOn(combat.field, at, diameter);
  }
  if (aim.kind === "cloud") return cloud(combat.field, at);
  if (aim.kind === "bolt") return bolt(combat.field, caster, at, aim.length);
  return [at];
}

/** True if a creature would gain nothing from the spell: it has the effect already, or nothing to cure. */
function pointless(spell: SpellDef, t: Combatant): boolean {
  switch (spell.effect) {
    case "cure-light":
      return t.hp >= t.hpMax;
    case "cure-blindness":
      return !has(t, "blind");
    case "remove-curse":
      return !has(t, "bestow-curse");
    case "slow-poison":
      return true;
    default:
      return has(t, spell.effect);
  }
}

/** True if the spell could do anything to this enemy. */
function worthwhile(combat: Combat, spell: SpellDef, t: Combatant): boolean {
  if (isHelpless(t)) return false;
  switch (spell.effect) {
    case "hold":
    case "charm":
      return t.person && !t.undead;
    case "sleep":
      return sleepCost(t) < 20;
    case "magic-missile":
      return !has(t, "shield");
    case "silence":
      return t.spells.length > 0 && !has(t, "silence");
    case "reduce":
      return has(t, "enlarge");
    case "stinking-cloud":
      return !t.undead && !has(t, "nauseous") && !combat.inCloud(t);
    case "curse":
    case "slow":
    case "enfeeble":
    case "bestow-curse":
      return !has(t, spell.effect);
    case "cause-blindness":
      return !has(t, "blind");
    case "cause-disease":
      return !has(t, "diseased");
    default:
      return true;
  }
}

/**
 * What the computer aims a spell at, or undefined if it sees no use for
 * it. It will not catch its own side in an area spell, wants at least one
 * enemy in a Stinking Cloud and three in a Fireball, and heals itself
 * first when below half its hit points, otherwise whoever has the fewest.
 * [FAQ 8.3.2], [FAQ 8.3.3], code walk-through; the rest is [Decision].
 */
export function chooseTarget(combat: Combat, caster: Combatant, spell: SpellDef): Omit<Casting, "spell"> | undefined {
  const enemies = combat.enemiesOf(caster).filter((e) => canAimAt(combat, caster, spell, e));
  const allies = combat.alliesOf(caster).filter((a) => canAimAt(combat, caster, spell, a));
  const nearest = (list: Combatant[]) => [...list].sort((a, b) => distance2(caster, a) - distance2(caster, b));
  const aim = spell.aim;

  switch (aim.kind) {
    case "self":
      return has(caster, spell.effect) ? undefined : {};
    case "all": {
      if (spell.effect === "prayer") return has(caster, "prayer") ? undefined : {};
      if (spell.effect === "snake-charm") return enemies.some((e) => e.monster?.race === "snake") ? {} : undefined;
      if (spell.effect === "animate-dead") {
        const bodies = combat.combatants.some(
          (c) => c.side !== caster.side && c.monster && canBeAnimated(c.monster) && c.state === "dead" && !has(c, "risen"),
        );
        return bodies ? {} : undefined;
      }
      return undefined;
    }
    case "one": {
      if (spell.side === "allies") {
        let pool = allies.filter((a) => !pointless(spell, a));
        if (spell.effect === "cure-light") {
          if (caster.hp * 2 < caster.hpMax) return { targets: [caster] };
          pool = pool.sort((a, b) => a.hp - b.hp);
        } else pool = nearest(pool);
        return pool[0] ? { targets: [pool[0]] } : undefined;
      }
      const t = nearest(enemies.filter((e) => worthwhile(combat, spell, e)))[0];
      return t ? { targets: [t] } : undefined;
    }
    case "several": {
      const targets = nearest(enemies.filter((e) => worthwhile(combat, spell, e))).slice(0, aim.max);
      return targets.length > 0 ? { targets } : undefined;
    }
    default: {
      // Aimed at a square: try the squares creatures stand on and keep the one that catches most.
      const centres = (spell.side === "allies" ? allies : enemies).map((c) => ({ x: c.x, y: c.y }));
      const need = spell.effect === "fireball" ? 3 : 1;
      let best: Point | undefined;
      let bestCount = need - 1;
      for (const at of centres) {
        if (!inReach(combat, caster, spell, at)) continue;
        const caught = standingOn(combat, covered(combat, caster, spell, at));
        const friends = caught.filter((c) => c.side === caster.side);
        const foes = caught.filter((c) => c.side !== caster.side && worthwhile(combat, spell, c));
        let count: number;
        if (spell.side === "allies") count = friends.filter((c) => !pointless(spell, c)).length;
        else if (spell.side === "enemies") count = foes.length;
        else count = friends.length > 0 ? 0 : foes.length;
        if (count > bestCount) {
          best = at;
          bestCount = count;
        }
      }
      return best ? { at: best } : undefined;
    }
  }
}
