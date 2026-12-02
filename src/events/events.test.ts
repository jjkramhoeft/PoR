import { describe, expect, it } from "vitest";
import { Scripted, hero } from "../combat/testkit";
import type { Character } from "../rules/character";
import { dice } from "../rules/dice";
import {
  type Coins,
  type ItemId,
  coins,
  giveCoins,
  giveItem,
  itemLabel,
  loadMovement,
  partyStrength,
  pay,
  purseOf,
  wealthInGold,
  weightCarried,
  weightLeft,
} from "../rules/money";
import type { Dir } from "../world/area";
import { journalFlag, journalReference, journalSeen } from "./journal";
import { type EventHost, EventRunner, type FightResult, type FightSpec, parleyOutcome } from "./runner";
import type { EncounterStep, Step } from "./script";

/** A host that writes down what it is asked and answers from a list. */
class FakeHost implements EventHost {
  party: Character[] = [hero("A"), hero("B")];
  flags: Record<string, number> = {};
  rng = new Scripted();
  searching = false;
  facing: Dir = 0;
  minutes = 0;
  /** Whether the party pays when asked, and the number it types. */
  pays = true;
  typed = 0;
  log: string[] = [];
  /** Answers to choices, by label, in the order they will be asked. */
  answers: string[] = [];
  fights: FightSpec[] = [];
  fightResults: FightResult[] = [];
  loot: { coins: Coins; items: ItemId[] }[] = [];
  lastChoice: string[] = [];

  leader(): Character {
    return this.party[0]!;
  }
  say(text: string): void {
    this.log.push(text);
  }
  pause(done: () => void): void {
    this.log.push("<pause>");
    done();
  }
  picture(name: string | null): void {
    this.log.push(`<picture ${name}>`);
  }
  choose(_prompt: string | undefined, labels: string[], _vertical: boolean, done: (index: number) => void): void {
    this.lastChoice = labels;
    const answer = this.answers.shift();
    if (answer === undefined) throw new Error(`no answer for ${labels.join(" ")}`);
    const index = labels.indexOf(answer);
    if (index < 0) throw new Error(`${answer} is not among ${labels.join(" ")}`);
    this.log.push(`<${answer}>`);
    done(index);
  }
  fight(spec: FightSpec, done: (result: FightResult) => void): void {
    this.fights.push(spec);
    this.log.push("<fight>");
    done(this.fightResults.shift() ?? "won");
  }
  treasure(c: Coins, items: ItemId[], done: () => void): void {
    this.loot.push({ coins: c, items });
    done();
  }
  journal(entry: number, tale: boolean, done: () => void): void {
    this.flags[journalFlag(entry, tale)] = 1;
    this.log.push(journalReference(entry, tale));
    done();
  }
  service(step: { do: string }, done: () => void): void {
    this.log.push(`<${step.do}>`);
    done();
  }
  whoPays(gold: number, done: (paid: boolean) => void): void {
    this.log.push(`<pay ${gold}>`);
    done(this.pays);
  }
  amount(prompt: string, done: (n: number) => void): void {
    this.log.push(`<${prompt}>`);
    done(this.typed);
  }
  travel(area: string | undefined, x: number, y: number): void {
    this.log.push(`<travel ${area ?? "here"} ${x},${y}>`);
  }
  back(): void {
    this.log.push("<back>");
  }
  returnToPlace(): void {
    this.log.push("<return>");
  }
  changed(): void {}
  destroyed(): void {
    this.log.push("<destroyed>");
  }
}

function run(steps: Step[], set: (host: FakeHost) => void = () => {}, more: Record<string, Step[]> = {}): FakeHost {
  const host = new FakeHost();
  set(host);
  const runner = new EventRunner(host, { main: steps, ...more });
  let ended = false;
  runner.start("main", () => (ended = true));
  expect(ended).toBe(true);
  expect(runner.running).toBe(false);
  return host;
}

