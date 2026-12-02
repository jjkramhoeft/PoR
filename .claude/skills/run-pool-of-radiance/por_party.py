"""Create Pool of Radiance characters in the running VICE session (C64 EasyFlash build).

Run from the "PICK RACE" screen (snapshot 04-party-menu, then RETURN on CREATE NEW CHARACTER).
    python por_party.py "HUMAN:MALE:CLERIC:LAWFUL GOOD:MIRA:WIS" ...
    python por_party.py "HUMAN:FEMALE:MAGIC-USER:NEUTRAL GOOD:ILSA:INT:head=7,body=0,weapon=29,BODY=5"
Each spec is race:gender:class:alignment:name, then optionally a stat to re-roll for (STR INT WIS
DEX CON CHR: re-rolled until it is at least 15, max 40 rolls) and look fields:
    head=N body=N     portrait parts (indices in reference/screens/c64/portrait-heads.png / -bodies.png)
    weapon=N          combat-icon weapon part, RIGHT steps from the start (icon-weapons.png)
    BODY=N HAIR=N ... combat-icon colour steps for WEAPON BODY CAP HAIR SHIELD ARM LEG
Anything left out gets a class-appropriate default, with no head used twice in one run and a
different icon body colour per character, so party screenshots tell the characters apart.
Afterwards the screen is back at PICK RACE.
"""
import sys
from pathlib import Path

import vicectl as v


def screen():
    with v.connect() as m:
        return v.text_screen(m)


def menu_items():
    """Rows of the left-hand menu: (row text without braces, highlighted?)."""
    items = []
    for line in screen().splitlines()[1:-1]:
        inner = line.strip("$").rstrip()
        hl = "{" in inner
        t = inner.replace("{", "").replace("}", "").strip()
        items.append((t, hl))
    return items


def choose(name, wait=1.5):
    """Move the menu cursor onto `name` one step at a time, checking the screen, then RETURN."""
    for _ in range(30):
        items = [(t, hl) for t, hl in menu_items() if t]
        # party rows carry AC/HP columns ("TORG   9 9"): match on the leading name
        names = [name if t.startswith(name + "  ") else t for t, _ in items]
        if name not in names:
            raise SystemExit(f"{name!r} not on screen:\n{screen()}")
        # the menu cursor is the last white row (headers such as "NAME AC HP" are white too)
        cur = max(i for i, (_, hl) in enumerate(items) if hl)
        tgt = names.index(name)
        if cur == tgt:
            break
        v.press(["DOWN" if tgt > cur else "UP"])
        v.run_for(0.3)
    v.press(["ENTER"])
    v.run_for(wait)


def bar_highlight():
    """(highlighted word, all words) of the bottom command bar, e.g. '{MOVE}VIEW AIM ...'."""
    last = screen().splitlines()[-1]
    words = last.replace("{", " ").replace("}", " ").replace(":", ": ").split()
    hl = last[last.find("{") + 1:last.find("}")] if "{" in last else None
    return hl, words


def choose_bar(name, wait=1.5):
    """Select `name` on the bottom command bar with LEFT/RIGHT, checking the highlight each step."""
    for _ in range(12):
        hl, words = bar_highlight()
        for _ in range(6):  # the highlight can be missing from one read (it blinks): read again
            if hl in words:
                break
            v.run_for(0.2)
            hl, words = bar_highlight()
        if name not in words:
            raise SystemExit(f"{name!r} not on the command bar: {words}")
        if hl == name:
            break
        v.press(["RIGHT" if words.index(name) > words.index(hl) else "LEFT"])
        v.run_for(0.3)
    v.press(["ENTER"])
    v.run_for(wait)


def stat(name):
    for line in screen().splitlines():
        t = line.strip("$ ").replace("{", "").replace("}", "")
        if t.startswith(name):
            return int(t.split()[-1])
    return 0


STATS = {"STR": "STRENGTH", "INT": "INTELLIGENCE", "WIS": "WISDOM", "DEX": "DEXTERITY",
         "CON": "CONSTITUTION", "CHR": "CHARISMA"}


