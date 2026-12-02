import { type Commission, clerkSteps, registerHireling } from "../events/commissions";
import { registerJournal } from "../events/journal";
import type { AreaEvents, EncounterStep, Step } from "../events/script";
import { dice } from "../rules/dice";
import { demoParty } from "./party";

/**
 * Events for the test grounds, to try the event steps out: text and
 * pictures, choices along the command line and as a list, an encounter
 * with a parley, treasure to be searched for, a trap, a journal entry and
 * wandering monsters, and a small town: an armoury, a general store, a
 * temple, a training hall with two for hire, an inn, a tavern and a
 * clerk with commissions. Placeholders in our own words, not game
 * content; the shop's and the inn's greetings are the C64's.
 */

registerJournal({
  1: "THIS IS WHERE AN ENTRY OF THE ADVENTURER'S JOURNAL WOULD BE READ. THE GAME NAMES THE ENTRY; THE REMAKE SHOWS ITS TEXT AND KEEPS IT IN THE JOURNAL, WHICH J OPENS.",
});

registerJournal({ 1: "A STRANGER TELLS A LONG TALE OF A DRAGON THAT NOBODY ELSE HAS SEEN.", 2: "THE TALK IS OF GOBLINS ON THE WEST ROAD." }, true);

/** Two for hire at the test hall: a fighter and a cleric, a level up on a new party. Placeholders. */
function forHire(name: string, from: number, hp: number): void {
  registerHireling(name.toLowerCase(), () => {
    const ch = demoParty()[from]!;
    return { ...ch, name, hp, hpMax: hp, levels: [2], gold: 0, gear: { weapon: from === 0 ? "long-sword" : "mace", armour: "chain-mail", shield: true } };
  });
}
forHire("GARRIK", 0, 16);
forHire("SISTER MAEVE", 1, 12);

/** The clerk's work in the test grounds. Placeholders in our own words. */
const COMMISSIONS: Commission[] = [
  {
    id: "street",
    title: "CLEAR THE WEST STREET",
    terms: "'GOBLINS HOLD THE WEST END OF THE STREET. SEE THEM OFF AND THE COUNCIL WILL PAY.'",
    done: { flag: "guards" },
    thanks: "'THE WEST STREET IS OPEN AGAIN. THE COUNCIL THANKS YOU.'",
    reward: { coins: { gold: 100 }, experience: 50 },
  },
  {
    id: "chest",
    title: "FIND THE LOST CHEST",
    terms: "'A CHEST WENT MISSING FROM THE SHEDS IN THE EAST. FIND IT.'",
    offered: { flag: "commission.street", atLeast: 1 },
    done: { flag: "chest" },
    thanks: "'SO THAT IS WHERE IT WAS. KEEP WHAT WAS IN IT, AND THIS BESIDES.'",
    reward: { coins: { platinum: 10 } },
  },
];

/** A place of business asks before it lets the party in, as the shops of New Phlan do. [C64] `shop-arms.png` */
function business(picture: string, greeting: string, enter: Step, daytimeOnly = false): Step[] {
  const ask: Step[] = [
    { do: "picture", picture },
    { do: "text", text: greeting, clear: true },
    { do: "ask", prompt: "", yes: [enter, { do: "text", text: "", clear: true }], no: [{ do: "text", text: "", clear: true }] },
  ];
  if (!daytimeOnly) return ask;
  return [{ do: "if", test: { daytime: true }, then: ask, else: [{ do: "text", text: "THE DOOR IS SHUT FOR THE NIGHT.", clear: true }] }];
}

/** A wandering band: its size follows the party's strength, as the Slums' do. [FAQ 6] */
function band(name: string, monster: "kobold" | "goblin" | "orc", over: number, text: string): EncounterStep {
  return {
    do: "encounter",
    name,
    monsters: [{ monster, count: { partyStrength: true, times: 2, over, min: 2 } }],
    distance: 2,
    morale: 50,
    text: [`${name} ARE UPON YOU.`, `${name} ARE CLOSING IN.`, text],
    parlay: {
      nice: [{ do: "text", text: "THEY LOOK YOU OVER AND MOVE ON.", clear: true }, { do: "leave" }],
      meek: [{ do: "text", text: "THEY LAUGH, AND LET YOU BE.", clear: true }, { do: "leave" }],
    },
    won: [{ do: "add", flag: "wandered", by: 1 }],
  };
}

