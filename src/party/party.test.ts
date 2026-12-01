import { describe, expect, it } from "vitest";
import { ICON_HEADS, ICON_WEAPONS, type IconLook, iconSprite } from "../art/icons";
import { PORTRAIT_BODIES, PORTRAIT_HEADS, PORTRAIT_SIZE, portraitSprite } from "../art/portraits";
import { demoParty } from "../demo/party";
import { type KeyValueStorage, LocalStore, MemoryStore, PARTY_MAX, Roster } from "./roster";

function fakeStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe("the roster", () => {
  it("saves a new character without putting it in the party", () => {
    const roster = new Roster();
    const [first] = demoParty();
    roster.keep(first!);
    expect(roster.saved).toHaveLength(1);
    expect(roster.party).toHaveLength(0);
    expect(roster.waiting).toEqual([first]);
    expect(roster.nameTaken("ALDRIC")).toBe(true);
    expect(roster.add(first!)).toBe(true);
    expect(roster.add(first!)).toBe(false);
    expect(roster.waiting).toHaveLength(0);
  });

  it("holds six in the party and keeps removed characters saved", () => {
    const roster = new Roster();
    const seven = [...demoParty(), { ...demoParty()[0]!, name: "GRETA" }];
    seven.forEach((ch) => roster.keep(ch));
    expect(seven.map((ch) => roster.add(ch))).toEqual([true, true, true, true, true, true, false]);
    expect(roster.party).toHaveLength(PARTY_MAX);
    roster.remove(seven[1]!);
    expect(roster.party).toHaveLength(5);
    expect(roster.saved).toHaveLength(7);
    expect(roster.add(seven[6]!)).toBe(true);
  });

  it("erases a dropped character from the party and from storage", () => {
    const store = new MemoryStore();
    const roster = new Roster(store);
    const party = demoParty().slice(0, 2);
    party.forEach((ch) => {
      roster.keep(ch);
      roster.add(ch);
    });
    roster.drop(party[0]!);
    expect(roster.party.map((ch) => ch.name)).toEqual(["BRENNA"]);
    expect(store.load().map((ch) => ch.name)).toEqual(["BRENNA"]);
  });

  it("reads back what it wrote to local storage", () => {
    const storage = fakeStorage();
    const roster = new Roster(new LocalStore(storage));
    demoParty().forEach((ch) => roster.keep(ch));
    roster.saved[0]!.abilities.str = 12;
    roster.persist();
    const again = new Roster(new LocalStore(storage));
    expect(again.saved).toEqual(roster.saved);
    expect(again.saved[0]!.abilities.str).toBe(12);
    expect(again.party).toHaveLength(0);
  });

  it("treats damaged storage as empty and survives a storage that refuses writes", () => {
    const storage = fakeStorage();
    storage.data.set("gold-box.characters", "{not json");
    expect(new LocalStore(storage).load()).toEqual([]);
    storage.data.set("gold-box.characters", JSON.stringify({ version: 1, characters: [{ name: "X" }, 7] }));
    expect(new LocalStore(storage).load()).toEqual([]);
    const full: KeyValueStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    const roster = new Roster(new LocalStore(full));
    expect(() => roster.keep(demoParty()[0]!)).not.toThrow();
    expect(roster.saved).toHaveLength(1);
  });
});

describe("looks", () => {
  const ink = (pixels: Uint8Array) => pixels.reduce((n, p) => n + (p ? 1 : 0), 0);
  const look = (over: Partial<IconLook> = {}): IconLook => ({ ...demoParty()[0]!.icon, weapon: 0, head: 0, size: "large", ...over });

  it("gives the ready-made party six different heads and body colours", () => {
    const party = demoParty();
    expect(new Set(party.map((ch) => ch.portrait.head)).size).toBe(6);
    expect(new Set(party.map((ch) => ch.icon.colours.body)).size).toBe(6);
    expect(party.find((ch) => ch.race === "dwarf")!.icon.size).toBe("small");
  });

  it("draws a different 88x88 picture for every head and every body", () => {
    const heads = PORTRAIT_HEADS.map((_h, head) => portraitSprite({ head, body: 0 }));
    const bodies = PORTRAIT_BODIES.map((_b, body) => portraitSprite({ head: 0, body }));
    for (const sprite of [...heads, ...bodies]) {
      expect(sprite.pixels).toHaveLength(PORTRAIT_SIZE * PORTRAIT_SIZE);
      expect(ink(sprite.pixels)).toBeGreaterThan(1500);
    }
    const distinct = (sprites: { pixels: Uint8Array }[]) => new Set(sprites.map((s) => s.pixels.join(""))).size;
    expect(distinct(heads)).toBe(PORTRAIT_HEADS.length);
    expect(distinct(bodies)).toBe(PORTRAIT_BODIES.length);
    // Stepping past the end of a list wraps round.
    expect(portraitSprite({ head: PORTRAIT_HEADS.length, body: -1 })).toBe(portraitSprite({ head: 0, body: PORTRAIT_BODIES.length - 1 }));
  });

  it("draws every icon part differently, in both poses", () => {
    const key = (l: IconLook, pose: "ready" | "action") => iconSprite(l, pose).pixels.join("");
    for (const pose of ["ready", "action"] as const) {
      expect(new Set(ICON_WEAPONS.map((_w, weapon) => key(look({ weapon }), pose))).size).toBe(ICON_WEAPONS.length);
      expect(new Set(ICON_HEADS.map((_h, head) => key(look({ head }), pose))).size).toBe(ICON_HEADS.length);
    }
    expect(key(look(), "ready")).not.toBe(key(look(), "action"));
    const sprite = iconSprite(look(), "ready");
    expect([sprite.w, sprite.h]).toEqual([24, 24]);
  });

  it("makes a small figure shorter but stands it on the same ground", () => {
    const rows = (l: IconLook) => {
      const s = iconSprite(l, "ready");
      const used = [...Array(24).keys()].filter((y) => s.pixels.subarray(y * 24, y * 24 + 24).some((p) => p !== 0));
      return [used[0], used[used.length - 1]];
    };
    const large = rows(look());
    const small = rows(look({ size: "small" }));
    expect(small[1]).toBe(large[1]);
    expect(small[0]).toBe(large[0]! + 4);
  });
});