# ---------------------------------------------------------------- looks
#
# Portrait: 14 heads and 12 bodies, cycled with RETURN on HEAD / BODY. The cycle starts from a
# default that depends on the character, so parts are picked by matching the screen against the
# reference crops in looks/heads and looks/bodies (contact sheets: reference/screens/c64/portrait-*.png).
# Combat icon: parts and colours are cycled with RIGHT from the starting part (weapon part 0 is
# empty-handed; sheet: reference/screens/c64/icon-weapons.png). Colours are counted from the default too.

LOOKS_DIR = Path(__file__).resolve().parent / "looks"
PORTRAIT_BOX = (216, 8, 312, 96)   # portrait window inside the 320x200 picture
HEAD_ROWS, BODY_ROWS = (0, 36), (60, 88)

# Heads: 0 blond young man, 1 dark-haired bearded man, 2 old white-bearded man, 3 bald white beard,
# 4 dark-haired clean-shaven man, 5 long blond hair woman, 6 short white hair man, 7 red-haired woman,
# 8 blond woman with circlet, 9 white curly-haired woman, 10 helmeted bearded warrior,
# 11 dark bob-haired woman, 12 brown-haired woman with headband, 13 blond man with circlet.
# Bodies: 0 purple robe, 1 bare chest, 2 chain shirt and cape, 3 mail and brown cloak, 4 cyan tunic
# with dagger, 5 plate, 6 green tunic and cloak, 7 plate with sword, 8 dark blue robe with wand,
# 9 leather harness with sword, 10 blue robe, 11 mail with cloak.
# Icon weapons used here: 3 sword and shield, 9 mace and shield, 21 short blade, 26 bow, 29 robe and wand.
DEFAULT_LOOKS = {  # (class, gender) -> candidate (head, body), tried in order until the head is unused
    ("FIGHTER", "MALE"): [(10, 5), (1, 7), (13, 2), (0, 11)],
    ("FIGHTER", "FEMALE"): [(12, 9), (5, 7), (11, 2)],
    ("CLERIC", "MALE"): [(3, 3), (6, 6), (1, 2)],
    ("CLERIC", "FEMALE"): [(9, 10), (8, 6), (11, 3)],
    ("MAGIC-USER", "MALE"): [(2, 8), (6, 0), (4, 10)],
    ("MAGIC-USER", "FEMALE"): [(7, 0), (8, 8), (5, 10)],
    ("THIEF", "MALE"): [(4, 4), (0, 6), (1, 4)],
    ("THIEF", "FEMALE"): [(11, 4), (12, 6), (5, 9)],
}
DEFAULT_WEAPON = {"FIGHTER": 3, "CLERIC": 9, "MAGIC-USER": 29, "THIEF": 21}
ICON_BODY_COLOURS = 7  # body colour choices seen: blue, black, white, red, cyan, purple, green
ICON_WEAPON_PARTS = 35  # weapon parts loop after 35 (measured 2026-12-01), so >17 steps go LEFT
_used_heads, _party_count = set(), [0]


def _portrait():
    from PIL import Image  # noqa: F401  (Pillow is needed for grab)
    with v.connect() as m:
        return v.grab(m).convert("RGB").crop(PORTRAIT_BOX)


def _diff(a, b, rows):
    a, b = a.crop((0, rows[0], a.width, rows[1])), b.crop((0, rows[0], b.width, rows[1]))
    return sum(p != q for p, q in zip(a.getdata(), b.getdata()))


def _refs(part, count):
    from PIL import Image
    folder = LOOKS_DIR / ("heads" if part == "HEAD" else "bodies")
    return [Image.open(folder / f"{i:02d}.png").convert("RGB") for i in range(count)]