const wanderers: Step[] = [
  {
    do: "if",
    test: { chance: 1, outOf: 3 },
    then: [band("KOBOLDS", "kobold", 3, "YOU HEAR YAPPING, AND SEE KOBOLDS AHEAD.")],
    else: [
      {
        do: "if",
        test: { chance: 1, outOf: 2 },
        then: [band("GOBLINS", "goblin", 3, "GOBLINS ARE COMING YOUR WAY.")],
        else: [band("ORCS", "orc", 5, "A BAND OF ORCS HAS SEEN YOU.")],
      },
    ],
  },
];

const guards: Step[] = [
  { do: "if", test: { flag: "guards" }, then: [{ do: "stop" }] },
  {
    do: "encounter",
    name: "GOBLINS",
    monsters: [{ monster: "goblin", count: 4 }],
    distance: 2,
    morale: 60,
    surprise: false,
    text: ["FOUR GOBLINS BAR THE STREET.", "THE GOBLINS HAVE SEEN YOU.", "GOBLINS STAND GUARD FURTHER UP THE STREET."],
    responses: { wait: "advance" },
    parlay: {
      nice: [{ do: "text", text: "'PASS, THEN,' ONE OF THEM GRUNTS.", clear: true }, { do: "leave" }],
      sly: [
        {
          do: "if",
          test: { chance: 1, outOf: 2 },
          then: [{ do: "text", text: "THEY BELIEVE YOU, AND STAND ASIDE.", clear: true }, { do: "leave" }],
          else: [{ do: "text", text: "THEY DO NOT BELIEVE A WORD.", clear: true }, { do: "pause" }, { do: "fight" }],
        },
      ],
      meek: [{ do: "text", text: "THEY JEER AND WAVE YOU BACK.", clear: true }, { do: "back" }],
    },
    treasure: { coins: { gold: 10 } },
    won: [{ do: "set", flag: "guards", to: 1 }],
    left: [{ do: "set", flag: "guards", to: 1 }],
  },
];

