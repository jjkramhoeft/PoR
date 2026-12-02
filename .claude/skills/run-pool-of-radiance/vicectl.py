"""Drive the Pool of Radiance VICE session through VICE's binary monitor.

One client for everything a driven session needs: start VICE, warp on/off,
screen capture (no GUI round trip), save/load snapshots, read memory, type
keys and wait on the emulated screen instead of wall-clock sleeps.

    python vicectl.py start [--snapshot NAME] [--warp]   start VICE (reuses a running one)
    python vicectl.py stop                               quit VICE
    python vicectl.py shot OUT.png                       capture the screen (320x200 picture area)
    python vicectl.py shot OUT.png --border              capture with border (384x272)
    python vicectl.py keys SPACE ESC P "TEXT:HELLO"      press keys (posted to the window, focus untouched)
    python vicectl.py text                               print the text screen; white text wrapped in {}
    python vicectl.py step KEYS... [--wait S] [--shot P] press, run S emulated seconds warped, print screen
    python vicectl.py codewheel [--type]                 print (and type) the code-wheel answer
    python vicectl.py warp on|off
    python vicectl.py save NAME [--note "..."]           snapshot to c64-emulator/snapshots/NAME.vsf
    python vicectl.py load NAME                          restore a snapshot into the running VICE
    python vicectl.py snapshots                          list snapshots with their notes
    python vicectl.py settle [--frames N] [--timeout S]  run (warped) until the screen stops changing
    python vicectl.py run SECONDS                        run SECONDS of emulated time (warped)
    python vicectl.py peek ADDR [LEN]                    hex dump of C64 memory

Keys are pressed by posting window messages to the VICE window, so the user
keeps focus. Waits (run/settle/step) turn warp on and always leave it off, so
key presses happen at normal speed and the C64 keyboard scan sees them.
Warp and the cycle counter use the text monitor (port 6510); everything else
uses the binary monitor (port 6502).
"""
from __future__ import annotations

import argparse
import ctypes
import json
import os
import re
import socket
import struct
import subprocess
import sys
import time
from ctypes import wintypes
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
EMU = ROOT / "c64-emulator"
VICE = EMU / "GTK3VICE-3.9-win64" / "bin" / "x64sc.exe"
CART = "Pool_of_Radiance-EF-[n0].crt"
DISK = "por-saves.d64"
SNAPDIR = EMU / "snapshots"
PORT = 6502
CPU_HZ = 985248  # PAL

# Options that keep normal-speed play faithful (sound on) while making warp fast:
# -soundwarpmode 0 stops SID emulation in warp (warp ran at the same speed as +sound in tests).
TEXT_PORT = 6510
BASE_ARGS = ["-binarymonitor", "-binarymonitoraddress", f"ip4://127.0.0.1:{PORT}",
             "-remotemonitor", "-remotemonitoraddress", f"ip4://127.0.0.1:{TEXT_PORT}",
             "-sound", "-soundwarpmode", "0", "-VICIIfilter", "0"]

# ---------------------------------------------------------------- monitor


