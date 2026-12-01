"""Walk the party to a map cell in the running Pool of Radiance (C64) session.

    python por_walk.py X Y        BFS over the RAM wall map (see por_map.py), then I/J/K/M keys
The game must be in MOVE mode (bottom line "I,J,K,M, RETURN OR BUTTON"). Stops early and prints
the screen when an event message appears (PRESS <RETURN>) or the party does not move.
"""
import re
import sys
from collections import deque

import vicectl as v
import por_map

DIRS = "NESW"
STEP = {"N": (0, -1), "E": (1, 0), "S": (0, 1), "W": (-1, 0)}
STATUS = re.compile(r"\b([NESW]) +\d+:\d\d +(\d+),(\d+)")


def screen():
    with v.connect() as m:
        return v.text_screen(m)


def status():
    t = screen()
    mt = STATUS.search(t)
    return (mt.group(1), int(mt.group(2)), int(mt.group(3)), t) if mt else (None, None, None, t)


DOORS = None  # $0700 door flags, loaded by walk()


def open_side(ne, sw, x, y, d):
    i = y * 16 + x
    if DOORS is not None and (DOORS[i] >> {"N": 0, "E": 2, "S": 4, "W": 6}[d]) & 3:
        return True  # a door (locked doors may still stop the party)
    return {"N": ne[i] >> 4, "E": ne[i] & 15, "S": sw[i] >> 4, "W": sw[i] & 15}[d] == 0


def path(ne, sw, start, goal):
    prev, q = {start: None}, deque([start])
    while q:
        c = q.popleft()
        if c == goal:
            break
        for d, (dx, dy) in STEP.items():
            n = (c[0] + dx, c[1] + dy)
            if 0 <= n[0] < 16 and 0 <= n[1] < 16 and n not in prev and open_side(ne, sw, *c, d):
                prev[n] = (c, d)
                q.append(n)
    if goal not in prev:
        return None
    steps, c = [], goal
    while prev[c]:
        c, d = prev[c]
        steps.append(d)
    return steps[::-1]


def face(cur, want):
    turn = (DIRS.index(want) - DIRS.index(cur)) % 4
    return {0: [], 1: ["K"], 2: ["K", "K"], 3: ["J"]}[turn]


def walk(gx, gy, bash=True):
    """Walk to (gx, gy). With bash=False, stop at a locked-door prompt instead of bashing it."""
    global DOORS
    ne, sw, _ = por_map.read()
    with v.connect() as m:
        DOORS = m.mem_get(0x700, 0x7FF, bank=v.Monitor.BANK_RAM)
    f, x, y, t = status()
    if f is None:
        sys.exit("no position on screen; is the game in MOVE mode?\n" + t)
    steps = path(ne, sw, (x, y), (gx, gy))
    if steps is None:
        sys.exit(f"no open path from {(x, y)} to {(gx, gy)}")
    print(f"from {f} {x},{y}: {''.join(steps)}")
    for d in steps:
        for k in face(f, d):
            v.press([k]); v.run_for(0.6)
        f = d
        v.press(["I"]); v.run_for(1.2)
        nf, nx, ny, t = status()
        for _ in range(8 if bash else 0):  # locked door: BASH (the highlighted default) until it gives
            if "THE DOOR IS LOCKED" not in t:
                break
            v.press(["ENTER"]); v.run_for(2.5)
            nf, nx, ny, t = status()
        if "PRESS <RETURN>" in t or nf is None or (nx, ny) == (x, y):
            print(f"stopped at {nx},{ny}")
            print(t)
            return
        f, x, y = nf, nx, ny
    print(f"arrived {f} {x},{y}")
    print(screen())


if __name__ == "__main__":
    walk(int(sys.argv[1]), int(sys.argv[2]))
