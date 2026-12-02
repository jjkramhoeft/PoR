"""Play helpers for a long run of the C64 Pool of Radiance in VICE.

    python por_play.py goto X Y      walk to a square, clicking through plain messages
    python por_play.py screen        print the text screen
    python por_play.py turn          print whose turn it is in a fight (from memory)

From Python: `import por_play as pp`.

Every long step (walking, fights, looting, camping) runs under a Watch: a total time limit and
a stall limit. When the game state stops changing, the step raises Stalled with where it was
stuck, instead of pressing keys forever. Progress lines go to stdout and to PROGRESS_LOG with a
time stamp, so a running step can be followed with `Get-Content -Wait`.
"""
import sys
import time
from pathlib import Path

import vicectl as v
import por_party as p
import por_walk as w

PROGRESS_LOG = Path(__file__).resolve().parents[3] / "c64-emulator" / "progress.log"


# ---------------------------------------------------------------- progress and watchdog

def log(msg, label=""):
    line = f"{time.strftime('%H:%M:%S')} {label + ': ' if label else ''}{msg}"
    print(line, flush=True)
    try:
        with PROGRESS_LOG.open("a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


class Stalled(Exception):
    """A step made no progress within its limits; the message says where it stuck."""


class Watch:
    """Total time limit plus a stall limit on a changing state.

    check(state) is called every loop: if state has not changed for `stall` seconds, or the
    step has run `limit` seconds, it raises Stalled."""

    def __init__(self, label, limit=300, stall=45):
        self.label, self.limit, self.stall = label, limit, stall
        self.t0 = self.changed = time.time()
        self.state = None

    def check(self, state):
        now = time.time()
        if state != self.state:
            self.state, self.changed = state, now
        if now - self.t0 > self.limit:
            raise Stalled(f"{self.label}: over {self.limit}s; last state {self.state!r}")
        if now - self.changed > self.stall:
            raise Stalled(f"{self.label}: no change for {self.stall}s; state {self.state!r}")

    def elapsed(self):
        return time.time() - self.t0


# ---------------------------------------------------------------- screen

def screen():
    return p.screen()


def bar():
    return screen().splitlines()[-1]


def words_of(line):
    return line.replace("{", " ").replace("}", " ").split()


def book_rows(t=None):
    """Rows of a full-screen list: (text, highlighted); borders left out."""
    rows = []
    for l in (t or screen()).splitlines()[1:-1]:
        s = l.strip("$").strip()
        if s and not s.startswith("@["):
            # the highlight can cover part of a row ("{SILVER}  5"): drop braces, squeeze spaces
            rows.append((" ".join(s.replace("{", " ").replace("}", " ").split()), "{" in s))
    return rows


def is_treasure(last):
    return "TAKE" in last and "VIEW" in last and "POOL" in last


def is_encounter(last):
    ws = words_of(last)
    return "COMBAT" in ws and ("FLEE" in ws or "WAIT" in ws)


def in_move_mode(last):
    """Combat MOVE mode: the line blinks between the prompt and the menu without a highlight."""
    return "MOVE/ATTACK" in last or ("QUICK" in last and "DONE" in last and "{" not in last)


def wait_change(old_bar_part, timeout=12):
    """Poll until the command line no longer contains `old_bar_part` (or a money list shows)."""
    end = time.time() + timeout
    while time.time() < end:
        t = screen()
        if old_bar_part not in t.splitlines()[-1].replace("{", "").replace("}", "") \
                or "TREASURE AVAILABLE" in t:
            return t
        v.run_for(0.5)
    return screen()


def pick_row(name, startswith=True, limit=25):
    """In a full-screen list with a highlight: move to the row matching `name`, RETURN."""
    for _ in range(limit):
        rows = book_rows()
        names = [r for r, _ in rows]
        tgt = next((i for i, r in enumerate(names) if (r.startswith(name) if startswith else r == name)), None)
        if tgt is None:
            raise Stalled(f"pick_row: {name!r} not in {names}")
        cur = next((i for i, (_, hl) in enumerate(rows) if hl and "LEVEL" not in rows[i][0]), None)
        if cur == tgt:
            v.press(["ENTER"]); v.run_for(1.5)
            return
        v.press(["DOWN" if cur is None or tgt > cur else "UP"]); v.run_for(0.4)
    raise Stalled(f"pick_row: could not reach {name!r}")


shop_pick = pick_row  # old name


# ---------------------------------------------------------------- walking

def ensure_move():
    """Get into MOVE mode from the adventure menu; True if the walk prompt is showing."""
    for _ in range(4):
        last = bar()
        if "I,J,K,M" in last:
            return True
        if "PRESS <RETURN>" in last:
            v.press(["ENTER"]); v.run_for(1.5)
        elif "MOVE" in last and "AREA" in last:
            p.choose_bar("MOVE", wait=1)
        else:
            return False
    return "I,J,K,M" in bar()


def pos():
    f, x, y, _ = w.status()
    return f, x, y


def goto(gx, gy, tries=12, bash=True):
    """Walk to (gx, gy), clicking through plain messages. Returns the screen where it stopped."""
    watch = Watch(f"goto {gx},{gy}", limit=240, stall=60)
    for _ in range(tries):
        if not ensure_move():
            return screen()
        f, x, y = pos()
        watch.check((x, y))
        if (x, y) == (gx, gy):
            return screen()
        try:
            w.walk(gx, gy, bash=bash)
        except SystemExit as e:
            log(str(e), "goto")
            return screen()
        t = screen()
        last = t.splitlines()[-1]
        f, x, y = pos()
        if (x, y) == (gx, gy) and "PRESS <RETURN>" not in last:
            return t
        if "PRESS <RETURN>" in last:
            log(" / ".join(l.strip("$ ") for l in t.splitlines()[17:23] if l.strip("$ ")), "message")
            v.press(["ENTER"]); v.run_for(1.5)
            continue
        if "I,J,K,M" not in last and not ("MOVE" in last and "AREA" in last):
            return t  # a choice the caller must make
    return screen()


# ---------------------------------------------------------------- shops and items

ARMS_PAGE = {"FLAIL": 0, "MACE": 1, "LONG SWORD": 2, "SHORT BOW": 2, "LONG BOW": 2, "10 ARROW": 2,
             "QUARTER STAFF": 2, "LEATHER ARMOR": 2, "BANDED MAIL": 3, "SHIELD": 3, "CHAIN MAIL": 3,
             "SCALE MAIL": 3, "PLATE MAIL": 3, "4 DART": 0, "2 JAVELIN": 1}


def shop_buy(items, pages=ARMS_PAGE):
    """From the shop menu with the buyer highlighted: buy each item (names as listed)."""
    for it in items:
        p.choose_bar("BUY", wait=2)
        for _ in range(pages[it]):
            p.choose_bar("NEXT", wait=1.5)
        p.choose_bar("BUY", wait=1.5)
        pick_row(it)
        pick_row("EXIT")
        p.choose_bar("EXIT", wait=2)


def item_rows():
    rows = []
    for l in screen().splitlines()[4:-1]:
        t = l.strip("$").strip()
        if t and not t.startswith("@["):
            rows.append((t.strip("{}").strip(), t.startswith("{")))
    return rows


def ready(names):
    """In READY mode of the item list: ready the first unready item matching each name."""
    for name in names:
        rows = item_rows()
        tgt = next((i for i, (t, _) in enumerate(rows)
                    if t.startswith("NO") and t[3:].strip().startswith(name)), None)
        if tgt is None:
            log(f"no unready {name}", "ready")
            continue
        for _ in range(20):
            cur = next((i for i, (_, hl) in enumerate(item_rows()) if hl), 0)
            if cur == tgt:
                break
            v.press(["DOWN" if tgt > cur else "UP"]); v.run_for(0.3)
        v.press(["ENTER"]); v.run_for(1.2)


# ---------------------------------------------------------------- spells in camp

ROSTER = ["WREN", "VAREK", "TAVIN", "DORAN", "KAEL", "SELENE"]   # party order on screen
# Spells per character, as passes: the game ends a pick as soon as one class of a multi-class
# character is full, so each class gets its own pass (Varek: magic-user, then cleric).
SPELLS = {"WREN": [["SLEEP"]], "VAREK": [["SLEEP"], ["CURE LIGHT WOUNDS"]], "TAVIN": [["SLEEP"]],
          "DORAN": [["SLEEP"]], "KAEL": [["SLEEP"]], "SELENE": [["CURE LIGHT WOUNDS"] * 3]}


def memorize(spells):
    """From the MAGIC menu of the chosen character: memorise `spells` (repeats allowed), as many
    as fit, then confirm. The game leaves pick mode by itself once the character is full."""
    p.choose_bar("MEMORIZE", wait=2)
    t = screen()
    if "BOOK OF SPELLS" not in t:
        # nothing opened (an unconscious character), or the list of spells already chosen
        if "CHOSEN SPELLS" in t or "MEMORIZED SPELLS" in t:
            p.choose_bar("EXIT", wait=1.5)
        return None
    p.choose_bar("MEMORIZE", wait=1.5)
    for sp in spells:
        if "PICK A SPELL" not in bar():
            break
        if sp not in [r for r, _ in book_rows()]:
            log(f"no spell {sp}", "memorize")
            continue
        try:
            pick_row(sp, startswith=False)
        except Stalled:
            break   # the pick mode closed (character full)
    if "PICK A SPELL" in bar():
        pick_row("EXIT", startswith=False)
    p.choose_bar("EXIT", wait=1.5)
    chosen = screen()
    p.choose_bar("EXIT", wait=1.5)
    if "OKAY" in bar():
        p.choose_bar("OKAY", wait=2)
    return chosen


def camp_rest(spells=SPELLS):
    """From the adventure menu: ENCAMP, memorise for everyone, rest until done, break camp."""
    watch = Watch("camp", limit=400, stall=90)
    if "I,J,K,M" in bar():
        v.press(["ENTER"]); v.run_for(1.5)
    if "ENCAMP:" not in bar() and "MEMORIZE" not in bar():
        p.choose_bar("ENCAMP", wait=2)
    for _ in range(4):
        if "MEMORIZE" in bar():
            break
        wait_change("SET UP", timeout=3)
        if "ENCAMP:" in bar():
            p.choose_bar("MAGIC", wait=2.5)
    for name in ROSTER:
        for _ in range(8):
            if "{" + name + "}" in screen():
                break
            v.press(["DOWN"]); v.run_for(0.4)
        passes = spells.get(name) or []
        if passes and isinstance(passes[0], str):
            passes = [passes]
        for one in passes:
            memorize(one)
            for _ in range(4):  # back to the magic menu
                b = bar()
                watch.check(("memorize", name, b))
                if "MEMORIZE" in b and "CAST" in b:
                    break
                if "ENCAMP:" in b:
                    p.choose_bar("MAGIC", wait=2.5)
                elif "OKAY" in b:
                    p.choose_bar("OKAY", wait=2)
                elif "EXIT" in b:
                    p.choose_bar("EXIT", wait=1.5)
        log(f"{name} memorised", "camp")
    p.choose_bar("REST", wait=2)
    if "INCREASE" in bar():
        p.choose_bar("REST", wait=2)
    while "REST TIME" in screen():
        watch.check(("rest", screen().splitlines()[18]))
        v.run_for(4)
    t = screen()
    log(" / ".join(l.strip("$ ") for l in t.splitlines()[17:23] if l.strip("$ ")) or "rested", "camp")
    for _ in range(4):
        if "AREA" in bar():
            break
        if "EXIT" in bar():
            p.choose_bar("EXIT", wait=2)
    return screen()


# ---------------------------------------------------------------- combat state from memory

DIGIT = {(0, -1): "1", (1, -1): "2", (1, 0): "3", (1, 1): "4", (0, 1): "5", (-1, 1): "6",
         (-1, 0): "7", (-1, -1): "8"}
SLEEP_SAFE = {"WREN", "TAVIN", "DORAN", "KAEL"}   # elves: 90% resistant to sleep


def table_index(name):
    return len(ROSTER) - 1 - ROSTER.index(name)


def read_table():
    with v.connect() as m:
        tab = m.mem_get(0x8300, 0x8AFF, bank=v.Monitor.BANK_RAM)
        posn = m.mem_get(0x8B00, 0x8BFF, bank=v.Monitor.BANK_RAM)
        cur = m.mem_get(0x6B00, 0x6B0F, bank=v.Monitor.BANK_RAM)
    return tab, posn, cur


def decode_name(raw):
    out = ""
    for b in raw:
        b &= 0x7F
        if b == 0:
            break
        if 1 <= b <= 26:
            out += chr(b + 64)        # screen codes
        elif 32 <= b < 96:
            out += chr(b)             # ASCII / PETSCII upper case
        else:
            break
    return out.strip()


def hostiles(tab=None, posn=None):
    """([(n, hp, x, y)] for hostile monsters in play, {n: (x, y)} for the party)."""
    if tab is None:
        tab, posn, _ = read_table()
    out, party = [], {}
    for n in range(56):
        e = tab[n * 0x20:(n + 1) * 0x20]
        if len(e) < 0x20 or e[0] != 1:
            continue
        x, y = posn[n * 4], posn[n * 4 + 1]
        if x == 0xFF:
            continue
        if n < 8:
            party[n] = (x, y)
        elif e[0x0C] & 0x80:
            hp = e[0x19] if e[0x19] < 128 else e[0x19] - 256
            out.append((n, hp, x, y))
    return out, party


def combat_state():
    """A compact, hashable summary of the fight for the watchdog: whose turn, monsters and
    their total hit points, party hit points."""
    tab, posn, cur = read_table()
    mons, party = hostiles(tab, posn)
    php = tuple(tab[n * 0x20 + 0x19] for n in range(6))
    return decode_name(cur), len(mons), sum(hp for _, hp, _, _ in mons), php


def current_name():
    """Whose turn it is, from the working copy of the record at $6B00 (falls back to the screen)."""
    _, _, cur = read_table()
    name = decode_name(cur)
    if name in ROSTER:
        return name
    for l in screen().splitlines()[1:4]:
        t = l[23:].strip("$ ").strip()
        if t in ROSTER:
            return t
    return name or None


def dist(a, b):
    dx, dy = abs(a[0] - b[0]), abs(a[1] - b[1])
    return max(dx, dy) + min(dx, dy) // 2


def best_area(src, mons, rng, radius=1, avoid=()):
    """Centre square within range that covers the most monsters in a (2r+1)^2 square, counting
    each square to avoid (sleep-prone friends) as minus two. Returns (count, centre)."""
    best, bc = 0, None
    for cx in range(src[0] - rng, src[0] + rng + 1):
        for cy in range(src[1] - rng, src[1] + rng + 1):
            if dist(src, (cx, cy)) > rng:
                continue
            c = sum(1 for _, _, x, y in mons if abs(x - cx) <= radius and abs(y - cy) <= radius)
            c -= 2 * sum(1 for a in avoid if abs(a[0] - cx) <= radius and abs(a[1] - cy) <= radius)
            if c > best:
                best, bc = c, (cx, cy)
    return best, bc


# ---------------------------------------------------------------- combat actions

def esc_out(tries=5):
    """Back to the turn menu from MOVE mode (RETURN leaves it, ESC does not) or the aim menu."""
    for _ in range(tries):
        b = bar()
        if in_move_mode(b):
            v.press(["ENTER"]); v.run_for(1.2)
        elif "NEXT PREV" in b or "AIM:" in b:
            try:
                p.choose_bar("EXIT", wait=1.2)
            except (SystemExit, ValueError):
                v.press(["ESC"]); v.run_for(1.2)
        elif "PRESS BUTTON" in b:
            v.press(["ESC"]); v.run_for(1.2)
        else:
            return


def menu_choose(name):
    """Pick `name` on a combat turn menu; False if it is not there or the menu went away."""
    esc_out()
    b = bar()
    if name not in words_of(b):
        return False
    try:
        p.choose_bar(name, wait=1.5)
    except (SystemExit, ValueError):
        return False
    if in_move_mode(bar()) and name != "MOVE":
        esc_out()  # RETURN landed on MOVE: back out, report failure
        return False
    return True


def confirm_yes():
    """`TARGET: YES NO` asks again when friends stand in the area, with NO preselected; answering
    NO still uses up the spell. Move to YES (the command line may not show it lit) and RETURN."""
    for _ in range(3):
        b = bar()
        if "TARGET:" not in b:
            return
        if "{YES}" not in b:
            v.press(["LEFT"]); v.run_for(0.6)
            if "{YES}" not in bar():
                v.press(["LEFT"]); v.run_for(0.6)
        v.press(["ENTER"]); v.run_for(2)


def cast_at(spell, target, src):
    """On a character's turn: CAST `spell` at `target`, aiming MANUAL from `src`. True if cast."""
    if not menu_choose("CAST"):
        log(f"CAST not chosen; bar {bar()!r}", "cast")
        return False
    if "SPELLS" not in bar():
        wait_change(bar(), timeout=3)
    if spell not in [r for r, _ in book_rows()]:
        log(f"{spell} not in memory: {[r for r, _ in book_rows()]}", "cast")
        p.choose_bar("EXIT", wait=1)
        return False
    if "SPELLS:" in bar():
        v.press(["ENTER"]); v.run_for(1.2)          # SPELLS: CAST -> pick mode
    pick_row(spell, startswith=False)
    v.run_for(0.5)
    if "MANUAL" not in bar():
        ok = "SPELL" not in bar()                    # a spell on the caster: cast at once
        if not ok:
            log(f"no aim menu; bar {bar()!r}", "cast")
        return ok
    p.choose_bar("MANUAL", wait=1)
    x, y = src
    while (x, y) != target:
        dx = (target[0] > x) - (target[0] < x)
        dy = (target[1] > y) - (target[1] < y)
        v.press([DIGIT[(dx, dy)]]); v.run_for(0.25)
        x, y = x + dx, y + dy
    v.run_for(0.5)
    b = bar()
    if "PRESS BUTTON TO TARGET" in b:
        v.press(["ENTER"]); v.run_for(2)
        if "TARGET:" in bar():
            confirm_yes()
        return True
    log(f"no target at {target}: {b}", "cast")
    esc_out()
    return False


def end_turn(how="DELAY"):
    """DONE, then DELAY or QUIT. A delayed character comes back at the end of the round, so a
    second wait must be QUIT or the round never ends."""
    if menu_choose("DONE") and how in words_of(bar()):
        p.choose_bar(how, wait=1.2)
        return True
    esc_out()
    return False


# ---------------------------------------------------------------- fights

def fight(casters=None, spell="SLEEP", rng=7, min_hits=2, limit=900, stall=45, turn_limit=20):
    """Drive a fight from the encounter prompt or from inside combat until the treasure screen,
    the adventure menu, or a question. Characters in `casters` (a set, updated in place) cast
    `spell` at the best group in range, or delay while nothing is in range; everyone else goes
    QUICK. Raises Stalled when the fight state stops changing for `stall` seconds or the fight
    runs over `limit`; a character whose turn lasts over `turn_limit` seconds goes QUICK."""
    casters = casters if casters is not None else set()
    watch = Watch("fight", limit, stall)
    slept = set()          # monsters in an earlier Sleep's area: probably asleep
    delayed = set()        # casters who delayed and must not delay again this round
    took_control = False
    turn_name, turn_t0 = None, 0.0
    while True:
        t = screen()
        last = t.splitlines()[-1]
        ws = words_of(last)
        try:
            state = combat_state()
        except Exception:
            state = None
        watch.check((last, state))

        if is_encounter(last):
            p.choose_bar("COMBAT", wait=1)
            if casters:
                v.press(["SPACE"]); v.run_for(0.5)
                took_control = True
            continue
        if casters and not took_control:
            v.press(["SPACE"]); v.run_for(0.5)
            took_control = True
            continue
        if in_move_mode(last) or "AIM:" in last or "NEXT PREV" in last:
            esc_out()
            continue
        if "QUICK" in ws and "{" in last:
            name = current_name()
            if name != turn_name:
                turn_name, turn_t0 = name, time.time()
            overtime = time.time() - turn_t0 > turn_limit
            if time.time() - turn_t0 > 3 * turn_limit:
                raise Stalled(f"fight: {name}'s turn has lasted {3 * turn_limit}s; bar {last!r}")
            if name in casters and not overtime:
                mons, party = hostiles()
                fresh = [m for m in mons if m[0] not in slept]
                src = party.get(table_index(name))
                avoid = [party[table_index(n)] for n in ROSTER
                         if n not in SLEEP_SAFE and table_index(n) in party]
                if src and fresh:
                    hits, c = best_area(src, fresh, rng, avoid=avoid)
                    if hits >= min(min_hits, len(fresh)):
                        log(f"{name} casts {spell} at {c} ({hits} in area)", "fight")
                        if "CAST" not in words_of(bar()):
                            log(f"{name}: no CAST on the menu; drops out of the casters", "fight")
                            casters.discard(name)
                        elif cast_at(spell, c, src):
                            casters.discard(name)
                            slept.update(n for n, _, x, y in fresh
                                         if abs(x - c[0]) <= 1 and abs(y - c[1]) <= 1)
                            continue
                        else:
                            log(f"{name}: cast failed; drops out of the casters", "fight")
                            casters.discard(name)
                    elif name not in delayed and min(dist(src, (x, y)) for _, _, x, y in fresh) > 2:
                        if end_turn("DELAY"):
                            log(f"{name}: DELAY (nothing in range)", "fight")
                            delayed.add(name)
                            continue
                    elif name in delayed:
                        log(f"{name}: waited once already; fights (QUICK)", "fight")
                        casters.discard(name)
            if overtime:
                log(f"{name}: turn over {turn_limit}s, QUICK", "fight")
            menu_choose("QUICK")
            continue
        if "TARGET:" in last:
            confirm_yes()
        elif "CONTINUE BATTLE" in last:
            p.choose_bar("NO", wait=2)
        elif "PRESS" in last:
            if any(k in t for k in ("EXPERIENCE", "HAS WON", "HAS LOST")):
                log(" / ".join(l.strip("$ ") for l in t.splitlines()[9:12] if l.strip("$ ")), "fight")
            v.press(["ENTER"]); v.run_for(2)
        elif is_treasure(last) or ("AREA" in ws and "MOVE" in ws) or "I,J,K,M" in last:
            log(f"fight over after {watch.elapsed():.0f}s", "fight")
            return t
        else:
            v.run_for(1)   # the computer is playing, or a message


fight_smart = fight  # old name


# ---------------------------------------------------------------- treasure

KEEP_WORDS = ("+", "RING", "BRACERS", "SCROLL", "POTION", "WAND", "GAUNTLET", "NECKLACE",
              "CLOAK", "DUST", "BOOK", "MANUAL", "STAFF OF", "ROBE", "HELM", "GIRDLE", "BOOTS",
              "ELIXIR", "OINTMENT", "PHILTER", "KEY", "SYMBOL", "MIRROR", "COMPOSITE")
MONEY = ("COPPER", "SILVER", "ELECTRUM", "GOLD", "PLATINUM", "GEMS", "JEWELRY")


MONEY_ORDER = ("JEWELRY", "GEMS", "PLATINUM", "GOLD", "ELECTRUM", "SILVER", "COPPER")


def weight_left(t=None):
    for r, _ in book_rows(t):
        if r.startswith("WEIGHT LEFT"):
            try:
                return int(r.split(":")[-1])
            except ValueError:
                return 0
    return None


def _money_screen(skip):
    """On the TREASURE AVAILABLE list: take money, most valuable kind first, as much as this
    character can carry. Returns True if anything was taken. Leaves with EXIT."""
    took = False
    for kind in MONEY_ORDER:
        if kind in skip:
            continue
        row = next((r for r, _ in book_rows() if r.split() and r.split()[0] == kind), None)
        if not row:
            continue
        left = weight_left()
        if not left:
            break
        amount = min(int(row.split()[-1]), left)
        pick_row(kind)
        v.press(["TEXT:" + str(amount), "ENTER"]); v.run_for(1.5)
        after = next((r for r, _ in book_rows() if r.split() and r.split()[0] == kind), None)
        if after != row:
            took = True
            log(f"took {amount} {kind.lower()}", "loot")
    pick_row("EXIT", startswith=False)
    return took


def _items_screen(keep):
    """On the item list: take each wanted item until none is left or nothing more fits."""
    taken = []
    for _ in range(20):
        rows = [r for r, _ in book_rows()]
        want = [r for r in rows if r != "EXIT" and any(k in r for k in keep)]
        if not want:
            break
        p.choose_bar("TAKE", wait=1.2)
        pick_row(want[0])
        if "TAKE WHICH" in bar():
            pick_row("EXIT", startswith=False)
        if "ITEMS" in bar() and [r for r, _ in book_rows()] == rows:
            log(f"could not take {want[0]} (pack full?)", "loot")
            break
        taken.append(want[0])
        if "ITEMS" not in bar():
            break  # list closed: nothing left
    if "ITEMS" in bar():
        p.choose_bar("EXIT", wait=1.5)
    return taken


def select_member(name):
    for _ in range(8):
        if "{" + name + "}" in screen():
            return True
        v.press(["DOWN"]); v.run_for(0.5)
    return False


def loot(skip=("COPPER",), keep=KEEP_WORDS, takers=("KAEL", "TAVIN", "DORAN", "WREN", "VAREK", "SELENE")):
    """From the treasure menu (VIEW TAKE POOL SHARE EXIT): each character in `takers` takes
    wanted items, then money (most valuable first), until nothing wanted is left. Then leave."""
    watch = Watch("loot", limit=300, stall=60)
    taken = []
    for name in takers:
        if not is_treasure(bar()):
            break
        select_member(name)
        p.choose_bar("TAKE", wait=1.5)
        t = wait_change("VIEW TAKE")
        last = t.splitlines()[-1]
        watch.check((name, last))
        if "ITEMS" in last and "MONEY" in last:
            p.choose_bar("ITEMS", wait=2.5)
        if "ITEMS:" in bar():
            got = _items_screen(keep)
            taken += [f"{name}: {g}" for g in got]
            if not is_treasure(bar()):
                continue
            p.choose_bar("TAKE", wait=1.5)
            t = wait_change("VIEW TAKE")
            last = t.splitlines()[-1]
        if "MONEY" in last and "TREASURE AVAILABLE" not in t:
            p.choose_bar("MONEY", wait=2.5)
            t = screen()
        if "TREASURE AVAILABLE" in t:
            _money_screen(skip)
        # anything still wanted?
        if "EXIT" in bar() and not is_treasure(bar()):
            p.choose_bar("EXIT", wait=1.5)
    log(f"took {taken}", "loot")
    while True:
        last = bar()
        watch.check(("leave", last))
        if "AREA" in last or "I,J,K,M" in last:
            return taken
        if "LEAVE" in last:
            if "{LEAVE" not in last:
                v.press(["RIGHT"]); v.run_for(0.5)
            v.press(["ENTER"]); v.run_for(2)
        elif "EXIT" in last:
            p.choose_bar("EXIT", wait=2)
        else:
            v.press(["ENTER"]); v.run_for(1.5)


# ---------------------------------------------------------------- walking with fights

def go(gx, gy, casters=None, stop_at_prompt=True, bash=True, max_events=12):
    """Walk to (gx, gy). Stops and returns the screen at an encounter prompt (to judge the
    odds) unless stop_at_prompt is False; fights that start without a prompt are fought with
    `casters`; treasure is looted. Returns the screen where it stopped."""
    for _ in range(max_events):
        t = goto(gx, gy, bash=bash)
        last = t.splitlines()[-1]
        f, x, y = pos()
        if (x, y) == (gx, gy) and ("I,J,K,M" in last or "AREA" in last):
            log(f"arrived {x},{y}", "go")
            return t
        if is_encounter(last):
            log(" / ".join(l.strip("$ ") for l in t.splitlines()[17:23] if l.strip("$ ")), "encounter")
            if stop_at_prompt:
                return t
        if is_encounter(last) or "QUICK" in words_of(last) or in_move_mode(last) \
                or last.lstrip("$").startswith(("[[", "%")):
            t = fight(casters)
            last = t.splitlines()[-1]
        if is_treasure(last):
            loot()
            continue
        if "I,J,K,M" in last or "AREA" in last:
            continue
        return t
    return screen()


if __name__ == "__main__":
    if sys.argv[1] == "goto":
        print(goto(int(sys.argv[2]), int(sys.argv[3])))
    elif sys.argv[1] == "turn":
        print(current_name(), combat_state())
    else:
        print(screen())


def camp_cure(targets, caster="SELENE"):
    """In camp (MAGIC menu or camp menu): `caster` casts Cure Light Wounds on each name in
    `targets`, one cast per entry, as long as cures are held. Returns the roster lines."""
    watch = Watch("cure", limit=200, stall=40)
    if "ENCAMP:" in bar():
        p.choose_bar("MAGIC", wait=2.5)
    for _ in range(8):
        if "{" + caster + "}" in screen():
            break
        v.press(["DOWN"]); v.run_for(0.4)
    p.choose_bar("CAST", wait=2.5)
    if "CAST" in bar() and "EXIT" in bar() and "MEMORIZE" not in bar():
        v.press(["ENTER"]); v.run_for(1.5)        # CAST EXIT -> pick mode
    for name in targets:
        watch.check((name, bar()))
        if "PICK A SPELL" not in bar():
            break
        pick_row("CURE LIGHT WOUNDS", startswith=False)
        if "ON WHOM" not in bar():
            break
        for _ in range(10):
            if "{" + name + "}" in screen():
                break
            v.press(["DOWN"]); v.run_for(0.5)
        v.press(["ENTER"]); v.run_for(3)
        log(f"{caster} cures {name}", "cure")
    if "PICK A SPELL" in bar():
        pick_row("EXIT", startswith=False)
    return [l[17:39] for l in screen().splitlines()[4:10]]