class Monitor:
    STX, API = 0x02, 0x02

    def __init__(self, timeout=10.0):
        self.sock = socket.create_connection(("127.0.0.1", PORT), timeout=timeout)
        self.req = 0

    def close(self):
        try:
            self.cmd(0xAA)  # exit monitor = resume
        finally:
            self.sock.close()

    def __enter__(self):
        return self

    def __exit__(self, *a):
        self.close()

    def _recv_exact(self, n):
        buf = b""
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise ConnectionError("VICE closed the monitor connection")
            buf += chunk
        return buf

    def cmd(self, ctype, body=b""):
        self.req += 1
        rid = self.req
        self.sock.sendall(struct.pack("<BBIIB", self.STX, self.API, len(body), rid, ctype) + body)
        while True:
            hdr = self._recv_exact(12)
            _, _, blen, rtype, err, resp_id = struct.unpack("<BBIBBI", hdr)
            data = self._recv_exact(blen)
            if resp_id == rid:
                if err:
                    raise RuntimeError(f"monitor command 0x{ctype:02x} failed, error 0x{err:02x}")
                return rtype, data
            # 0xffffffff = unsolicited event (stopped/resumed/jam); skip

    # -- commands
    BANK_CPU, BANK_RAM, BANK_ROM, BANK_IO = 0, 1, 2, 3

    def mem_get(self, start, end, side_effects=False, bank=0):
        _, d = self.cmd(0x01, struct.pack("<BHHBH", int(side_effects), start, end, 0, bank))
        n = struct.unpack_from("<H", d)[0]
        return d[2:2 + n]

    def resource_set(self, name, value):
        n = name.encode()
        if isinstance(value, int):
            v = struct.pack("<I", value)
            self.cmd(0x52, struct.pack("<BB", 1, len(n)) + n + struct.pack("<B", len(v)) + v)
        else:
            v = str(value).encode()
            self.cmd(0x52, struct.pack("<BB", 0, len(n)) + n + struct.pack("<B", len(v)) + v)

    def resource_get(self, name):
        n = name.encode()
        _, d = self.cmd(0x51, struct.pack("<B", len(n)) + n)
        typ, ln = d[0], d[1]
        val = d[2:2 + ln]
        return struct.unpack("<I", val.ljust(4, b"\0"))[0] if typ == 1 else val.decode()

    def dump(self, path):
        p = str(path).encode()
        self.cmd(0x41, struct.pack("<BBB", 0, 0, len(p)) + p)

    def undump(self, path):
        p = str(path).encode()
        self.cmd(0x42, struct.pack("<B", len(p)) + p)

    def display(self):
        """Return (width, height, inner_x, inner_y, inner_w, inner_h, indexed bytes)."""
        _, d = self.cmd(0x84, struct.pack("<BB", 1, 0))
        flen = struct.unpack_from("<I", d)[0]
        w, h, ox, oy, iw, ih, bpp = struct.unpack_from("<HHHHHHB", d, 4)
        blen = struct.unpack_from("<I", d, 4 + flen)[0]
        buf = d[8 + flen:8 + flen + blen]
        buf = buf.ljust(w * h, b"\0")  # VICE 3.9 sends the buffer 4 bytes short of its stated length
        return w, h, ox, oy, iw, ih, buf

    def palette(self):
        _, d = self.cmd(0x91, struct.pack("<B", 1))
        n = struct.unpack_from("<H", d)[0]
        out, off = [], 2
        for _ in range(n):
            size = d[off]
            out.append(tuple(d[off + 1:off + 4]))
            off += 1 + size
        return out


def connect(wait=0.0):
    deadline = time.time() + wait
    while True:
        try:
            return Monitor()
        except OSError:
            if time.time() >= deadline:
                raise
            time.sleep(0.2)


PROMPT = re.compile(rb"\(C:\$[0-9a-f]{4}\) $")
# Seconds to keep the text-monitor socket open after "x". VICE sometimes answers "x" with a prompt;
# closing with that unread resets the connection, VICE never resumes and stops accepting clients.
# 0.05 s hung VICE within a few hundred calls; 0.3 s (the old value) never did.
X_SETTLE = 0.15
WARP_SPEED = 40.0  # rough warp speed-up, used only to pace polling in run_for


