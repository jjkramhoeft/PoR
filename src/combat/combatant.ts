import { dexterityReaction } from "../rules/abilities";
import {
  type Character,
  armourClass,
  armourClassRear,
  damageBonus,
  levelIn,
  movement,
  thac0,
  weaponOf,
} from "../rules/character";
import type { Dice } from "../rules/dice";
import { ARMOURS } from "../rules/items";
import type { MonsterDef } from "../rules/monsters";
import type { Dir8 } from "./battlefield";

export type Side = "party" | "monsters";

/**
 * Where a combatant stands in the fight. Only `active` ones are on the map;
 * the others have left it and cannot be attacked.
 */
export type CombatantState = "active" | "unconscious" | "dying" | "dead";

/**
 * One figure in a fight: a party member or a monster, with the numbers the
 * combat rules need worked out once at the start.
 */
export interface Combatant {
  readonly id: number;
  readonly name: string;
  readonly side: Side;
  readonly character?: Character;
  readonly monster?: MonsterDef;

  x: number;
  y: number;
  facing: Dir8;
  hp: number;
  readonly hpMax: number;
  state: CombatantState;
  /** Asleep, held or choking: any blow lands and fells it. */
  helpless: boolean;

  readonly thac0: number;
  readonly ac: number;
  /** Armour class against a blow from behind. */
  readonly acRear: number;
  readonly damage: Dice;
  readonly damageLarge: Dice;
  readonly damageBonus: number;
  /** Attacks in a round, times two. */
  readonly halfAttacks: number;
  /** Squares moved in a round. */
  readonly movement: number;
  /** Added to the initiative roll. */
  readonly reaction: number;
  readonly large: boolean;
  readonly hitDice: number;
  readonly fighterLevel: number;
  readonly thiefLevel: number;
  /** True for a thief whose weapon and armour allow a backstab. */
  readonly canBackstab: boolean;
  /** Experience for defeating it. */
  readonly exp: number;
  /** Name of the readied weapon; empty for bare hands. */
  readonly weapon: string;

  /** This round's initiative; 0 once its actions for the round are over. */
  initiative: number;
  /** Movement left this round, in half squares. */
  moveLeft: number;
  attacksLeft: number;
  guarding: boolean;
  /** Ids of the different enemies that have attacked it this round, in order. */
  attackersThisRound: number[];
  /** Ids of the different enemies that have attacked it since it last acted. */
  attackersSinceActed: number[];
}

interface Figures {
  name: string;
  side: Side;
  character?: Character;
  monster?: MonsterDef;
  hp: number;
  hpMax: number;
  thac0: number;
  ac: number;
  acRear: number;
  damage: Dice;
  damageLarge: Dice;
  damageBonus: number;
  halfAttacks: number;
  movement: number;
  reaction: number;
  large: boolean;
  hitDice: number;
  fighterLevel: number;
  thiefLevel: number;
  canBackstab: boolean;
  exp: number;
  weapon: string;
}

function combatant(id: number, f: Figures): Combatant {
  return {
    id,
    ...f,
    x: 0,
    y: 0,
    facing: 0,
    state: "active",
    helpless: false,
    initiative: 0,
    moveLeft: 0,
    attacksLeft: 0,
    guarding: false,
    attackersThisRound: [],
    attackersSinceActed: [],
  };
}

/** A party member as it enters a fight. Only characters who are OK take part. */
export function fromCharacter(id: number, ch: Character): Combatant {
  const weapon = weaponOf(ch);
  const fighter = levelIn(ch, "fighter");
  const thief = levelIn(ch, "thief");
  const armour = ch.gear?.armour;
  return combatant(id, {
    name: ch.name,
    side: "party",
    character: ch,
    hp: ch.hp,
    hpMax: ch.hpMax,
    thac0: thac0(ch),
    ac: armourClass(ch),
    acRear: armourClassRear(ch),
    damage: weapon.damage,
    damageLarge: weapon.damageLarge,
    damageBonus: damageBonus(ch),
    // A fighter of level 7 or more gets two attacks every other round. [FAQ 7.7.2]
    halfAttacks: fighter >= 7 ? 3 : 2,
    movement: movement(ch),
    reaction: dexterityReaction(ch.abilities.dex),
    large: false,
    hitDice: Math.max(...ch.levels),
    fighterLevel: fighter,
    thiefLevel: thief,
    canBackstab: thief > 0 && weapon.backstab === true && (!armour || ARMOURS[armour].light === true),
    exp: 0,
    weapon: weapon.name,
  });
}

export function fromMonster(id: number, def: MonsterDef): Combatant {
  return combatant(id, {
    name: def.name,
    side: "monsters",
    monster: def,
    hp: def.hp,
    hpMax: def.hp,
    thac0: def.thac0,
    ac: def.ac,
    acRear: def.acRear,
    damage: def.damage,
    damageLarge: def.damage,
    damageBonus: 0,
    halfAttacks: def.attacks * 2,
    movement: def.movement,
    reaction: dexterityReaction(def.dex),
    large: def.large,
    hitDice: def.hitDice,
    fighterLevel: 0,
    thiefLevel: 0,
    canBackstab: false,
    exp: def.exp,
    weapon: def.weapon ?? "",
  });
}