const scripts: Record<string, Step[]> = {
  wanderers,
  guards,
  armoury: business("shop", "THE SHOP SPECIALIZES IN ARMS AND ARMOR. 'CAN I SHOW YOU OUR WARES?'", { do: "shop", stock: "arms" }, true),
  store: business("shop", "A GENERAL STORE. 'CAN I SHOW YOU OUR WARES?'", { do: "shop", stock: "general" }, true),
  temple: business("temple", "A QUIET TEMPLE. 'DO YOU SEEK HEALING?'", { do: "temple" }),
  hall: business("hall", "'WE TRAIN ALL COMERS HERE. DO YOU WANT TO TRAIN?'", { do: "training", classes: ["cleric", "fighter", "magic-user", "thief"], hirelings: ["garrik", "sister maeve"] }),
  inn: [
    { do: "picture", picture: "inn" },
    { do: "text", text: "'IT WILL COST YOU 1 PLATINUM PIECE TO REST HERE.  DO YOU WANT TO STAY?'", clear: true },
    {
      do: "ask",
      prompt: "",
      yes: [{ do: "pay", gold: 5, paid: [{ do: "inn" }, { do: "text", text: "", clear: true }], refused: [{ do: "text", text: "'NO COIN, NO BED.'", clear: true }] }],
      no: [{ do: "text", text: "", clear: true }],
    },
  ],
  tavern: [
    { do: "picture", picture: "tavern" },
    // A pickpocket is at work 26 times in 256. [FAQ 6.2.2]
    {
      do: "if",
      test: { chance: 26, outOf: 256 },
      then: [{ do: "rob", percent: 20, itemChance: 5 }, { do: "text", text: "SOMEONE BRUSHES PAST YOU IN THE CROWD. YOUR PURSES FEEL LIGHTER.", clear: true }, { do: "pause" }],
    },
    { do: "text", text: "A NOISY TAVERN.", clear: true },
    {
      do: "menu",
      options: [
        {
          label: "GAMBLE",
          then: [
            {
              do: "wager",
              lose: 30,
              win: 20,
              lost: [{ do: "text", text: "THE WHEEL STOPS ON RED. YOUR STAKE IS GONE.", clear: true }],
              won: [{ do: "text", text: "THE WHEEL STOPS ON GREEN. YOU DOUBLE YOUR STAKE.", clear: true }],
              kept: [{ do: "text", text: "THE WHEEL STOPS ON BLACK. YOU KEEP YOUR STAKE.", clear: true }],
            },
          ],
        },
        { label: "LISTEN", then: [{ do: "tale", of: 2 }] },
        { label: "LEAVE", then: [{ do: "text", text: "", clear: true }] },
      ],
    },
  ],
  clerk: [{ do: "picture", picture: "clerk" }, ...clerkSteps(COMMISSIONS)],
  notice: [
    { do: "if", test: { flag: "notice" }, then: [{ do: "stop" }] },
    { do: "set", flag: "notice", to: 1 },
    { do: "picture", picture: "notice" },
    { do: "text", text: "A NOTICE IS NAILED TO THE WALL HERE.", clear: true },
    { do: "journal", entry: 1 },
  ],
  fountain: [
    { do: "picture", picture: "fountain" },
    { do: "text", text: "A FOUNTAIN PLAYS IN THE MIDDLE OF THE SQUARE.", clear: true },
    {
      do: "menu",
      options: [
        { label: "DRINK", then: [{ do: "text", text: "THE WATER IS COLD AND CLEAN.", clear: true }, { do: "set", flag: "drunk", to: 1 }] },
        { label: "LEAVE", then: [{ do: "text", text: "", clear: true }] },
      ],
    },
  ],
  chest: [
    { do: "if", test: { flag: "chest" }, then: [{ do: "text", text: "THE CHEST UNDER THE STRAW IS EMPTY.", clear: true }, { do: "stop" }] },
    { do: "set", flag: "chest", to: 1 },
    { do: "picture", picture: "chest" },
    { do: "text", text: "UNDER THE STRAW YOU FIND A CHEST.", clear: true },
    { do: "pause" },
    { do: "treasure", coins: { silver: 40, gold: 12 }, items: ["short-sword", "shield"] },
  ],
  trap: [
    { do: "if", test: { flag: "trap" }, then: [{ do: "stop" }] },
    { do: "set", flag: "trap", to: 1 },
    { do: "text", text: "A FLAGSTONE TIPS UNDER YOUR FEET, AND DARTS FLY FROM THE WALL!", clear: true },
    { do: "damage", dice: dice(1, 4), who: "all", save: "petrify" },
  ],
  voice: [
    { do: "if", test: { flag: "voice" }, then: [{ do: "stop" }] },
    {
      do: "menu",
      vertical: true,
      prompt: "A VOICE FROM THE DARK ASKS WHAT YOU SEEK.",
      options: [
        { label: "GOLD", then: [{ do: "text", text: "'THEN SEARCH THE SHED IN THE EAST.'", clear: true }] },
        {
          label: "GLORY",
          then: [
            { do: "text", text: "'WELL SAID.' YOU FEEL THE WISER FOR IT.", clear: true },
            { do: "experience", each: 25 },
            { do: "set", flag: "voice", to: 1 },
          ],
        },
        { label: "NOTHING", then: [{ do: "text", text: "THE VOICE SAYS NO MORE.", clear: true }] },
      ],
    },
  ],
};

export const TEST_EVENTS: AreaEvents = {
  scripts,
  squares: [
    { x: 4, y: 0, y2: 1, on: "enter", event: "guards" },
    { x: 10, y: 1, on: "enter", event: "notice" },
    { x: 2, y: 4, on: "enter", event: "fountain" },
    { x: 14, y: 3, on: "search", event: "chest" },
    { x: 1, y: 9, on: "enter", event: "trap" },
    { x: 9, y: 14, on: "enter", event: "voice" },
    { x: 7, y: 3, on: "enter", event: "armoury" },
    { x: 10, y: 3, on: "enter", event: "store" },
    { x: 11, y: 6, on: "enter", event: "temple" },
    { x: 14, y: 2, on: "enter", event: "hall" },
    { x: 4, y: 10, on: "enter", event: "inn" },
    { x: 8, y: 10, on: "enter", event: "tavern" },
    { x: 1, y: 14, on: "enter", event: "clerk" },
  ],
  // The Slums' street figures: 1 in 14 at each step, 4 more in 14 while searching. [FAQ 6]
  random: { chance: 1, searching: 4, outOf: 14, event: "wanderers", counter: "wandered", quota: 5 },
};