def text_cmd(*commands, timeout=3.0):
    """Run text-monitor commands (connecting pauses VICE; the final 'x' resumes it). Returns output."""
    deadline = time.time() + 2.0
    while True:  # VICE takes a few ms to accept again after the previous client hung up
        try:
            s = socket.create_connection(("127.0.0.1", TEXT_PORT), timeout=timeout)
            break
        except ConnectionRefusedError:
            if time.time() > deadline:
                raise
            time.sleep(0.01)
    out = b""

    def drain(t):
        nonlocal out
        s.settimeout(t)
        try:
            while True:
                chunk = s.recv(65536)
                if not chunk:
                    break
                out += chunk
                if PROMPT.search(out):
                    break
        except OSError:
            pass

    # VICE prints no prompt on connect, so don't wait for one: each command's reply ends with a
    # prompt. After "x" VICE prints nothing, but hanging up at once leaves it stuck in the monitor
    # (it then fails to send to the dead socket), so give it a moment first. Together these used
    # to be 0.5 s + 0.3 s of timeouts per call.
    drain(0.03)  # usually nothing, but sometimes VICE does greet with a prompt: swallow it
    out = b""
    for c in commands:
        s.sendall(c.encode() + b"\n")
        drain(timeout)
    s.sendall(b"x\n")
    drain(X_SETTLE)
    s.close()
    return out.decode(errors="replace")


def set_warp(on):
    text_cmd("warp " + ("on" if on else "off"))


def get_warp():
    return "on" in text_cmd("warp").lower().split("warp")[-1]


def cycles():
    """Total CPU cycles since reset, from the monitor stopwatch."""
    for _ in range(3):  # a late greeting prompt can still end the read early: just ask again
        out = text_cmd("sw")
        m = re.search(r"Stopwatch:\s*(\d+)", out)
        if m:
            return int(m.group(1))
    raise RuntimeError("unexpected stopwatch output: " + out)


# ---------------------------------------------------------------- process


def vice_pid():
    out = subprocess.run(["tasklist", "/FI", "IMAGENAME eq x64sc.exe", "/FO", "CSV", "/NH"],
                         capture_output=True, text=True).stdout
    for line in out.splitlines():
        parts = [p.strip('"') for p in line.split('","')]
        if parts and parts[0].lower().startswith("x64sc"):
            return int(parts[1])
    return None


def start(snapshot=None, warp=False, extra=()):
    pid = vice_pid()
    if pid:
        try:
            connect(2).close()
            print(f"already running, pid {pid}")
            if snapshot:
                load(snapshot)
            return pid
        except OSError:
            sys.exit(f"x64sc pid {pid} runs without the binary monitor; stop it first")
    args = [str(VICE)] + BASE_ARGS + ["-8", DISK, "-cartcrt", CART]
    if warp:
        args.append("-warp")
    args += list(extra)
    p = subprocess.Popen(args, cwd=EMU, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                         creationflags=0x00000008)  # DETACHED_PROCESS
    connect(20).close()
    print(f"started, pid {p.pid}")
    if snapshot:
        load(snapshot)
    return p.pid


def stop():
    pid = vice_pid()
    if pid:
        subprocess.run(["taskkill", "/PID", str(pid), "/F"], capture_output=True)
    print("stopped")


# ---------------------------------------------------------------- screen


def grab(m, border=False):
    from PIL import Image
    w, h, ox, oy, iw, ih, buf = m.display()
    img = Image.frombytes("P", (w, h), buf)
    pal = m.palette()
    flat = [c for rgb in pal for c in rgb]
    img.putpalette(flat + [0] * (768 - len(flat)))
    if border:
        # match the classic 384x272 screenshot: 32 px border left/right, 35/37 top/bottom
        bx, by = max(ox - 32, 0), max(oy - 35, 0)
        img = img.crop((bx, by, bx + 384, by + 272))
    else:
        img = img.crop((ox, oy, ox + 320, oy + 200))
    return img


def shot(path, border=False):
    with connect() as m:
        img = grab(m, border)
    img.convert("RGB").save(path)
    print(os.path.abspath(path))


def frame_sig(m):
    _, _, _, _, _, _, buf = m.display()
    return hash(buf)