describe("event scripts", () => {
  it("goes through text, flags and branches", () => {
    const host = run([
      { do: "text", text: "ONE" },
      { do: "set", flag: "seen", to: 2 },
      { do: "add", flag: "seen", by: 3 },
      { do: "if", test: { flag: "seen", atLeast: 5 }, then: [{ do: "text", text: "FIVE" }], else: [{ do: "text", text: "NOT" }] },
      { do: "if", test: { not: { flag: "other" } }, then: [{ do: "text", text: "UNSET" }] },
      { do: "if", test: { all: [{ flag: "seen", is: 5 }, { partyHas: "fighter" }] }, then: [{ do: "text", text: "BOTH" }] },
      { do: "if", test: { any: [{ partyHas: "elf" }, { searching: true }] }, then: [{ do: "text", text: "NEVER" }] },
    ]);
    expect(host.log).toEqual(["ONE", "FIVE", "UNSET", "BOTH"]);
    expect(host.flags.seen).toBe(5);
  });

  it("follows the choice made on a menu, and yes or no", () => {
    const steps: Step[] = [
      {
        do: "menu",
        options: [
          { label: "OPEN", then: [{ do: "text", text: "IT CREAKS." }] },
          { label: "LEAVE", then: [{ do: "stop" }] },
        ],
      },
      { do: "ask", prompt: "GO IN?", yes: [{ do: "text", text: "IN" }], no: [{ do: "text", text: "OUT" }] },
      { do: "text", text: "END" },
    ];
    expect(run(steps, (h) => (h.answers = ["OPEN", "NO"])).log).toEqual(["<OPEN>", "IT CREAKS.", "<NO>", "OUT", "END"]);
    // `stop` ends the whole event.
    expect(run(steps, (h) => (h.answers = ["LEAVE"])).log).toEqual(["<LEAVE>"]);
  });

  it("calls other events and comes back", () => {
    const host = run([{ do: "call", event: "sub" }, { do: "text", text: "AFTER" }], undefined, { sub: [{ do: "text", text: "IN SUB" }] });
    expect(host.log).toEqual(["IN SUB", "AFTER"]);
  });

  it("works out numbers from flags, dice and the party's strength", () => {
    const host = new FakeHost();
    host.flags.n = 7;
    host.rng.push(3, 4);
    const runner = new EventRunner(host, {});
    expect(runner.num(5)).toBe(5);
    expect(runner.num({ flag: "n" })).toBe(7);
    expect(runner.num({ roll: dice(2, 6, 1) })).toBe(8);
    // Two fighters with 10 hit points and THAC0 20: (0.5 + 1) each.
    expect(partyStrength(host.party)).toBe(3);
    expect(runner.num({ partyStrength: true, times: 2, over: 3 })).toBe(2);
    expect(runner.num({ partyStrength: true, over: 10, min: 2, plus: 1 })).toBe(2);
  });

  it("rolls a chance out of a number", () => {
    const steps: Step[] = [{ do: "if", test: { chance: 1, outOf: 14 }, then: [{ do: "text", text: "MET" }] }];
    expect(run(steps, (h) => h.rng.push(1)).log).toEqual(["MET"]);
    expect(run(steps, (h) => h.rng.push(2)).log).toEqual([]);
  });

  it("hurts the party, half for those who save, and ends when nobody is left", () => {
    const steps: Step[] = [{ do: "damage", dice: dice(1, 6), who: "all", save: "spell" }, { do: "text", text: "AFTER" }];
    const host = run(steps, (h) => h.rng.push(6, 20, 1));
    expect(host.party.map((ch) => ch.hp)).toEqual([7, 4]);
    const weak = run(steps, (h) => {
      h.party = [hero("W", ["fighter"], { hp: 2 })];
      h.rng.push(6, 1);
    });
    expect(weak.party[0]).toMatchObject({ hp: 0, status: "unconscious" });
    expect(weak.log).toEqual(["<destroyed>"]);
  });

  it("gives experience to those who are OK and hands treasure to the screen", () => {
    const host = run(
      [
        { do: "experience", each: 30 },
        { do: "treasure", coins: { gold: 12, silver: { roll: dice(2, 6) } }, items: ["dagger"] },
      ],
      (h) => {
        h.party[1]!.status = "unconscious";
        h.rng.push(3, 4);
      },
    );
    expect(host.party.map((ch) => ch.exp)).toEqual([30, 0]);
    expect(host.loot[0]!.coins).toMatchObject({ gold: 12, silver: 7 });
    expect(host.loot[0]!.items).toEqual(["dagger"]);
  });

  it("refers to the journal and remembers the entry", () => {
    const host = run([{ do: "journal", entry: 23 }, { do: "journal", entry: 4, tale: true }]);
    expect(host.log).toEqual(["READ JOURNAL ENTRY 23", "READ TAVERN TALE 4"]);
    expect(journalSeen(host.flags)).toEqual([
      { entry: 23, tale: false },
      { entry: 4, tale: true },
    ]);
  });
});

