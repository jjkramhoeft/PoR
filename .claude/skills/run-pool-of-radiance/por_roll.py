"""Roll throwaway characters on the C64 and log their sheet at SAVE?, answering NO (nothing saved).

    python por_roll.py OUT.tsv RACE CLASS COUNT [RACE CLASS COUNT ...]
    python por_roll.py rolls.tsv HALF-ELF CLERIC/FIGHTER 20 ELF FIGHTER/MAGIC-USER/THIEF 10
Start from the PICK RACE screen (snapshot 04-party-menu, then RETURN on CREATE NEW CHARACTER).
Appends one line per character to OUT.tsv: race, class, STR INT WIS DEX CON CHR, hit points, gold,
AC and THAC0. Every character is male and takes the first roll. About 15 s each.
"""
import re
import sys

import por_party as p
import vicectl as v


def sheet():
    text = p.screen().replace("{", " ").replace("}", " ")
    out = {}
    for key in ("STR", "INT", "WIS", "DEX", "CON", "CHR"):
        m = re.search(rf"\b{key}\s+(\d+)(\((\d+)\))?", text)
        out[key] = m.group(1) + (f"({m.group(3)})" if m.group(3) else "") if m else "?"
    for key, pat in (("HP", r"HITPOINTS\s+(\d+)"), ("GOLD", r"GOLD\s+(\d+)"), ("AC", r"\bAC\s+(\d+)"),
                     ("THACO", r"THAC.\s+(\d+)")):
        m = re.search(pat, text)
        out[key] = m.group(1) if m else "?"
    out["SAVE"] = "SAVE?" in text
    return out, text


def one(race, cls):
    p.choose(race)
    p.choose("MALE")
    p.choose("KEEP")
    p.choose(cls)
    p.choose("LAWFUL NEUTRAL" if "THIEF" in cls else "LAWFUL GOOD")
    v.press(["TEXT:T", "ENTER"])
    v.run_for(2)
    data, text = sheet()
    if not data["SAVE"]:
        raise SystemExit("not at SAVE?:\n" + text)
    v.press(["DOWN"])
    v.run_for(0.4)
    v.press(["ENTER"])
    v.run_for(2)
    back = p.screen()
    if "PICK RACE" not in back:
        raise SystemExit("not back at PICK RACE:\n" + back)
    return data


if __name__ == "__main__":
    out = sys.argv[1]
    jobs = sys.argv[2:]
    cols = ["STR", "INT", "WIS", "DEX", "CON", "CHR", "HP", "GOLD", "AC", "THACO"]
    with open(out, "a", encoding="ascii") as f:
        for i in range(0, len(jobs), 3):
            race, cls, count = jobs[i], jobs[i + 1], int(jobs[i + 2])
            for _ in range(count):
                d = one(race, cls)
                line = "\t".join([race, cls] + [d[c] for c in cols])
                print(line, flush=True)
                f.write(line + "\n")
                f.flush()