def screen_char(c, lower):
    c &= 0x7F  # bit 7 = reverse video
    if c == 0:
        return "@"
    if 1 <= c <= 26:
        return chr(ord("a" if lower else "A") + c - 1)
    if 27 <= c <= 63:
        return "[\\]^_ !\"#$%&'()*+,-./0123456789:;<=>?"[c - 27]
    if 65 <= c <= 90 and lower:
        return chr(ord("A") + c - 65)
    return "."


def text_screen(m, highlight=1):
    """Decode the text screen at the VIC bank / screen base currently in use.

    Characters drawn in colour `highlight` (white = the game's menu cursor) are wrapped in {}."""
    io = Monitor.BANK_IO
    cia2 = m.mem_get(0xDD00, 0xDD00, bank=io)[0]
    d018 = m.mem_get(0xD018, 0xD018, bank=io)[0]
    bank = (3 - (cia2 & 3)) * 0x4000
    base = bank + (d018 >> 4) * 0x400
    lower = bool(d018 & 0x02)
    raw = m.mem_get(base, base + 999, bank=Monitor.BANK_RAM)
    col = m.mem_get(0xD800, 0xD800 + 999, bank=io)
    lines = []
    for r in range(25):
        out, inside = "", False
        for k in range(r * 40, r * 40 + 40):
            ch = screen_char(raw[k], lower)
            hl = (col[k] & 0x0F) == highlight and ch != " "
            if hl and not inside:
                out += "{"; inside = True
            elif not hl and inside and ch != " ":
                body = out.rstrip()
                out = body + "}" + " " * (len(out) - len(body) - 1); inside = False
            out += ch
        if inside:
            out = out.rstrip() + "}"
        lines.append(out.rstrip())
    return "\n".join(lines)


# ---------------------------------------------------------------- timing


def run_for(seconds, warp=True):
    """Let the emulator run `seconds` of emulated time, measured by the CPU cycle counter."""
    # One monitor call reads the clock and turns warp on; then sleep for about as long as the
    # remaining cycles should take in warp (~40x) before checking again. Few calls = few pauses.
    out = text_cmd("sw", "warp on") if warp else text_cmd("sw")
    m = re.search(r"Stopwatch:\s*(\d+)", out)
    target = (int(m.group(1)) if m else cycles()) + int(seconds * CPU_HZ)
    speed = WARP_SPEED if warp else 1.0
    # Each sleep is capped and the whole wait has a wall-clock limit: a cycle count that reads
    # back low (stopwatch reset, odd reply) once made a script sleep for hours.
    wall_end = time.time() + seconds / speed * 4 + seconds + 5
    try:
        while time.time() < wall_end:
            now = cycles()
            if now >= target:
                break
            time.sleep(min(0.5, max(0.02, (target - now) / CPU_HZ / speed)))
    finally:
        if warp:
            set_warp(False)


def settle(stable_frames=25, timeout=60.0, warp=True, poll=0.04):
    """Run (warped) until the screen has not changed for ~stable_frames polls. Returns seconds spent."""
    t0 = time.time()
    if warp:
        set_warp(True)
    with connect() as m:
        last = frame_sig(m)
    same = 0
    try:
        while time.time() - t0 < timeout:
            time.sleep(poll)
            with connect() as m:
                sig = frame_sig(m)
            if sig == last:
                same += 1
                if same >= stable_frames:
                    break
            else:
                same, last = 0, sig
    finally:
        if warp:
            set_warp(False)
    return time.time() - t0


# ---------------------------------------------------------------- keys (posted window messages)

user32 = ctypes.WinDLL("user32", use_last_error=True)
WM_KEYDOWN, WM_KEYUP = 0x0100, 0x0101
VK = {"SPACE": 0x20, "ENTER": 0x0D, "RETURN": 0x0D, "ESC": 0x1B, "TAB": 0x09, "UP": 0x26, "DOWN": 0x28,
      "LEFT": 0x25, "RIGHT": 0x27, "PGUP": 0x21, "HOME": 0x24, "DEL": 0x08, "BACKSPACE": 0x08,
      "PLUS": 0xBB, "MINUS": 0xBD, "COMMA": 0xBC, "PERIOD": 0xBE, "F1": 0x70, "F3": 0x72, "F5": 0x74,
      "F7": 0x76, "SHIFT": 0x10}


