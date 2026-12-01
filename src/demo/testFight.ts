import type { CombatResult } from "../combat/combat";
import { type FieldPlan, type FightOptions, openField, setUpFight } from "../combat/setup";
import type { Game } from "../core/game";
import type { Rng } from "../core/rng";
import { type Character, hasClass } from "../rules/character";
import type { Gear } from "../rules/items";
import { MONSTERS, type MonsterDef } from "../rules/monsters";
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
  if (hasClass(ch, "fighter")) return { weapon: "long-sword", armour: "chain-mail", shield: true };
  if (hasClass(ch, "cleric")) return { weapon: "mace", armour: "chain-mail", shield: true };
  if (hasClass(ch, "thief")) return { weapon: "short-sword", armour: "leather" };
  return { weapon: "dagger" };
}

/** A band the dice pick: kobolds, goblin guards or orcs, more of the weaker kinds. */
export function testBand(rng: Rng): MonsterDef[] {
  const bands: [MonsterDef, number, number][] = [
    [MONSTERS.kobold, 5, 8],
    [MONSTERS.goblin, 4, 6],
    [MONSTERS.orc, 3, 5],
  ];
  const [def, min, max] = bands[rng.int(0, bands.length - 1)]!;
  return Array.from({ length: rng.int(min, max) }, () => def);
}

export interface TestFightOptions {
  /** Where the fight takes place; an open field if left out. */
  plan?: FieldPlan;
  monsters?: readonly MonsterDef[];
  /** Surprise and starting distance; the dice decide surprise if left out. */
  fight?: FightOptions;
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
  restore(party);
  for (const ch of party) {
    if (!ch.gear) {
      ch.gear = kit(ch);
      lent.push(ch);
    }
  }
  const monsters = options.monsters ?? testBand(rng);
  const fight = options.fight ?? { surprised: rollSurprise(rng) };
  const combat = setUpFight(options.plan ?? openField(), party, monsters, rng, fight);
  const giveBack = () => {
    for (const ch of lent) delete ch.gear;
  };
  game.push(
    new CombatScreen(game, combat, {
      onEnd: (result, award) => {
        giveBack();
        if (result === "lost") restore(party);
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