describe("encounters", () => {
  const goblins = (over: Partial<EncounterStep> = {}): Step[] => [
    {
      do: "encounter",
      name: "GOBLINS",
      monsters: [{ monster: "goblin", count: 3 }],
      distance: 2,
      surprise: false,
      text: ["CLOSE", "NEAR", "FAR"],
      won: [{ do: "text", text: "WON" }],
      fled: [{ do: "text", text: "RAN" }],
      left: [{ do: "text", text: "GONE" }],
      ...over,
    },
    { do: "text", text: "AFTER" },
  ];

  it("shows the monsters and offers COMBAT WAIT FLEE ADVANCE, then PARLAY at close quarters", () => {
    const host = run(goblins(), (h) => (h.answers = ["ADVANCE", "ADVANCE", "COMBAT"]));
    expect(host.log).toEqual(["<picture monster:goblin>", "FAR", "<ADVANCE>", "NEAR", "<ADVANCE>", "CLOSE", "<COMBAT>", "<fight>", "WON", "AFTER"]);
    expect(host.lastChoice).toEqual(["COMBAT", "WAIT", "FLEE", "PARLAY"]);
    expect(host.fights[0]).toMatchObject({ distance: 0, surprised: undefined });
    expect(host.fights[0]!.monsters).toHaveLength(3);
  });

  it("fights at the distance the monsters were met", () => {
    const host = run(goblins({ morale: 40, treasure: { coins: { gold: 5 } } }), (h) => (h.answers = ["COMBAT"]));
    expect(host.fights[0]).toMatchObject({ distance: 2, morale: 40 });
    expect(host.fights[0]!.coins.gold).toBe(5);
  });

  it("lets waiting bring the fight on, unless the monsters are the ones surprised", () => {
    expect(run(goblins(), (h) => (h.answers = ["WAIT"])).log).toContain("<fight>");
    // Party rolls 1 (surprises), monsters roll 6 (do not).
    const host = run(goblins({ surprise: {} }), (h) => {
      h.rng.push(1, 6);
      h.answers = ["WAIT"];
    });
    expect(host.log).toEqual(["<picture monster:goblin>", "FAR", "<WAIT>", "THE MONSTERS FLEE.", "<picture null>", "GONE", "AFTER"]);
  });

  it("is attacked at once by monsters that surprise it", () => {
    const host = run(goblins({ surprise: {} }), (h) => h.rng.push(6, 1));
    expect(host.log).toEqual(["<picture monster:goblin>", "FAR", "YOU ARE SURPRISED BY GOBLINS", "<pause>", "<fight>", "WON", "AFTER"]);
    expect(host.fights[0]!.surprised).toBe("party");
  });

  it("gets away if its slowest member is as fast as the monsters, with no roll", () => {
    // Goblin guards move 9; unarmoured characters 12.
    expect(run(goblins(), (h) => (h.answers = ["FLEE"])).log).toEqual(["<picture monster:goblin>", "FAR", "<FLEE>", "RAN", "AFTER"]);
    const slow = run(goblins(), (h) => {
      h.party[1]!.gear = { armour: "plate-mail" };
      h.answers = ["FLEE"];
    });
    expect(slow.log).toContain("<fight>");
    // Without steps of its own, getting away puts the party back a square.
    expect(run(goblins({ fled: undefined }), (h) => (h.answers = ["FLEE"])).log).toContain("<back>");
  });

  it("talks in one of five ways, each with the outcome the script gives it", () => {
    const talk: Partial<EncounterStep> = {
      distance: 0,
      parlay: {
        nice: [{ do: "text", text: "FRIENDS" }, { do: "leave" }, { do: "text", text: "NOT REACHED" }],
        sly: [{ do: "text", text: "LIARS" }, { do: "fight" }],
      },
    };
    const nice = run(goblins(talk), (h) => (h.answers = ["PARLAY", "NICE"]));
    expect(nice.lastChoice).toEqual(["HAUGHTY", "SLY", "NICE", "MEEK", "ABUSIVE"]);
    expect(nice.log.slice(2)).toEqual(["<PARLAY>", "<NICE>", "FRIENDS", "<picture null>", "GONE", "AFTER"]);
    const sly = run(goblins(talk), (h) => (h.answers = ["PARLAY", "SLY"]));
    expect(sly.log.slice(2)).toEqual(["<PARLAY>", "<SLY>", "LIARS", "<fight>", "WON", "AFTER"]);
    // A way of speaking the script has no answer to leads to a fight.
    expect(run(goblins(talk), (h) => (h.answers = ["PARLAY", "ABUSIVE"])).log).toContain("<fight>");
  });

  it("stops the event when the fight is lost, and goes on differently when the party ran", () => {
    expect(run(goblins(), (h) => ((h.answers = ["COMBAT"]), (h.fightResults = ["lost"]))).log.slice(-1)).toEqual(["<fight>"]);
    expect(run(goblins(), (h) => ((h.answers = ["COMBAT"]), (h.fightResults = ["fled"]))).log.slice(-2)).toEqual(["RAN", "AFTER"]);
  });

  it("starts a plain fight from a combat step", () => {
    const host = run([
      { do: "combat", monsters: [{ monster: "orc", count: 2 }, { monster: "kobold", count: 1 }], surprised: "monsters", won: [{ do: "text", text: "DONE" }] },
    ]);
    expect(host.fights[0]!.monsters.map((m) => m.name)).toEqual(["ORC", "ORC", "KOBOLD"]);
    expect(host.fights[0]!.surprised).toBe("monsters");
    expect(host.log).toEqual(["<fight>", "DONE"]);
  });

  it("scores a parley with monsters met at random", () => {
    const speaker = hero("S", ["fighter"], { abilities: { ...hero("X").abilities, cha: 16 } });
    // 40 + 10 + 50 for charisma 16 + the roll.
    expect(parleyOutcome(40, 10, speaker, new Scripted(1))).toBe("truce");
    expect(parleyOutcome(40, 10, speaker, new Scripted(31))).toBe("truce");
    expect(parleyOutcome(49, 20, speaker, new Scripted(31))).toBe("leave");
    expect(parleyOutcome(10, -5, hero("T"), new Scripted(31))).toBe("attack");
    expect(parleyOutcome(0, 100, speaker, new Scripted(31))).toBe("attack");
    expect(parleyOutcome(50, -100, speaker, new Scripted(1))).toBe("truce");
  });
});