def vice_hwnds(pid):
    found = []
    PROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)

    def cb(h, _):
        p = wintypes.DWORD()
        user32.GetWindowThreadProcessId(h, ctypes.byref(p))
        if p.value == pid and user32.IsWindowVisible(h):
            found.append(h)
        return True

    user32.EnumWindows(PROC(cb), 0)
    return found


def main_hwnd():
    pid = vice_pid()
    if not pid:
        sys.exit("VICE is not running")
    hs = vice_hwnds(pid)
    buf = ctypes.create_unicode_buffer(256)
    for h in hs:
        user32.GetWindowTextW(h, buf, 256)
        if "VICE" in buf.value and "monitor" not in buf.value.lower():
            return h
    if hs:
        return hs[0]
    sys.exit("no VICE window")


def post_key(hwnd, vk, down):
    scan = user32.MapVirtualKeyW(vk, 0)
    ext = 1 << 24 if vk in (0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28, 0x2D, 0x2E) else 0
    lp = 1 | (scan << 16) | ext
    if not down:
        lp |= (1 << 30) | (1 << 31)
    user32.PostMessageW(hwnd, WM_KEYDOWN if down else WM_KEYUP, vk, lp)


def tokens_to_vks(tokens):
    out = []
    for t in tokens:
        if t.upper().startswith("TEXT:"):
            for ch in t[5:]:
                out.append(("SPACE" if ch == " " else ch.upper(), VK["SPACE"] if ch == " " else ord(ch.upper())))
            continue
        u = t.upper()
        if u in VK:
            out.append((u, VK[u]))
        elif len(u) == 1 and (u.isalnum()):
            out.append((u, ord(u)))
        else:
            raise SystemExit(f"unknown key token: {t}")
    return out


def press(tokens, hold=0.12, gap=0.15):
    """Post key down/up pairs at normal speed.

    Assumes warp is off (run_for/settle always leave it off). It deliberately makes no monitor
    call: a key posted while the monitor has VICE paused is seen by the UI but never by the C64."""
    hwnd = main_hwnd()
    time.sleep(0.05)  # let VICE finish resuming from any monitor call just before
    for name, vk in tokens_to_vks(tokens):
        post_key(hwnd, vk, True)
        time.sleep(hold)
        post_key(hwnd, vk, False)
        time.sleep(gap)
    print("pressed:", " ".join(tokens))


# ---------------------------------------------------------------- snapshots


def snap_index():
    f = SNAPDIR / "index.json"
    return json.loads(f.read_text()) if f.exists() else {}


def save(name, note=""):
    SNAPDIR.mkdir(exist_ok=True)
    path = SNAPDIR / f"{name}.vsf"
    with connect() as m:
        m.dump(path)
        img = grab(m)
    img.convert("RGB").save(SNAPDIR / f"{name}.png")
    idx = snap_index()
    idx[name] = {"note": note, "saved": time.strftime("%Y-%m-%d %H:%M")}
    (SNAPDIR / "index.json").write_text(json.dumps(idx, indent=2))
    print(path)


def load(name):
    path = Path(name) if name.endswith(".vsf") else SNAPDIR / f"{name}.vsf"
    if not path.exists():
        sys.exit(f"no snapshot {path}")
    with connect() as m:
        m.undump(path)
    print("loaded", path.name)


# ---------------------------------------------------------------- code wheel

