import type { CombatResult } from "../combat/combat";
import { type FieldPlan, type FightOptions, openField, setUpFight } from "../combat/setup";
import type { Game } from "../core/game";
import type { Rng } from "../core/rng";
import { type Character, hasClass, isCaster } from "../rules/character";
import type { Gear } from "../rules/items";
import { MONSTERS, type MonsterDef } from "../rules/monsters";
import { type SpellId, spellSlots } from "../rules/spells";
import { rollSurprise } from "../rules/attack";
import { AfterCombat } from "../states/afterCombat";
import { CombatScreen } from "../states/combat";

/**
 * A practice fight for trying combat out before encounters, shops, rest and
 * temples exist. It is a placeholder, not game content:
 *
 * - the party is put back on its feet at full hit points before the fight,
 *   and again after one it lost;
 * - a character with nothing readied is lent the gear of its class for the
 *   fight, since there is no shop to buy it in yet;
 * - a spell-caster with nothing in memory is lent spells for the fight,
 *   since there is no camp to memorise them in yet;
 * - the monsters are a small band picked by the dice.
 *
 * Experience won is kept, and so are the wounds of a fight that was won.
 * Escape on the combat menu walks away from the fight with nothing changed.
 */

function restore(party: readonly Character[]): void {
  for (const ch of party) {
    ch.hp = ch.hpMax;
    ch.status = "okay";
  }
}

function kit(ch: Character): Gear {
  if (hasClass(ch, "fighter")) {
    // A multi-class fighter also carries a bow; the plain fighter a shield.
    if (ch.classes.length > 1) return { weapon: "long-sword", armour: "chain-mail", missile: "short-bow", ammo: 20 };
    return { weapon: "long-sword", armour: "chain-mail", shield: true };
  }
  if (hasClass(ch, "cleric")) return { weapon: "mace", armour: "chain-mail", shield: true, missile: "sling", ammo: 20 };
  if (hasClass(ch, "thief")) return { weapon: "short-sword", armour: "leather", missile: "short-bow", ammo: 20 };
  return { weapon: "dagger", missile: "dart", ammo: 12 };
}

/**
 * The spells a caster is lent for a practice fight, as many as it can
 * hold: Sleep and Magic Missile for magic-users, Cure Light Wounds and
 * Bless for clerics, with something stronger for those of higher level.
 */
function lentSpells(ch: Character): SpellId[] {
  const wanted: Record<string, SpellId[][]> = {
    "magic-user": [["m-sleep", "m-magic-missile"], ["m-stinking-cloud"], ["m-fireball", "m-lightning-bolt"]],
    cleric: [["c-cure-light-wounds", "c-bless"], ["c-hold-person"], ["c-prayer"]],
  };
  const out: SpellId[] = [];
  for (const cls of ["cleric", "magic-user"] as const) {
    spellSlots(ch, cls).forEach((count, level) => {
      const list = wanted[cls]![level]!;
      for (let i = 0; i < count; i++) out.push(list[i % list.length]!);
    });
  }
  return out;
}

/** A band the dice pick, more of the weaker kinds: foot soldiers, archers, the undead, a spell-caster. */
export function testBand(rng: Rng): MonsterDef[] {
  const many = (def: MonsterDef, min: number, max: number) => Array.from({ length: rng.int(min, max) }, () => def);
  const bands: (() => MonsterDef[])[] = [
    () => [...many(MONSTERS.kobold, 4, 6), ...many(MONSTERS["kobold-leader"], 1, 2)],
    () => many(MONSTERS.goblin, 4, 6),
    () => many(MONSTERS.orc, 3, 5),
    () => [...many(MONSTERS.skeleton, 3, 4), ...many(MONSTERS.zombie, 1, 2)],
    () => [...many(MONSTERS.hobgoblin, 2, 3), MONSTERS["mage-3"]],
    () => [MONSTERS.ogre, ...many(MONSTERS.goblin, 2, 3)],
  ];
  return bands[rng.int(0, bands.length - 1)]!();
}

/** The morale of a practice band: it breaks at half its hit points. [Decision] */
const TEST_MORALE = 50;

export interface TestFightOptions {
  /** Where the fight takes place; an open field if left out. */
  plan?: FieldPlan;
  monsters?: readonly MonsterDef[];
  /** Surprise and starting distance; the dice decide surprise if left out. */
  fight?: FightOptions;
  /** The game's settings, for the message speed. */
  settings?: { speed: number };
  /**
   * Called when the fight is over and its closing screen has been read, or
   * when the player walked away from it (no result). Hit points and
   * experience are already written back.
   */
  onDone?: (result: CombatResult | undefined, minutes: number) => void;
}

/** Push a practice fight on top of the current screen. */
export function startTestFight(game: Game, party: readonly Character[], rng: Rng, options: TestFightOptions = {}): void {
  const lent: Character[] = [];
  const taught: Character[] = [];
  restore(party);
  for (const ch of party) {
    if (!ch.gear) {
      ch.gear = kit(ch);
      lent.push(ch);
    }
    if (!ch.memorised && isCaster(ch)) {
      ch.memorised = lentSpells(ch);
      taught.push(ch);
    }
  }
  const monsters = options.monsters ?? testBand(rng);
  const fight = options.fight ?? { surprised: rollSurprise(rng), morale: TEST_MORALE };
  const combat = setUpFight(options.plan ?? openField(), party, monsters, rng, fight);
  const giveBack = () => {
    for (const ch of lent) delete ch.gear;
    for (const ch of taught) delete ch.memorised;
    // Nobody is lost for good in a practice fight, and its magic ends with it.
    for (const ch of party) {
      if (ch.status === "gone") ch.status = "unconscious";
      delete ch.effects;
    }
  };
  game.push(
    new CombatScreen(game, combat, {
      settings: options.settings,
      onEnd: (result, award) => {
        giveBack();
        if (result !== "won") restore(party);
        // A party that ran is simply back where it was.
        if (result === "fled") {
          game.pop();
          options.onDone?.(result, combat.round);
          return;
        }
        game.replace(
          new AfterCombat(game, result, award, () => {
            game.pop();
            options.onDone?.(result, combat.round);
          }),
        );
      },
      onLeave: () => {
        giveBack();
        game.pop();
        options.onDone?.(undefined, combat.round);
      },
    }),
  );
}