describe("money and what can be carried", () => {
  it("keeps gold on the character and the other coins in a purse", () => {
    const ch = hero("C", ["fighter"], { gold: 10 });
    giveCoins(ch, "silver", 45);
    giveCoins(ch, "gold", 5);
    giveCoins(ch, "platinum", 2);
    expect(purseOf(ch)).toMatchObject({ gold: 15, silver: 45, platinum: 2, copper: 0 });
    // 15 + 45/20 + 2*5.
    expect(wealthInGold(ch)).toBe(27);
    giveCoins(ch, "silver", -100);
    expect(purseOf(ch).silver).toBe(0);
  });

  it("pays in the dearest coins first and gives change", () => {
    const ch = hero("C", ["fighter"], { gold: 3, purse: { platinum: 2, silver: 10 } });
    expect(pay(ch, 100)).toBe(false);
    expect(pay(ch, 8)).toBe(true);
    // Two platinum cover ten: two gold come back.
    expect(purseOf(ch)).toMatchObject({ platinum: 0, gold: 5, silver: 10 });
    expect(pay(ch, 5)).toBe(true);
    expect(wealthInGold(ch)).toBe(0);
  });

  it("weighs coins at one each and slows a character who carries too much", () => {
    const ch = hero("C", ["fighter"], { gold: 100, gear: { weapon: "long-sword", armour: "chain-mail", shield: true } });
    // 100 coins, 60 for the sword, 300 for the mail, 100 for the shield.
    expect(weightCarried(ch)).toBe(560);
    // Strength 10 allows 512; 988 more can be borne.
    expect(weightLeft(ch)).toBe(1500 - 560);
    expect(loadMovement(ch)).toBe(9);
    giveCoins(ch, "copper", 300);
    expect(loadMovement(ch)).toBe(6);
    expect(coins({ gold: 2 })).toMatchObject({ gold: 2, gems: 0 });
  });

  it("piles arrows together and stops at sixteen things", () => {
    const ch = hero("C");
    giveItem(ch, "arrow", 20);
    giveItem(ch, "arrow", 20);
    expect(ch.items).toEqual([{ id: "arrow", count: 40 }]);
    expect(itemLabel(ch.items![0]!)).toBe("40 ARROW(S)");
    for (let i = 0; i < 15; i++) expect(giveItem(ch, "dagger")).toBe(true);
    expect(giveItem(ch, "dagger")).toBe(false);
    expect(giveItem(ch, "arrow", 1)).toBe(true);
  });
});