# Copy-protection routine at $11DF (C64 EasyFlash build): $1376 = word 0..11, $1377 = path 0..2
# (0 dots, 1 dots/dashes, 2 dashes). Words are the 12 readable wheel words at $1039, 7 bytes apart.
# The Nostalgia crack neutered the compare at $12D9, so any word passes; this gives the real answer.
CODE_WORDS = ["BEWARE", "COPPER", "DRAGON", "EFREET", "FRIEND", "JUNGLE",
              "KNIGHT", "NOTNOW", "TEMPLE", "VULCAN", "WYVERN", "ZOMBIE"]


def codewheel_answer():
    with connect() as m:
        w, p = m.mem_get(0x1376, 0x1377)
    if w > 11 or p > 2:
        sys.exit("no code wheel challenge in memory")
    return CODE_WORDS[w]


# ---------------------------------------------------------------- cli


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("start"); s.add_argument("--snapshot"); s.add_argument("--warp", action="store_true")
    s.add_argument("--minimized", action="store_true")
    sub.add_parser("stop")
    s = sub.add_parser("shot"); s.add_argument("out"); s.add_argument("--border", action="store_true")
    s = sub.add_parser("keys"); s.add_argument("keys", nargs="+"); s.add_argument("--hold", type=float, default=0.12)
    sub.add_parser("text")
    s = sub.add_parser("warp"); s.add_argument("state", choices=["on", "off"])
    s = sub.add_parser("save"); s.add_argument("name"); s.add_argument("--note", default="")
    s = sub.add_parser("load"); s.add_argument("name")
    sub.add_parser("snapshots")
    s = sub.add_parser("settle"); s.add_argument("--frames", type=int, default=25)
    s.add_argument("--timeout", type=float, default=60)
    s = sub.add_parser("run"); s.add_argument("seconds", type=float)
    s = sub.add_parser("peek"); s.add_argument("addr"); s.add_argument("length", nargs="?", default="16")
    s = sub.add_parser("step"); s.add_argument("keys", nargs="*"); s.add_argument("--wait", type=float, default=3)
    s.add_argument("--shot"); s.add_argument("--hold", type=float, default=0.12)
    s = sub.add_parser("codewheel"); s.add_argument("--type", action="store_true")
    a = ap.parse_args()

    if a.cmd == "start":
        start(a.snapshot, a.warp, ["-minimized"] if a.minimized else [])
    elif a.cmd == "stop":
        stop()
    elif a.cmd == "shot":
        shot(a.out, a.border)
    elif a.cmd == "keys":
        press(a.keys, hold=a.hold)
    elif a.cmd == "text":
        with connect() as m:
            print(text_screen(m))
    elif a.cmd == "warp":
        set_warp(a.state == "on")
        print("warp", a.state)
    elif a.cmd == "save":
        save(a.name, a.note)
    elif a.cmd == "load":
        load(a.name)
    elif a.cmd == "snapshots":
        for k, v in snap_index().items():
            print(f"{k:28} {v['saved']}  {v['note']}")
    elif a.cmd == "settle":
        print(f"settled after {settle(a.frames, a.timeout):.1f}s wall")
    elif a.cmd == "run":
        t = time.time(); run_for(a.seconds); print(f"ran {a.seconds}s emulated in {time.time()-t:.1f}s wall")
    elif a.cmd == "step":
        if a.keys:
            press(a.keys, hold=a.hold)
        if a.wait > 0:
            run_for(a.wait)
        if a.shot:
            shot(a.shot)
        with connect() as m:
            print(text_screen(m))
    elif a.cmd == "codewheel":
        word = codewheel_answer()
        print(word)
        if a.type:
            press(["TEXT:" + word, "ENTER"])
    elif a.cmd == "peek":
        addr, n = int(a.addr, 0), int(a.length, 0)
        with connect() as m:
            d = m.mem_get(addr, addr + n - 1)
        for i in range(0, len(d), 16):
            print(f"{addr+i:04X}: " + " ".join(f"{b:02X}" for b in d[i:i+16]))


if __name__ == "__main__":
    main()
