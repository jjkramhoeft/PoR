---
name: run-pool-of-radiance
description: Start the C64 Pool of Radiance cartridge in the VICE emulator in this project, drive it with key presses, read and capture its screen, and jump between saved states. Use when asked to run, play, screenshot or observe the original game.
---

# Run Pool of Radiance (C64) in VICE

Everything lives in `c64-emulator/` at the project root:

| File | Role |
|---|---|
| `GTK3VICE-3.9-win64/bin/x64sc.exe` | VICE 3.9, official SourceForge build |
| `Pool_of_Radiance-EF-[n0].crt` | EasyFlash cartridge image (a "Nostalgia" crack, PAL/NTSC) |
| `por-saves.d64` | save disk, attached as drive 8; holds the six test characters |
| `snapshots/` | VICE save states (`.vsf`), a PNG of each, and `index.json` with a note per state |
| `play-pool-of-radiance.cmd` | launcher for a person to play, sound on |

Scripts beside this file (run them with plain `python`, not `python -I`: they need the user's Pillow install):

| Script | Does |
|---|---|
| `vicectl.py` | start/stop VICE, warp, cycle-timed waits, screen text, screenshots, snapshots, key presses, code-wheel answer |
| `por_party.py` | create characters with distinct portraits and combat icons; pick menu items by name (`choose`, `choose_bar`) |
| `looks/` | reference crops of the 14 portrait heads and 12 bodies, used by `por_party.py` to pick parts by picture |
| `por_roll.py` | roll throwaway characters and log their sheets (scores, hit points, gold, AC, THAC0) to a file, saving none |
| `por_map.py` | print the current area's 16x16 wall map from RAM |
| `por_walk.py` | walk the party to a cell (BFS over walls and doors, bashes locked doors) |
| `por_play.py` | play helpers for long runs, each step under a watchdog (below): `goto` (walk, clicking through messages), `go` (walk; stops at encounter prompts so the odds can be judged; fights and loots otherwise), `fight` (casters aim Sleep at the biggest group from the combat table, the rest go QUICK), `loot`, `camp_rest` (memorise and rest), `shop_buy`, `ready`, `memorize`, `current_name`/`hostiles`/`combat_state` (read from memory). `python -m unittest test_por_play` runs its offline tests |

### Watchdog and progress log

Every long step in `por_play.py` runs under a `Watch`: a total time limit and a stall limit on a state (in a fight: the command line, whose turn it is, monster count and hit points, party hit points). When the state stops changing, or the step runs too long, it raises `Stalled` with the state it was stuck in, so nothing presses keys for minutes without progress. In a fight a character whose turn lasts over 20 s goes `QUICK`, and one lasting 60 s stops the fight.

Each step writes time-stamped lines (`HH:MM:SS fight: KAEL casts SLEEP at (25, 10) (8 in area)`) to stdout and to `c64-emulator/progress.log` (not in git). Follow a running step with `Get-Content c64-emulator\progress.log -Wait`.

Run long steps in the foreground with a `timeout` a little above the step's own limit, or in the background with the log followed: never a bare background loop.

Emulator facts (boot chain, keys, memory map, save disk, code wheel) are in `c64-emulator/NOTES.md`. What the game itself does is in `docs/spec/`. Read the notes and the spec file of the part you are about to play before driving the game.

## Pick a launch mode

- **The user wants to play** (or check the sound): run `c64-emulator\play-pool-of-radiance.cmd`. Done when the VICE window is open.
- **You need to see or drive the game**: use `vicectl.py` as below. It talks to VICE's two monitors (binary on 6502, text on 6510), so it never takes keyboard focus from the user.

## Driven session

```
python vicectl.py start                      # reuses a running vicectl-started VICE
python vicectl.py snapshots                  # list save states
python vicectl.py load 07-phlan-on-your-own  # jump straight to a point in the game
python vicectl.py step ENTER --wait 3        # press keys, run 3 emulated s in warp, print the screen
python vicectl.py text                       # print the text screen; white (highlighted) text is in {}
python vicectl.py shot C:\abs\out.png        # 320x200 capture (--border for 384x272)
python vicectl.py save NAME --note "..."     # new save state + PNG + index entry
python vicectl.py codewheel [--type]         # answer of the current code-wheel prompt
python vicectl.py stop
```

1. Start from the nearest snapshot instead of booting. The boot chain is 01 (SSI title) → 02 (credits) → 03 (code wheel) → 04 (empty party menu) → 05 (party of six ready) → 06 (tour start) → 07 (free in Phlan) → 08–11 (City Hall, clerk, commissions, Slums entered) → 11b (goblins at 11,2). 12–14 still hold an older party; `snapshots` lists all of them with notes.
2. After each input, read the result with `text` (fast, exact) and fall back to `shot` + Read only for pictures, the 3-D view or layout questions.
3. Save a snapshot at every new milestone, with a note saying where the party is and what is on screen. Snapshots hold no disk contents; the characters themselves are on `por-saves.d64`.

From Python, `import vicectl as v` gives `v.press([...])`, `v.run_for(seconds)`, `v.settle()`, `v.load(name)`, `v.save(name, note)`, and `with v.connect() as m: v.text_screen(m)` for loops that need several steps per call.

## Making a party

Every character must get its own portrait and combat icon that fit its race, sex and class, so captures of the party screen, the 3-D view and combat tell the characters apart. Never keep the editor defaults: they repeat across characters.

`por_party.py` does this by default. From `PICK RACE` (snapshot 04, then `choose("CREATE NEW CHARACTER")`):

```
python por_party.py "HUMAN:MALE:FIGHTER:LAWFUL GOOD:BRAND:STR" "HUMAN:FEMALE:MAGIC-USER:NEUTRAL GOOD:ILSA:INT"
python por_party.py "DWARF:MALE:FIGHTER:LAWFUL GOOD:GRIM:STR:head=10,body=5,weapon=3,BODY=3"
```

- Without look fields it takes a class/sex default from `DEFAULT_LOOKS`, never reuses a head within one run, gives fighters sword and shield, clerics mace and shield, thieves a short blade and magic-users a robe and wand, and steps the icon body colour once per character.
- To choose by hand, look at `reference/screens/c64/portrait-heads.png`, `portrait-bodies.png` and `icon-weapons.png`: `head=` and `body=` are the numbers on those sheets, `weapon=` and colour fields (`BODY= HAIR= CAP= SHIELD= ARM= LEG= WEAPON=`) are RIGHT steps from the editor's start. Weapon parts loop after 35 and body colours after 7, so the script goes LEFT when that is shorter.
- The portrait part showing after the first press is recognised against `looks/`, then the script presses straight to the target and checks once. A character with looks takes about a minute plus stat re-rolls; `reference/screens/c64/party-sheets.png` shows the current party.
- Pick looks that suit the character: robes for magic-users, armour for fighters and clerics, a light tunic for thieves, a female head for a female character, an old or bearded head for a dwarf.
- Portraits are matched against `looks/`; a printed "no exact match" warning means a part was not found, so check the capture.
- Running a single process for the whole party matters: the no-repeat rule only spans one run. For later additions, pass `head=` explicitly.
- To study the creation screens without changing the save disk, answer `NO` at `SAVE?`: the character is thrown away and the screen returns to `PICK RACE`. A new character does not join the party by itself; use `ADD CHARACTER TO PARTY`.
- Each character is written to the save disk as soon as it is created (`SAVE?` `YES`). To redo a party: `DROP CHARACTER` erases one from the disk with no confirmation (party members only; add a character first to drop it). Back up `por-saves.d64` before dropping.

## Keys

Tokens: letters, digits, `SPACE ENTER ESC TAB UP DOWN LEFT RIGHT PGUP HOME DEL PLUS MINUS COMMA PERIOD F1 F3 F5 F7`, and `TEXT:WORDS` to type a string. PC to C64: Esc = Run/Stop, Tab = Commodore key, Page Up = Restore.

- Menus: cursor keys and `RETURN`; letter hotkeys do nothing. Use `por_party.choose("NAME")` for vertical menus and `choose_bar("WORD")` for the bottom command line: both move one step at a time and check the highlight, because a burst of presses while the game is busy loses some.
- Exploring: in `MOVE` mode `I` forward, `J` left, `K` right, `M` about face.
- Keys are posted to the VICE window as messages, held 120 ms at normal speed. `press` never touches the monitor: a key sent while the monitor has VICE paused reaches the UI but not the C64.

## Speed

- Waits are in emulated time (`run_for` reads the CPU cycle counter) with warp on, so 10 emulated seconds take about 2 s; warp itself runs at 40–50x real time.
- `-soundwarpmode 0` stops SID emulation during warp (same speed as no sound), so sound stays on at normal speed.
- Loading a snapshot replaces the old one to three minutes of boot and party creation.
- Every monitor call pauses VICE briefly: about 0.16 s for a text-monitor call, and any `run_for` up to 5 emulated seconds takes about 0.45 s. `text_cmd` does not wait for a greeting prompt (VICE usually sends none, and a stray one is swallowed), and it keeps the socket open 0.15 s after `x`. VICE sometimes answers `x` with a prompt; closing with that unread resets the connection, VICE never resumes and both monitors stop answering (log: `vice_network_send: internal error`). 0.05 s hung within a few hundred calls; 0.15 s ran 500 calls clean. If it happens: kill x64sc and start again from a snapshot.
- `run_for` reads the clock and turns warp on in one call, then sleeps for about as long as the rest should take in warp before checking, so long waits cost few calls.
- Batch work in one Python process (`import vicectl`) rather than many CLI calls when looping: each CLI call also pays Python start-up.
- Headless capture without input still works: `x64sc -warp -limitcycles <cycles> -exitscreenshot <path>` (about 1,000,000 cycles per emulated second; exit code 1 "cycle limit reached" is normal).

## Playing safely

- Ask the user before starting a fight that is not the point of the task, and before anything that could lose the party.
- A new party has no armour and nothing memorised. Before the Slums: shop for armour, shields and bows, memorise Sleep in camp, rest at the inn, and save a snapshot. See "Surviving the early game" below.
- Don't put a whole level-1 party on `QUICK`; drive the fight (front line on a wall, Sleep on leaders and archers).
- `QUICK` carries over into the next fight, and the computer casts nothing unless magic is switched on. Press Space after `COMBAT` to get the menus back.
- Judge an encounter at its prompt before choosing `COMBAT`: Party Strength sets the size of random groups, so a well-armoured level-1 party meets groups too big for its Sleeps. Reload rather than fight bad odds (the plan in `c64-emulator/playthrough-plan.md`).
- Save a snapshot before every fight. A lost party costs nothing if the state before it is saved.
- Scripted or timed encounters can block a route (goblins at 11,2 in the Slums); idling or turning does not change them. Rerouting or acting first is the way round.
- A script that reloads and retries on surprises should stop after a few tries and report, not improvise a new plan.
- Interrupting a command may not stop a Python script it started: check `Get-Process python` and stop leftovers before anything else touches VICE.
- Don't leave long loops in the background unwatched: two stalled for 10 minutes at 0% CPU. `run_for` now caps each sleep and the whole wait, which was the cause, but give every loop a step limit anyway.

## Gotchas

- `vicectl start` refuses to attach to an x64sc started without its monitors (for example by the play launcher): stop that one first.
- VICE 3.9 has no warp resource; warp goes through the text monitor's `warp on|off`.
- The binary monitor's screen buffer comes back 4 bytes short; `vicectl` pads it.
- The code-wheel check is cracked out: any word is accepted. `codewheel` still gives the real answer.

## Surviving the early game

Enough to keep a level-1 party alive while gathering references. More in `reference/faq/party-and-tactics.md` and in the area's file under `reference/faq/areas/`.

- **Equip first.** New characters have no gear and AC 10. In New Phlan buy armour, shields, melee weapons, and bows with arrows for the fighters. Shops and City Hall are open by day only (00:00 to 14:00).
- **Memorise before leaving.** Magic-users take Sleep. Rest at an inn in the south-west of town: 1 platinum, as long as needed, never interrupted. Resting in the street brings the city guard.
- **Never fight the city guard** and stay out of taverns early (pickpockets and brawls). After a fight with the guard, shops and temples refuse service.
- **In a fight:** a straight line with both ends on walls, best armour in front, casters behind. Sleep stops groups of weak monsters with no save; its range is short, so do not catch your own line. Shoot enemy casters and archers first. Hitting a caster before the spell goes off ruins it.
- **Do not flee with characters down:** anyone left unconscious or dead is lost for good.
- **Slums:** it has 15 random encounters and then none. Leave the trolls and ogres in the old Rope Guild until about level 3. Do not attack the fortune teller.
- **Train when a level is due:** 1,000 gold per level at the class's hall on the north side of town. Only one level is gained per visit: a character with enough experience for two is cut back to 1 point short of the second.
- Healing: the inn is cheaper than the temple for hit points. Only a temple cures poison or raises the dead.

## Where findings go

- What the game does (a rule, a screen layout, a menu, a text): the spec file of its topic in `docs/spec/`, marked `[C64]`.
- A new capture: `reference/screens/c64/`, with a row in its `README.md`.
- An emulator fact (an address, a key, a boot step): `c64-emulator/NOTES.md`.
- A question the session answered: delete it from `docs/open-questions.md`.
