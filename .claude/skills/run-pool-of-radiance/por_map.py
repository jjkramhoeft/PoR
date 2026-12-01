"""Print the current Pool of Radiance (C64) area map from RAM as ASCII.

Map layout found in the C64 EasyFlash build (16x16 cells, index y*16+x, x east, y south):
    $0400  high nibble = north wall type, low nibble = east wall type
    $0500  high nibble = south wall type, low nibble = west wall type
    $0600  per-cell byte, non-zero on cells with a scripted event (shown as *)
Wall type 0 = open; any other value is a wall / door / building front (the number is printed).
Usage: python por_map.py [--raw]    (VICE must be running with vicectl's monitor)
"""
import sys

import vicectl as v


def read():
    with v.connect() as m:
        r = lambda a: m.mem_get(a, a + 255, bank=v.Monitor.BANK_RAM)
        return r(0x400), r(0x500), r(0x600)


def render(ne, sw, ev, party=None):
    hexd = "0123456789ABCDEF"
    out = ["    " + "".join(f"{x:<4}" for x in range(16))]
    for y in range(16):
        top, mid = "    ", f"{y:>2}  "
        for x in range(16):
            i = y * 16 + x
            n, e, w = ne[i] >> 4, ne[i] & 15, sw[i] & 15
            top += "+" + (hexd[n] * 3 if n else "   ")
            c = "@" if party == (x, y) else ("*" if ev[i] else " ")
            mid += (hexd[w] if w else " ") + " " + c + (hexd[e] if e else " ")
            mid = mid[:-1] + (hexd[e] if e else " ")
        out += [top + "+", mid]
    bottom = "    " + "".join("+" + (hexd[sw[(15 * 16) + x] >> 4] * 3 if sw[240 + x] >> 4 else "   ")
                                 for x in range(16)) + "+"
    return "\n".join(out + [bottom])


if __name__ == "__main__":
    ne, sw, ev = read()
    if "--raw" in sys.argv:
        for name, a in (("$0400", ne), ("$0500", sw), ("$0600", ev)):
            print(name)
            for y in range(16):
                print(" ".join(f"{b:02x}" for b in a[y * 16:(y + 1) * 16]))
    else:
        print(render(ne, sw, ev))