def _cycle_to(part, idx, rows, count):
    """Identify the part on screen once, press straight to `idx`, check once.

    Falls back to press-and-compare if the shown part is not recognised or the check fails."""
    refs = _refs(part, count)
    choose_bar(part, wait=1.2)           # the first RETURN already shows the next part
    diffs = [_diff(_portrait(), r, rows) for r in refs]
    cur = diffs.index(min(diffs))
    if diffs[cur] == 0:
        steps = (idx - cur) % count
        for _ in range(steps):
            v.press(["ENTER"], hold=0.1, gap=0.1)
            v.run_for(0.4)
        if steps == 0 or _diff(_portrait(), refs[idx], rows) == 0:
            return
    best = None
    for _ in range(count + 1):
        d = _diff(_portrait(), refs[idx], rows)
        if d == 0:
            return
        best = d if best is None else min(best, d)
        v.press(["ENTER"]); v.run_for(1.2)
    print(f"warning: no exact {part.lower()} {idx} match (closest differed by {best} px)")


def set_portrait(head, body):
    """On the CHANGE: HEAD BODY KEEP screen: pick head and body by reference picture, then KEEP."""
    _cycle_to("HEAD", head, HEAD_ROWS, 14)
    _cycle_to("BODY", body, BODY_ROWS, 12)
    choose_bar("KEEP", wait=5)


def _chooser(steps, count=None):
    """Step a LEFT/RIGHT chooser `steps` places to the right, going left instead when the list
    wraps (`count` known) and that is shorter, then accept."""
    key = "RIGHT"
    if count and steps > count - steps:
        key, steps = "LEFT", count - steps
    for _ in range(steps):
        v.press([key]); v.run_for(0.5)
    v.press(["ENTER"]); v.run_for(1.5)


def set_icon(weapon=0, colours=None):
    """On the ICON: PARTS COLOR SIZE EXIT screen: weapon part and per-part colour steps, then EXIT."""
    if weapon:
        choose_bar("PARTS")
        choose_bar("WEAPON")
        _chooser(weapon, ICON_WEAPON_PARTS)
        choose_bar("EXIT")
    if colours:
        choose_bar("COLOR")
        for part, steps in colours.items():  # parts: WEAPON BODY CAP HAIR SHIELD ARM LEG
            choose_bar(part)
            _chooser(steps, ICON_BODY_COLOURS if part == "BODY" else None)
        choose_bar("EXIT")
    choose_bar("EXIT", wait=5)


def parse_look(cls, gender, fields):
    """Look fields such as head=10 body=5 weapon=3 BODY=2 HAIR=1; fills in class defaults."""
    look = {k: int(val) for k, val in (f.split("=") for f in fields)}
    if "head" not in look or "body" not in look:
        for head, body in DEFAULT_LOOKS.get((cls, gender), [(0, 11)]):
            if head not in _used_heads:
                break
        look.setdefault("head", head)
        look.setdefault("body", body)
    look.setdefault("weapon", DEFAULT_WEAPON.get(cls, 0))
    colours = {k: look.pop(k) for k in list(look) if k.isupper()}
    if not colours:  # give each party member its own icon body colour
        colours = {"BODY": _party_count[0] % ICON_BODY_COLOURS}
    if not colours.get("BODY", 1):
        colours.pop("BODY")
    look["colours"] = colours
    return look


def create(spec):
    """Spec: race:gender:class:alignment:name[:STAT][:look=value ...] (see module docstring)."""
    race, gender, cls, align, name, *rest = spec.split(":")
    want = next((STATS[r] for r in rest if r in STATS), None)
    look = parse_look(cls, gender, [f for r in rest for f in r.split(",") if "=" in f])
    choose(race)
    choose(gender)
    for _ in range(40):
        if not want or stat(want) >= 15:
            break
        choose("ROLL AGAIN", wait=0.5)
    choose("KEEP")
    choose(cls)
    choose(align)
    v.press(["TEXT:" + name, "ENTER"])
    v.run_for(2)
    v.press(["ENTER"])            # SAVE? YES
    v.run_for(6)
    set_portrait(look["head"], look["body"])
    set_icon(look["weapon"], look["colours"])
    _used_heads.add(look["head"])
    _party_count[0] += 1
    print(f"created {name}: head {look['head']} body {look['body']} weapon {look['weapon']} "
          f"colours {look['colours']}")


if __name__ == "__main__":
    for s in sys.argv[1:]:
        create(s)
    print(screen())
