> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

#### 12.6.1 - Executable Overview

All discussion of the executable assumes you are running PC version v1.3.  It very rarely matters which version of v1.3 (original CD version vs. any cracked CD version like the GOG release).

There is no 64KB limit on the amount of executable code anywhere; in Turbo Pascal CS can and does regularly change depending on code branch.

Turbo Pascal uses as a calling convention:\
\* parameters are pushed to the stack left-to-right\
\* consequently, parameters appear on the stack upside-down\
\* callee is responsible for restoring the stack pointer All of these are reversed from the typical C/C++ calling convention.  (This convention makes it impossible for Write/Writeln to work like C's printf at the machine code level.)  One thing that does work like C/C++: stack variables are never automatically set to 0.

Turbo Pascal regularly places data in CS, in both library code and compiled code.  Other compilers are more strict about keeping data out of CS.  (In other words: the typical DOS compiler keeps code in the code segment, and data in the data segment, but Turbo Pascal doesn't adhere to that convention.)

The Turbo Pascal v6 compiler seldom generates the following:\
\* code to push/pop registers to use registers as temporary variables within a compiled function.  Its library machine code often does this, but its compiled code rarely does; SI and BX are often available but unused.\
\* machine code jump tables (SSI implements their own jump tables regularly; it's just the compiler they used that doesn't have that kind of savoir-faire)

The stack size is the Turbo Pascal default 16384 bytes.  SS should never change; a stack of \>64KB is both awkward and colossal by 1980s standards.  DS should be mostly constant; it may change during a library call, or when the programmer explicitly requests it.  ES fluctuates a lot, as is generally the case.

Machine code is arranged by code segment, both by address and by IDA's decimal indexing.

Stated segment addresses are what both the code and IDA say they are, but this will not reflect the actual segments during program execution.

Parameters are passed on the stack unless otherwise specified.

Turbo Pascal is a pass-by-value language, more so than C; an array will not decay to a pointer unless the programmer specifies it.  (It's still not pure pass-by-value, as a File may not be passed by value.)  As pass-by-value is the default, Strings are often passed by value: the compiler reserves stack memory, copies the parameter to the stack, then passes a far pointer to that copy. This maintains pass-by-value semantics, but comes at the cost of large amounts of machine code and execution time spent copying Strings.

Returns on the stack are possible; it is caller's responsibility to handle the stack being unwound, typically by passing the return as parameters to a subsequent function call.

Nested function/procedure declarations are allowed, unlike in C; all unshadowed arguments and variables of the enclosing scope are visible to the nested function/procedure, via shared stack space.  (If this sounds like a combination of convenient, error-prone, and hard-to-analyze, I agree.)

Compiler flags known to have been used by SSI:\
\* {$E+} (8087 emulation) The Gold Box games use some floating-point, and Pool of Radiance was written to run on an 8088, so floating-point emulation is required.  There is a bit of unreferenced 8087 machine code present, which is an artifact of the compiler not being that fine-grained.\
\* {$G-} globally (80286 code generation) Pool of Radiance was written to run on an 8088.\
\* {$I+} while loading the game; often {$I-} thereafter If a disk error happens while setting up the game, an {$I+} fatal error isn't unexpected.  Once gameplay begins, SSI sometimes switches over to {$I-}; the best way for a Turbo Pascal programmer to check if the right virtual disk is present is to try to open then close a file on the desired disk.  If {$I+} were always active, Pool of Radiance would quit to DOS if this check fails.\
\* {$N-} (numeric processing) Pool of Radiance doesn't use \>48-bit floating-point.\
\* {$O+} (overlay code generation) Pool of Radiance has enough code that it swaps code in and out using overlays stored in GAME.OVR.\
\* {$R-} globally (range check function is unreferenced) Constantly range checking would incur a performance penalty.  This is how Constitution outside 3...20 causes strange behavior; if {$R+} were the case, Pool of Radiance would quit to DOS.\
\* {$S-} globally (stack overflow check function is unreferenced) Constantly checking for stack overflow would incur a performance penalty.

Compiler flags unknown:\
\* {$A} (align data) The Turbo Pascal documentation claims that data is either always aligned or never aligned.  It's actually sometimes aligned and sometimes not, so the documentation must be wrong.  Most likely, this is {$A-}, which is what I would have written; {$A+} would improve performance on 80286+ computers while worsening performance on an 8088, and that's the opposite of what SSI was clearly aiming for.  I don't know for certain, though.\
\* {$B} (force full Boolean evaluation) Likely {$B-} (Boolean short-circuiting) globally; having a good reason to desire {$B+} is rare, and is outright not allowed in C.  (C++ can require {$B+} if you are overloading binary boolean operators, which is a flaw in C++ typically fixed by code standards banning that.)

#### 12.6.2 - Executable Code

(Lib) means that the function is part of the Turbo Pascal library, not anything SSI wrote -- in these cases, the machine code IS the source code, more or less. Internal parameters often but do not necessarily match what SSI's programmers would have seen.  This code is optimized for speed, not space or readability.

(Unref) means that IDA Pro believes the function is not referenced.  If a function is referenced only by unreferenced functions, that is considered referenced by IDA Pro; if a function is referenced only via pointer, that is considered unreferenced.

(Unexec) is my own belief of whether a function never actually executes.

(Wrap) means this is a wrapper function (e.g., for trapping division by zero).

Many empty functions below look like initialization functions where no initialization is necessary; they're always at the tail end of a unit.

Turbo Pascal functions and procedures are documented in TPv6LR.

For graphics, SSI rolled their own code directly interacting with hardware; the Graph unit is actually completely absent.  The Graph unit of Turbo Pascal had no Tandy support, which would have been a problem for writing a commercial game in 1988, but even v4 did have EGA and custom font support.

```text
Segment 0000 (IDA segment 0): (uncompressed EXE - add 200 for offset)
Main.  Not actually called "main", unlike C/C++; also not treated as a normal
function.  Main is treated as a normal function in C but not C++; if this were
a C program, main would be called from here.  (Reminder: this code won't
actually be at 0000:0000 during program execution.)
0000 0005 "STING"
0006 0150 Main
          (* Call initializer for most units.  Most are empty functions; the
             ones that are not:
             * Segment 50, System
             * Segment 48, Crt
             * Segment 40, game initialization 1
             * Overlay 1, out of memory handling
           * Call 26B3:002D game initialization 2.
           * Call 18FE:0627 introduction.
           * Call 197F:00FD copy protection, if STING cheat not used.
           * Call 3171:0161 main menu.
           * Call 19B5:32F8 main game loop.)
0151 015F (segment byte alignment)

Segment 00BA (IDA segment 26): (uncompressed EXE - add 1480 for offset)
Commonly used functions.
Begin End
0000 01FA Creature weapon statistic adjustment
          Parameter: Pointer to Creature
          (Modifies creature statistics according to its currently equipped
          weapon.  Accounts for weapon statistics, Strength, Dexterity, magical
          pluses on both weapon and relevant ammunition, and the elven +1 bonus
          to-hit with some weapons.  Does nothing if creature has no equipped
          weapon.)
01FB 0281 Creature armor movement adjustment
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
          (Accounts for magical plus on armor, but does not adjust for anything
          other than armor.)
0282 039F Creature armor adjustment helper
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
          Parameter 3: Pointer to int8[5] armor adjustment
                         0: Dexterity
                         1: shield
                         2: miscellaneous
                         3: Ring of Protection
                         4: body armor or bracers
          Parameter 4: Pointer to Boolean item is magical body armor
          Return at Pointer to int8[5]: armor adjustments for item
          Return at Pointer to Boolean: if body armor with +1 or higher bonus
          (Item may be any equippable item that can affect AC.  Primarily
          mutates the provided armor adjustment array; the only changes
          directly to the creature are for any saving throw bonus adjustment.)
03A0 042C Creature encumbrance movement adjustment
          Parameter: Pointer to creature
          (Modifies creature current movement.)
042D 0433 " Yes  "
0434 043A " No   "
043B 043C "*"
043D 043E " "
043F 0441 "s "
0442 075A Print item String
          Parameter 1: Pointer to Creature (unused)
          Parameter 2: Pointer to Item
          Parameter 3: uint8 column
          Parameter 4: uint8 row
          Parameter 5: Boolean if item is character inventory item
          Parameter 6: Boolean if String should be printed on screen
          (Constructs item String, writes String to Item, then prints it on
          screen if desired.)
075B 075F "Name"
0760 0766 "AC  HP"
0767 08EC Display party
          Parameter: Pointer to character to highlight
          (Uses the below two procedures.  Clears the rows used, plus the row
          below the last row.  Highlighted character is not necessarily the
          current character.)
08ED 08EE "-"
08EF 0972 Print Armor Class
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 column
          Parameter 3: uint8 row
          (Printed in bright green.  Caller is expected to adjust for string
          length.)
0973 09C8 Print hit points
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 column
          Parameter 3: uint8 row
          Parameter 4: Boolean hot pink flag
          (Printed in hot pink if requested, else yellow if injured or bright
          green if not.  Caller is expected to adjust for string length.)
09C9 09CA " "
09CB 09D4 "Hitpoints"
09D5 09D7 "AC"
09D8 09E2 "(Helpless)"
09E3 0B72 Combat print creature information
          Parameter: Pointer to Creature
          (Prints creature name, hit points, AC, equipped weapon if any,
          status, and helplessness.)
0B73 0BB7 Determine if creature is helpless
          Parameter: Pointer to Creature
          Return in AL: Boolean helplessness
          (Creature is helpless if it has any of effects 31, 51, 52, or 53.)
0BB8 1036 Recalculate creature statistics
          Parameter: Pointer to Creature
          (Resets and recalculates the following:
           * Equipment pointers
           * Encumbrance, corrected for Bag of Holding
           * Strength and Dexterity modifiers for weapon
           * Accuracy and damage from weapon, including any +1 elf bonus
           * Dexterity modifiers for armor
           * Armor bonuses from equipped armor
           * Saving throw bonuses from equipment
           * Movement, corrected for encumbrance and equipped body armor
           * Rear attack armor class.)
1037 1072 Convert uint8 to String
          Parameter 1: Pointer to String
          Parameter 2: uint8
          Return on stack: Pointer to String
1073 10AC Convert uint16 to String
          Parameter 1: Pointer to String
          Parameter 2: uint16
          Return on stack: Pointer to String
10AD 10E5 Convert int32 to String
          Parameter 1: Pointer to String
          Parameter 2: int32
          Return on stack: Pointer to String
10E6 1167 Creature Dexterity armor adjustment
          Parameter: Pointer to Creature
          Return in AL: int8 adjustment
          (In terms of 60-AC, not AC, i.e. a positive adjustment lowers AC.
          Returns 0 for Dexterity above 25.)
1168 11E9 Creature Dexterity reaction/missile adjustment
          Parameter: Pointer to Creature
          Return in AL: int8 adjustment
          (Returns 0 for Dexterity above 25.)
11EA 1281 Creature translated Strength
          Parameter: Pointer to Creature
          Return in AL: Strength mapped to uint8:
            0...18         : as-is
            18(01)...18(50): 19
            18(51)...18(75): 20
            18(76)...18(90): 21
            18(91)...18(99): 22
            18(00)         : 23
            19...25        : add 5 (24...30)
1282 1324 Creature Strength to-hit adjustment
          Parameter: Pointer to Creature
          Return in AL: int8 to-hit adjustment
          (Always returns 0 if the creature's Strength isn't allowed to affect
          to-hit, or if Strength is above 25.)
1325 13AA Creature Strength to-damage adjustment
          Parameter: Pointer to Creature
          Return in AL: int8 to-damage adjustment
          (Always returns 0 if the creature's Strength isn't allowed to affect
          to-damage, or if Strength is above 25.)
13AB 148A Character weight allowance
          Parameter: Pointer to character
          Return in AX: int16 weight allowance
          (As defined in the D&D 1E PHB; the result has to be translated for
          actual use.)
148B 14CD Remove spell from current creature
          Parameter: uint8 spell ID
          (Does nothing if spell not currently memorized.)
14CE 14E1 "Nil Item pointer..."
14E2 1508 "Tried to Lose item & couldn't find it!"
1509 15F6 Remove item from creature inventory
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
15F7 1692 Add item copy to creature inventory
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
          (Does not check if creature inventory is full, responsibility is on
          caller.  As a copy, responsibility for memory management of the
          original is not transferred.)
1693 16EB Print String on bottom line of screen with pause
          Parameter: Pointer to String
16EC 17E2 Print creature name and String in window
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to String
          Parameter 3: uint8 row (only used during combat)
          Parameter 4: Boolean pause after message
          (* If out of combat: a new window is created that is always maximum
             width, with its bottom always the bottom row.  If DS:6DDA is 0, a
             border is included.
           * If in combat: the existing combat message window is used.)
17E3 1812 Clear message from message window
          (Handles both combat and non-combat message window.  Does not erase
          new borders, or restore anything overwritten by the non-combat
          message window.)
1813 1815 "'s"
1816 1891 Display creature name
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 column
          Parameter 3: uint8 row
          Parameter 4: Boolean possessive (if True, appends "'s")
          (Color is bright red for a defeated creature, skyblue for a party
          member or ally, yellow for a hostile creature.)
1A29 1FEA Combat animate moving icon
          Parameter 1: int8 start X-coordinate (0...49)
          Parameter 2: int8 start Y-coordinate (0...24)
          Parameter 3: int8 end X-coordinate (0...49)
          Parameter 4: int8 end Y-coordinate (0...24)
          Parameter 5: unknown uint8
          Parameter 6: unknown uint8
1FEB 2198 Print creature name and String in window with animation and sound
          Parameter 1: Pointer to Creature
          Parameter 2: Boolean 0 for damage, 1 for effect
          Parameter 3: Pointer to String
          (Not for weapon damage.  Suppresses animation and sound if not in
          combat.)
2199 2207 Check if creature has effect
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 effect ID
          Parameter 3: Pointer to Effect
          Return in AL: Boolean if found
          Return at Pointer to Effect: first found (nil if none found)
2208 2227 Set of status conditions where creature should be in play
2228 2325 Inflict damage
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 damage
          (Handles damage and any status changes; no UI update.)
2326 2335 "is fully healed"
2336 2349 "is partially healed"
234A 23B6 Print hit point restoration message
          Parameter: Pointer to Creature
23B7 23DA Reverse hostility flag
          Parameter: Pointer to Creature
          Return in AL: Boolean reverse hostility flag
23DB 2432 Count teams
          (Goes through creature list, setting DS:6814 to number of friendly
          creatures and DS:6815 to number of hostile creatures.)
2433 255A Count potential targets
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 range
          Return in AL: uint8 count of potential targets
          (Only considers opposing creatures.  Also adjusts DS:671A, and
          DS:6DE5 array.)
255B 2636 Calculate distance to other creature
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to other Creature
          Return in AL: uint8 distance
2637 267C End creature actions this combat round
          Parameter: Pointer to Creature
          Return in AL: Boolean True
          (Initiative, spell being cast, the guarding flag, and movement are
          all set to 0.)
267D 2685 "Guarding"
2686 26C1 Creature guard
          Parameter: Pointer to Creature
          Return in AL: Boolean True
          (Ends creature actions this combat round, sets guarding flag, and
          prints "Guarding".)
26C2 2728 Get caster level
          Parameter: uint8 spell ID
          Return in AL: uint8 caster level
          (* If spell is from a scroll, returns 6.
           * If spell is from any other item, returns 12.
           * If spell is being cast by a creature, returns the cleric or
             magic-user level of creature.)
2729 2729 ""
272A 27D3 Draw noncombat windows
          Parameter: Boolean draw 3D/picture inset
          (Clears all of the screen except for the bottom line, then draws the
          three standard noncombat windows: 3D/picture view in top left,
          party view in top right, message window on bottom.  Also draws border
          around 3D/picture view if specified.)
27D4 27D4 ""
27D5 27D8 "PIC"
27D9 28F1 Display noncombat interface
          (Draws noncombat windows; displays graphics in upper-left window if
          there is one; displays party and prints miscellaneous noncombat
          information in upper-right window if there is one.)
28F2 28F3 "0"
28F4 28F5 ","
28F6 28F7 " "
28F8 28F9 ":"
28FA 2902 " camping"
2903 290A " search"
290B 2B5D Print miscellaneous noncombat interface information
          (Prints coordinates, time, facing, and whether the party is camping
          or searching on the bottom of the upper-right party window.)
2B5E 2B86 Display wilderness noncombat interface
2B87 2B87 ""
2B88 2C18 Display combat interface
2C19 2C1E " Exit"
2C1F 2C3E Set of valid selection char codes (Return, Escape, "E", "S")
2C3F 2C40 " "
2C41 2C47 "Select"
2C48 2E02 Select character
          Parameter 1: Pointer to query String
          Parameter 2: Boolean flag to add Exit to horizontal menu
          Parameter 3: Pointer to Pointer to character
          Return at Pointer: Pointer to selected character (nil if none)
          (Only for selecting characters.  Does not set character to current
          character.)
2E03 2E45 Does creature have ranged weapon equipped
          Return in AL: Boolean
          (Thrown weapons count as ranged.)
2E46 2E9A Does creature have throwable weapon equipped
          Return in AL: Boolean
2E8B 2F56 Find damaging ranged weapon
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Pointer to Item
          Return in AL: False if not found, True if found
          Return in Pointer: Pointer to damaging ranged weapon
          (Returns arrows with bow, bolts with crossbow, and primary weapon
          if it is thrown; with True in all those cases.  Return True and nil
          with a Sling, False and nil with a pure melee weapon.)
309E 30A2 Empty function
30A3 30AF (segment byte alignment)
```

Segment 03DA (IDA segment 32): (uncompressed EXE - add 4680 for offset) Nothing here; probably something planned but not implemented. Begin End 0000 0004 Empty function 0005 000F (segment byte alignment)

Segment 03ED (IDA segment 36): (uncompressed EXE - add 47B0 for offset) Nothing here; probably something planned but not implemented. Begin End 0000 0004 Empty function 0005 000F (segment byte alignment)

```text
Segment 03F1 (IDA segment 38): (uncompressed EXE - add 4927 for offset)
Begin End
0000 0136 Draw border around window
          Parameter 1: int8 upper left char column of enclosed space
          Parameter 2: int8 upper left char row of enclosed space
          Parameter 3: int8 lower right char column of enclosed space
          Parameter 4: int8 lower right char row of enclosed space
          Parameter 5: uint8 corner
          (Corner is the 8x8 symbol number, minus 276, then divided by 2.
          The vertical symbol follows it; the horizontal symbol follows that.
          The area within the border is not cleared.)
0137 02E7 Clear rectangle on screen
          Parameter 1: int8 upper left char column
          Parameter 2: int8 upper left char row
          Parameter 3: int8 lower right char column
          Parameter 4: int8 lower right char row
          (Almost but not quite identical to 0709:0DD3.)
02E8 0366 Clear window, draw border, and print title
          Parameter 1: int8 upper left char column
          Parameter 2: int8 upper left char row
          Parameter 3: int8 lower right char column
          Parameter 4: int8 lower right char row
          Parameter 5: uint8 corner
          Parameter 6: uint8 color (0...15)
          Parameter 7: Pointer to title String
          (Clears a rectangular area, then draws a border around the
          perimeter, where corner is as in 03F1:0000.  If a title is specified,
          it is printed centered on the top row in the given color.)
0367 036B Empty function
036C 036F (segment byte alignment)

Segment 042B (IDA segment 40): (uncompressed EXE - add 4B90 for offset)
Begin End
0000 0008 "GAME.OVR"
0009 0011 "pool.cfg"
0012 002D "Please insert startup disk."
002E 0036 "POOL.CFG"
0037 004E "Unable to find POOL.CFG"
004F 0078 "Not enough memory to run game.  You need "
0079 0085 " more bytes."
0086 00A3 "Overlay error, program abort!"
00A4 038F Game initialization 1
          (* Initialize GAME.OVR.
           * Disable CheckBreak.
           * Reserve 100,352 bytes for the overlay buffer.
           * Load POOL.CFG.
           * Initialize graphics and sound.)

Segment 0464 (IDA segment 41): (uncompressed EXE - add 4F20 for offset)
Begin End
0000 007A Find transparency color in chunk of raw image data
          Parameter 1: uint8 transparency color in raw image data
          Parameter 2: 4-byte array (8 pixels) of raw image data
          Return in AL: uint8 with bits set if pixel is transparent
007B 00CE Transform EGA color to CGA color
          Parameter 1: uint8 color (0...15)
          Parameter 2: Pointer to color map
          Return in AL: uint8 color (0...3)
          (The color map is of the format used in an image buffer: 8 bytes,
          representing an array of 16 nibbles.)
00CF 00FE Call INT 10 AH 00 (set video mode)
          Parameter: uint8 value to place in AL
00FF 010B Restore original video mode
          (Called before exiting to DOS.)
010C 0110 ".dax"
0111 02A4 Load image buffer from data archive
          Parameter 1: Pointer to file name (no extension, ".dax" added)
          Parameter 2: uint8 ID of file in data archive
          Parameter 3: Boolean transparency flag
          Parameter 4: uint8 transparency color in raw image data
          Parameter 5: Pointer to image buffer
          Return at Pointer: loaded image buffer
          (If the image buffer pointer is not nil, its previous contents are
          freed.)
02A5 08D3 Copy raw image data to image buffer
          Parameter 1: Pointer to image data
          Parameter 2: uint16 position of raw image data
          Parameter 3: Boolean transparency flag
          Parameter 4: uint8 transparency color in raw image data
          Parameter 5: Pointer to image buffer
          (The conversion is performed as described in Image Buffer Format.)
08D4 0D70 Copy image buffer to view image buffer
          Parameter 1: int8 column in char
          Parameter 2: int8 row in char
          Parameter 3: uint8 id
          Parameter 4: Boolean unknown
          Parameter 5: Pointer to source image buffer
          Parameter 6: Pointer to view image buffer
1951 1B51 Display image buffer, simply
          Parameter 1: int16 upper-left column in char (1 char = 8 pixels)
          Parameter 2: int16 upper-left row in char
          Parameter 3: Pointer to image buffer
          (If there are multiple images, only the first is displayed.
          Any transparent color is displayed as color 0, usually black.)
1B52 1E5B Display view image buffer
248E 2594 Allocate image buffer
          Parameter 1: uint16 height of image in pixels
          Parameter 2: uint16 width of image in char (1 char = 8 pixels)
          Parameter 3: uint8 image count
          Parameter 4: Boolean whether to allocate space for transparency
          Parameter 5: Pointer to Pointer
          Return at Pointer: Pointer to image buffer
2595 25F6 Free image buffer
          Parameter: Pointer to image buffer
          Return at Pointer: nil
          (Does nothing if parameter is nil.  Frees both the image buffer and
          any extra transparency space otherwise.)
2A0D 2A49 Set single palette register (by call to INT 10 AX 1000)
          Parameter 1: uint8 value for BL register (palette)
          Parameter 2: uint8 value for BH register (color)
2A4A 2A4E Empty function
2A4F 2A4F (segment byte alignment)

Segment 0709 (IDA segment 42): (uncompressed EXE - add 7970 for offset)
Begin End
0071 009F Setup EGA current page
          Parameter: uint8 page (0...7)
          (Switches the current page and calculates its offset.  Multiple EGA
          pages were apparently planned, then abandoned by SSI; the page is
          always 0.  These functions don't actually calculate the offset of a
          page correctly; an EGA 320x200x16 page isn't 512 bytes, it's 8000.
          That doesn't matter because the page is always 0, but what does
          matter is that many EGA writes are performed twice for no reason.)
00A0 00B6 Setup EGA other page
          Parameter: uint8 page (0...7)
          (As above, but with no call to INT 10 AH 05.)
0171 0176 "8x8d1"
0177 017B ".dax"
017C 01DE Load game font (from 8X8D1.DAX)
01DF 05EA Print char on screen using game font
          Parameter 1: uint8 column (does nothing if >= 40)
          Parameter 2: uint8 row (does nothing if >= 25)
          Parameter 3: uint8 color (0...15)
          Parameter 4: uint8 count (number of times to repeat this char)
          Parameter 5: uint8 char code
          Parameter 6: Boolean isASCII (0 means GB character set)
05EB 0625 Print spaces
          Parameter 1: uint8 column
          Parameter 2: uint8 row
          Parameter 3: uint8 color
          Parameter 4: uint8 count of spaces
0626 06A6 Print String on screen using game font
          Parameter 1: uint8 column (does nothing if >= 40)
          Parameter 2: uint8 row (does nothing if >= 40)
          Parameter 3: uint8 color (0...15)
          Parameter 4: Pointer to String
06A7 0713 Print char in message window (nested procedure of 0768)
0714 074D Find new index on new line in message window (nested procedure of
          0768)
074E 0767 "Press any key to continue"
0768 09E2 Print String in message window with splitting
          Parameter 1: uint8 upper left char column
          Parameter 2: uint8 upper left char row
          Parameter 3: uint8 lower right char column
          Parameter 4: uint8 lower right char row
          Parameter 5: uint8 color (0...15)
          Parameter 6: Boolean clear window first
          Parameter 7: Pointer to String
          (Splits String onto multiple lines if necessary.  If window is not
          large enough, user is asked to press any key to continue, which
          clears the message window and continues the message.  If DS:4A00 is
          set, prints slower than other messages to give time to read.)
09E3 0B65 Input String on bottom line of screen
          Parameter 1: Pointer to input String
          Parameter 2: Pointer to query String
          Parameter 3: uint8 query color (0...15)
          Parameter 4: uint8 maximum length of input String
          Return on stack: Pointer to input String, converted to uppercase
          (The query and input Strings combined must fit on the bottom line of
          the screen.  ASCII codes 64...96 that are not letters will be
          displayed in the GB font but returned as ASCII.  The parser also
          recognizes Backspace, Return, and Escape.)
0B66 0BF4 Input uint16 on bottom line of screen
          Parameter 1: Pointer to query String
          Parameter 2: uint8 query color (0...15)
          Return in AX: uint16
          (Maximum input length is always 6.  Input is retried until it parses
          as a valid uint16.)
0BF5 0C3E Print String on bottom row using game font, then wait for key
          Parameter 1: uint8 color (0...15)
          Parameter 2: Pointer to String
          Return in AL: uint8 char code
0C3F 0CAA Centiseconds elapsed since midnight
          Return in DX:AX: int32 centiseconds
          (Identical to 08AE:0000.)
0CAB 0D11 Clear screen
0D68 0DBD Print String on bottom row with pause
          Parameter 1: Pointer to String
          Parameter 2: uint8 color (0...15)
0DBE 0DD2 Pause, using current Delay
0DD3 0F81 Clear rectangle on screen
          Parameter 1: int8 upper left char column
          Parameter 2: int8 upper left char row
          Parameter 3: int8 lower right char column
          Parameter 4: int8 lower right char row
          (Almost but not quite identical to 03F1:0137.)
0F82 0F86 Empty function
0F87 0F8F (segment byte alignment)

Segment 0802 (IDA segment 43): (uncompressed EXE - add 8900 for offset)
Begin End
0000 001F Free memory for data archive compressed file
          Parameter 1: Pointer to compressed data file
          Parameter 2: uint16 size of compressed data file
0020 003F Allocate memory for data archive compressed file
          Parameter 1: Pointer to compressed data file
          Parameter 2: uint16 size of compressed data file
          Return at Pointer and in DX:AX: pointer to allocated memory
          (Caller is responsible for freeing the allocated memory.)
0040 0104 Print Char on screen using system font
          Parameter 1: uint8 column
          Parameter 2: uint8 row
          Parameter 3: uint8 color (0...15)
          Parameter 4: uint8 count (number of times to repeat this character)
          Parameter 5: uint8 char code
0105 0174 Print String on screen using system font
          Parameter 1: uint8 column
          Parameter 2: uint8 row
          Parameter 3: uint8 color (0...15)
          Parameter 4: Pointer to String
0175 0192 Print solid block characters (system font character 219)
          Parameter 1: uint8 column
          Parameter 2: uint8 row
          Parameter 3: uint8 color (0...15)
          Parameter 4: uint8 count (number of times to repeat solid block)
0193 01EC Print String on bottom row using system font, until key is pressed
          Parameter 1: uint8 color (0...15)
          Parameter 2: far pointer to String
01ED 01F5 "game.ovr"
01F6 0211 "Please insert overlay disk."
0212 025C Ensure GAME.OVR is present
          (Asks user to insert disk if not.)
025D 02EA Open file for reading data
          Parameter 1: Pointer to file name
          Parameter 2: Pointer to appropriate insert disk message
          Parameter 3: Boolean suppress prompt to insert disk
          Parameter 4: Pointer to File
          Return in AL: Boolean file was found
          Return in File: opened untyped File
          (If the file was found, it is opened as untyped data.  If the prompt
          is not suppressed and the file was not found, the player is
          asked to insert a disk until it is found.  There is no IOResult
          checking of the file open operation, only the find file operation.)
02EB 0355 Does file exist
          Parameter: Pointer to filename
          Return in AL: Boolean
          (Returns False if an empty string is passed.  In Turbo Pascal that is
          the console, which always exists, but a special exception is made in
          that case.)
0356 0424 Sanitize String
          Parameter 1: Pointer to destination String
          Parameter 2: Pointer to String to be sanitized
          Parameter 3: Pointer to String to be deleted
          Return on stack: Pointer to destination String
          (Removes occurrences of String to be deleted from String to be
          sanitized.  Has a bug as the index is always advanced even when chars
          are deleted; results in crashes if an improperly sanitized String is
          used as a file name.)
0425 050E Sanitize file name
          Parameter 1: Pointer to destination String
          Parameter 2: Pointer to String with file name to be sanitized
          Return on stack: Pointer to destination String
          (Tries to remove invalid char codes from file name, enforces the 8
          character maximum, and converts all characters to uppercase.)
050F 05CA Decompress compressed data from data archive
          Parameter 1: Pointer to compressed data
          Parameter 2: Pointer to hold decompressed data
          Parameter 3: Pointer to uint16 length of compressed data
          Parameter 4: Pointer to uint16 length of decompressed data
          (All pointers are assumed to be valid, and everything is expected to
          be well-behaved.  Parameter 4 is never used.)
05CB 05CD ":"
05CE 0636 Open data archive
          Parameter 1: Pointer to data archive directory and file name
          Parameter 2: Pointer to data archive file extension
          Parameter 3: Pointer to uint16 size of entire file header
          Parameter 4: Pointer to File 1
          Parameter 5: Pointer to File 2
          Return in AL: Boolean file successfully opened
          Return at both Pointers to File: opened File
          (The compressed file is opened; both File pointers are for the same
          file.  File 1 position is moved to beginning of its data; File 2
          position starts at the third byte.)
0637 070B Close data archive
          Parameter 1: Pointer to data archive File 1
          Parameter 2: Pointer to data archive File 2
070C 0715 "tempsize "
0716 0949 Load data from data archive
          Parameter 1: Pointer to file name
          Parameter 2: Pointer to file extension (always ".DAX" in practice)
          Parameter 3: uint8 ID of file in archive
          Parameter 4: Pointer to uint16 size of data read
          Parameter 5: Pointer to data
          Return at Pointer to uint16: 0 if error, bytes read otherwise
          Return at Pointer to data: nil if error, Pointer to data otherwise
          (Typically asks user to insert disk if the archive cannot be found.
          Finds compressed data, allocates memory for caller, and decompresses
          data there.  Caller is responsible for freeing the decompressed data
          memory.)
094A 095C Set new floppy disk number
          Parameter: uint8 new disk number
095D 0967 Restore old floppy disk number
0968 096C Empty function
096D 096F (segment byte alignment)

Segment 0899 (IDA segment 44): (uncompressed EXE - add 9270 for offset)
Keyboard functions.
0000 0032 Quit to DOS
0033 0052 Set of POOL.CFG sound settings to remember
0053 0058 "STING"
0059 0103 Read keystroke (waits for input if necessary)
          Return in AL: uint8 char code
          (* Traps Ctrl-S, which stops any currently playing sound and changes
             the sound setting.
           * Traps Ctri-D, which with STING toggles hit point debugging.
           * Traps Ctrl-C, which with STING quits to DOS.
           * Returns 0 if any key with an extended scan code is pressed.
           * Empties keyboard buffer and only returns the last key code
             otherwise.)
0104 0121 Empty keyboard buffer
0122 013B (Wrap) Read keystroke, but do not wait for user
          Return in AL: uint8 char code (as above, but return 0 if no stroke)
013C 0140 Empty function
0141 014F (segment byte alignment)

Segment 08AE (IDA segment 45): (uncompressed EXE - add 93C0)
Sound; SSI didn't use the primitive APIs in Crt (even the very first version of
IBM PC BASIC is easily far superior to Crt for sound).  Much of this looks like
code copied from elsewhere.
0000 006B Centiseconds elapsed since midnight
          Return in DX:AX: int32 centiseconds
          (Identical to 0709:0C3F.)
00DC 017A Play sound effect
          Parameter: int16 sound effect number
            -1 silence
             0 unused
             1 unused
             2 spell other than Lightning Bolt or Fireball
             3 magic damage
             4 magic effect
             5 reduced to 0 HP
             6 ranged weapon attack launched
             7 melee attack hit
             8 lightning bolt
             9 melee attack missed
            10 moving, or CALL $BA03 when GBVM $03DE is 8
            11 fireball, or CALL $BA03 when GBVM $03DE is 10
            12 ranged weapon attack arrives at target
            13 unused
            14 unused
            15 unused
017B 01A4 Initialize sound
          (Only runs once.)
01A5 01D1 Setup sound
          Parameter: uint16 unknown
          (Runs once per sound.)
01D2 01D6 Empty function
01DD 01FE Obfuscated error string (neither error nor address make any sense)
1378 137B Previous INT 08 vector
13EA 1475 (Unref) INT 08 handler
```

Segment 0A31 (IDA segment 46): (uncompressed EXE - add ABF0 for offset) Nothing here; probably something planned but not implemented. 0000 0004 Empty function 0005 000F (segment byte alignment)

```text
Segment 0A32 (IDA segment 47): (uncompressed EXE - add AC00 for offset)
Dos unit (TPv6PG chapter 11).  Does not have an initializer, unlike all other
units I've seen.
Begin End
000B 0044 (Lib) (Turbo Pascal Intr procedure entry)
          Parameter 1: uint8 interrupt to call
          Parameter 2: Pointer to registers
          (Loads registers from pointer and calls the interrupt.)
0045 006B (Lib, Unref) (Turbo Pascal Intr procedure exit)
          Parameter: Pointer to registers
          (Called after the above interrupt call returns.  Stores registers
          from the interrupt call.)
006C 008D (Lib, Unref, Unexec) Get system date (Turbo Pascal GetDate procedure)
          Parameter 1: Pointer to uint16 year
          Parameter 2: Pointer to uint8 month
          Parameter 3: Pointer to uint8 day
          Parameter 4: Pointer to uint8 day of week
          Sets all variables accordingly.
008E 00A1 (Lib, Unref, Unexec) Set system date (Turbo Pascal SetDate procedure)
          Parameter 1: uint16 year
          Parameter 2: uint8 month
          Parameter 3: uint8 day
00A2 00C6 (Lib) Get system time (Turbo Pascal GetTime procedure)
          Parameter 1: Pointer to uint8 hours
          Parameter 2: Pointer to uint8 minutes
          Parameter 3: Pointer to uint8 seconds
          Parameter 4: Pointer to uint8 centiseconds
          Sets all variables accordingly.
          (Each DOS clock cycle advances the time by ~6 centiseconds.)
00C7 00DD (Lib, Unref, Unexec) Set system time (Turbo Pascal SetTime procedure)
          Parameter 1: uint8 hours
          Parameter 2: uint8 minutes
          Parameter 3: uint8 seconds
          Parameter 4: uint8 centiseconds
00DE 00DF (segment byte alignment)

Segment 0A40 (IDA segment 48): (uncompressed EXE - add ACE0 for offset)
Crt unit (TPv6PG chapter 15).
Begin End
0000 002D (Lib) CRT initialization 1
002E 0096 (Lib) CRT initialization 2
0097 00E4 (Lib) Setup video
          Parameter in AL: video mode (for INT 10 AH 00)
012D 0142 (Lib, Unref) INT 1B handler
0143 016A (Lib) Ctrl-Break abort check
016B 017F (Lib, Unref, Unexec) (Turbo Pascal TextMode procedure)
          Parameter: uint16 video mode
0180 01BF (Lib, Unref, Unexec) (Turbo Pascal Window procedure)
          Parameter 1: uint8 upper left char column
          Parameter 2: uint8 upper left char row
          Parameter 3: uint8 lower right char column
          Parameter 4: uint8 lower right char row
01C0 01D9 (Lib, Unref, Unexec) (Turbo Pascal ClrScr procedure)
01DA 01ED (Lib, Unref, Unexec) (Turbo Pascal ClrEol procedure)
01EE 01F2 (Lib, Unref, Unexec) (Turbo Pascal Insline procedure; fallthrough
          to ...)
01F3 0212 (Lib, Unref, Unexec) (Turbo Pascal DelLine procedure)
0213 023E (Lib, Unref, Unexec) (Turbo Pascal GotoXY procedure)
          Parameter 1: uint8 column
          Parameter 2: uint8 row
023F 024A (Lib, Unref, Unexec) (Turbo Pascal WhereX function)
          Return in AL: uint8 column (relative to WindMin)
024B 0256 (Lib, Unref, Unexec) (Turbo Pascal WhereY function)
          Return in AL: uint8 row (relative to WindMin)
0257 0270 (Lib, Unref, Unexec) (Turbo Pascal TextColor procedure)
          Parameter: uint8 foreground color
0271 0288 (Lib, Unref, Unexec) (Turbo Pascal TextBackground procedure)
          Parameter: uint8 background color
0289 028E (Lib, Unref, Unexec) (Turbo Pascal LowVideo procedure)
028F 0294 (Lib, Unref, Unexec) (Turbo Pascal HighVideo procedure)
0295 029B (Lib, Unref, Unexec) (Turbo Pascal NormVideo procedure)
029C 02BC (Lib) (Turbo Pascal Delay procedure)
          Parameter: uint16 duration to delay in milliseconds
02BD 02C8 (Lib) Empty loop
02C9 02F5 (Lib, Unref, Unexec) (Turbo Pascal Sound procedure)
          Parameter: uint16 frequency of tone in hz
          (The PC speaker plays the tone indefinitely.)
02F6 02FC (Lib, Unref, Unexec) (Turbo Pascal NoSound procedure)
02FD 030E (Lib) (Turbo Pascal KeyPressed function)
          Return in AL: Boolean if a key has been pressed
          (Does not remove any char from the keyboard buffer.  Metakeys like
          Shift by themselves do not count.)
030F 0330 (Lib) (Turbo Pascal ReadKey function)
          Return in AL: uint8 char code (0 means call again for extended code)
          (Function most likely to be currently active, as it's the one that
          awaits keyboard input.)
0331 035B (Lib) (Turbo Pascal AssignCrt procedure)
          Parameter: Pointer to console File
035C 0393 (Lib) Assign console File function pointers
          Parameter: Pointer to console File
          Return in AX: 0
          (OpenFunc for a console File.)
0394 0440 (Lib, Unref, Unexec) Input console File read
          Parameter: Pointer to console File
          Return in AX: 0
          (Default way of reading the keyboard, but not used here.)
0441 0471 (Lib, Unref) Output console File write
          Parameter: Pointer to console File
          Return in AX: 0
          (Default way of printing text, but not usually used here.)
0472 0476 (Lib, Unref, Unexec) Dummy console File function
          Parameter: Pointer to console File
          Return in AX: 0
0477 047D (Lib) Print CR + LF to screen (fallthrough to ...)
047E 04D6 (Lib) Print char to screen (using BIOS calls)
          Parameter in AL: uint8 char code
04D7 04F7 (Lib) Scroll screen up
04F8 04FE (Lib) Call INT 10 AH 03 (get cursor position and size)
          Return in CH: start scan line
          Return in CL: end scan line
          Return in DH: row
          Return in DL: column
04FF 0505 (Lib) Call INT 10 AH 02 (set cursor position)
          Parameter in BH: page number (usually 0)
          Parameter in DH: row
          Parameter in DL: column
0506 05A2 (Lib) Print char to screen (using direct memory writes)
          Parameter in AL: uint8 char code
060B 0615 (Lib) Call INT 10
          (Preserves BP, ES, DI, and SI.)
0616 061F (segment byte alignment)

Segment 0AA2 (IDA segment 49): (uncompressed EXE - add B300 for offset)
Overlay unit (TPv6PG chapter 13).  OvrInitEMS doesn't seem to be present.
Initialization is special-cased: it is not automatically called by main and
must be explicitly called by the programmer.
0000 000C (Lib) OvrReadBuf error
          (This is what gets called if OvrReadBuf returns anything not 0.)
000D 0011 (unknown)
0012 00E8 (Lib) (Turbo Pascal OvrInit procedure)
          Parameter: String with overlay filename (passed as value)
00E9 00F4 (Lib) Open overlay file with provided filename
          Parameter 1: uint8 OvrFileMode
          Parameter 2: String with overlay filename
00F5 012F (Lib) Open overlay file from executable directory
          Parameter 1: uint8 OvrFileMode
          Parameter 2: String with overlay filename
          (Called if the first open call above fails.)
0130 0187 (Lib) Open overlay file searching PATH
          Parameter 1: uint8 OvrFileMode
          Parameter 2: String with overlay filename
          (Called if the second open call above fails.)
0188 01A2 (Lib) Open overlay file
01A3 01F1 (Lib) (Turbo Pascal OvrSetBuf procedure)
          Parameter: int32 size of overlay buffer
          (Will be rounded down to the nearest 16 bytes.)
01F2 01FC (Lib) (Turbo Pascal OvrGetBuf procedure)
          Return in DX:AX: int32 size of overlay buffer
01FD 020D (Lib, Unref, Unexec) (Turbo Pascal OvrSetRetry procedure)
          Parameter: int32 size of probation area in bytes
          (Will be rounded down to the nearest 16 bytes.)
020E 0214 (Lib, Unref, Unexec) (Turbo Pascal OvrGetRetry procedure)
          Return in DX:AX: int32 size of probation area in bytes
0215 024D (Lib, Unref, Unexec) (Turbo Pascal OvrClearBuf procedure)
024E 025A (Lib) 20-bit integer division by 16
          Parameter in DX:AX: int32 20-bit integer
          Return in AX: uint16 quotient
025B 0267 (Lib) uint16 multiplication by 16
          Parameter in AX: uint16
          Return in DX:AX: int32 product
0268 026B OvrReadBuf default offset
02E6 0337 (Lib, Unref) INT 3F handler
          (This may be called upon in normal program operation, unlike the
          default INT 3F handler.)
055F 055F (segment byte alignment)

Segment 0AF8 (IDA segment 50): (uncompressed EXE - add B860 for offset)
Turbo Pascal core library (System unit; TPv6PG chapter 10), which should always
be the highest non-overlay code segment.  The compiler is intelligent enough to
leave out many unused core library functions (e.g., Real square root), but not
intelligent enough to exclude all of them (e.g., RNG 8087 code).  Anything used
and documented but not present below is likely inlined (e.g., SizeOf).
Begin End
0000 00A8 (Lib) System initialization
          (Always the first thing called by every Turbo Pascal program.)
00A9 00AD (Lib, Unref, Unexec) Default HeapError function
          Return in AX: 0 (always)
00AE 00D6 (Lib, Unref) INT 24 handler
00D7 00DE (Lib, Unref) INT 3F handler (fallthrough)
          Runtime error 208
          (Default INT 3F handler; triggers if the overlay manager is not
          installed and any other overlay routine gets called.)
00DF 00E1 (Lib, Unref) INT 0 handler (fallthrough)
          Runtime error 200
          (Any untrapped division by 0 error calls here.)
00E2 00E5 (Lib) Abort program execution with runtime error (fallthrough)
          Parameter in AX: runtime error code
00E6 00E8 (Lib, Unref) INT 23 handler (fallthrough to ...)
          Runtime error 255 (undocumented error code)
00E9 01A4 (Lib) Abort execution (Turbo Pascal Halt procedure)
          Parameter in AX: uint16 exit code
01A5 01B2 (Lib) Output runtime error string to DOS console
          Parameter in BX: near pointer to C string in CS
01B3 01BE (Lib) Output runtime error code in decimal to DOS console
          Parameter in AX: runtime error code
01BF 01CC (Lib) Output digit of of runtime error code to DOS console
          Parameter in AL: runtime error code
          Parameter in CL: divisor
01CD 01D3 (Lib) Output hexadecimal value of AX to DOS console (fallthrough)
01D4 01DE (Lib) Output hexadecimal value of AL to DOS console
01DF 01E6 (Lib) Output hexadecimal digit to DOS console (fallthrough to ...)
          Parameter in AL: hexdecimal digit
01E7 01ED (Lib) Output single char to DOS console
          Parameter in AL: uint8 char code
01EE 0200 Array of interrupts to preserve.
0201 020F "Runtime error " C string
0210 0214 " at " C string
0215 0218 "." + CR + LF C string
0219 023E Borland copyright notice (technically not any kind of string)
023F 0253 (Lib) malloc equivalent (Turbo Pascal GetMem procedure)
          Parameter: uint16 size of dynamic variable to allocate
          Return in DX:AX: far pointer to allocated memory
          Runtime error 203 if memory cannot be allocated
0254 026D (Lib) free equivalent (Turbo Pascal FreeMem procedure)
          Parameter 1: Pointer to dynamic variable
          Parameter 2: uint16 size of dynamic variable
          Runtime error 204 if pointer is not valid
          (Unlike C, a Turbo Pascal programmer must track the size of
          dynamically allocated heap data.  As you might expect, this results
          in extra work and bloated code that on the other hand may better
          tolerate programmer error.)
026E 027F (Lib, Unref, Unexec) (Turbo Pascal Mark procedure)
          Parameter: Pointer to Mark
          (Not used by SSI; it's generally not a good idea to combine Mark/
          Release with GetMem/FreeMem in the same program.)
0280 029B (Lib, Unref, Unexec) (Turbo Pascal Release procedure)
          Parameter: Pointer previously assigned by Mark
029C 02B7 (Lib) (Turbo Pascal MemAvail function; fallthrough to ...)
          Return in DX:AX: int32 total free memory
02B8 0307 (Lib) (Turbo Pascal MaxAvail function)
          Return in DX:AX: int32 largest block of free memory
0308 03D2 (Lib) Find allocable block of memory
          Parameter in AX: uint16 count of bytes to allocate
          Return in DX:AX: far pointer to allocated memory
03D3 0431 (Lib) Place freed memory back in pool
04A2 04A8 (Lib) (Turbo Pascal IOResult function, with {$I-} compile flag)
          Return in AX: current value of IOResult, which is then set to 0
04A9 04B6 (Lib) Checks for fatal I/O errors, with {$I+} compile flag
          Runtime error if IOResult is non-zero
04B7 04DE (Lib, Unref, Unexec) Check range
          (With {$R+} compile flag, checks for range out-of-bounds errors.
          Pool of Radiance was globally compiled with {$R-}.)
04DF 04F6 (Lib, Unref, Unexec) Check for stack overflow
          (With {$S+} compile flag, checks for stack overflow.  Pool of
          Radiance was globally compiled with {$S-}.)
04F7 053B (Lib) (Turbo Pascal Assign procedure, text)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to String with file name
053C 0566 (Lib, Unref, Unexec) (Turbo Pascal SetTextBuf procedure)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to buffer
          Parameter 3: (optional) uint16 buffer size
0567 056B (Lib) (Turbo Pascal Reset procedure, text; fallthrough to ...)
          Parameter: Pointer to File
          Return in IOResult: int16 error code
056C 0570 (Lib) (Turbo Pascal Rewrite procedure, text; fallthrough to ...)
          Parameter: Pointer to File
          Return in IOResult: int16 error code
0571 05BC (Lib) (Turbo Pascal Append procedure)
          Parameter: Pointer to File
          Return in IOResult: int16 error code
05BD 05C0 (Lib, Unref, Unexec) (Turbo Pascal Flush procedure; fallthrough to
          ...)
          Parameter: Pointer to File
          Return in IOResult: int16 error code
05C1 05FC (Lib) (Turbo Pascal Close procedure, text)
          Parameter: Pointer to File
          Return in IOResult: int16 error code
05FD 060D (Lib) Call text file device driver
          Parameter at ES:DI: File
          Parameter in BX: function pointer offset in File (10 = OpenFunc,
            14 = InOutFunc, 18 = FlushFunc, 1C = CloseFunc)
          Return in IOResult: int16 error code
          (As descrived in TPv6PG pp. 251...253.)
060E 068F (Lib, Unref) (Turbo Pascal OpenFunc default)
          Parameter: Pointer to text File
          Return in AX: int16 error code
          (TPv6PG p. 252:
           * Gets file handle from DOS API.
           * Sets InOutFunc to 0AF8:063A if read-only, 0AF8:071A if write-only.
           * Sets FlushFunc to 0AF8:073F if stdout, nil otherwise.
           * Sets CloseFunc to 0AF8:075F always.)
0690 06E9 (Lib, Unexec) Move text file position to end
          Parameter at ES:DI: File
          Return in AX: int16 error code
          (Called for a text file that was opened with Append.)
06EA 0719 (Lib, Unref) (Turbo Pascal InOutFunc default, read-only text)
          Parameter at ES:DI: File
          Return in AX: int16 error code
          (TPv6PG p. 253.)
071A 073E (Lib, Unref) (Turbo Pascal InOutFunc default, write-only disk file)
          Parameter at ES:DI: File
          Return in AX: int16 error code
          (TPv6PG p. 253.)
073F 075E (Lib, Unref) (Turbo Pascal InOutFunc default, stdout)
          Parameter at ES:DI: File
          Return in AX: int16 error code
          (TPv6PG p. 253.)
075F 0777 (Lib, Unref) (Turbo Pascal CloseFunc default)
          (TPv6PG p. 253.)
0778 079B (Lib) Load registers for read from text file
          Parameter at ES:DI: File
          Return in BX: File buffer position
          Return in DX: File buffer size
          Return at ES:DI: File buffer
          Return in IOResult: 104 if File not open for input
079C 07B7 (Lib) Read char from text file
          Parameter in BX: File buffer position
          Parameter in DX: File buffer size
          Parameter at ES:DI: File buffer
          Return in AL: uint8 char code (^Z if end of file)
          Return in IOResult: int16 error code
          (Returns next char from buffer if possible.)
07B8 07DB (Lib) Load registers for write to text file
          Parameter at ES:DI: File
          Return in BX: File buffer position
          Return in DX: File buffer size
          Return at ES:DI: File buffer
          Return in IOResult: 105 if File not open for output
07DC 07EA (Lib) Write Char to text file
          Parameter in AL: uint8 char
          Parameter in BX: File buffer position
          Parameter in DX: File buffer size
          Parameter at ES:DI: File buffer
07EB 081B (Lib) Read text file buffer
          Parameter in BX: File buffer position
          Parameter in DX: File buffer size
          Parameter at ES:DI: File buffer
          Return in IOResult: int16 error code
081C 0849 (Lib) (Turbo Pascal Readln procedure)
          Parameter: Pointer to File
          Return in IOResult: int16 error code
          (The compiler put any arguments into a separate function call.)
084A 086D (Lib) Write CRLF to text file
          Parameter: Pointer to File
          Return in IOResult: int16 error code
          (Always calls 087B.  Last call performed by Writeln; there is no
          single function that is Writeln.)
086E 087A (Lib, Wrap) Call FlushFunc for text file
          Parameter: Pointer to File
          Return in IOResult: int16 error code
087B 0897 (Lib) Call FlushFunc for text file
          Parameter at ES:DI: File
          Return in IOResult: int16 error code
0898 08B6 (Lib) (Turbo Pascal Read procedure, text, single char)
          Parameter: Pointer to File
          Return in AL: uint8 char (^Z if end of file)
          Return on stack: Pointer to File
          Return in IOResult: int16 error code
08B7 08E0 (Lib, Unref, Unexec) (Turbo Pascal Write procedure, text, single
          char)
          Parameter 1: Pointer to File
          Parameter 2: uint8 char code
          Parameter 3: int16 width
          Return on stack: Pointer to File
          Return in IOResult: int16 error code
08E1 0918 (Lib) (Turbo Pascal Read procedure, text, String)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to String
          Parameter 3: uint16 maximum count of char to read
          Return at Pointer: String
          Return on stack: Pointer to File
          Return in IOResult: int16 error code
0919 0956 (Lib) (Turbo Pascal Write procedure, text, String)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to String
          Parameter 3: int16 width
          Return on stack: Pointer to File
          Return in IOResult: int16 error code
0957 09AE (Lib, Unref, Unexec) (Turbo Pascal Read procedure, text, int32)
          Parameter: Pointer to File
          Return in DX:AX: int32
          Return on stack: Pointer to File
          Return in IOResult: int16 error code
09AF 09F5 (Lib) (Turbo Pascal Write procedure, text, int32)
          Parameter 1: Pointer to File
          Parameter 2: int32
          Parameter 3: int16 width
          Return on stack: Pointer to File
          Return in IOResult: int16 error code
0A04 0A3E (Lib) (Turbo Pascal Eof function, text)
          Parameter: Pointer to File
          Return in AL: Boolean
          Return in IOResult: int16 error code
0A3F 0A56 (Lib) (Turbo Pascal Move procedure, but with no overlap check)
          Parameter 1: Pointer to source
          Parameter 2: Pointer to destination
          Parameter 3: uint16 number of bytes to copy
          (Like Move, and unlike C memcpy, the source is the first parameter,
          and there is no return of the pointer to the destination.)
0A57 0A5A (Lib, Unref, Unexec) (Turbo Pascal Sqr function, Integer) Square
          int32 (fallthrough to ...)
          Parameter in DX:AX: int32
          Return in DX:AX: int32 square
0A5B 0A75 (Lib) int32 multiplication
          Parameter 1 in DX:AX: int32 multiplicand
          Parameter 2 in BX:CX: int32 multiplier
          Return in DX:AX: int32 product
0A76 0AE3 (Lib) int32 division
          Parameter 1 in DX:AX: int32 dividend
          Parameter 2 in BX:CX: int32 divisor
          Return in DX:AX: int32 quotient
          Return in BX:CX: int32 remainder
          Runtime error 200 if divisor is 0
0AE4 0AEF (Lib, Unref, Unexec) int32 right shift
          Parameter in DX:AX: int32
          Parameter in CL: shift (only lower 5 bits used)
          Return in DX:AX: shifted int32
          (The sign of DX:AX is not checked.)
0AF0 0AFB (Lib, Unref, Unexec) int32 left shift
          Parameter in DX:AX: int32
          Parameter in CL: shift (only lower 5 bits used)
          Return in DX:AX: shifted int32
          (May change the sign of a positive int32.)
0AFC 0B0A (Lib) (Turbo Pascal Abs function, int32)
          Parameter: int32 in DX:AX
          Return in DX:AX: absolute value
0B0B 0B24 (Lib) strcpy equivalent (no length)
          Parameter 1: Pointer to destination String
          Parameter 2: Pointer to source String
          Return on stack: Pointer to destination String
0B25 0B48 (Lib) strncpy equivalent (with length)
          Parameter 1: Pointer to source String
          Parameter 2: Pointer to destination String
          Parameter 3: uint8 maximum count of characters to copy
          (Unlike both C strncpy and the strcpy equivalent, the source is the
          first parameter, and the destination String is not returned.)
0B49 0B56 (Lib, Unref, Unexec) strlen equivalent (Turbo Pascal Length
          function).
          Parameter: Pointer to String
          Return in AL: uint8 length of String
          (I don't know why this exists at all.  This should be, and is,
          inlined; it's very simple in Pascal so long as String length is
          not allowed to exceed 255.)
0B57 0B97 (Lib) (Turbo Pascal Copy function)
          Parameter 1: Pointer to destination String
          Parameter 2: Pointer to source String
          Parameter 3: int16 index of source String to begin with
          Parameter 4: int16 count of characters to copy
          Return on stack: Pointer to destination String
0B98 0BC3 (Lib) strcat equivalent (Turbo Pascal Concat function)
          Parameter 1: Pointer to destination String
          Parameter 2: Pointer to source String
          Return on stack: Pointer to destination String
0BC4 0C0F (Lib, Unref, Unexec) strstr equivalent (Turbo Pascal Pos function)
          Parameter 1: Pointer to substring to search for
          Parameter 2: Pointer to String to be searched
          Return in AL: uint8 index of substring location (0 if none)
0C10 0C3A (Lib) Compare two Strings
          Parameter 1: Pointer to first String
          Parameter 2: Pointer to second String
          Return in FLAGS: comparison result
0C3B 0C4C (Lib) Create String of length 1
          Parameter 1: Pointer to String
          Parameter 2: uint8 char code
          Return on stack: Pointer to String
0C4D 0C67 (Lib, Unref, Unexec) Copy substring of given length
          Parameter 1: Pointer to destination String
          Parameter 2: Pointer to source String
          Parameter 3: uint16 count of characters to copy
          Return on stack: Pointer to destination String
0C68 0CBB (Lib) (Turbo Pascal Insert procedure)
          Parameter 1: Pointer to source String
          Parameter 2: Pointer to destination String
          Parameter 3: uint8 maximum count of characters to copy
          Parameter 4: int16 index of destination String to insert source
0CBC 0D11 (Lib) (Turbo Pascal Delete procedure)
          Parameter 1: Pointer to String
          Parameter 2: int16 index of character to start deleting characters
          Parameter 3: int16 count of characters to delete
0D12 0D3B (Lib) Copy a Set to another Set, padding with 0.
          Parameter 1: Pointer to destination Set
          Parameter 2: Pointer to source Set
          Parameter 3: uint16 with lower 8 bits number of bytes to copy,
                                   upper 8 bits starting index
          Return on stack: Pointer to destination Set
          (Any destination elements that weren't copied will be removed.)
0D3C 0D4A (Lib, Unref, Unexec) Convert existing Set to empty Set
          Parameter: Pointer to Set
          (Set must be full size.)
0D4B 0D6B (Lib, Unref, Unexec) Add element to Set
          Parameter 1: Pointer to Set
          Parameter 2: uint8 element
          Return on stack: Pointer to Set
0D6C 0D9F (Lib, Unref, Unexec) Add range of elements to Set
          Parameter 1: Pointer to Set
          Parameter 2: uint8 start element
          Parameter 3: uint8 end element
          Return on stack: Pointer to Set
          (Does nothing if begin element comes after end element.)
0DA0 0DBF (Lib, Unref, Unexec) Copy specified number of bytes from a Set to
          another Set
          Parameter 1: Pointer to source Set
          Parameter 2: Pointer to destination Set
          Parameter 3: uint16 with lower 8 bits number of bytes to copy,
                                   upper 8 bits starting index
0DC0 0DE0 (Lib) Test if Set contains requested element
          Parameter 1: uint8 element
          Parameter 2: far pointer to Set
          Return in FLAGS: test result
0DE1 0DFC (Lib, Unref, Unexec) Union of two Sets (logical OR)
          Parameter 1: Pointer to destination/augend Set
          Parameter 2: Pointer to addend Set
          Return on stack: Pointer to destination Set
          (Sets must be full size.)
0DFD 0E1A (Lib, Unref, Unexec) Subtract elements in one Set from another Set
          Parameter 1: Pointer to destination/minuend Set
          Parameter 2: Pointer to subtrahend Set
          Return on stack: Pointer to destination Set
          (Sets must be full size.)
0E1B 0E36 (Lib, Unref, Unexec) Intersection of two Sets (logical AND)
          Parameter 1: Pointer to destination Set
          Parameter 2: Pointer to multiplicand Set
          Return on stack: Pointer to destination Set
          (Sets must be full size.)
0E37 0E4D (Lib, Unref, Unexec) Test if two Sets are equal
          Parameter 1: far pointer to Set
          Parameter 2: far pointer to Set
          Return in FLAGS: test result
          (Sets must be full size.)
0E4E 0E6B (Lib, Unref, Unexec) Test if one Set is a subset of another Set
          Parameter 1: far pointer to putative superset Set
          Parameter 2: far pointer to putative subset Set
          Return in FLAGS: test result
          (Sets must be full size.)
0E6C 0E6F (Lib, Unexec) Subtract two Reals (fallthrough to ...)
          Parameter 1 in DX:BX:AX: Real minuend
          Parameter 2 in DI:SI:CX: Real subtrahend
          Return in DX:BX:AX: Real difference
0E70 0F2F (Lib, Unexec) Add two Reals
          Parameter 1 in DX:BX:AX: Real augend
          Parameter 2 in DI:SI:CX: Real addend
          Return in DX:BX:AX: Real sum
0F33 1037 (Lib) Multiply two Reals
          Parameter 1 in DX:BX:AX: Real multiplicand
          Parameter 2 in DI:SI:CX: Real divisor
          Return in DX:BX:AX: Real product
1038 10AE (Lib) Divide two Reals
          Parameter 1 in DX:BX:AX: Real dividend
          Parameter 2 in DI:SI:CX: Real divisor
          Return in DX:BX:AX: Real quotient
10AF 10C5 (Lib, Unexec) Compare two Reals
          Parameter 1 in DX:BX:AX: first Real
          Parameter 2 in DI:SI:CX: second Real
          Return in FLAGS: comparison result
10D9 1117 (Lib) Cast int32 to Real
          Parameter in DX:AX: int32
          Return in DX:BX:AX: Real
1118 1173 (Lib) Cast Real to int32
          Parameter in DX:BX:AX: Real
          Return in DX:AX: int32
1174 1179 (Lib, Unref, Unexec, Wrap) Add two Reals
          Parameter 1 in DX:BX:AX: Real augend
          Parameter 2 in DI:SI:CX: Real addend
          Return in DX:BX:AX: Real sum
          Runtime error 205 if floating-point overflow occurred
117A 117F (Lib, Unref, Unexec, Wrap) Subtract two Reals
          Parameter 1 in DX:BX:AX: Real minuend
          Parameter 2 in DI:SI:CX: Real subtrahend
          Return in DX:BX:AX: Real difference
          Runtime error 205 if floating-point overflow occurred
1180 1185 (Lib, Unref, Unexec) Square Real (fallthrough to ...)
          Parameter in DX:BX:AX: Real
          Return in DX:BX:AX: Real square
1186 118B (Lib, Wrap) Multiply two Reals
          Parameter 1 in DX:BX:AX: Real multiplicand
          Parameter 2 in DI:SI:CX: Real divisor
          Return in DX:BX:AX: Real product
          Runtime error 205 if floating-point overflow occurred
118C 1195 (Lib, Wrap) Divide two Reals
          Parameter 1 in DX:BX:AX: Real dividend
          Parameter 2 in DI:SI:CX: Real divisor
          Return in DX:BX:AX: Real quotient
          Runtime error 200 if divisor is 0
          Runtime error 205 if floating-point overflow occurred
1196 1199 (Lib, Unref, Unexec, Wrap) Compare two Reals
          Parameter 1 in DX:BX:AX: first Real
          Parameter 2 in DI:SI:CX: second Real
          Return in FLAGS: comparison result
119A 119D (Lib, Wrap) Cast int32 to Real
          Parameter in DX:AX: int32
          Return in DX:BX:AX: Real
119E 11A5 (Lib, Wrap) Cast Real to int32 (Turbo Pascal Trunc function)
          Parameter in DX:BX:AX: Real
          Return in DX:AX: int32
          Runtime error 207 if Real is not within int32 range
          (The return is always rounded down.)
11A6 11AD (Lib, Unref, Unexec, Wrap) Cast Real to int32 (Turbo Pascal Round
          function)
          Parameter in DX:BX:AX: Real
          Return in DX:AX: int32
          Runtime error 207 if Real is not within int32 range
          (The return is rounded up if appropriate.)
11AE 11B0 Runtime error 207 (Invalid floating point operation) handler
11B1 11B9 Runtime error 205 (Floating point overflow) handler
11BA 11BF Runtime error 200 (Division by zero) handler
11C0 11D5 (Lib) Generate random integer (Turbo Pascal Random function, Word)
          Parameter: uint16 Range
          Return in AX: uint16 0 <= AX < Range (0 if Range is 0)
          (This is one of the most important functions that determines game
          behavior, so it's worth making clear that this advances the seed
          before, not after, calculating the uint16 to return.  If Range > 0,
          the top 16 bits of the seed are divided by the Range of 1...65535,
          and the remainder is returned, which is 0...65534 at the widest.  Any
          source claiming otherwise is wrong.)
11D6 11F2 (Lib, Unref, Unexec) Generate random Real 0 <= x < 1, without 80387
          coprocessor (Turbo Pascal Random function, no argument)
          Return in DX:BX:AX: pseudorandom Real
          (No digits get discarded here; the less-random lower-order seed bits
          are just less significant in the floating-point representation.
          There seems to be a slight bug in the floating-point normalization,
          but as this never is called, I can't be bothered to investigate
          further.)
11F3 120E (Lib, Unref, Unexec) Generate random Real 0 <= x < 1, with 80387
          coprocessor (Turbo Pascal Random function, no argument)
          Return in DX:BX:AX: pseudorandom Real
120F 1246 (Lib) Advance random seed
          (Turbo Pascal v4 to v7 use a linear congruential generator, with
          m=4294967296, a=134775813, c=1.  This is particularly important to
          optimize, as RNG is a fairly common performance bottleneck on older
          computers.  If you are new to reading machine code, it might be worth
          your time to figure how the code actually is multiplying by 134775813
          -- this isn't how a compiler would normally encode 32-bit integer
          multiplication.)
1247 1253 (Lib) Initialize random seed (Turbo Pascal Randomize procedure)
          (Uses the DOS system clock; there are slightly more than 65536
          possible starting values.  There is no source I know of that
          describes how this happens correctly, even though it's very simple at
          the machine code level.  This is probably because it is difficult to
          precisely express in any language higher-level than assembly.)
1254 12CD (Lib) Convert int32 to string
          Parameter in DX:AX: int32
          Return in ES:DI: string
          Return in CX: string length
12CE 1365 (Lib) Convert string to int32
          Parameter at ES:DI: string
          Return in DX:AX: int32
          Return in DI: index of problem if there is an error
1366 13B0 (Lib) (Turbo Pascal Str procedure, int32)
          Parameter 1: int32 X
          Parameter 2: int16 Width
          Parameter 3: Pointer to destination String S
          Parameter 4: uint8 maximum length of destination String
13B1 13E1 (Lib) Convert String to int32 (Turbo Pascal Val procedure, Integer)
          Parameter 1: Pointer to input String S
          Parameter 2: Pointer to int16
          Return in DX:AX: int32
          Return in int16: Code
13E2 140F (Lib) (Turbo Pascal Assign procedure, not text)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to String with file name
1410 1418 (Lib) (Turbo Pascal Reset procedure, not text; fallthrough to ...)
          Parameter 1: Pointer to File
          Parameter 2: uint16 record size
          Return in IOResult: error code
1419 1474 (Lib) (Turbo Pascal Rewrite procedure, not text)
          Parameter 1: Pointer to File
          Parameter 2: uint16 record size
          Return in IOResult: error code
1475 1490 (Lib, Unref, Unexec) (Turbo Pascal Truncate procedure)
          Parameter: Pointer to File
          Return in IOResult: error code
1491 14B5 (Lib) (Turbo Pascal Close procedure, not text)
          Parameter: Pointer to File
          Return in IOResult: error code
14B6 14C4 (Lib) Check if file is open
          Parameter at ES:DI: File
          Return in IOResult: 103 if File is not open
14C5 14CB (Lib, Unref, Unexec) (Turbo Pascal Read procedure, not text;
          fallthrough to ...)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to record
          Return on stack: Pointer to File
          Return in IOResult: error code
          (Only one record at a time; the compiler separates any varargs.)
14CC 14FA (Lib, Unref, Unexec) (Turbo Pascal Write procedure, not text)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to record
          Return on stack: Pointer to File
          Return in IOResult: error code
          (Only one record at a time; the compiler separates any varargs.)
14FB 1501 (Lib) (Turbo Pascal BlockRead procedure; fallthrough to ...)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to destination
          Parameter 3: uint16 count
          Parameter 4: Pointer to uint16 Result
          Return in IOResult: error code
1502 1562 (Lib) (Turbo Pascal BlockWrite procedure)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to source
          Parameter 3: uint16 count
          Parameter 4: Pointer to uint16 Result
          Return in IOResult: error code
1563 1592 (Lib) (Turbo Pascal Seek procedure)
          Parameter 1: Pointer to File
          Parameter 2: int32 record number
1593 15A9 (Lib) (Turbo Pascal FilePos function)
          Parameter: Pointer to File
          Return in DX:AX: int32 record position
          Return in IOResult: error code
15AA 15C4 (Lib, Unref, Unexec) (Turbo Pascal FileSize function)
          Parameter: Pointer to File
          Return in DX:AX: int32 number of records
          Return in IOResult: error code
15C5 15D9 (Lib) (Turbo Pascal Eof function, not text)
          Parameter: Pointer to File
          Return in AL: Boolean
          Return in IOResult: error code
15DA 161E (Lib) seek file position information
          Parameter at ES:DI: File
          Return in DX:AX: current File position in bytes
          Return in BX:CX: size of File in bytes
          Return in IOResult: 103 if File is not open
          (Current position in file is preserved.)
161F 1635 (Lib) (Turbo Pascal Erase procedure)
          Parameter: Pointer to File
          Return in IOResult: error code
          (May not be used on an open file.)
1636 1684 (Lib, Unref, Unexec) (Turbo Pascal Rename procedure)
          Parameter 1: Pointer to File
          Parameter 2: Pointer to String with new filename
          Return in IOResult: error code
          (May not be used on an open file.)
1685 16A7 (Lib) memcpy equivalent (Turbo Pascal Move procedure)
          Parameter 1: Pointer to source
          Parameter 2: Pointer to destination
          Parameter 3: uint16 count of bytes to copy
          (Unlike C memcpy, the source is the first parameter, and there is no
          return of any pointer to the destination.)
16A8 16BB (Lib) memset equivalent (Turbo Pascal FillChar procedure)
          Parameter 1: Pointer to destination
          Parameter 2: uint16 count of bytes to fill
          Parameter 3: uint8 character to write
16BC 170A (Lib) argv equivalent (Turbo Pascal ParamStr function)
          Parameter 1: Pointer to String
          Parameter 2: uint16 index
          Return on stack: Pointer to (index)th command line parameter
170B 1711 (Lib, Unref, Unexec, Wrap) argc equivalent (Turbo Pascal ParamCount
          function)
1712 1743 (Lib) Count parameters
          Return in BX: count
1744 1794 (Lib, Unref, Unexec) (Turbo Pascal GetDir procedure)
          Parameter 1: uint8 drive (0 = current, 1 = A, 2 = B, etc.)
          Parameter 2: Pointer to String
          Parameter 3: uint16 maximum length (ignored if >79)
          Return in String: current directory on specified drive
          Return in IOResult: error code
1795 17D5 (Lib, Unref, Unexec) (Turbo Pascal ChDir procedure)
          Parameter: Pointer to String with directory name
          Return in IOResult: error code
17D6 17EA (Lib) (Turbo Pascal MkDir procedure)
          Parameter: Pointer to String with directory name
          Return in IOResult: error code
17EB 17FF (Lib, Unref, Unexec) (Turbo Pascal RmDir procedure)
          Parameter: Pointer to String with directory name
          Return in IOResult: error code
1800 181A (Lib) Convert String to C string
          (Required by some DOS interrupts.)
181B 1829 (Lib) Call INT 21
          Parameter in AH: required for all INT 21 calls
          Parameter on stack at BP-0x80: C string if call requires one
          Other possible parameters: BX, CX, DI, SI (but not DX)
          Return in IOResult: error code
182A 183C (Lib) (Turbo Pascal UpCase function)
          Parameter: uint8 Char
          Return in AL: converted Char
183D 183F (segment byte alignment; end of non-overlay machine code, DS:0000
          follows)
```

#### 12.6.3 - Overlay Code

Overlay functions that are ever far called have a stub that jumps to it. Overlay segmentation and numbering is that in the executable and assigned by IDA; the actual code segments during play will vary.

```text
Segment 18F2 (IDA overlay 1): (GAME.OVR - add 8 for offset)
Out-of-memory error handling.
Begin End
0000 001C "WARNING: Insufficient Memory"
001D 0041 "Insufficient Memory. Exiting Program"
0042 00AB HeapError handler
          Stub: 0016:0025
          Parameter: uint16 count of bytes that could not be allocated
          (Prints error, then allows one last chance to save the game before
          exiting to DOS.  The documentation says "TIME TO SAVE YOUR GAME"
          should appear, which only happens in v1.2 or earlier; this is instead
          what happens in v1.3.  There aren't many memory leaks in Pool of
          Radiance, but there is no protection against memory fragmentation,
          which SSI's programmers appear to have been well aware of.  Not
          spending code space, disk space, memory, or programmer time on
          fragmentation protection is probably the right move circa 1990.)
00AC 00BD Assign HeapError to the stub at 0016:0025
          Stub: 0016:0020

Segment 18FE (IDA overlay 2): (GAME.OVR - add D4 for offset)
Introduction.
Begin End
0000 0049 Delay or until key pressed, whichever comes first
          Parameter: uint16 delay in seconds
          (The delay will not work if midnight arrives before the delay should
          end, but a key press should still work.)
004B 005F "scenario created by:"
0060 0069 "tsr inc."
006A 0072 "jim ward"
0073 0097 "david cook,steve winter,mike breault"
0098 00A8 "game created by:"
00A9 00BD "ssi special projects"
00BE 00C9 "version 1.3"
00CA 00D6 "programming:"
00D7 00DF "original"
00E0 00EC "scot bayless"
00EF 00F7 "brad myers"
00F8 0103 "keith brors"
0104 010E "russ brown"
010F 0118 "ted greer"
0119 0126 "graphic arts:"
0127 0138 "encounter coding:"
0139 0141 "tom wahl"
0142 014D "paul murray"
014E 0158 "fred butts"
0159 0166 "darla marasco"
0167 0174 "victor penman"
0175 0183 "susan hableib"
0184 0190 "dave shelley"
0191 01A0 "project manager"
01A1 01AB "developer:"
01AC 01BD "george mac donald"
01BE 01C6 "testing:"
01C7 01E1 "joel billings,steve salyer"
01E2 0205 "james kucera,robert daly,rick white"
0206 0620 Credits
          (Prints the above Strings.)
0621 0626 "title"
0627 0808 Introduction
          Stub: 0019:0025
          (There are three screens: SSI Presents, etc.; Pool of Radiance, etc.;
          credits.  Only the first is displayed if you have full intro off.
          The second screen flashes the pool, but only if you are using EGA
          graphics; that will also burn RNG seeds the other two graphics modes
          don't.)
0809 080D Empty function
          Stub: 0019:0020

Segment 197F (IDA overlay 3): (GAME.OVR - add 9AC for offset)
Copy protection.
Begin End
0000 0000 ""
0001 0026 "USE THE TRANSLATION WHEEL TO DECIPHER"
0027 0035 "THE CODE WORD."
0036 0059 "MATCH THE ESPRUAR RUNE (OUTER RING)"
005A 007B "WITH THE DETHEK RUNE (INNER RING)"
007C 00A2 "AND READ THE CODE WORD UNDER THE PATH:"
00A3 00A8 "     "
00A9 00CD "READ FROM THE INSIDE TO THE OUTSIDE."
00CE 00E3 "INPUT THE CODE WORD: "
00E4 00FC "Sorry, that's incorrect."
00FD 0358 Copy protection
          Stub: 001C:0025
          (This is about as simple as copy protection code gets; the only
          tricky part about cracking the protection is to do it in a way that
          precisely preserves game behavior.  That typically only matters for
          very deep analysis, including both speedrunning and what you're
          currently reading.  The typical pirate crack often doesn't have that
          kind of precision; the GOG versions I've seen are applied properly.)
0359 035D Empty function
          Stub: 001C:0020

Segment 19B5 (IDA overlay 4): (GAME.OVR - add D46 for offset)
ECL opcode handling.  ECL operands are not normal function parameters.
Begin End
0000 00F3 ECL opcode 00 EXIT
00F4 0110 ECL opcode 01 GOTO
          Operand: GBVM address
          (ECL IP is moved to operand address.)
0111 0125 ECL opcode 02 GOSUB
          Operand: GBVM address
          (Pushes current GBVM address to ECL stack, then moves ECL IP to
          operand address.)
0126 01A2 ECL opcode 03 COMPARE
          Operand 1: variable 1
          Operand 2: variable 2
          (Performs String comparison if operands are both type 128 or 129,
          else performs integer comparison after casting to uint16.  The
          results are stored in DS:6F78...6F7D.)
01A3 0233 ECL opcode arithmetic (04 ADD, 05 SUBTRACT, 06 DIVIDE, 07 MULTIPLY)
          Operand 1: integer
          Operand 2: integer
          Operand 3: GBVM address
          (Operands 1 and 2 are cast to uint16.  Subtrahend comes first for
          SUBTRACT; DIVIDE does not store the remainder as all later Gold Box
          games do, nor does it check for division by zero which should cause
          INT 00 to trip.  Result is stored at operand 3 GBVM address as
          uint16.)
0234 0291 ECL opcode 08 RANDOM
          Operand 1: uint8
          Operand 2: GBVM address
          (Operand 1 is incremented with a maximum of 255, then 0AF8:11C0 is
          called with that value; the return value is written to the GBVM
          address.  For some reason this integer is cast to Real and then
          immediately back to integer.)
0292 02DF ECL opcode 09 SAVE
          Operand 1: variable to save
          Operand 2: GBVM address
          (If operand 1 is type 128, written to GBVM as string; else, written
          to GBVM as its value.)
02E0 03B3 ECL opcode 0A LOAD CHARACTER
          Operand: uint index
03B4 044A ECL opcode 0C SETUP MONSTER
          Operand 1: uint8 monster ID
          Operand 2: uint8 distance (0...2)
          Operand 3: uint8 graphic ID
          (As opcode description.)
044B 044F "CPIC"
0450 0816 ECL opcode 0B LOAD MONSTER
          Operand 1: uint8 monster ID
          Operand 2: uint8 monster count
          Operand 3: uint8 graphic ID
          (Loads the requested combat graphic ID into the next available
          icon animation.  Loads <count> copies of the monster into the
          creature list, with inventory and effect list for each, and with the
          correct icon animation index.)
0817 0850 ECL opcode 0D APPROACH
0851 0851 ""
0852 0855 "PIC"
0856 0950 ECL opcode 0E PICTURE
          Operand: uint8 picture ID
          (* If picture ID is 255:
             End the graphical display and resumes the normal first-person
             view.
           * If GBVM $6DE1 is not 255:
             Display a composite head and body graphic, using $6DE1 as the
             head in HEAD?.DAX and <pictureID> as the body in BODY?.DAX.
           * If GBVM $6DE1 is 255:
             Load the specified picture from PIC?.DAX in the first-person view
             as animation data, then display and animate it.)
0951 0991 ECL opcode 0F INPUT NUMBER
          Operand 1: uint8 digit maximum
          Operand 2: GBVM address
          (Input that cannot be parsed as a uint16 is retried.  Valid input is
          then written to the Operand 2 address.  Operand 1 is ignored; the
          input maximum is always 6.)
0992 0993 " "
0994 0A08 ECL opcode 10 INPUT STRING
          Operand 1: uint8 maximum length
          Operand 2: GBVM address
          (No entry is converted to " ", then the String is written to the
          Operand 2 address.  Operand 1 is ignored; the input maximum length
          is always 40.)
0A09 0A9E ECL opcode print (11 PRINT, 12 PRINTCLEAR)
          Operand: string
          Clears message box if PRINTCLEAR, then prints string in message box,
          witn line break handling.
0A9F 0AEC ECL opcode 13 RETURN
          (Pops the top GBVM return address from the top of the GBVM call stack
          and sets the ECL IP there; acts as no-op if the top of the call stack
          is nil.)
0AED 0B51 ECL opcode 14 COMPARE AND
          Operands 1, 2, 3, 4: values
          (Always sets IF <, IF >, IF <=. and IF >= all to False.  Sets IF = to
          True and IF <> to False if operand 1 equals operand 2 and operand 3
          equals operand 4; otherwise sets IF = to False and IF <> to True.)
0B52 0BC7 ECL opcode comparison (16 IF =, 17 IF <>,
                                 18 IF <, 19 IF >, 1A IF <=, 1B IF >=)
          (Calls 1FDC:1EA6 to advance ECL IP past the next command, unless the
          most recent COMPARE, COMPARE AND, GETTABLE, AND, OR, or FIND ITEM had
          a true comparison.)
0BC8 0BCB "ECL"
0BCD 0BD0 ".dax"
0BD1 0C6C ECL opcode 20 NEWECL
          Operand: uint8 ECL script ID to load
          (Writes previous ECL script ID to $49F2, performs ECL initialization,
          then returns control to the player.  Some time later results in a
          call to 31B4 to complete the process.)
0C6D 0C73 "BACPAC"
0C74 0DEE ECL opcode load files (21 LOAD FILES, 37 LOAD PIECES)
          Operand 1: uint8 file ID
          Operand 2: variable 1
          Operand 3: variable 2
          (As opcode description.)
0DEF 0E5D ECL opcode bitwise (2F AND, 30 OR)
          Operand 1: variable 1
          Operand 2: variable 2
          Operand 3: GBVM address
0E5E 0EBB ECL opcode 2A GETTABLE
          Operand 1: GBVM address 1
          Operand 2: uint index
          Operand 3: GBVM address 2
          (Writes the value of GBVM $(address 1 + index) to address 2.)
0EBC 0F07 ECL opcode 35 SAVE TABLE
          Operand 1: int value
          Operand 2: GBVM address
          Operand 3: uint index
          (Writes value to GBVM $(address + index).)
0F08 1084 ECL opcode 15 VERTICAL MENU
          Operand 1: GBVM address
          Operand 2: message
          Operand 3: uint count of menu choice strings
          Operand 4+: strings
          (Player selects from displayed menu choices in message window; index
          of selection placed at GBVM address.)
1085 10A9 "PRESS <RETURN> OR BUTTON TO CONTINUE"
10AA 10CC "PRESS <ENTER>/<RETURN> TO CONTINUE"
10CD 10CE "~"
10CF 10D0 " "
10D1 125C ECL opcode 2B HORIZONTAL MENU
          Operand 1: GBVM address
          Operand 2: uint count of menu choice strings
          Operand 3+: strings
          (Player selects from displayed menu choices at bottom; index of
          selection placed at GBVM address.)
125D 12C5 ECL opcode 1C CLEARMONSTERS
          (Resets some creature flags and clears treasure, freeing dynamically
          allocated heap memory used by all items in the treasure item list.
          Does not delete creatures from the creature list.)
12C6 13D6 ECL opcode 1D PARTYSTRENGTH
          Operand: GBVM address
          (Writes Party Strength by the calculation in that section to operand
          address.  Party Strength is a uint8 and may overflow.)
13D7 1434 Write values to 4 GBVM addresses (nested procedure of 1435)
          Writes the 4 values to the 4 GBVM addresses.
1435 1628 ECL opcode 1E CHECKPARTY
          Operand 1: attribute GBVM address (0 if searching for effect)
          Operand 2: uint8 effect ID
          Operand 3: destination GBVM address 1
          Operand 4: destination GBVM address 2
          Operand 5: destination GBVM address 3
          Operand 6: destination GBVM address 4
          (As opcode description.)
1629 16C8 ECL opcode 22 PARTY SURPRISE
          Operand 1: GBVM address 1 (party modifier to be surprised)
          Operand 2: GBVM address 2 (party modifier to surprise)
          (Writes 0 to both operand addresses.  With a ranger in the party,
          increases the first operand address by 1.  This should also happen
          for the second address, but doesn't.)
16C9 178E ECL opcode 23 SURPRISE
          Operand 1: GBVM address 1 (party modifier to be surprised)
          Operand 2: GBVM address 2 (party modifier to surprise)
          Operand 3: uint8 monster modifier to surprise party
          Operand 4: uint8 monster modifier to be surprised by party
          (Works, or more properly doesn't, as opcode description.)
178F 1795 "BACPAC"
1796 179A "ICON"
179B 18F7 ECL opcode 24 COMBAT
          (* If GBVM $6E6C is 1, call 1F62:053E shop main menu.
           * If GBVM $6DE2 is 1, call 1D06:0D09 temple main menu.
           * Otherwise starts combat:
             * Calculate maximum monster distance; adjusts GBVM $6DC1 if the
               monsters have to be closer.
             * Call 21FE:007A combat main.
             * Restore 2D map tile set and icons as needed.
             * Reset DS:84D4 duel flag to 0.
           * Call 1DFA:1527 post combat procedure.
           * Restore DS:49F3 interface state.)
18F8 198C ECL opcode case (25 ON GOTO, 26 ON GOSUB)
          Operand 1: uint8 case to use
          Operand 2: uint8 count of GBVM addresses
          Operand 3+: GBVM addresses
          (Executes GOTO or GOSUB to specified address; no-op if case is at
          least equal to count.)
198D 1991 "ITEM"
1992 1996 ".dax"
1997 19AF "Unable to find item file"
19B0 1DB0 ECL opcode 27 TREASURE
          Operands 1...7: int treasure (as copper...jewelry)
          Operand 8: uint8 treasureID
          (As opcode description; this includes some of the basic logic for
          random item generation described in Random Magical Items.  If a list
          of specific items cannot be loaded from disk, quits to DOS.)
1DB1 1E9A ECL opcode 28 ROB
          Operand 1: Boolean is whole party
          Operand 2: uint8 percent of carried money
          Operand 3: uint8 item chance
          (As opcode description, with issues.)
1E9B 1EB6 "~COMBAT ~WAIT ~FLEE ~PARLAY"
1EB7 1ED3 "~COMBAT ~WAIT ~FLEE ~ADVANCE"
1ED4 1EE4 "Both sides wait."
1EE5 1EF7 "The monsters flee."
1EF8 25A7 ECL opcode 29 ENCOUNTER MENU
          Operand 1: uint8 monster ID
          Operand 2: uint8 distance (0...2)
          Operand 3: uint8 picture ID
          Operand 4: destination GBVM address
          Operand 5: combat response
          Operand 6: wait response
          Operand 7: flee response
          Operand 8: advance response
          Operand 9: parley response
          Operand 10: distance 0 message
          Operand 11: distance 1 message
          Operand 12: distance 2 message
          Operand 13: movement for fleeing party
          Operand 14: movement for fleeing monsters
          (As opcode description.)
25A8 25CA "~HAUGHTY ~SLY ~NICE ~MEEK ~ABUSIVE"
25CB 2669 ECL opcode 2C PARLAY
          Operand 1...5: integer value (for haughty...abusive)
          Operand 6: GBVM address
          (Asks player to select a parley option; value placed at GBVM
          address.)
266A 271E ECL opcode 32 FIND ITEM
          Operand: uint8 item type
271F 272C ECL opcode 3A DELAY
272D 2735 "The END!"
2736 2751 "The entire party is killed!"
2752 2774 "press <enter>/<return> to continue"
2775 2AA1 ECL opcode 2E DAMAGE
          Operand 1: uint8 attack
          Operand 2: uint8 damage dice
          Operand 3: uint8 damage sides
          Operand 4: uint8 damage bonus
          Operand 5: uint8 value
          (As opcode description.  Does its own check to see if the entire
          party was killed.)
2AA2 2AC0 ECL opcode 31 SPRITE OFF
2AC1 2AEA ECL opcode 34 ECL CLOCK
          Operand: uint8
          (As opcode description; won't work as expected and never used.)
2AEB 2B13 ECL opcode 33 PRINT RETURN
2B14 2B32 ECL opcode 3D CLEAR BOX
2B33 2B7D ECL opcode 39 WHO
          Operand: message string
          (Player selects character, who becomes the current character.)
2B7E 2C02 ECL opcode 36 ADD NPC
          Operand 1: uint8 monster ID
          Operand 2: uint8 morale
          (As opcode description.)
2C03 2CCE ECL opcode 3B SPELL
          Operand 1: uint8 spell ID
          Operand 2: GBVM address 1
          Operand 3: GBVM address 2
          (As opcode description.  Has bugs and is a no-op.)
2CCF 2DD2 ECL opcode 2D CALL
          Operand: GBVM address
          (As opcode description.  Does not actually try to invoke code at
          address, instead individually interpreting valid addresses.)
2DD3 2E0F Camp
          (* Call ECL script pre_camp_check.
           * Call 2F73:1E6F camp main menu.
           * If camp was interrupted, call ECL script camp_interrupted.)
2E10 2E7C ECL opcode 38 PROGRAM
          Operand: uint8 value
          (As opcode description; any value other than 0, 8, or 9 is a no-op.)
2E7D 2F2C ECL opcode 3C PROTECTION
          Operand: GBVM address
2F2D 3170 Execute next ECL command
          (Executes the ECL command at the current ECL IP.)
3171 31B2 Call ECL script
          Parameter: uint16 GBVM address
          (Starts execution of ECL commands at the specified GBVM address,
          until either opcode 00 EXIT or opcode 20 NEWECL is executed.)
31B3 31B3 ""
31B4 32F7 ECL opcode 20 NEWECL completion handler
32F8 3507 Main game loop
          Stub: 001F:0025
          (* Set DS:49F3 interface state according to value of GBVM $49E6.
           * If a save game wasn't loaded, start a new game by loading ECL
             script 0.
           * Call 1FDC:01B6 ECL initialization.
           * Repeat until total party kill:
             * Call 2E68:0989 map main menu
             * If "E"ncamp command issued, call 19B5:2DD3 camp
             * If "L"ook command issued:
               * Backup GBVM $6DCA bit 1 to DS:84DD
               * Set GBVM $6DCA to 1
               * Call 44C1:016D display map view
               * Call ECL script search_location
               * If DS:442F set, call 19B5:31B4 NEWECL completion handler
               * Restore GBVM $6DCA from DS:84DD
             * If movement command issued:
               * Call ECL script vm_run_1
               * Copy current coordinates to GBVM $49F0 and $49F1
               * Call 2E68:0D6D resolve movement command
               * If movement occurred, play sound effect 10
               * Call ECL script search_location
               * If DS:442F set, call 19B5:31B4 NEWECL completion handler.)
3508 350C Empty function
          Stub: 001F:0020

Segment 1D06 (IDA overlay 5): (GAME.OVR - add 4577 for offset)
Temple.
Begin End
0000 0012 "cast cure anyway: "
0013 0075 Confirm casting cure spell without the problem it fixes
          Parameter: Pointer to message String describing lack of problem
          Return in AL: uint8 char code ("Y" or "N" only)
0076 0086 " will only cost "
0087 0094 " gold pieces."
0095 00A2 "pay for cure "
00A3 00B4 "Not enough money."
00B5 00BE "is cured."
00BF 022B Confirm casting cure spell checking against money
          Parameter 1: Pointer to spell String
          Parameter 2: uint16 cure cost in gold
          Return in AL: uint8 char code ("Y" or "N" only)
          ("Y" is changed to "N" if the cure cannot be afforded.  Caller is
          responsible for actually performing the cure effect.)
022C 0239 "is not blind."
023A 0248 "Cure Blindness"
0249 02CE Temple Cure Blindness
          (Removes effect 33 for 1000 gold.)
02CF 02DF "is not Diseased."
02E0 02EC "Cure Disease"
02ED 03C5 Temple Cure Disease
          (Removes effects 31, 34, 43, 44, 50, and 57 for 1000 gold.)
03D6 03D7 "Cure Light Wounds"
03D8 03EB "Cure Serious Wounds"
03EC 0400 "Cure Critical Wounds"
0401 04F7 Temple cure wounds
          Parameter: uint8 spell:
            1 Cure Light Wounds (cure 1d8 hit points for 100 gold)
            2 Cure Serious Wounds (cure 2d8+1 hit points for 350 gold)
            3 Cure Critical Wounds (cure 3d8+3 hit points for 600 gold)
04F8 0504 "is not dead."
0505 050F "Raise Dead"
0510 072D Temple Raise Dead
          (Removes Animated and Dead status, and effects 31 and 55, for 5500
          gold.  Always works, even on elves.  Reduces Constitution by 1 if
          above 0, and also maximum hit points.)
072E 073E "is not poisoned."
073F 0750 "Neutralize Poison"
0751 081D Temple Neutralize Poison
          (If victim has effect 55, removes effects 15, 22, and 55 for 1000
          gold.)
081E 082C "is not cursed."
082D 0839 "Remove Curse"
083A 0909 Temple Remove Curse
          (Invokes Remove Curse spell handler for 3500 gold.  I don't know why
          SSI did not do the same for Cure Blindness or Cure Disease.)
090A 0918 "is not stoned."
0919 0927 "Stone to Flesh"
0928 09B4 Temple Stone to Flesh
          (Removes Stoned status for 2000 gold.)
09B5 09CC ", how can we help you?"
09CD 09D6 "Heal Exit"
09D7 0C3E Temple heal menu
0C3F 0C66 "Heal View Take Pool Share Appraise Exit"
0C67 0C83 "Heal View Pool Appraise Exit"
0C84 0C84 ""
0C85 0C8D "Yes ~No"
0C8E 0CD8 "As you leave a priest says, "Excuse me but you have left some money
          here""
0CD9 0D08 "Do you want to go back and retrieve your money?"
0D09 0F31 Temple main menu
          Stub: 0022:0025
0F32 0F36 Empty function
          Stub: 0022:0020

Segment 1DFA (IDA overlay 6): (GAME.OVR - add 557E for offset)
Post-combat.
Begin End
0000 0354 Determine loot and experience
          Parameter: Pointer to int32 experience share
          Return at Pointer: raw experience share
          (* If GBVM $6DE6 mirror duel flag set:
             Experience share is hit dice times 100.  There is no loot.
           * Otherwise:
             Add monster loot to global treasure variables and calculates
             experience.  Monster loot is not added if:
             * monster was not hostile
             * monster ran away
             * (items only) GBVM $6DE3 is set to 1
             * (items only) 70% of the time if item has value of 0.)
0355 04C8 Award experience
          Parameter: int32 experience share
          (Awards bonuses for single-classed characters with high stats, or
          divides experience by number of classes.)
04C9 083B Determine combat results
          (* If normal combat won:
             * Award experience to characters who are Okay
             * Add defeated monster money and items to loot
             * Reset Running characters to Okay and back in play
             * Dying characters stabilized and are now Unconscious
             * Unconscious characters with positive HP rise and are now Okay
           * If normal combat lost:
             * All characters are permanently lost
             * Party size at GBVM $6E3E reset to 0
           * If duel:
             * Winning participants receive duel-specific experience, no loot
             * Resets characters flagged as out of play for the duel back to in
             * Dying characters stabilized and are now Unconscious
             * Does not end game if lost
           * If combat fled:
             * Reset Running characters to Okay and back in play
             * All other characters are permanently lost immediately
           * Set global variables:
             * DS:443B party fled combat flag
             * DS:49FF party defeated flag
             * DS:84D5 count of non-animated characters
             * DS:84DA combat won flag
             * GBVM $6DC7 combat result.)
083C 083C ""
083D 0854 "You have lost the duel."
0855 086B "You have won the duel."
086C 087E "The party has won."
087F 0892 "The party has fled."
0893 08B0 "The party has found Treasure!"
08B1 08C6 "The duelist receives "
08C7 08DF "Each character receives "
08E0 08F2 "experience points."
08F3 0915 "press <enter>/<return> to continue"
0916 0B01 Post combat print summary
          (Prints results of combat and how much experience was received.  Does
          not handle total party kill.)
0B02 0B06 "Loot"
0B07 0B0E "Items: "
0B0F 0B13 "Take"
0B14 0C05 Loot take item selection
          Parameter 1: Pointer to char code
          Parameter 2: Pointer to Item to take
          Parameter 3: Pointer to Pointer to selected item
          Parameter 4: Pointer to selected index
0C06 0D1F Loot take item menu
          (Submenu of loot take menu.)
0D20 0D26 "Take: "
0D27 0D37 "Money Items Exit"
0D38 0E2D Loot take menu
          Parameter 1: Pointer to Boolean money flag
          Parameter 2: Pointer to Boolean items flag
          (Submenu of loot menu.)
0E2E 0E3C "View Pool Exit"
0E3D 0E42 " Exit"
0E43 0E4F " Detect Exit"
0E50 0E64 "View Take Pool Share"
0E65 0E73 "View Take Pool"
0E74 0E7C "~Yes ~No"
0E7D 0E9C "There is still treasure left.  "
0E9D 0ECC "Do you want to go back and claim your treasure?"
0ECD 11AB Loot menu
11AC 12A7 Post combat creature cleanup
          (* For characters, frees combat information.
           * For monsters or hostile NPCs, remove from creature list and free.
           * Monsters defeated count set at GBCM $6DC8.)
12A8 12A8 ""
12A9 12C4 " takes and hides his share."
12C5 12E7 "press <enter>/<return> to continue"
12E8 14CD NPC treasure share
          (NPCs that can take treasure cause it to vanish into thin air.  The
          theoretical share is up to 7 for any NPC in OK condition that can do
          so, 1 for anyone else in the party.  The loss is less than expected,
          as an int32 is cast to uint8.  Prints messages saying who is
          responsible for making treasure disappear.  NPCs do not take items.)
14CE 14D6 "The END!"
14D7 150C "The monsters rejoice for the party has been destroyed"
150D 1526 "Press any key to continue"
1527 1670 Post combat
          Stub: 0025:0025
          (* Call 04C9 determine combat results.
           * Call 11AC post combat creature cleanup.
           * If no total party kill:
             * Call 12E8 NPC treasure share
             * Call 0916 print combat summary
             * Call 0ECD loot menu
             * Erase treasure item list and frees all its memory
           * If a total party kill happened:
             * Set GBVM $6DC7 to 128
             * Print appropriate messages
           * Reset the following GBVM variables to 0:
             * $6E70 ad hoc modifier to monster THAC0
             * $6E71 ad hoc modifier to party THAC0
             * $6E72 ad hoc modifier to party movement
             * $6DE3 combat does not prive items flag
             * $6DE6 mirror duel flag.)
1671 1675 Empty function
          Stub: 0025:0020

Segment 1F62 (IDA overlay 7): (GAME.OVR - add 6CD4 for offset)
Shop.
Begin End
001F 0023 "Shop"
0024 002B "Items: "
002C 002F "Buy"
0030 022D Shop buy item selection
          Parameter 1: Pointer to char code
          Parameter 2: Pointer to Item to buy
          Parameter 3: Pointer to Pointer to selected item
          Parameter 4: Pointer to selected index
022E 0238 "OverLoaded"
0239 034E Give item copy to creature
          Stub: 0028:002A
          Parameter 1: Pointer to Item
          Parameter 2: Pointer to Boolean creature given copy
          (Copy of item only given if creature can carry it.)
034F 0360 "Not enough Money."
0361 0473 Shop buy menu
          (Submenu of shop main menu.)
0474 049A "Buy View Take Pool Share Appraise Exit"
049B 04B6 "Buy View Pool Appraise Exit"
04B7 04BF "~Yes ~No"
04C0 0512 "As you Leave the Shopkeeper says, "Excuse me but you have Left
          Some Money here.""
0513 053D "Do you want to go back and get your Money?"
053E 0797 Shop main menu
          Stub: 0028:0025
0798 079C Empty function
          Stub: 0028:0020

Segment 1FDC (IDA overlay 8): (GAME.OVR - add 74D3 for offset)
Begin End
0000 0135 Load ECL variables
          Stub: 002B:002A
          Parameter: uint8 count of ECL variables to read
          (ECL IP is before the variables to be read.  References are converted
          into values.  Variable type is put in the DS:7006 array, variable
          values are placed in DS:7086 and DS:7046 arrays, string values
          are placed in the DS:70C8 array.  ECL IP is advanced appropriately.)
0136 01B5 Get ECL variable
          Stub: 002B:0025
          Parameter: int8 variable index (1...64)
          Return in AX: uint16 value if integer,
                               length of encoded GB string if string value,
                               GBVM address if string reference
          (Uses currently loaded ECL variables for values.)
01B6 0321 ECL initialization
          Stub: 002B:002F
          (* Reset the ECL call stack.
           * Set Booleans at DS:6F78...6F7D to 0.
           * Set GBVM $6DE1 picture loading to 255.
           * Set GVM $6DD2/6DD3 rest interruption both to 0.
           * Load DS:49E3/49E5/49E7/49E9/49EB pointers to ECL script.
           * Set ECL IP to $9914.
           * Set GBVM $49E6 outdoors flag to 1, even though it's usually 0.
           * If not loading a saved game, reset $4A00...4A1F to 0.
0322 0337 "Loading...Please Wait"
0338 033B "ECL"
033C 0340 ".dax"
0341 0410 Load ECL script
          Stub: 002B:0034
          Parameter: uint8 ECL script ID
          (Loads ECL script from ECL?.DAX from disk, where ? is the current
          disk number.  Does nothing else to initialize the script.)
0411 0481 Initialize creature
          Stub: 002B:0039
          Parameter 1: uint8 creature ID
          Parameter 2: Pointer 1 to Pointer to Creature
          Parameter 3: Pointer 2 to Pointer to creature inventory
          Parameter 4: Pointer 3 to Pointer to creature effects
          (Allocates memory for creature and loads it, its inventory, and its
          effects from disk, setting the provided pointers appropriately.)
0482 0510 Maximum monster distance
          Stub: 002B:003E
          Parameter 1: int8 Party X-coordinate
          Parameter 2: int8 Party Y-coordinate
          Parameter 3: uint8 facing (0...7)
          Return in AL: uint8 maximum distance (0...2)
          (This is the farthest away monsters can be in front of the party,
          accounting for any obstacles in front of it.)
0511 0543 Display portrait
          Stub: 002B:0043
          Parameter 1: uint8 portrait head file ID (in CHEAD?.DAX)
          Parameter 2: uint8 portrait body file ID (in CBODY?.DAX)
0544 0549 "SPRIT"
054A 054D "PIC"
054E 06AE Display monster picture or sprite
          Stub: 002B:0048
          Parameter 1: uint8 monster ID
          Parameter 2: uint8 monster picture ID (in PIC?.DAX or SPRIT?.DAX)
          Parameter 3: uint8 distance (0...2)
          Parameter 4: Pointer to unknown size-2 Boolean array (always DS:84C8)
          (PIC?.DAX is only for distance 0; SPRIT?.DAX is for any of distance
          0...2.)
06AF 06D2 Convert 2 uint8 to 1 uint16
          Stub: 002B:004D
          Parameter 1: uint8 lower byte
          Parameter 2: uint8 upper byte
          Return in AX: uint16 (256 * upper byte) + lower byte
06D3 06FA Convert GB char to char
          Parameter: uint8 GB char
          Return in AL: uint8 char code
          (Adds 64 if parameter is 0...31, otherwise returns unchanged.)
06FB 0755 Convert GBVM address to GBVM zone
          Parameter: uint16 GBVM address
          Return in AL: 0 if $4900...4CFF
                        1 if $6B00...6EFF
                        2 if $9700...98FF
                        3 if $9900...B6FF (ECL script)
                        4 if anything else (most such values are not valid)
0756 07BB Find index of current character
          Return in AL: index of current character
07BC 0A73 Special read value handling for GBVM zone 1 ($6B00...$6EFF)
          Parameter 1: uint16 GBVM address
          Parameter 2: Pointer to Boolean special handler
          Return in AX: retrieved value
          Return at Pointer: True if special handler found
0A74 0C76 Special write value handling for GBVM zone 1 ($6B00...$6EFF)
          Parameter 1: uint16 GBVM address
          Parameter 2: uint16 value
0C77 0E0B Write value to GBVM address
          Parameter 1: uint16 GBVM address
          Parameter 2: uint16 value
          (Special integer write handling to GBVM zone 1 will always write to
          the GBVM *and* whatever the special handler dictates.)
0E0C 0F52 Read GBVM address
          Stub: 002B:0057
          Parameter: uint16 GBVM address
          Return in AX: retrieved value
          (It is caller's responsibility to know whether this address is 8-bit
          or 16-bit.  An unrecognized address will return the contents of an
          uninitialized stack variable.  If special read handling from GBVM
          zone 1 is triggered, the GBVM is usually completely ignored.)
0F53 1152 Write String to GBVM address
          Stub: 002B:005C
          Parameter 1: uint16 GBVM address (must be in GBVM zones 0...3)
          Parameter 2: Pointer to String
          (Strings are copied to the GBVM as C strings; exception: GBVM address
          $6B00, character name, which is copied directly to character data as
          a normal Pascal String but not to the GBVM.  Byte size is always
          standard for that zone otherwise: 16-bit bytes for zones 0...2, 8-bit
          bytes for zone 3.)
1153 12FA Convert GB string to String
          Parameter 1: uint8 encoded string length
          Parameter 2: uint8 GBVM variable string array index
          (Decodes String as ASCII in DS:70C8 array.)
12FB 154C Dereference GB string
          Parameter 1: uint8 GBVM variable string array index
          Parameter 2: uint16 GBVM address (must be in GBVM zones 0...3)
          (Strings are copied from the GBVM as C strings; exception: GBVM
          address $6B00, character name, which is copied as a Pascal String.
          String is copied to the DS:70C8 array.)
154D 156C Set of digits and uppercase letters
156D 1663 Convert menu string to menu option string
          Parameter 1: Pointer to menu String
          Parameter 2: Pointer to menu option String
          (Performs two operations:
           * Converts all uppercase letters in menu String to lowercase.
             This does not gracefully handle digits.
           * Generates menu option String, consisting of all the letters in the
             menu String that are preceded by '~', converted to uppercase.)
1664 1683 Set of digits and uppercase letters
1684 1787 Horizontal menu with character selection
          Stub: 002B:0061
          Parameter 1: Pointer to query String
          Parameter 2: Pointer to menu String
          Parameter 3: uint8 query color (0...15)
          Parameter 4: uint8 menu normal color (0...15)
          Parameter 5: uint8 menu highlight color (0...15)
          Parameter 6: Boolean Enter key allowed
          Parameter 7: Boolean animate animation data
          Return in AL: uint8 index of selection (255 if no selection)
          (Unlike 439C:03BD, menu options must be preceded by '~'.)
1788 1814 ECL vertical menu
          Stub: 002B:0066
          Parameter 1: Pointer to query String
          Parameter 2: Pointer to menu String
          Parameter 3: uint8 query color (0...15)
          Parameter 4: uint8 menu normal color (0...15)
          Parameter 5: uint8 menu highlight color (0...15)
          Parameter 6: int8 upper left char column
          Parameter 7: int8 upper left char row
          Parameter 8: int8 lower right char column
          Parameter 9: int8 lower right char row
          Parameter 10: Pointer to String linked list of menu choices
          Parameter 11: Boolean flag to add Exit to horizontal menu
          Parameter 12: Pointer 1 to Boolean unknown
          Parameter 13: Pointer 2 to int16 index
          Parameter 14: Pointer 3 to Pointer to selected String
          Return at Pointer 2: uint16 index of selected String in list
                               (0 if Escape/Exit)
          Return at Pointer 3: Pointer to selected String
                               (nil if Escape/Exit)
          (Unlike 1FDC:1788, does not return anything in AL, but is otherwise
          functionally identical.)
1815 18EA ECL COMPARE strings
          Stub: 002B:006B
          Parameter 1: Pointer to String 1
          Parameter 2: Pointer to String 2
          (Sets flags at DS:6F78...6F7D appropriately.)
18EB 1950 ECL COMPARE integers
          Stub: 002B:0070
          Parameter 1: uint16 1
          Parameter 2: uint16 2
          (Sets flags at DS:6F78...6F7D appropriately.)
1951 19DA ECL GOSUB
          Stub: 002B:002A
          Parameter: uint8 GBVM variable index
          (Creates new return address object and puts it at the top of the
          ECL call stack, pointing it to the previous such record if there is
          one.  The structure of such records is the GBVM address then the
          pointer to the object below it.  ECL IP is then moved to the address
          in the provided ECL variable index.)
19DB 1A64 ECL move forward
          Stub: 002B:007F
          (ECL opcode 2D CALL $C01E, as in opcode description.)
1A65 1A69 "CPIC"
1A6A 1A6E "ROLF"
1A6F 1CC2 Character fights alone setup
          Parameter: Boolean is mirror duel
          (Any party member whose name does not match the current character is
          flagged out of play.  Then:
          * If not a mirror duel, return immediately; the ECL script is
            expected to handle loading monsters.
          * If a mirror duel: character is cloned, made hostile, and renamed
            ROLF.  Items are fully cloned but effects are not.)
1CC3 1DEF Rob money
          Stub: 002B:0084
          Parameter 1: Real fraction of money retained
          Parameter 2: Pointer to Creature
          (Reduces all carried money of Creature to fraction.)
1DF0 1EA5 Rob items
          Stub: 002B:0089
          Parameter 1: uint8 item chance
          Parameter 2: Pointer to Creature
1EA6 1FB0 Skip next ECL command
          Stub: 002B:008E
          (Skips the next ECL command, loading the command following it to
          the current ECL opcode and variables.  ECL IP is moved to the command
          following that.  Some opcodes will not function right, as opcode
          description.)
1FB1 207D Determine movement extremes
          Stub: 002B:0093
          Parameter 1: Pointer 1 to uint8
          Parameter 2: Pointer 2 to uint8
          (Highest movement in creature list is placed at Pointer 1.  Lowest
          movement in creature list is placed at Pointer 2.  For this purpose,
          haste and slow both apply, but not GBVM $6E72.)
207E 2080 "  "
2081 2088 " dies. "
2089 2095 " is hit FOR "
2096 20A8 " points of Damage."
20A9 20CB "press <enter>/<return> to continue"
20CC 2214 ECL script inflict damage
          Stub: 002B:0098
          Parameter 1: uint8 damage
          Parameter 2: Pointer to Creature
          (Also displays message, with a pause if the message window is full,
          and updates UI.)
2215 2219 Empty function
          Stub: 002B:0020

Segment 21FE (IDA overlay 9): (GAME.OVR - add 9807 for offset)
Combat.
Begin End
0000 0079 Combat done cleanup
          (* Empty and free Stinking Cloud linked list.
           * Set palette to noncombat.
           * Set cast spell target UI function pointer to noncombat.
           Doesn't handle any actual game logic; can't perform monster cleanup
           as monsters are still needed.)
007A 0130 Combat main
          Stub: 0035:0025
          (Main combat logic, surprisingly short for something so central:
           * Call 24B9:1E31 combat start.
           * Set cast spell UI function pointer to combat.
           * Repeat until combat is over:
             * Call 2AA0:0000 combat round start
             * Reset GBVM $6DCB surprise to 0
             * Repeat until round is over:
               * Call 0131 determine next creature to act
               * Call 01F6 creature action
             * Call 0880 combat end of round
           * Call 0000 combat done cleanup.)
0131 01F5 Combat determine next creature to act
          Parameter: Pointer to Pointer to Creature
          Return at Pointer: Pointer to next Creature
          (Highest initiative goes first; ties are broken first by unmodified
          1d100 roll, then by whatever creature is further down the list.  That
          means the monsters win all initiative ties, although ties seldom
          happen.)
01F6 02F4 Combat creature action
          Parameter: Pointer to Creature
          (* Set guarding flag to 0.
           * Trigger helplessness effects; returns if any trigger.
           * Recalculate creature statistics.
           * Print creature information.
           * Trigger start of combat round effects.
           * Call 031A if player-controlled, ABC0:000F creature AI otherwise.)
02F5 02FD "Magic On"
02FE 0307 "Magic Off"
0308 0319 "That doesn't work"
031A 05F8 Combat creature action manual control
05F9 05FE "Move "
05FF 0608 "View Aim "
0609 060D "Use "
060E 0613 "Cast "
0614 0619 "Turn "
061A 0624 "Quick Done"
0625 0625 ""
0626 0645 Set of accepted scan codes not including commands
0646 0665 Set of accepted scan codes
0666 0857 Combat menu
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to unknown 8-bit
0858 086E "Your Teammate is Dying"
086F 087F "Continue Battle:"
0880 09B3 Combat end of round
          Parameter: Pointer to Boolean combat done flag
          Return in Pointer: if combat done
          (* Advance time by 1 minute.
           * Reduce duration of effects by 1 minute, triggering any effects
             that activate when the timer reaches 0.
           * Increment combat round counter.
           * Call 2AA0:2879 calculats remaining hostile creature hit points.
           * For each creature:
             * Trigger effects that happen at the end of a combat round
             * Call 4208:0AE7 consider whether it is affected by Stinking Cloud
             * If dying, lose 1 hit point; set status to Dead if -10 is reached
           * If no hostile creatures remain, ask if battle should continue.)
09B4 09CD "Move/Attack, Move Left = "
09CE 09CF " "
09D0 09D0 ""
09D1 09D6 "Flee:"
09D7 09DE "Blocked"
09DF 0D2F Combat move menu
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to done this round flag
0D30 0D44 "Not with that weapon"
0D45 0DFD Combat manual control melee attack
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: Pointer to unknown
0DFE 0E04 "Guard "
0E05 0E10 "Delay Quit "
0E11 0E19 "Bandage "
0E1A 0E24 "Speed Exit"
0E25 0E44 (unknown Set)
0E45 0FF2 Combat done menu
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to unknown
0FF3 0FFE "is bandaged"
0FFF 10AE Combat identify and bandage dying characters
          Parameter: Boolean bandage flag
          Return in AL: Boolean if any character was dying (True even if the
            only dying character was just bandaged)
          (Determine whether there exist any dying characters.  If the bandage
          flag is set, bandages the first dying character, setting HP to 0 and
          status to Unconscious.  Range or line of sight are not considered.)
10AF 10CE (unknown Set)
10CF 10DA "GameSpeed ("
10DB 10DE ") :"
10DF 10E0 " "
10E1 10E8 "Slower "
10E9 10F0 "Faster "
10F1 10F5 "Exit"
10F6 122A Combat speed menu
122B 1279 Creature turn on autocombat
          (Also sets Pointer to other creature to nil, if it is on the same
          side.)
127A 127E Empty function
          Stub: 0035:0020

Segment 2326 (IDA overlay 10): (GAME.OVR - add ABC0 for offset)
Combat AI.
Begin End
0000 000E "flees in panic"
000F 0202 Combat creature action AI control
          Stub: 0038:0025
          Parameter: Pointer to Creature
          (* Check morale.
           * Select an item to use; end turn if item used.
           * If a spell cast previously takes effect this segment, cast spell,
             then end turn.
           * Turn undead; end turn if turn undead attempt made.
           * Select a spell to cast; end turn if one was selected and it is
             cast immediately.
           * Attack/move/guard.)
0203 0254 Combat AI turn undead
          Parameter: Pointer to Creature
          Return in AL: Boolean turned undead
          (If the combat AI gets here, it will always have the creature turn
          undead if it can and if there are any turnable undead.)
02EB 03E3 Combat AI decide whether to cast spell
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 spell ID (1...67)
          Parameter 3: uint8 minimum AI priority (1...7)
          Return in AL: Boolean
          (Includes item use.)
03E4 0544 Combat AI select item to use
          Parameter: Pointer to Creature
          Return in AL: Boolean item used
          (Rolls 1d7 for the lowest AI priority to consider.  Loops first from
          7 to lowest AI priority, then through inventory; if any item is
          found that is high enough AI priority, the AI attempts to use that
          item.)
0545 0674 Combat AI select spell to cast
          Parameter: Pointer to Creature
          Return in AL: Boolean spell cast
          (Rolls 1d7 for the lowest AI priority to consider.  Loops first from
          7 to lowest AI priority, then through 4 memorized spells chosen at
          random; if any spell is found that is high enough AI priority, the AI
          attempts to cast that spell.)
0F4F 0FAD Combat AI finish round
          Parameter: Pointer to Creature
          Return in AL: Boolean True
          (* Call 00BA:2637 end creature actions this combat round, if any
             of the following apply:
             * Creature is helpless
             * Creature has a ranged weapon equipped
             * Creature has initiative 0
           * Call 00BA:2686 creature guard, otherwise.)
0FAE 0FB6 "Magic On"
0FB7 0FC0 "Magic Off"
0FC1 10B9 Combat check for keystroke interrupt
          Parameter: Pointer to Creature
          Return in AL: Boolean character had autocombat turned off
          (Checked keys are Alt-M, Alt-X, and Space.)
10BA 10CB "is forced to flee"
10CC 10D6 "Surrenders"
10D7 128C Combat AI check morale
          Parameter: Pointer to Creature
          Return in AL: Boolean surrendered
          (Triggers morale effects, checks morale, and makes decision on
          whether to flee or surrender.)
128D 13C9 Combat AI calculate weapon priority
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
          Return in AL: uint8 weapon priority
          (* Special cases checked for that always return 0:
             * Item requires too many hands for creature to equip
             * Item is aligned weapon that does not match creature
             * Javelin of Lightning
             * Item is cursed, even if the item is not identified
           * Start with small/medium weapon dice multiplied by small/medium
             weapon sides.
           * Add 8 multiplied by any positive magical bonus.
           * Add 2 multiplied by any positive small/medium weapon bonus.
           * Set to 8 if item is Holy Water and other creature is vulnerable to
             turning.
           * If bit 8 of weapon bitmask set, add 2 * (rate of fire x2 - 1).
           * Add 3 if weapon is one-handed.
          Large weapon damage is not considered.)
13CA 1921 Combat AI equip weapon and shield
          Parameter: Pointer to Creature
          (* Calculate highest ranged weapon priority by call to 128D.
           * Calculate highest melee weapon priority by call to 128D; the
             default melee weapon is bare hands, with a weapon priority of 2.
           * Calculate highest shield priority as highest non-negative.
           * If highest ranged weapon priority is a bow without arrows, or a
             crossbow without bolts, ranged weapons are not considered.
           * Defaults to melee weapon if:
             * there is no ranged weapon to consider; or
             * highest ranged weapon priority is less than or equal to half of
               highest melee weapon priority
           * If highest ranged weapon priority is a throwable melee weapon, it
             is chosen.
           * Otherwise, the best melee weapon is chosen if there are any
             enemies within melee range, else the best ranged weapon is chosen.
           * Changing weapons now happens, but only if the current equipped
             weapon is both a different weapon and is not cursed.
           * If it is possible to equip a better shield than any current
             shield, that also now happens.)
1922 1926 Empty function
          Stub: 0038:0020

Segment 24B9 (IDA overlay 11): (GAME.OVR - add C5D1 for offset)
Begin End
122C 1233 "DungCom"
1234 123B "WildCom"
123C 1243 "RandCom"
1244 12E0 Combat load 2D map tile set
12E1 1402 Combat start initialize creatures
          (For all creatures:
           * Initialize combat information.
           * Set not PC or NPC flag.
           * Set direction; allies and hostiles always face each other.
           * Set morale for friendly allies that are not PCs or NPCs.)
1E1E 1E30 "A battle begins..."
1E31 1F8C Combat start
          Stub: 003B:0025
          (* Print "A battle begins..."
           * Set GBVM $6E33 (attacked allies) to 0.
           * Call 12E1 combat start initialize creatures.
           * Trigger any start of combat effects.)
1F8D 1F91 Empty function
          Stub: 003B:0020

Segment 26B3 (IDA overlay 12): (GAME.OVR - add E5D3 for offset)
Game initialization 2.
Begin End
0000 0015 "Loading...Please Wait"
0016 001D "sqrpaci"
001E 0024 "COMSPR"
0025 002A "ITEMS"
002B 002C ":"
002D 0614 Game initialization 2
          (* Allocate and clear memory for the GBVM:
             * 2048 bytes for GBVM zone 0 ($4900...4CFF, 16-bit bytes)
             * 2048 bytes for GBVM zone 1 ($6B00...6EFF, 16-bit bytes)
             * 1024 bytes for GBVM zone 2 ($9700...98FF, 16-bit bytes)
             * 7680 bytes for GBVM zone 3 ($9900...B6FF, 8-bit bytes)
           * Allocate and clear 2340 bytes for 3D wall graphics.
           * Allocate and clear 1024 bytes for 3D map.
           * Allocate memory for image buffers:
             * Current 8x8 symbol (8x8 pixels)
             * View area (168x168 pixels)
             * Combat icons (24x24 pixels each)
           * Define CGA and Tandy segment arrays (even if using EGA).
           * Define EGA offset array (even if using CGA or Tandy).
           * Initialize DS:6ABE animation data.
           * Set default coordinates to (15,1) facing west in New Phlan.
           * Set default settings: DS:49F5 portraits on, DS:49F6 monster
             pictures on, DS:49E2 delay 1.
           * Set DS:6DDE door opening array all to 1.
           * Call 0709:017C load game font.
           * Load default 8x8 symbol sets.
           * Load default 2D tile set.
           * Load ITEMS.
           * Call 0A48:1247 initialize RNG.
           * Call 3E45:3413 initialize spell function pointers.
           * Call 2715:31A2 initialize effect function pointers.)
0615 0619 Empty function
          Stub: 003E:0020

Segment 2715 (IDA overlay 13): (GAME.OVR - add EC5B for offset)
Effect handling.  Most of these functions are invoked via the function pointer
array at DS:682C, which has 139 entries; these in turn are usually called from
4208:02FA trigger effects with condition.  All such effect handlers have the
following signature:
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item *or* Effect
          Parameter 3: Boolean item unreadied *or* effect being removed
Begin End
0000 001E Nullify attack with effect ID
          Parameter: uint8 effect ID
          (If effect ID 0, check always succeeds.  Otherwise checks ID against
          current effect to check for; if they match, both damage and effect
          to check for are set to 0.)
001F 0057 Add effect if no effect lock
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 effect ID
          Parameter 3: uint8 effect strength
          Parameter 4: uint16 minutes remaining of effect
          Return in AL: Boolean if effect added
          (Calls 4208:0E52 to create effect, but only if the DS:681F effect
          lock flag is not on.  The parameter order is not the same.  Always
          sets effect removal calls effect handler to True.)
0058 010C Inflict status condition with message
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 status condition (6...8)
          Parameter 3: Pointer to String
          (Calls 16EC to display the message.  Does not change status condition
          if it is already 6...8.  Otherwise:
           * Inflict status.
           * Set hit points to 0.
           * Call 4208:100A remove effects after HP 0.
           * Trigger effects that occur upon being reduced to 0 HP.
           * Call 0 HP sound and graphics routines.)
010D 011C Bless effect handler
          Stub: 0041:002A
          Effect ID: 1
          (Increases morale by 5, and attack roll by 1.)
011D 013A Curse effect handler
          Stub: 0041:002F
          Effect ID: 2
          (Decreases morale by 5, minimum 0, and attack roll by 1.)
013B 016E Undead slaying weapon effect handler
          Stub: 0041:0034
          Effect ID: 3
          (If targeted creature is undead, increases both attack roll and
          damage by 2 each.)
016F 017E "starts to train"
017F 01C2 Starting to train with Manual of Bodily Health effect handler
          Stub: 0041:0039
          Effect ID: 4
          (Adds 43200 minutes of effect 7.)
01C3 0227 Flame tongue weapon effect handler
          Stub: 0041:003E
          Effect ID: 6
          (If regenerating, adds 1 to both attack roll and damage; if
          cold-based or avian, adds 2 to both; if undead, adds 3 to both.  Also
          sets element bitmask to magical fire.  The handler code looks correct
          to me; it just never triggers as it should.)
0228 0232 "is hardier"
0233 0376 Training with Manual of Body Health effect handler
          Stub: 0041:0043
          Effect ID: 7
          (Increases creature Constitution by 1.  Adds 60 minutes of effect 62
          if Constitution is now 20+.  Adjusts current and maximum HP, but
          this has several bugs: there is no check for Constitution hit point
          penalties; fighters do not get enough credit for Constitution
          15...19; there is no adjustment for number of classes; the adjustment
          is computed by division, not subtraction.)
0377 03AB Protection from Evil effect handler
          Stub: 0041:0048
          Effect ID: 8, 45
          (If current creature is evil, increases saving throw by 2, and
          decreases attack roll by 2.)
03AC 03E0 Protection from Good effect handler
          Stub: 0041:004D
          Effect ID: 9, 46
          (If current creature is good, increases saving throw by 2, and
          decreases attack roll by 2.)
03E1 03FF Resist Cold effect handler
          Stub: 0041:0052
          Effect ID: 10
          (If resistance bitmask bit 2 set, divides damage by 2, and increases
          saving throw by 3.)
0400 04B9 Charm effect handler
          Stub: 0041:0057
          Effect ID: 11
          (Handles both removing and adding effect:
           * Removing effect: restore original hostility flag, reset
             morale/status to 179 or 0/100.  This may not work right for NPCs.
           * Adding effect: save original hostility flag.)
04BA 05D5 Extra Strength effect handler
          Stub: 0041:005C
          Effect ID: 12, 38
          (Sets creature Strength to use highest Strength-modifying effect.
          Does not mark other Strength-modifying effects as not the highest.)
05D6 05EA Friends effect handler
          Stub: 0041:0061
          Effect ID: 14
          (Sets creature Charisma to effect strength.)
05EB 0646 Slow Poison damage effect handler
          Stub: 0041:0066
          Effect ID: 15
          (Re-adds this effect for 10 minutes, then inflicts 1 point of
          irresistible damage if the creature has at least 2 hit points.)
0647 064D Read Magic effect handler (empty function)
          Stub: 0041:006B
          Effect ID: 16
064E 0678 Shield effect handler
          Stub: 0041:0070
          Effect ID: 17
          (* Set damage to 0 if spell being cast is Magic Missile, and is not
             from a wand.
           * Add 1 to saving throw.
           * Set Armor Class to 3 if that is better.)
0679 06E3 Gnome THAC0 bonus effect handler
          Stub: 0041:0075
          Effect ID: 18
          (Adds 1 to attack roll if the currently targeted creature is a
          kobold or goblin, defined as its name being a match for a member of
          the size-4 array at DS:0342.  This doesn't work properly against a
          GOBLIN GUARD.)
06E4 0702 Resist Fire effect handler
          Stub: 0041:007A
          Effect ID: 20
          (If resistance bitmask bit 1 set, divides damage by 2, and increases
          saving throw by 3.)
0703 070E "is silenced"
070F 0763 Silence, 15' Radius effect handler
          Stub: 0041:007F
          Effect ID: 21
          (Sets byte 1 and 2 of combat information to 0.)
0764 0774 "dies from poison"
0775 07D1 Slow Poison expiration effect handler
          Stub: 0041:0084
          Effect ID: 22
          (If effect 55 is present, kills the character and removes effect 15.
          Does not remove effect 55.)
07D2 07DF "Gains an item"
07E0 0917 Spiritual Hammer effect handler
          Stub: 0041:0089
          Effect ID: 23
          (The hammer always has a +1 magical bonus.  A creature can't get a
          Spiritual Hammer while already holding one, or with a full
          inventory.)
0918 0946 Invisibility effect handler
          Stub: 0041:008E
          Effect ID: 25
          (Checks if current creature has effect 24, and turns off the
          ability to target if it does.  Always reduces attack roll by 4
          regardless.)
0947 09B1 Dwarf THAC0 bonus effect handler
          Stub: 0041:0093
          Effect ID: 26
          (Adds 1 to attack roll if the currently targeted creature is a
          half-orc, goblin, hobgoblin, or orc, defined as its name being a
          match for a member of the size-8 array at DS:0382.  This doesn't work
          properly against a GOBLIN GUARD, HOBGOBLIN LDR, or GRISHNAK.)
09B2 09BF "lost an image"
09C0 0A3C Mirror Image effect handler
          Stub: 0041:0098
          Effect ID: 28
          (Only effective against targeted spells, unlike later games.)
0A3D 0A58 Ray of Enfeeblement effect handler
          Stub: 0041:009D
          Effect ID: 29
          (Reduces damage by 25%.)
0A59 0A64 "is coughing"
0A65 0B10 Coughing from Stinking Cloud effect handler
          Stub: 0041:00A2
          Effect ID: 30
          (Removes all bonuses from Dexterity and shield, and inflicts a +4
          penalty to AC on top of that; also prevents spellcasting.)
0B11 0B1A "collapses"
0B1B 0BAB Animate Dead effect handler
          Stub: 0041:00A7
          Effect ID: 32
          (Upon removal, for affected animated creature:
           * Set status to Dead.
           * Restore original hostility flag.
           * Remove vulnerability to turn undead.
           * Creature type is set to 0 (humanoid).
           * Base movement is set to 12.)
0BAC 0BCE Blind effect handler
          Stub: 0041:00AC
          Effect ID: 33
          (Decreases attack roll and saving throw by 4 each; penalizes
          both regular AC and back AC by 4 as well.)
0BCF 0C05 Diseased effect handler
          Stub: 0041:00B1
          Effect ID: 34
          (Calls effect handler for effect 43 Strength drain, and
          effect 44 hit point drain.)
0C06 0C14 Affected by allied Prayer effect handler
          Stub: 0041:00B6
          Effect ID: 35
          (Increases attack roll and saving throw by 1 each.)
0C15 0C25 Bestow Curse effect handler
          Stub: 0041:00BB
          Effect ID: 36
          (Decreases attack roll and saving throw by 4 each.)
0C26 0C45 Blinking effect handler
          Stub: 0041:00C0
          Effect ID: 37
          (If action hasn't already been taken this round, suppresses ability
          to target and sets attack roll to -1.)
0C46 0C4A "ages"
0C4B 0CA7 Hasted effect handler
          Stub: 0041:00C5
          Effect ID: 39
          (Ages the creature by 1 year if that hasn't yet happened.  Doubles
          movement or physical attacks.)
0CA8 0CC2 "The air clears a little..."
0CC3 0FA1 Cast Stinking Cloud effect handler
          Stub: 0041:00CA
          Effect ID: 40
          (Removes Stinking Cloud this creature is responsible for.)
0FA2 0FAB "Avoids it"
0FAC 101C Avoid ranged physical attack
          Parameter 1: uint8 percent chance to avoid physical attack
          Parameter 2: Pointer to targeted creature
101D 1085 Find damaging weapon
          Parameter: Pointer to Creature
          Return in DX:AX: Pointer to damaging weapon
          (Arrows with bow, bolts with crossbow, equipped primary weapon
          otherwise if neither, nil otherwise.)
1086 10C0 Protection from Normal Missiles effect handler
          Stub: 0041:00CF
          Effect ID: 41
10C1 10D1 Slowed effect handler
          Stub: 0041:00D4
          Effect ID: 42
          (Halves movement or physical attacks.)
10D2 10DD "is weakened"
10DE 1167 Disease Strength drain effect handler
          Stub: 0041:00D9
          Effect ID: 43
          (Re-adds this effect for 60 minutes, subject to effect lock.  If
          effect was re-added, creature Strength decreases by 1 if above 3,
          otherwise effect 31 is added indefinitely.)
1168 11F8 Disease hit point drain effect handler
          Stub: 0041:00DE
          Effect ID: 44
          (Re-adds this effect for 10 minutes, subject to effect lock.  If
          effect was re-added, hit points decrease by 1 if at least 2,
          otherwise effect 31 is added indefinitely.)
11F9 1267 Dwarf/gnome AC bonus vs. giants effect handler
          Stub: 0041:00E3
          Effect ID: 47
          (Applies only if current creature is a type 1 monstrous humanoid, and
          whose icon has width 1 and height 2.  Then the other creature name
          is checked against the array at DS:0402; if there is a match,
          decreases attack roll by 4.  The loop goes to 8 even though only 5
          entries are defined.  Also, I'm not sure why "current creature" and
          "other creature" both get checked here.)
1268 126F "BUGBEAR"
1270 1275 "GNOLL"
1276 12B1 Gnome AC bonus vs. bugbears and gnolls effect handler
          Stub: 0041:00E8
          Effect ID: 48
          (If the current creature is a type 1 monstrous humanoid, and its name
          is either "BUGBEAR" or "GNOLL", decreases attack roll by 4.)
12B2 12FA Prayer effect handler
          Stub: 0041:00ED
          Effect ID: 49
          (If effect hostility flag matches caster, invokes effect 35;
          otherwise decrease both attack roll and saving throw by 1.)
12FB 133E Mummy rot magical healing prevention effect handler
          Stub: 0041:00F2
          Effect ID: 50
          (Re-adds this effect for 10 days, subject to effect lock; if re-added
          heals 1 hit point.)
133F 1354 Helpless effect handler
          Stub: 0041:00F7
          Effect ID: 31, 51, 52, 53
          (Calls 00BA:2637 end creature actions this combat round.)
1355 136B Bronze dragon repulsion effect handler (empty function)
          Stub: 0041:00FC
          Effect ID: 54
          (Not implemented.)
136C 1362 Poisoned effect handler (empty function)
          Stub: 0041:0101
          Effect ID: 55
1363 1381 Wearing Ring of Invisibility effect handler
          Stub: 0041:0106
          Effect ID: 56
          (Adds effect 25 for 1 minute.)
1382 138F "Rots..."
138A 1398 "Dies rots away"
1399 1451 Mummy rot degeneration effect handler
          Stub: 0041:010B
          Effect ID: 57
          (Nothing happens if effect lock is active.  Otherwise:
           * Reduce creature Charisma by 2, to a minimum of 3.
           * If not yet time to die, re-apply effect for 43200 minutes.
           * If time to die, permanently kill creature.)
1452 1471 Immobile effect handler
          Stub: 0041:0110
          Effect ID: 58
          (Prevents creature from moving.  Also cancels attack if DS:681D is
          set.)
1472 148F Troll add regeneration effect handler
          Stub: 0041:0115
          Effect ID: 59
          (Adds effect 98.)
1490 14EA Wearing Ring of Fire Resistance effect handler
          Stub: 0041:011F
          Effect ID: 61
          (Reduces damage per die by 2, to a minimum of 1 per die.  Reduces
          damage to 0 if magic-resistant.)
14EB 152E Regenerating from high Constitution effect handler
          Stub: 0041:011F
          Effect ID: 62
          (Reapplies effect for 60 minutes, subject to effect lock, then
          restores 1 hit point to creature.)
152F 153A "is Poisoned"
153B 1544 "is killed"
1545 15DB Poison attack
          Parameter 1: Pointer to Creature
          Parameter 2: int8 save modifier
          (Creature rolls saving throw versus poison.  Nothing happens if it
          succeeds; otherwise the creature gets effect 55 indefinitely then is
          killed.)
15DE 15EA "is Paralyzed"
15EB 155C Paralysis attack
          Parameter 1: Pointer to Creature
          Parameter 2: uint16 minutes of paralysis
          Parameter 3: int8 save modifier (unreferened)
          (Creature rolls saving throw versus paralysis.  Nothing happens if it
          succeeds; otherwise the creature gets effect 52 for the specified
          number of minutes.  The save modifier parameter is not actually
          referenced.)
165D 1670 Melee poison attack with no save modifier effect handler
          Stub: 0041:0124
          Effect ID: 64
1671 1684 Melee poison attack with +4 save modifier effect handler
          Stub: 0041:0129
          Effect ID: 65
1685 1698 Melee poison attack with +2 save modifier effect handler
          Stub: 0041:012E
          Effect ID: 66
1699 16BA Melee paralysis attack by thri-kreen effect handler
          Stub: 0041:012E
          Effect ID: 67
          (Calls 155C, adding effect 52 for 2d8 minutes.)
16BB 16E5 Melee paralysis attack by ghoul effect handler
          Stub: 0041:0133
          Effect ID: 68
          (If creature is not an elf, calls 155C, which adds effect 52 for 63
          minutes.)
16E6 170A Melee paralysis attack by drider effect handler
          Stub: 0041:013D
          Effect ID: 69
          (Calls 155C, adding effect 52 for 10+1d9 minutes.  Passes unused -2
          save modifier.)
170B 171E Melee poison attack with -2 save modifier effect handler
          Stub: 0041:0142
          Effect ID: 70
171F 172F Dust of Disappearance effect handler
          Stub: 0041:0147
          Effect ID: 71
          (Unconditionally both turns off the ability to target, and reduces
          attack roll by 4.)
1730 175D Camouflaged effect handler (Cloak of Elvenkind)
          Stub: 0041:014C
          Effect ID: 72
          (95% of the time, confers effect 25 for 1 minute.  No check for
          whether the creature is outside.)
175E 176E "Sucks some Blood"
176F 18B4 Blood drain effect handler
          Stub: 0041:0151
          Effect ID: 75
          (Inflicts 1d4 damage upon victim.  If total damage caused by this
          effect is at least 12, effect is removed.)
18B5 1927 Blood drain attachment effect handler
          Stub: 0041:0156
          Effect ID: 76
          (* Add 207 minutes of effect 75 to this attacker; the upper 4 bits of
             this are the damage clock, effect strength is already used as the
             index of the victim.
           * Add effect 58 to victim and triggers it.)
1928 1934 "is held fast"
1935 19D8 Bite and hold effect handler
          Stub: 0041:015B
          Effect ID: 77
          (No effect if victim has Strength 19 or more.  Adds effect 74, then
          adds and triggers effect 58 on victim.)
19D9 1A18 Healed from unconscious to positive HP effect handler
          Stub: 0041:0160
          Effect ID: 78
          (For Slow Poison, not other means of healing.)
1A19 1A4B Melee fire touch effect handler
          Stub: 0041:0165
          Effect ID: 79
          (Inflicts additional 2d10 magical fire damage.)
1A4C 1A7E Melee acid squirt effect handler
          Stub: 0041:016A
          Effect ID: 80
          (Inflifcts additional 1d4 acid damage.)
1A7F 1A95 "is paralyzed with fear"
1A96 1AA9 "is weakened by fear"
1AAA 1B90 Dragon fear aura effect handler
          0041:016F
          Effect ID: 81
          (* Opponents with 0...3 HD must save vs. spell or receive effect 52
             indefinitely.
           * Opponents with 4...5 HD must save vs. spell or receive effect 2
             indefinitely.
           No effect on opponents with 6+ HD.)
1B91 1BA7 "is paralyzed with fear"
1BA8 1C8C Mummy fear aura effect handler
          0041:0174
          Effect ID: 82
          (Opponents must save vs. paralysis or receive effect 52 for 1d4
          minutes.  Everyone in a party of 6 gets a +1 saving throw bonus.
          Humans get a +2 saving throw bonus.)
1C8D 1C95 "gazes..."
1C96 1CA2 "reflects it!"
1CA3 1CAC "is Stoned"
1CAD 1E62 Petrifying gaze effect handler
          Stub: 0041:0179
          Effect ID: 83
          (If gaze is reflectable and target has anything with "Mirror" in its
          name equipped, gazing creature becomes target.  Target then must
          save vs. petrification or be turned to stone.)
1E63 1E6B "Gazes..."
1E6C 1E76 "is charmed"
1E77 2001 Charming gaze effect handler
          Stub: 0041:017E
          Effect ID: 84
          (Invokes the Charm Person spell handler, costing neither a spell slot
          nor an action, and with a -2 saving throw penalty.)
2002 20DE Determine class to drain (nested function of 2122)
          Return in AL: class to drain
          (The class to be drained is whichever one has the highest experience
          requirement were it reduced by one.  The new experience total is put
          in a stack variable of the enclosing scope.)
20DF 20E6 " levels"
20E7 20EE "a level"
20EF 20FA "is drained "
20FB 210A "is dead forever"
210B 2117 "max,cur,lost"
2118 2121 "is killed"
2122 23A3 Drain levels
          Parameter 1: Pointer to creature
          Parameter 2: uint8 levels to drain
          (Permanently kills creature if either animated, or a level is drained
          at 1 hit die.  Level lost is that requiring the highest experience,
          which is restorable.  Experience loss is to the minimum experience
          required to maintain levels after that; this is not fully restorable.
          Restorable maximum and current hit point loss is equal to current
          maximum HP divided by total number of levels; if this would reduce
          hit points to zero, the creature dies, but not permanently.  Base
          skills and statistics are recalculated afterwards.)
23A4 23C1 Melee drain 1 level effect handler
          Stub: 0041:0183
          Effect ID: 85
23C2 23DF Melee drain 2 levels effect handler
          Stub: 0041:0188
          Effect ID: 86
23E0 23EB "is Diseased"
23EC 248F Melee mummy rot attack effect handler
          Stub: 0041:018D
          Effect ID: 87
          (No effect if victim already has effect 50.  Otherwise, adds 14400
          minutes of effect 50 and 43200 minutes of effect 57.)
2490 24D8 Displaced effect handler
          Stub: 0041:0192
          Effect ID: 89
          (If combat round and attack roll are both 0, turns off upper 4 bits
          of effect strength.  If not, checks bit 16 of effect Strength: no
          effect if set, else it is set and attack roll is set to -1.)
24D9 2547 Constitution poison saving throw bonus effect handler
          Stub: 0041:0197
          Effect ID: 90
          (Adds to saving throw for Constitution 4...20.)
2548 2555 "is unaffected"
2556 25A1 Immunity to electricity and Magic Missile effect handler
          Stub: 0041:019C
          Effect ID: 91
          (Does not provide immunity to the Wand of Magic Missile.)
25A2 25BB Half damage from fire effect handler
          Stub: 0041:01A1
          Effect ID: 93
          (If resistance bitmask bit 1 set, divides damage by 2.)
25BC 2604 Half damage from blunt or piercing weapons effect handler
          Stub: 0041:01A6
          Effect ID: 94
          (If weapon type has either bit 1 or bit 128 set, divides damage by
          2, which can be to 0.)
2605 260F "Falls dead"
2610 264A Fighting on effect handler
          Stub: 0041:01AB
          Effect ID: 95
          (Sets effect removal flag trigger to False.  Creature then dies if it
          is in play.)
264B 2689 Immunity to weapons that are neither magical nor silver special
          effect handler
          Stub: 0041:01B0
          Effect ID: 96
          (If creature's weapon does not exist, or is neither magical nor
          silver, damage is reduced to 0.)
268A 26FF Constitution spell/wand saving throw bonus effect handler
          Stub: 0041:01B5
          Effect ID: 97
          (Adds to saving throw for Constitution 4...20.)
2700 272F Regenerate 3 hit points per round effect handler
          Stub: 0041:01BA
          Effect ID: 98
2730 27D8 Can fight on effect handler
          Stub: 0041:01BF
          Effect ID: 99
          (Adds 1d4+1 minutes of effect 95 if hit points reduced to -6...0.)
27D9 2813 Troll vulnerability to fire and acid effect handler
          Stub: 0041:01C4
          Effect ID: 100
          (Only works if all damage is fire or acid.  Adds 3d6 minutes of
          effect 102 if any other type of damage is inflicted.)
2814 2865 Troll add regeneration effect handler
          Stub: 0041:01C9
          Effect ID: 101
          (If lacking effects 59 and 98, adds effect 59 for 3 minutes.)
2866 28A4 Troll returning from going down effect handler
          Stub: 0041:01CE
          Effect ID: 102
          (Re-applies effect for 1 minute if revival triggers but failed.)
28A5 28BE "Turns gaseous and escapes"
28BF 2900 Gaseous form effect handler
          Stub: 0041:01D3
          Effect ID: 103
          (Gaseous form is equivalent to fleeing.)
2901 2914 Thri-kreen missile evasion effect handler
          Stub: 0041:01D8
          Effect ID: 104
          (Chance of evasion is 60%.)
2915 2975 Magic resistance
          Parameter: uint8 percent chance of spell success at level 11
2976 2983 Magic resistance 50% effect handler
          Stub: 0041:01DD
          Effect ID: 105
          (No monster has this.)
2984 2991 Magic resistance 85% effect handler
          Stub: 0041:01E2
          Effect ID: 106
          (Effectively 100% magic resistance versus cast spells and scrolls.)
2992 29B5 Elf resistance 90% to sleep and charm effect handler
          Stub: 0041:01E7
          Effect ID: 107
          (90% chance to prevent effects 11 and 53.)
29B6 29CA Immunity to sleep and charm effect handler
          Stub: 0041:01EC
          Effect ID: 108
          (100% chance to prevent effects 11 and 53.)
29CB 29D8 Immunity to paralysis effect handler
          Stub: 0041:01F1
          Effect ID: 109
          (100% chance to prevent effect 52.)
29D9 29EF Immunity to cold effect handler
          Stub: 0041:01F6
          Effect ID: 110
29F0 2A10 Immunity to paralysis and poison effect handler
          Stub: 0041:01FB
          Effect ID: 111
          (Immunity to Stinking Cloud, and 100% chance to prevent effects 52
          and 55.)
2A11 2A27 Immunity to fire effect handler
          Stub: 0041:0200
          Effect ID: 112
2A28 2A6C Efreeti fire resistance effect handler
          Stub: 0041:0205
          Effect ID: 113
          (-1 damage per damage die, minimum damage equal to dice.)
2A6D 2A86 Half damage from electricity effect handler
          Stub: 0041:020A
          Effect ID: 114
          (Damage is rounded down, which can be to 0.)
2A87 2AE5 Half damage from piercing or slashing weapons effect handler
          Stub: 0041:020F
          Effect ID: 115
          (If weapon type is 0 or has bit 1 set, divides damage by 2.)
2AE6 2B1F Half damage from magical weapons effect handler
          Stub: 0041:0214
          Effect ID: 116
          (If weapon has a +1 or higher bonus, divides damage by 2.)
2B20 2B62 Vulnerability to holy water effect handler
          Stub: 0041:0219
          Effect ID: 117
          (If item type is 85, inflicts 1d6 damage.)
2B63 2B7C Half damage from cold effect handler
          Stub: 0041:021E
          Effect ID: 118
2B7D 2BC7 Immunity to non-magical weapons effect handler
          Stub: 0041:0223
          Effect ID: 119
          (Weapons with a minus do count as magical.  Immunity only applies if
          attacker is of a PC race or has fewer than 3 HD.)
2BC8 2C10 Boulder evasion effect handler
          Stub: 0041:0228
          Effect ID: 120
          (50% chance of avoiding a weapon of type 87 or 88.)
2C11 2C1B "Spits Acid"
2C1C 2D37 Anhkheg acid squirt attack effect handler
          Stub: 0041:022D
          Effect ID: 121
          (Only actually triggers 25% of the time, and can only happen at range
          3 maximum.  Does 8d4 damage, save vs. breath weapon for half damage.
          There's nothing making this an actual acid attack.)
2D38 2D87 Mummy vulnerability to fire effect handler
          Stub: 0041:0232
          Effect ID: 122
          (Flasks of oil inflict 3d8 damage; magical *or* fire attacks do 1
          extra damage per die.)
2D88 2DE3 Immunity to weapons that are neither silver nor magical special
          effect handler
          Stub: 0041:0237
          Effect ID: 123
          (Magical weapons do full damage; else silver weapons do half damage;
          anything else does 0 damage.)
2DE4 2E07 Half-elf resistance 30% to sleep and charm effect handler
          Stub: 0041:023C
          Effect ID: 124
          (30% chance to prevent effects 11 and 53.)
2E08 2E36 Immunity to sleep, charm, paralysis, and poison effect handler
          Stub: 0041:0241
          Effect ID: 125
          (100% chance to prevent effects 11, 52, 53, and 55, plus immunity to
          Stinking Cloud.)
2E37 2ED9 Suppressible gaze attack effect handler
          Stub: 0041:0246
          Effect ID: 126
          (Cannot gaze at enemies equipping any item with "Mirror" in the name,
          or a Wooden Holy Symbol of Tyr.)
2EDA 2F4A Ready item effect handler
          Stub: 0041:024B
          Effect ID: 129, 133, 134, 136, 139
          (If item is unreadied, effect specified in item property 2 is removed
          from creature.  If item is readied, effect specified in item property
          2 is added to the creature, and the effect handler is called with
          that effect ID.)
2F4B 2F56 "is stronger"
2F57 30A4 Gauntlets of Ogre Power effect handler
          Stub: 0041:0250
          Effect ID: 131
30A5 311A Aligned weapon effect handler
          Stub: 0041:0255
          Effect ID: 132
          (If readying aligned weapon, weapon alignment in lower 4 bits of item
          property 2 must match character alignment, otherwise character takes
          damage in upper 4 bits of item property 2.)
311B 3133 "Must have Giant Strength"
3134 3179 Boulder effect handler
          Stub: 0041:025A
          Effect ID: 135
          (Boulders may not be equipped without at least Strength 19.)
317A 319A Spiritual Hammer effect handler
          Stub: 0041:025F
          Effect ID: 137
          (If Spiritual Hammer is unreadied, removes effect 23.)
319B 31A1 Empty function effect handler
          Stub: 0041:0264
          Effect ID: 5, 13, 19, 24, 27, 127, unimplemented effects (60/63/92)
          (Called for effects that don't require any specific handling.)
31A2 38A8 Initialize effect function pointer array
          Stub: 0041:0025
          (Defines a size 139 array at DS:682C, all pointing to a stub that
          jumps to a function in overlay 13 or 14.  The pointer for effect 88
          is defined elsewhere.)
38A9 38AD Empty function
          Stub: 0041:0020

Segment 2AA0 (IDA overlay 14): (GAME.OVR - add 127FB for offset)
Begin End
0000 0122 Combat round start creature setup
          Stub: 0068:0025
          Parameter: Pointer to Creature
          (* Set spell being cast to 0 (none).
           * Roll for and calculates initiative.
           * Set movement.)
0123 0190 Combat calculate creature movement
          Stub: 0068:002A
          Parameter: Pointer to Creature
          Return in AL and DS:681A: uint8 movement times 2 (0...192)
          (Starts with current creature movement; adds GBVM $6E72 and the
          effects of haste, slow, and immobility.)
0191 0231 Combat calculate weapon damage
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: uint8 (1 = primary attack, 2 = secondary attack)
          Return at DS:6818: uint8 damage
          (* Roll damage according to attacker's weapon and Strength.
           * Apply any backstab multiplier, if applicable.
           * Trigger effects of types 4 and 5.
           * Set element bitmask at DS:6819 to 0.)
0232 023D "-Backstabs-"
023E 024C "slays helpless"
024D 0254 "Attacks"
0255 0263 "(from behind) "
0264 0277 "with one cruel blow"
0278 0284 "Hitting for "
0285 028C " point "
028D 0295 " points "
0296 029F "of damage"
02A0 02AA "and Misses"
02AB 02B7 "lost a spell"
02B8 02C1 "goes down"
02C2 02CE "and is Dying"
02CF 02EE Set of status conditions that display message saying target is killed
02EF 02F8 "is killed"
02F9 0626 Combat process attack result
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: uint8 attack type (0 = normal, 1 = from behind,
            2 = backstab, 3 = helpless)
          Parameter 4: uint8 damage inflicted
          Parameter 5: uint8 damage displayed
          Parameter 6: Boolean is hit
          (* Inflict damage, setting status conditions if appropriate.
           * Interrupt spellcasting if appropriate.
           * If defender reduced to 0 HP:
             * Remove all effects that disappear if that happens
             * Trigger reduced to 0 HP effects
             * Display icon and play sound effect for 0 HP
           * Print messages for the above appropriately.)
0627 0711 Combat check for creature moving next to guarding enemies
          Parameter: Pointer to Creature
0712 08B1 Combat move creature
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 direction (0...7)
          (Call's responsibility to check that creature is not blocked or
          trying to flee.)
0C4F 0C57 "Got Away"
0C58 0C69 "Escape is blocked"
0C6A 0D22 Combat flee attempt
          Stub: 0068:0039
          Parameter: Pointer to Creature
          Return in AL: Boolean True
          (* Compare creature movement to highest enemy movement.
           * Determine success as described in Encumbrance and Movement.
             * If success, call 4208:0F06 put creature out of play as Running.
             * If failure, call 00BA:2637 end creature actions.)
0D23 0E51 Combat creature set current attacks times 2
          Stub: 0068:003E
          Parameter: Pointer to Creature
          (Takes into account weapon, combat round, slow/haste, and number of
          attacks already used.)
0E52 0E7A Combat adjusted attacks
          Paramter in AL: uint8 attacks times 2
          Return in AL: uint8 attacks adjusted for round number
          (Adds 1 every other round, then divides by 2.)
0E7B 0E81 "sweeps"
0E82 1084 Combat sweep attempt
          Stub: 0068:0043
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Return in AL: Boolean if a sweep happened
1130 113F "turns undead..."
1140 1149 "is turned"
114A 1156 "Is destroyed"
1157 1169 "Nothing Happens..."
116A 1350 Combat turn undead
          Stub: 0068:004D
          Parameter: Pointer to turning cleric
          (As described in Turning Undead.)
1351 1405 Combat turn undead find target
          Stub: 0068:0052
          Parameter 1: Pointer to turning cleric
          Parameter 2: Pointer to Pointer to undead
          Return at Pointer: Pointer to target undead
          (Target undead is the lowest-level undead in line of sight; ties
          broken by lower distance.)
1406 17F5 Combat attack
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: Boolean is from behind
          Parameter 4: Pointer to Pointer to Boolean creature done this round
          Return at Pointer: Boolean creature done this round
          (* If defender is helpless:
             * Play sound effect 7
             * Increment current number of attacks by 1
             * Automatically does enough damage to set defender HP to -5
             * Set all attacker remaining attacks to 0
             * Set attacker done this round
             * Remove attacker invisibility
           * If defender is not helpless:
             * Determine if Large weapon damage should be done; sets attacker
               damage if approrpriate
             * Trigger defender Armor Class effects
             * Determine whether attack is from behind; attack is considered
               from behind if either this check passes or caller says so
             * Determine whether attack is backstab
             * Apply any penalties for a ranged attack
             * Deduct 1 from attacker remaining attacks
             * Increment current number of attacks by 1
             * Remove attacker invisibility
             * Perform attack roll; if attack hits:
               * Play sound effect 7
               * Call 0191 calculate weapon damage
               * Call 02F9 process attack result
               * Trigger attacker weapon damage effects
             * Repeat until defender reduced to 0 HP, or attacker exhausts
               attacks remaining
             * If no attacks hit:
               * Play sound effect 9
               * Display message saying attacker missed
               * Set attacker done this round.)
1B1E 1BD7 Combat modify defense for distance
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: Pointer to uint8 defender 60 minus AC
          Return in Pointer: modified defender 60 minus AC
          (No effect for any melee attack.  For a ranged attack, subrange is
          item range minus 1 then divided by 3.  Any attack more than 1
          subrange away adds 2 to defense; any attack more than 2 subranges
          away adds 3 to defense.)
1BD8 1BF7 Set of status conditions that are invalid for Cure Light Wounds
1BF8 1E15 Find target for Cure Light Wounds
          Stub: 0068:0061
          Parameter 1: Pointer to active Creature
          Parameter 2: Pointer to Pointer to target Creature
          Return in AL: Boolean if any appropriate target found
          (Target creature must be no more than 1 tile away from active
          creature.  Checks all nine directions.
           * Searches for all conscious creatures who have less than maximum
             hit points and have the same hostility flag.  Active creature is
             itself highest priority if at less than half maximum hit points,
             else highest priority is whoever has the fewest hit points.
           * Also searches for unconscious creatures within range.  I don't see
             any logic stopping a hostile monster from healing an unconscious
             character.  Highest priority is whichever unconscious creature is
             checked last; the order is north, northeast, ..., northwest, same
             square.
           * Conscious characters are higher priority than unconscious ones
             if they have fewer than 7 hit points.)
20AD 20C2 "Already been targeted"
20C3 23F4 Combat cast spell target menu
          Stub: 0068:0066
          Parameter 1: uint8 spell ID
          Parameter 2: Boolean unknown
          Parameter 3: Pointer to Boolean spell cast flag
23F5 2404 "Camp Only Spell"
2405 2413 "Begins Casting"
2414 2573 Combat cast spell
          Stub: 0068:006B
          Parameter 1: uint8 spell ID (0 to ask player for spell)
          Parameter 2: unknown 8-bit
          Parameter 3: Pointer to Boolean spell cast flag
2574 263C Determine if weapon attack is backstab
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Return in AL: Boolean
263D 26AF Determine direction from active creature to target creature
          Stub: 0068:007A
          Parameter 1: Pointer to active Creature
          Parameter 2: Pointer to target Creature
          Return in AL: uint8 direction (0...7)
          (Returns closest direction, not necessarily exact.  Returns 0 = north
          if active and target creature are the same.)
26B0 2878 Combat ranged weapon attack animation and sound
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: Pointer to ranged weapon
2879 2907 Combat calculate hostile creature hit points percent remaining
          Stub: 0068:007F
          (Current hit points only count if hostile creature is in play;
          maximum hit points don't look at that.  The precise calculation is
          ((current total * 20) / maximum total) * 5.)
2908 2989 Combat calculate highest enemy movement
          Stub: 0068:0084
          Parameter: Pointer to Creature
          Return in AL: uint8 highest in play enemy movement
          (There is no check for line of sight.)
298A 2997 "Attack Ally: "
2998 2A68 Combat check for attack on ally
          Stub: 0068:0070
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Return in AL: Boolean continue with attack
          (Asks player to confirm a physical attack on ally.  If confirmed:
           * Set GBVM $6E33 party attacked allies to 1.
           * Set hostility flag on any allied NPC.)
39C9 39D1 "Rakes..."
39D2 3A85 Rear claw rake effect handler
          Stub: 0068:008E
          Effect ID: 73
          (If two melee attacks have hit this round, adds two secondary melee
          attacks that do 2d4 damage and triggers them.)
3A86 3B78 Bite and hold process effect handler
          Stub: 0068:0093
          Effect ID: 74
          (Sets up a 3d4 primary melee attack for the next round.  Removes
          itself and effect 58 once that happens, or if either creature goes
          out of play.)
3B79 3B7E "STING"
3B7F 3B92 "The Gods intervene!"
3B93 3C6C Combat STING victory cheat
          Stub: 0068:0098
          Return in AL: Boolean victory cheat activated
3C6D 3C71 Empty function
          Stub: 0068:0020

Segment 2E68 (IDA overlay 15): (GAME.OVR - add 166CB for offset)
Begin End
0000 0108 Change barrier to impassable
          Parameter 1: int8 X-coordinate
          Parameter 2: int8 Y-coordinate
          Parameter 3: uint8 facing (0...7)
0109 0235 Change barrier to passable
          Parameter 1: int8 X-coordinate
          Parameter 2: int8 Y-coordinate
          Parameter 3: uint8 facing (0...7)
0236 0293 Does party have thief skill
          Parameter: uint8 thief skill index (0...7)
          Return in AL: Boolean
0294 04DE Bash door
          Return in AL: Boolean if door successfully bashed down
          (Checks Strength as described in Statistic: Strength.)
04DF 05AA Pick lock
          Return in AL: Boolean if lock successfully picked
          (Rolls against Open Locks skill for all Okay characters.)
05AB 05ED Find memorized spell
          Parameter 1: uint8 spell ID
          Parameter 2: Pointer to Creature
          Return in AL: uint8 spell book index (255 if not found)
05EE 0647 Find character with spell
          Parameter: uint8 spell ID:
          Return in DX:AX: Pointer to character (nil if not found)
          (Pointer is to the first character found.)
0648 068C Party casts Knock
          Return in AL: Boolean if Knock successfully cast
068D 073A Move forward command
          (* Resets GBVM $6DD5 to 0.
           * Returns if there is an impassable barrier in front of the party.
           * Determines new coordinates.
           * If a coordinate goes out of range, wraps coordinate then sets
             GBVM $6DD5 to 1.
           Does not actually move the party.)
073B 07F3 Move party forward on 3D map
07F4 0817 "The river's stench drives you back."
0818 0979 Move party in wilderness
097A 097A ""
097B 0983 "Not Here"
0984 0988 "ICON"
0989 0D4B Map main menu
          Stub: 0072:002A
          Return in AL: uint8 char code
          (Returns if:
           * in a 3D map, the player tries to move forward
           * in the Wilderness, the player tries to move in any direction
           * the "E"ncamp command is issued
           * the "L"ook command is issued
           Anything else is handled here.)
0D4C 0D50 "Bash"
0D51 0D56 " Pick"
0D57 0D5D " Knock"
0D5E 0D63 " Exit"
0D64 0D6C "Locked. "
0D6D 10A6 Resolve movement command
          Stub: 0072:0025
          (* Disallow movement if GBVM $6DC9 is 255.
           * If on a 3D map at a door, handle door menu.
           * Move party if possible.)
10A7 10AB Empty function
          Stub: 0072:0020

Segment 2F73 (IDA overlay 16): (GAME.OVR - add 17831 for offset)
Camp.
Begin End
0000 0158 Camp spell preparation time
          Parameter: Pointer to Creature
          Return in AX: uint16 minutes of total preparation time
          (Also sets base preparation time on character.)
0159 019B Reset spell memorization
          Parameter: Pointer to Creature
          (Unmarks all spells marked as to be memorized.)
019C 0213 Reset spell scribing
          Parameter: Pointer to Creature
          (Unmarks all scroll spells marked as to be scribed.)
0214 025B Reset party spell camp activities
          (Resets all spell memorization and scribing for the entire party.)
025C 0301 Count of spell slots remaining
          Parameter 1: int8 spell level (1...3)
          Parameter 2: int8 spell type (0...1)
          Return in AL: uint8 spell slots remaining
          (For current character, for specific level and type.)
0302 0321 "cannot cast spells in this area"
0322 0338 "is in no condition to "
0339 0348 "cast any spells"
0349 0358 "memorize spells"
0359 036B "scribe any scrolls"
036C 0488 Can current character perform spell activity
          Parameter: uint8 spell activity type (1 = casting, 2 = memorizing,
            3 = scribing)
          Return in AL: Boolean can perform spell activity
          (Casting is not possible in an anti-magic zone; everything is not
          possible if status is not Okay.  Prints error message if returning
          False.)
0489 04A0 "has no spells memorized"
04A1 056D Noncombat cast spell menu
          Stub: 0075:002A
077A 0823 Camp rest menu
          Parameter: Pointer to Boolean camp interrupted
0824 08BE Sort memorized spells
          (For current character.  The bit 128 memorization flag is ignored.)
08BF 08D6 "Memorize These Spells? "
08D7 08F1 "cannot memorize any spells"
08F2 0909 "Memorize these spells? "
090A 0AB8 Camp memorize menu
0AB9 0ACE "Scribe These Spells? "
0ACF 0AE6 "has no copyable scrolls"
0AE7 0B02 "You already know that spell"
0B03 0B25 "You are already scibing that spell"
0B26 0B44 "You can not scribe that spell."
0B45 0B5A "Scribe these spells? "
0B5B 0E36 Camp scribe menu
0E37 0EBB Add String to string linked list (nested procedure of 0FBC)
          Parameter 1: Boolean title flag
          Parameter 2: String
0EBE 0EBF " "
0EC0 0EC7 "Funky--"
0EC8 0EE8 "Studying Manual of Bodily Health"
0EE9 0F0E "Training with Manual of Bodily Health"
0F0F 0F1B "Feather Fall"
0F1C 0F24 "Helpless"
0F25 0F2B "Prayer"
0F2C 0F39 "Cause Disease"
0F3A 0F4F "Dreaded Mummy Disease"
0F50 0F58 "Repulsed"
0F59 0F61 "Poisoned"
0F62 0F6E "Regenerating"
0F6F 0F7E "Fire Resistance"
0F7F 0F88 "Invisible"
0F89 0F94 "Camouflaged"
0F95 0F9E "Displaced"
0F9F 0FB2 " <No Spell Effects>"
0FB3 0FBA "Display"
0FBB 0FBB ""
0FBC 13D0 Camp display menu
13F1 14A8 Camp magic menu
          Parameter: Pointer to Boolean camp interrupted
14A9 1600 Camp order menu move current character up
1601 171F Camp order menu move current character down
1720 173F (unknown Set)
1740 174D "Party Order: "
174E 176D (unknown Set)
176E 177F "has been selected"
1780 1876 Camp order menu
1877 1884 "quit TO DOS: "
1885 1891 "will be gone"
1892 18A3 "Drop from party? "
18A4 18B5 "bids you farewell"
18B6 18CA "is dumped in a ditch"
18CB 18E4 "Breathes A sigh of relief"
18E5 1A2F Camp drop menu
1A30 1A3D "Game Speed = "
1A3E 1A54 " (0=fastest 9=slowest)"
1A55 1A5C " Faster"
1A5D 1A64 " Slower"
1A65 1A6A " Exit"
1A6B 1A76 "Game Speed:"
1A77 1A96 (unknown Set)
1A97 1BEF Camp speed menu
1BF0 1C0F (unknown Set)
1C10 1C17 "Alter: "
1C18 1C25 "Monsters on  "
1C26 1C34 "Monsters off  "
1C35 1C43 "Portraits on  "
1C44 1C53 "Portraits off  "
1C54 1C58 "Exit"
1C59 1E22 Camp alter menu
1E23 1E3A "The party makes camp..."
1E3B 1E5A (unknown Set)
1E5B 1E61 "Camp: "
1E62 1E6E "Quit TO DOS "
1E6F 1FD8 Camp main menu
          Stub: 0075:0025
          Parameter: Pointer to Boolean camp interrupted
1FD9 1FDD Empty function
          Stub: 0075:0020

Segment 3171 (IDA overlay 17): (GAME.OVR - add 1997F for offset)
Main menu.
Begin End
0000 00E1 Free creature
          Parameter: Pointer to Creature
          (Any associated combat information, items, and effects is also
          freed.  Caller is expected to handle any Pointers to this Creature.)
00E2 00E2 ""
00E3 00F5 "Choose a function "
00F6 0115 Set of valid extended key codes.
0136 0142 "Quit to DOS "
0143 0148 "STING"
0149 0160 "I Understand, master..."
0161 04F0 Main menu
          Stub: 0078:0025
04F1 04FA "Pick Race"
04FB 04FD "  "
04FE 04FE ""
04FF 050A "Pick Gender"
050B 0515 "Pick Class"
0516 0524 "Pick Alignment"
0525 0544 Set of classes with cleric class
0545 055A "Keep this character? "
055B 056B "Character name: "
056C 1ED1 Create character menu
          (Leaks memory if aborted partway through character creation.)
1ED2 1ED7 "Drop "
1ED8 1EE2 " forever? "
1EE3 1EF1 "Are you sure? "
1EF2 1EFB "You dump "
1EFC 1F06 " out back."
1F07 1F1A " bids you farewell."
1F1B 1F36 " breathes a sigh of relief."
1F37 2032 Drop character menu
          (Character to be dropped is current one.  Asks for confirmation
          twice.)
206E 2081 " can't be modified."
2082 2094 "Modify character: "
2095 209E "Keep Exit"
209F 28ED Modify character menu
28EE 290C "we only train conscious people"
290D 2924 "Training costs 1000 gp."
2925 2943 "We don't train that class here"
2944 2959 "Not Enough Experience"
295A 2967 " will become:"
2968 2974 "    a level "
2975 2976 " "
2977 2983 "and a level "
2984 299A "Do you wish to train? "
299B 29AD "Congratulations..."
29AE 304E Training menu
          (Character must be carrying 1000 gold or equivalent to train.  If the
          character had any drained levels, acts as a Restoration spell that
          requires both experience and money.)
304F 3060 "Add a character: "
3061 3069 "Add Exit"
306A 306C "* "
306D 3290 Add character menu
3291 33D6 Remove creature
          Stub: 0078:002A
          Parameter 1: Boolean suppress party size decrement
          Parameter 2: Boolean free icon animation
          (Creature to be removed is current one.)
33D7 33D7 ""
33D8 33E6 "Head Body Keep"
33E7 34DE Customize portrait
          (For current character.)
37C8 37C8 ""
37C9 37CB "old"
37CD 37DB "ready   action"
37DC 37DF "new"
37E0 37E5 "Small"
37E6 37EB "Large"
37EC 37F0 "Hair"
37F1 37F5 "Face"
37F6 3815 (unknown Set)
3816 381A "ICON"
381B 382C "Is this icon ok? "
382D 3F30 Customize icon
          Stub: 0078:002F
          (Customizes current character.)
3F31 3FB2 Constitution bonus 1st level hit points for every class
          Parameter: Pointer to Creature
          Return in AL: int8 1st level hit points
          (Adds up Constitution hit point bonus for every class.  Calculation
          will be poorly behaved if not 3...18.  No division is performed.
          Called even when training, which results in multiple bonuses
          applied.)
4235 42EC Roll 1st level hit points for classes
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 class bitmask
          Return in AL: uint8 1st level hit point points
          (Rolls hit points for every requested class, with a minimum of 2/3 of
          the number of sides on the die, then returns the sum.  No division is
          performed.  Also called for later levels, which won't work for
          unimplemented classes with 2 hit dice at 1st level, but works fine
          for the basic four classes.)
42ED 4453 Take coins in gold value from creature
          Parameter 1: int32 treasure value in gold
          Parameter 2: Pointer to Creature
4454 4458 Empty function
          Stub: 0078:0020

Segment 35B7 (IDA overlay 18): (GAME.OVR - add 1DFE6 for offset)
Save file.
Begin End
0000 000C "charlist.txt"
000D 000F "* "
0010 0196 Load charlist.txt
          Stub: 007C:0025
          Parameter: Pointer to Pointer to String linked list
          Return in Pointer: Pointer to charlist.txt String linked list
          (Character names are prepended with "* " if currently in the party.)
0197 01A3 "charlist.txt"
01A4 01B5 "Put save disk in "
01B6 01B7 ":"
01B8 0299 Save charlist.txt
          Stub: 007C:002A
          Parameter: Pointer to String linked list
          (Ignores Strings beginning with "*", which are characters currently
          in the party.)
029A 02AB "Put save disk in "
02AC 02AD ":"
02AE 032E Check save directory
          (Asks user to insert save disk if needed.)
0476 047B "CHEAD"
047C 0481 "CBODY"
0482 0673 Load character icon animation
          Stub: 007C:002F
          Parameter: Boolean loading character flag
          (Assumes character is current creature.)
0674 0678 ".cha"
0679 067A "."
067B 067F ".sav"
0680 0691 "Put save disk in "
0692 0693 ":"
0694 0698 ".itm"
0699 069D ".spc"
069E 0AC3 Save character
          Stub: 007C:0034
          Parameter 1: Pointer to character
          Parameter 2: Pointer to file name String (without extension)
          (* Step 1:
             * If writing a single character, update CHARLIST.TXT and construct
               filename using sanitized character name.
             * If writing for a saved game, use supplied file name.
           * Step 2: destination file is file name + ".cha" or ".str"
             The file is deleted if it exists; then the full 285-byte character
             record is written as-is; no pointers are removed.
           * Step 3: destination file is file name + ".itm"
             The file is deleted if it exists; then all 63-byte item records
             are written as-is, one after another; no pointers are removed.
             If there are no items, the file won't exist.
           * Step 4: destination file is file name + ".spc"
             The file is deleted if it exists; then all 9-byte effect records
             are written as-is, one after another; no pointers are removed.
             If there are no effects, the file won't exist.)
0AC4 0AD5 "Put save disk in "
0AD6 0AD7 ":"
0AD8 0ADC ".sav"
0ADD 0AE1 ".cha"
0AE2 0AE6 ".itm"
0AE7 0AEB ".spc"
0AEC 0E97 Load character
          Stub: 007C:0039
          Parameter 1: Pointer to character name String
          Parameter 2: Pointer to Creature
          Parameter 3: Boolean saved game flag (".cha"/".sav")
          Parameter 4: Boolean ask for save disk
          Return at Pointer to Creature: loaded character
          (Character name is converted to a valid filename.  Loaded character
          is placed at pointer.  Loads and sets pointers for items and effects
          as well.)
0E98 0E9B "MON"
0E9C 0E9F "CHA"
0EA0 0EA4 "*.dax"
0EA5 0EBB "Unable to load monster"
0EBC 0EBF "SPC"
0EC0 0EC3 "ITEM"
0EC4 1261 Load creature data, effects, and items from disk
          Stub: 007C:003E
          Parameter 1: uint8 creature ID
          Parameter 2: Pointer to Creature
          Return at Pointer: Creature
          (Loads creature data, effects, and items; effects and items are
          converted to linked lists here.  Makes calls to RNG in an apparent
          abandoned attempt to randomize creature coloring.)
1262 1425 Add creature to party
          Stub: 007C:0043
          Parameter: uint8 creature ID
          (Randomizes portrait body and head according to class and gender.)
1426 1445 Set of valid character icon animation indices
1446 157E Add character to party
          Stub: 007C:0052
          Parameter: Pointer to character
          (* Character placed at end of creature list and becomes current
             creature.
           * Assign icon animation index.
           * Increment party size at GBVM $6E3E.)
157F 1585 "savgam"
1586 158A ".dat"
158B 158D " "
158D 159E "Load Which Game: "
159F 15BE Set of valid save letters
15BF 15D0 "Put save disk in "
15D1 15E6 "Loading...Please Wait"
15E7 15E8 "."
15E9 15ED ".sav"
15EE 15F2 ".cha"
15F3 15F7 ".itm"
15F8 15FC ".spc"
15FD 1601 "ICON"
1602 1CC4 Load game
          Stub: 007C:0048
          (* Find which save files exist.
           * Ask player for save letter; aborts if not valid.
           * Reverse save game procedure of 1D58.
           * Delete individual character save files, if they exist.
           * Load character icon animation.
           * Special handling for Yarash's Pyramid.)
1CC5 1CD6 "Save Which Game: "
1CD7 1CEA "A B C D E F G H I J"
1CEB 1D0A Set of valid save letters
1D0B 1D11 "savgam"
1D12 1D16 ".dat"
1D17 1D28 "Put save disk in "
1D29 1D2A ":"
1D2B 1D3F "Saving...Please Wait"
1D40 1D46 "CHRDAT"
1D47 1D48 "."
1D49 1D4D *.cha"
1D4E 1D52 ".itm"
1D53 1D57 ".spc"
1D58 22B6 Save game
          Stub: 007C:004D
          (* Ask player for save letter; aborts if not valid.
           * Save game data to SAVGAM?.DAT, as in Save File Format.
           * Call 069E to save each character.
           * Delete individual character save files, if they exist.)
22B7 22D3 "Save and exit  Insert disk #"
22D4 22D4 ""
22D5 23DF Does file exist, save and quit to DOS if not
          Parameter: Pointer to filename
          Stub: 007C:0057
23E0 23E4 Empty function
          Stub: 007C:0020

Segment 37F6 (IDA overlay 19): (GAME.OVR - add 2069D for offset)
Quest complete graphics.
Begin End
0114 0137 "Mortally wounded, the dragon roars!"
0138 015C "The spirit of Tyranthraxus flares up"
015D 0174 "from the dragon's body."
0175 017A "FINAL"
017B 019E ""Fools, you have but slain the body"
019F 01C3 "I possessed.  I cannot be defeated!""
01C4 01EB "With the power of the pool of radiance"
01EC 020A "which I moved here, to my lair,"
020B 022F "I will still rule, by possessing one"
0230 0238 "of you!""
0239 025F ""No Lord Bane!  I can still rule here!"
0260 0287 "I have not failed.  Do not call me back"
0288 029A "through the pool!""
029B 02A3 "Noooo..."
02A4 06B2 Win game
          Stub: 0082:0025
          (Called if PROGRAM 8 executes.)
06B3 08F5 Yarash's Pyramid complete
          Stub: 0082:002A
          Parameter: Boolean unknown
          (Called if Yarash's Pyramid is complete but the party has not yet
          been rewarded for it.)
08F6 08FA Empty function
          Stub: 0082:0020

Segment 3886 (IDA overlay 20): (GAME.OVR - add 2103A to offset)
Character menu.
Begin End
0000 0005 "(NPC)"
0006 000A "Age "
000B 000F "STR "
0010 0014 "INT "
0015 0019 "WIS "
001A 001E "DEX "
001F 0023 "CON "
0024 0028 "CHA "
0029 002E "Level "
002F 0030 "/"
0031 0035 "Exp "
0036 003C "Weapon"
003D 0042 "Armor"
0043 0049 "Status"
004A 050C Display character
          Stub: 0085:0025
          (Uses the current creature.  Displays name, NPC status, sex, race,
          age, alignment, classes, stats, money, levels, Armor Class, hit
          points, THAC0, weapon damage, encumbrance, movement, weapon damage,
          equipped weapon and armor, and status.  If the portraits setting is
          on and the disk number is 3, also displays the character portrait.
          Does not handle anything interactive.)
050D 05BD Print character money
          Stub: 0085:0034
          (Uses the current creature.  The screen locations for the prints are
          hardcoded here.  Displays both the money type name and how much of
          it, but only for nonzero values.)
05BE 05C4 "AC    "
05C5 05CB "HP    "
05CC 05D4 "THAC0   "
05D5 05D6 "d"
05D7 05D8 "+"
05D9 05DA "-"
05DB 05E9 "Damage        "
05EA 05FB "Encumbrance      "
05FC 0607 "Movement   "
0608 08F7 Print character combat stats
          Stub: 0085:002A
          (Uses the current creature.  The screen location for the prints are
          hardcoded here.  Displays current Armor Class, hit points, THAC0,
          weapon damage, encumbrance, and movement.  The correction for Haste
          and Slow effects are both applied in the wrong direction.)
08F8 08F9 "0"
08FA 08FC "00"
08FD 08FE "("
08FF 0900 ")"
0901 0A4B Print character stat
          Stub: 0085:002F
          Parameter 1: int8 stat index (0...5)
          Parameter 2: Boolean modifying flag
          (Uses the current creature.  The screen location for the print is
          hardcoded here.  The color used is bright green normally, hot pink if
          Modifying a character.)
04AC 0A6B Set of keys that exit from the view character menu
0A6C 0A72 "Items "
0A73 0A7A "Spells "
0A7B 0A81 "Trade "
0A82 0A87 "Drop "
0A88 0A8C "Exit"
0A8D 0A92 "View:"
0AB3 0D1F View character
          Parameter: Pointer to Boolean done this round flag
0D20 0D31 "Must be unreadied"
0D32 0D57 " was going to scribe from that scroll"
0D58 0D6F "is it Okay to lose it? "
0D70 0E62 Check inventory item availability
          Parameter: Pointer to Item
          Return in AL: Boolean
          (An inventory item is not available if it is equipped, or a scroll
          currently being scribed from; the user may cancel the latter and make
          the item available.)
0E63 0E82 (unknown Set)
0E83 0E88 "Ready"
0E89 0E8D " Use"
0E8E 8E94 " Drop"
0E95 0E9A " Drop"
0E9B 0EA1 " Halve"
0EA2 0EA7 " Join"
0EA8 0EAD " Sell"
0EAE 0EB1 " Id"
0EB2 0EB7 "Items"
0EB8 0EC2 "Ready Item"
0EC3 0ED2 "Must be Readied"
0ED3 0ED8 "Your "
0ED9 0EED "will be gone forever"
0EEE 0EF7 "Drop It? "
0EF8 1493 Items menu (includes selling/ID in shop)
          Parameter: Pointer to done this round flag
1494 149F "It's Cursed"
14A0 14AB "Wrong Class"
14AC 14BA "already using "
14BB 14CF "Your hands are full!"
14D0 1717 Ready/unready item in inventory
          Stub: 0085:0043
          Parameter: Pointer to Item
          (Uses the current creature.  If currently readied, unreadies item
          unless it is cursed.  If currently unreadied, equips it if possible.
          An error message is usually displayed if the action fails.  Calls
          effect handler, but any normal effects are handled by the recalculate
          creature statistics procedure.)
1718 1728 "Trade with Whom?"
1729 1733 "Overloaded"
1734 17DB Item trade menu
          Parameter: Pointer to Item
17DC 17EC "Can't halve that"
17ED 189C Halve item
          Parameter: Pointer to Item
189D 1A76 Join item
          Parameter: Pointer to Item
1A77 1A83 "uses an item"
1A84 1A89 "Item:"
1A8A 1C8A Use item
          Stub: 0085:0048
          Parameter 1: Pointer to Item
          Parameter 2: Pointer to Boolean done this round
1C8B 1C99 "I'll give you "
1C9A 1CB0 " gold pieces for your "
1CB1 1CBF "Is It a Deal? "
1CC0 1CC5 "Sold!"
1CC6 1CED "Overloaded.  Money will be put in pool."
1CEE 1EC7 Sell item
          Parameter: Pointer to Item
1EC8 1EEF "For 200 gold pieces I'll identify your "
1EF0 1EFE "Is It a Deal? "
1EFF 1F0F "Not Enough Money"
1F10 1F35 "I can't tell anything new about your "
1F36 1F51 "It looks like some sort of "
1F52 2119 Identify item
          Parameter 1: Pointer to Item
          Parameter 2: Pointer to Boolean new information learned
211A 2123 "Trade to?"
2124 2125 " "
2126 2139 "Select type of coin"
213A 213A ""
213B 2144 "How much "
2145 2155 "will you trade? "
2156 2475 Trade treasure menu
          (Submenu of view character menu.)
2476 2477 " "
2478 248B "Select type of coin"
248D 2496 "How much "
2497 24A6 "will you drop? "
24A7 275A Drop money menu
          (Submenu of view character menu.)
275B 27DE Check if creature cannot carry item
          Stub: 0085:004D
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
          Return in AL: Boolean
          (Item count limit and weight allowance are both checked.)
27DF 28BD Select previous or next character
          Stub: 0085:0052
          Parameter: uint8 extended scan code ("G" or "O")
28BE 2938 Creature coin value in gold
          Stub: 0085:0057
          Parameter: Pointer to Creature
          Return in DX:AX: int32 coin value in gold
          (The result is rounded up to the nearest gold piece.  Only coins
          count; gems and jewelry are not included.)
2939 2942 "in Memory"
2943 2950 "in Spell Book"
2951 295A "on Scroll"
295B 2965 "on Scrolls"
2966 2974 "to choose from"
2975 2984 "to be memorized"
2985 2992 "to be scribed"
2993 2993 ""
2994 299B "Spells "
299C 2B0C Spell menu
          Stub: 0085:005C
          Parameter 1: uint8 spell menu type (0 = memorized, 1 = in spell book,
            2 = on scroll, 3 = on scrolls, 4 = selection when gaining level,
            5 = to be memorized, 6 = to be scribed)
          Parameter 2: uint8 spell selection type (1 = cast, 2 = memorize,
            3 = scribe, 4 = learn)
          Parameter 3: Pointer to int16 spell selection index
          Parameter 4: Pointer to Boolean spell list is not empty
          Return in AL: uint8 spell ID
          Return at Pointer to int16: int16 spell index
2B0D 2B11 Empty function
          Stub: 0085:0020

Segment 3B38 (IDA overlay 21): (GAME.OVR - add 23DCC for offset)
Camp helpers.
Begin End
0000 02F1 Time out effects
          Parameter 1: uint8 time count
          Parameter 2: uint8 time unit (1 = minute, 2 = turn, 3 = hour,
            4 = day, 5 = month; 0 = segment and 6 = year are recognized but
            are never used and will not work)
          (Times out effects by the specific duration.  Any effects that are
          triggered by being removed will still trigger normally.  Any
          dependency on precise timing will not work, steps can be by as much
          as 10 minutes.  The logic here is strange-looking but I've never seen
          problems in practice.)
02F2 03A2 Validate GBVM clock
          Parameter: Pointer to GBVM clock component array
          (* Fixes array so no component exceeds its limit; e.g. if the array
             has 65 minutes, that changes to 5 minutes and 1 hour is added.
           * Ages your characters, but only after 256 years have elapsed
             because of a bug.)
03A3 03D4 Validate rest time array
          (Calls 02F2, then caps the rest time at 99 hours.)
03D5 0479 Advance clock
          Stub: 008C:0025
          Parameter 1: uint8 time count
          Parameter 2: int8 time unit (0 = segment, 1 = minute, 2 = turn,
            3 = hour, 4 = day, 5 = month, 6 = year)
          (Advances the game clock by the specified duration.  Effects expire
          appropriately.)
047A 0562 Decrement rest time
          Parameter 1: uint8 time count
          Parameter 2: int8 time unit (0 = segment, 1 = minute, 2 = turn,
            3 = hour, 4 = day, 5 = month, 6 = year)
0563 0564 "0"
0565 05E2 Convert 2-digit uint8 to String, pad with 0
          Parameter 1: Pointer to String
          Parameter 2: uint8 value
          Return in Pointer: 0-padded String
05E3 05ED "Rest Time:"
05EE 05EF ":"
05F0 06D7 Display rest time
          Parameter: int8 time unit (unknown, not same as other functions)
06D8 06D8 ""
06D9 0700 "Rest   daYs Hours Mins   Inc Dec   Exit"
0701 0720 (unknown Set)
0721 0856 Camp rest time menu
          Return in AL: Boolean start rest flag
          (Modifies array at DS:6DC2.)
0857 0870 "The Whole Party Is Healed"
0871 0916 Check for resting daily heal
          (Restores 1 hit point to the whole party every 24 hours in camp.)
0917 0924 "has memorized"
0925 09DA Check for character spell memorizing complete
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Boolean spell preparation complete
          Return in Pointer to Boolean: if spell preparation complete
          Return in AL: uint8 spell ID of next spell to scribe (0 if none)
09DB 09E6 "has scribed"
09E7 0B09 Check for character spell scribing complete
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Boolean spell preparation complete
          Return in Pointer to Boolean: if spell preparation complete
          Return in AL: uint8 level of next spell to memorize (0 if none)
0B0A 0BB1 Advance party spell preparation
          (Adjusts spell preparation time; calls 0925 and 09E7 to memorize and
          scribe spells.)
0BB2 0C69 Advance party spell preparation base time
          Parameter: Pointer to uint8 hour tick timer
          (Times out hours required before spells can be memorized and scribed
          in earnest.)
0C6A 0C78 "Stop Resting? "
0C79 0C99 "The Party is rudely interrupted!"
0C9A 0E5F Camp rest
          Stub: 008C:002A
          Return in AL: Boolean rest interrupted
          (If rest timer is not zero:
           * Decrement rest time by 1 tick.
           * Advance clock by 5 minutes.
           * Call 0871 heal party by 1 hit point every 24 hours.
           * Call 0B0A advance party spell preparation.
           * Check if the party can be interrupted at GBVM $6DD2; if it can be,
             roll percentile dice to check for chance of interruption at GBVM
             $6DD3 and return if it happens.
           Resting can be stopped by pressing a key.)
0E60 0E64 Empty function
          Stub: 008C:0020

Segment 3C1F (IDA overlay 22): (GAME.OVR - add 24C89 for offset)
Items and money.
Begin End
0000 001F Character carrying capacity (weight allowance + 1500)
          Parameter: Pointer to character
          Return in AX: int16 carrying capacity
0020 0039 Remove weight from character
          Parameter 1: Pointer to character
          Parameter 2: uint16 weight to remove from character
003A 0053 Add weight to character
          Parameter 1: Pointer to character
          Parameter 2: uint16 weight to add to character
0054 00A7 Check if character will be overloaded
          Stub: 008F:0025
          Parameter 1: Pointer to character
          Parameter 2: uint16 weight to be additionally carried
          Parameter 3: Pointer to uint16 with takable weight if overloaded
          Return in AL: Boolean character will be overloaded
00A8 012F Coin value in gold
          Stub: 008F:005C
          Parameter: Pointer to int32 array of money
          Return in DX:AX: int32 money value in gold
          (The result is rounded up to the nearest gold piece.  Only coins
          count; gems and jewelry are not included.  In practice, the parameter
          always points to treasure money; creatures always have money arrays
          too, except those are uint16 arrays.)
0130 0184 Set creature coins in gold
          Stub: 008F:0052
          Parameter: uint16 gold coins
          (Sets creature coins to platinum and gold coins equal in value to
          parameter.  Electrum, silver, and copper are reset to 0; gems and
          jewelry remain unchanged.)
0185 01DA Set treasure coins in gold
          Stub: 008F:0057
          Parameter: uint16 gold coins
          (Sets treasure coins to platinum and gold coins equal in value to
          parameter.  Electrum, silver, and copper are reset to 0; gems and
          jewelry remain unchanged.)
01DB 0202 "Overloaded.  Money will be put in Pool."
0203 0293 Give platinum to current creature (with capacity check)
          Parameter: uint16 platinum
0294 0440 Input number with maximum
          Stub: 008F:003E
          Parameter 1: uint16 maximum
          Parameter 2: Pointer to query String
          Parameter 3: uint8 query color (0...15)
          Return in AX: uint16 input (0 if Escape is pressed)
          (Query string and input are on bottom line.  The only recognized keys
          are 0...9, Backspace, Return, and Escape.  Any number greater than
          the maximum immediately is set to the maximum.)
0441 044B "Overloaded"
044C 0507 Trade money
          Stub: 008F:0043
          Parameter 1: Pointer to creature giving money
          Parameter 2: Pointer to creature receiving money
          Parameter 3: uint16 quantity of money to trade
          Parameter 4: int8 type of money (0...6)
          (If receiving creature cannot carry the money, does nothing; else
          money is removed from giving creature and added to receiving
          creature, with encumbrance adjusted appropriately.)
0508 05DF Pool money
          Stub: 008F:002A
          (PCs put all money they have in the pool, but not NPCs of status
          other than 179.)
05E0 0639 Count characters that can pool money
          Return in AL: uint8 count
          (PCs and anyone with NPC status 179.)
063A 0A00 Share money
          Stub: 008F:002F
          (Only among PCs.  Money is shared as evenly as possible; stronger
          characters pick up anything that can't be shared, with more valuable
          money taken first.)
0A01 0A7C Drop money
          Stub: 008F:0048
          Parameter 1: Pointer to character
          Parameter 2: uint16 quantity of money to drop
          Parameter 3: int8 type of money (0...6 for copper...jewelry)
          (The money goes to the money pool if you are in a shop or temple, or
          if you are in the loot menu; it otherwise disappears forever.)
0A7D 0A87 "Overloaded"
0A88 0B59 Take money
          Parameter 1: Pointer to character
          Parameter 2: uint16 quantity of money to take
          Parameter 3: int8 type of money (0...6 for copper...jewelry)
          (Only takes as much as the character can carry.)
0B5A 0B5F "Gems "
0B60 0B65 "Gold "
0B66 0B6F "Platinum "
0B70 0B79 "electrum "
0B7A 0B81 "silver "
0B82 0B89 "Copper "
0B8A 0B92 "Jewelry "
0B93 0CB9 Parse String with money type
          Stub: 008F:0039
          Parameter 1: Pointer to parsed String
          Parameter 2: Pointer to returned String
          Return in AL: int8 money type (0...6 for copper...jewelry)
          Return in Pointer: String money type + " "
          (Leading spaces are skipped.)
0CBA 0CBA ""
0CBB 0CBC " "
0CBD 0CD0 "Select type of coin"
0CD1 0CDA "How much "
0CDB 0CEA "will you take? "
0CEB 0F7D Take money menu
          Stub: 008F:0034
0F7E 0FD1 Determine if there is treasure
          Stub: 008F:004D
          Parameter 1: Pointer to Boolean money
          Parameter 2: Pointer to Boolean items
          (Sets both Booleans according to treasure global variables.)
0FD2 100F Generate random bonus for random weapon or armor
          Return in AL: int8 1 (70%), 2 (25%), or 3 (5%)
1010 18DF Generate random item
          Stub: 008F:0061
          Parameter 1: uint8 item type
          Parameter 2: Pointer to Item
          Return at Pointer: random item
18E0 18F2 "No Gems or Jewelry"
18F3 18F7 " Gem"
18F8 18FD " Gems"
18FE 1909 " piece of Jewelry"
1910 1922 " pieces of Jewelry"
1923 1941 "You have a fine collection of:"
1942 1948 "  Gems"
1949 1952 "  Jewelry"
1953 1958 " Exit"
1959 1964 "Appraise : "
1965 197A "The Gem is Valued at "
197B 197F " gp."
1980 1984 "Sell"
1985 198E "Sell Keep"
198F 1999 "You can : "
199A 19B1 "The Jewel is Valued at "
19B2 2255 Appraise menu
          Stub: 008F:0066
          Parameter: Pointer to Boolean anything to appraise flag
          Return at Boolean: False if character has no gems or jewelry
2256 225A Empty function
          Stub: 008F:0020

Segment 3E45 (IDA overlay 23): (GAME.OVR - add 27018 for offset)
Spell.  Many of these are invoked via the function pointer array at DS:6B84,
which has 68 entries, and which is invoked from 0C20.  Spell function pointers
(aside from the special index 0 function) have no arguments and return nothing,
and depend on global variables for what normally would be arguments.  The
current creature is always the caster.
Begin End
0000 0004 "Cast"
0005 000D "Memorize"
000E 0014 "Scribe"
0015 001A "Learn"
001B 003A unknown Set
003B 0049 "Choose Spell: "
004A 0069 unknown Set
006A 0089 unknown Set
008A 0286 Spell selection
          Stub: 0096:0025
          Parameter 1: uint8 spell selection type (1 = cast, 2 = memorize,
            3 = scribe, 4 = learn)
          Parameter 2: Pointer to int16 spell selection index
          Return in AL: uint8 spell ID (0 for none)
0287 0289 " *"
028A 028C "  "
028D 044D Add spell to spell list
          Parameter: uint8 spell ID (bit 128 set to mark spell)
          (Adds entries to both linked list at DS:4766 and array at DS:476A.)
044E 051B Add scroll spells to spell list
          Parameter: Boolean spell list is for scribing
          (Spells are from current scroll.  Also adds scrolls to spell scroll
          array.)
051C 095B Add from all scrolls to spell list
          Parameter: Boolean spell list is for scribing
          (Spells are from all scrolls of the current character.  Sets spell
          scroll array to all added scrolls.)
059C 0728 Generate spell list
          Stub: 0096:002A
          Parameter: uint8 spell menu type (0 = memorized, 1 = in spell book,
            2 = on scroll, 3 = on scrolls, 4 = selection when gaining level,
            5 = to be memorized, 6 = to be scribed)
          Return in AL: Boolean spell list is not empty
0729 07D5 Calculate spell range
          Stub: 0096:002F
          Parameter: uint8 spell ID
          Return in AL: uint8 range (minimum 1; 255 if an attack roll is
            needed)
          (For current creature.)
07D6 08C2 Calculate spell duration
          Parameter: uint8 spell ID
          Return in AX: uint16 duration
          (Handles logic for the special cases of spell ID 40, 57, 59, 63, or
          67; defaults to spell table otherwise.)
08C3 0A7D Resolve spell
          Parameter 1: uint8 spell ID
          Parameter 2: uint8 spell effectiveness (0 = use default caster level;
            bit 128 can be hostility flag)
          Parameter 3: Boolean does effect removal call handler
          Parameter 4: uint8 damage
          Parameter 5: uint8 element bitmask
          Parameter 6: Pointer to String
          (Current creature is the caster; target creatures must be defined in
          global variables.  For each target creature:
           * Roll for saving throw and attack, as needed.  Spells requiring an
             attack roll trigger target creature Armor Class effects.
           * Apply saving throw success result to damage.
           * Apply any caused effect to target creature.
           * Reset DS:6819 element bitmask to 0.)
0A7E 0A90 "Cast Spell on whom"
0A91 0BAD Noncombat cast spell target menu
          Stub: 0096:0034
          Parameter 1: uint8 spell ID
          Parameter 2: Boolean unknown
          Parameter 3: Pointer to Boolean spell cast flag
0BAE 0BC7 "is a combat-only spell..."
0BC8 0BD1 "Lose it? "
0BD2 0BDB "That Item"
0BDC 0BF4 "is a combat-only item..."
0BF5 0BFD "Use it?"
0BFE 0C03 "casts"
0C04 0C11 "Abort Spell? "
0C12 0C1F "Spell Aborted"
0C20 0F4E Cast spell
          Stub: 0096:0039
          Parameter 1: uint8 spell ID
          Parameter 2: Boolean unknown
          Parameter 3: Boolean AI flag
          Parameter 4: Pointer to Boolean target selected
          (* If combat spell cast out of combat, ask for confirmation.
           * If manually controlled character, call 2AA0:20C3 target menu.  Set
             Pointer when done.
           * Handle request to abort spell if a target is not supplied.
           * If in combat, play sound effect:
             * 11 for Fireball
             * 8 for Lightning Bolt
             * 2 for any other spell
           * If in combat, animate spell.
           * Remove invisibility from caster.
           * If not from item, remove spell from caster spells known.
           * Call into DS:6B84 spell function pointer array.)
0F4F 1003 Cast spell targeting only one side
          Parameter 1: Boolean hostility flag
          Parameter 2: Pointer to String
1004 100E "is Blessed"
100F 1035 Bless spell handler
          Stub: 0096:0057
          Spell ID: 1
          (Calls 0F4F.)
1036 103F "is Cursed"
1040 106A Curse spell handler
          Stub: 0096:005C
          Spell ID: 2
          (Calls 0F4F.)
106B 10A5 Cure Light Wounds spell handler
          Stub: 0096:0061
          Spell ID: 3
10A6 10A6 ""
10A7 10DC Cause Light Wounds spell handler
          Stub: 0096:0066
          Spell ID: 4
10DD 10E8 "is affected"
10E9 1115 Detection spell handler
          Stub: 0096:006B
          Spell ID: 5, 11, 18, 22, 29
1116 1122 "is protected"
1123 114F Protection spell handler
          Stub: 0096:0070
          Spell ID: 6, 7, 16, 17, 52, 53, 54
1150 1161 "is cold-resistant"
1162 118E Resist Cold spell handler
          Stub: 0096:0075
          Spell ID: 8
118F 118F ""
1190 11C3 Burning Hands spell handler
          Stub: 0096:007A
          Spell ID: 9
11C4 11D1 "is unaffected"
11D2 11DC "is charmed"
11DD 1298 Charm Person spell handler
          Stub: 0096:007F
          Spell ID: 10
          (Only works on humanoid-type monsters that are not Large in either
          sense.)
1299 12A4 "is stronger"
12A5 135C Enlarge spell handler
          Stub: 0096:0084
          Spell ID: 12
135D 136D "has been reduced"
136E 13CB Reduce spell handler
          Stub: 0096:0089
          Spell ID: 13
13CC 13D7 "is friendly"
13D8 1437 Friends spell handler
          Stub: 0096:008E
          Spell ID: 14
1438 1438 ""
1439 148C Magic Missile spell handler
          Stub: 0096:0093
          Spell ID: 15
148D 1498 "is shielded"
1499 14C5 Shield spell handler
          Stub: 0096:0098
          Spell ID: 19
14C6 14C6 ""
14C7 150D Shocking Grasp spell handler
          Stub: 0096:009D
          Spell ID: 20
150E 151A "falls asleep"
151B 164F Sleep spell handler
          Stub: 0096:00A2
          Spell ID: 21
1650 1657 "is held"
1658 17D6 Hold Person spell handler
          Stub: 0096:00A7
          Spell ID: 23, 49
17D7 17E8 "is fire resistant"
17E9 1815 Resist Fire spell handler
          Stub: 0096:00AC
          Spell ID: 24
1816 1821 "is silenced"
1822 184E Silence 15' Radius spell handler
          Stub: 0096:00B1
          Spell ID: 25
184F 185A "is affected"
185B 1903 Slow Poison spell handler
          Stub: 0096:00B6
          Spell ID: 26
1904 190E "is charmed"
190F 19C1 Snake Charm spell handler
          Stub: 0096:00BB
          Spell ID: 27
19C2 19C2 ""
19C3 1A08 Spiritual Hammer spell handler
          Stub: 0096:00C0
          Spell ID: 28
1A09 1A15 "is invisible"
1A16 1A42 Invisibility spell handler
          Stub: 0096:00C5
          Spell ID: 30, 50
1A43 1A4E "Knock-Knock"
1A4F 1A7B Knock spell handler
          Stub: 0096:00CA
          Spell ID: 31
1A7C 1A89 "is duplicated"
1A8A 1ABF Mirror Image spell handler
          Stub: 0096:00CF
          Spell ID: 32
1AC0 1ACB "is weakened"
1ACC 1AF8 Ray of Enfeeblement spell handler
          Stub: 0096:00D4
          Spell ID: 33
1AF9 1B10 "Creates a noxious cloud"
1B11 1F34 Stinking Cloud spell handler
          Stub: 0096:00D9
          Spell ID: 34
1F35 1F40 "is stronger"
1F41 2062 Strength spell handler
          Stub: 0096:00DE
          Spell ID: 35
2063 206E "is animated"
206F 220E Animate Dead spell handler
          Stub: 0096:00E3
          Spell ID: 36
          (Effect strength is caster level,with bit 16 set to caster
          hostility flag.)
220F 2216 "can see"
2217 2253 Cure Blindness spell handler
          Stub: 0096:00E8
          Spell ID: 37
          (Removes effect 33; prints message if that happened.)
2254 225C "is blind"
225D 2289 Cause Blindness spell handler
          Stub: 0096:00ED
          Spell ID: 38
228A 232E Remove disease and associated effects
          Return in AL: Boolean if effects 34, 43, or 50 were removed
          (Removes effects 34, 43, 44, 50, and 57.)
232F 233F Cure Disease spell handler
          Stub: 0096:00F2
          Spell ID: 39
2340 234B "is diseased"
234C 2378 Cause Disease spell handler
          Stub: 0096:00F7
          Spell ID: 40
2379 2384 "is affected"
2385 24CA Dispel Magic spell handler
          Stub: 0096:00FC
          Spell ID: 41, 46
          (No effect on effects with effect strength 255.  Dispel check is
          otherwise against lower 4 bits of effect strength, even if that does
          not represent caster level.)
24CB 24D5 "is praying"
24D6 251D Prayer spell handler
          Stub: 0096:0101
          Spell ID: 42
          (Effect strength is caster level, with bit 16 set to caster
          hostility flag.)
251E 252A "is un-cursed"
252B 253F "'s item is un-cursed"
2540 25F2 Remove Curse spell handler
          Stub: 0096:004D
          Spell ID: 43
          (Removes effect 36 and removes curses from items, displaying messages
          if either or both happen.)
25F3 2603 "has been cursed!"
2604 2630 Bestow Curse spell handler
          Stub: 0096:0106
          Spell ID: 44
2631 263C "is blinking"
263D 2669 Blink spell handler
          Stub: 0096:010B
          Spell ID: 45
266A 266A ""
266B 2763 Fireball spell handler
          Stub: 0096:0110
          Spell ID: 47, 64
2764 2887 Haste and slow logic
          Parameter 1: uint8 effect ID to remove
          Parameter 2: Boolean hostility flag to affect
          Parameter 3: Pointer to String
          (Adds effect after removing provided opposite effect.)
2888 2891 "is Hasted"
2892 28BB Haste spell handler
          Stub: 0096:0115
          Spell ID: 48
28BC 295A Lightning attack at location
          Parameter 1: int8 target X-coordinate
          Parameter 2: int8 target Y-coordinate
          Parameter 3: uint8 damage
          Parameter 4: int8 saving throw type (0...4)
          (Inflicts damage and prints messages, if there is a creature to
          damage at the location.  This is only for a specific location; an
          entire bolt is the next function.)
295B 2BB6 Lightning path
          Parameter 1: uint8 bolt length
          Parameter 2: uint8 damage
          Parameter 3: int8 saving throw type (0...4)
          Parameter 4: Boolean unknown
          (Follows angle defined by current creature and target coordinates at
          DS:6DB9.  Calls 28BC for any creature along the path; this does not
          include the target coordinates, which caller is expected to handle.)
2BB7 2BFE Lightning Bolt spell handler
          Stub: 0096:011A
          Spell ID: 51
2BFF 2C08 "is Slowed"
2C09 2C36 Slow spell handler
          Stub: 0096:011F
          Spell ID: 55
2C37 2C42 "is restored"
2C43 2DF7 Restoration spell handler
          Stub: 0096:0124
          Spell ID: 56
2DF8 2E01 "is Speedy"
2E02 2E42 Potion of Speed spell handler
          Stub: 0096:0129
          Spell ID: 57
          Item property: 80
2E43 2E4C "is Healed"
2E4D 2ED8 Keoghtum's Ointment spell handler
          Stub: 0096:012E
          Spell ID: 58
          Item property: 81
          (Removes effects 22, 34, 43, 44, 50, 55, and 57.  Does not reset
          status as it should if removing effect 55, which will outright kill a
          poisoned character.  Also restores 8+1d4 hit points.)
2ED9 2EE4 "is stronger"
2EE5 2F4C Potion of Giant Strength spell handler
          Stub: 0096:0133
          Spell ID: 59
          Item property: 82
2F4D 2F8B Javelin of Lightning spell handler
          Stub: 0096:0138
          Spell ID: 60
          Item property: 83
2F8C 2F98 "is paralyzed"
2F99 2FC5 Wand of Paralyzation spell handler
          Stub: 0096:013D
          Spell ID: 61
          Item property: 84
2FC6 2FCF "is Healed"
2FD0 301C Potion of Healing spell handler
          Stub: 0096:0142
          Spell ID: 62
          Item property: 85
          (Restores 2d4+2 hit points.)
301D 3029 "is invisible"
302A 3056 Dust of Disappearance spell handler
          Stub: 0096:0147
          Spell ID: 63
          Item property: 86
3057 3057 ""
3058 3091 Wand of Magic Missiles spell handler
          Stub: 0096:014C
          Spell ID: 65
          Item property: 88
          (Similar to the spell, but does 2d4+2 damage.  Not blocked by the
          Shield spell as unlike Fireball or Lightning Bolt, this is a separate
          handler.)
3092 3096 Unused spell handler
          Stub: 0096:0151
          Spell ID: 66
          Item property: 89
          (Something planned but never implemented.)
3097 30A1 "is Reading"
30A2 30CE Manual of Bodily Health spell handler
          Stub: 0096:0156
          Spell ID: 67
          Item property: 90
30CF 30D8 "Breathes!"
30D9 323C Bronze dragon breath effect handler
          Stub: 0096:015B
          Effect ID: 88
          (Removes invisibility from attacker when invoked.)
323D 3289 Item readability
          Stub: 0096:003E
          Parameter: Pointer to Item
          Return in AL: Boolean usability
          (Returns True if and only if the item slot field is 11...14.)
328A 3304 Remove spell from scroll
          Stub: 0096:0043
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to Item
          Parameter 3: uint8 spell ID
          (Destroys scroll if no spells remain on scroll.)
3305 3312 "Casts a Spell"
3313 3319 "Spell:"
331A 3412 Print creature casting spell message
          Stub: 0096:0048
          Parameter 1: Pointer to Creature
          Parameter 2: Pointer to String
          Parameter 3: uint8 spell ID
          (In combat, the message is always "Casts a Spell" "Spell:".  Outside
          of combat, prints provided String.  In either case then prints name
          of spell.)
3413 37AF Initializate spell function pointer array
          Stub: 0096:0052
          (Defines a size-68 array at DS:6B84, all pointing to a stub that
          jumps to a function in overlay 23.  The array is 0-indexed; index 0
          is the UI for casting a spell.  Also defines effect handler 88, which
          uses local lightning bolt logic.  For index 0 cast spell UI:
          * 0096:0034 stub -> 3E45:0A91 Noncombat
          * 0068:0066 stub -> 2AA0:20C3 Combat
          which both do have parameters.)
37B0 37B4 Empty function
          Stub: 0096:0020

Segment 41C1 (IDA overlay 24): (GAME.OVR - add 2AA87 for offset)
Skill.
Begin End
0000 01AE Recalculate base skills
          Stub: 00AC:0025
          Parameter: Pointer to Creature
          (Recalculates THAC0, hit dice, base primary attacks, cleric spell
          slots, magic-user spell slots, base saving throws, and thief skills.)
01AF 0254 Award Wisdom bonus Cleric spell slots
          Stub: 00AC:002A
          Parameter: Pointer to Creature
0255 0328 Recalculate base saving throws
          Stub: 00AC:002F
          Parameter: Pointer to Creature
          (Takes best saving throw considering class and level.)
0329 045D Recalculate thief skills
          Stub: 00AC:0034
          Parameter: Pointer to Creature
          (Considers level, Dexterity, and race.)
045E 0462 Empty function
          Stub: 00AC:0020

Segment 4208 (IDA overlay 25): (GAME.OVR - add 2AEEA for offset)
Begin End
0000 0025 Call effect handler
          Stub: 00B0:0025
          Parameter 1: uint8 handler effect ID (1...139)
          Parameter 2: Pointer to Creature
          Parameter 3: Pointer to item *or* effect
          Parameter 4: Boolean item unreadied *or* effect removed
          (Calls into DS:682C function pointer array.)
0026 013F Remove effect
          Stub: 00B0:002A
          Parameter 1: Pointer to Creature with effect to remove
          Parameter 2: uint8 effect ID to remove
          Parameter 3: Pointer to Effect to remove
          (The passed Pointer to Effect is checked first; if it is nil, the
          creature's effects are searched for the first effect with a matching
          type.)
0140 015F Set of effects that have area around creature
0160 02F9 Trigger effect
          Parameter 1: Pointer to triggering Creature
          Parameter 2: uint8 effect ID
          (Invokes any effect with effect ID that creature has.  Also accounts
          for area of effect of Silence 15' Radius, Protection from Evil/Good
          10' Radius, and Prayer.)
02FA 0ABA Trigger effects with condition
          Stub: 00B0:002F
          Parameter 1: uint8 effect condition type (0...19)
          Parameter 2: Pointer to Creature
          (As in Effect Format and other function descriptions.)
0ABB 0ACA "starts to cough"
0ACB 0AE6 "chokes and gags from nausea"
0AE7 0C4E Consider Stinking Cloud on Creature
          Stub: 00B0:0034
          Parameter: Pointer to Creature
          (No effect if no Stinking Cloud, if creature not in play, or it has
          any of effects 30, 31, 32, 111, or 125.  Creature otherwise must save
          vs. poison; success adds effect 30 for 1 minute, failure adds effect
          31 for 1d4+1 minutes.)
0C4F 0CB6 Attack roll without attacker
          Stub: 00B0:0039
          Parameter 1: Pointer to defending Creature
          Parameter 2: uint8 60 minus THAC0
          Return in AL: Boolean success
          (Applies effects of type 16.)
0CB7 0D62 Attack roll
          Stub: 00B0:003E
          Parameter 1: Pointer to attacking Creature
          Parameter 2: Pointer to defending Creature
          Parameter 3: uint8 defender 60 minus AC
          Return in AL: Boolean success
          (* Remove invisibility from attacker.
           * Apply effects of type 10 and 16.
           * Apply ad hoc attack roll modifiers from:
             * GBVM $6E71 if attacker is allied to party
             * GBVM $6E70 if attacker is hostile to party
           * Return result of all the above with 1d20 attack roll.
           Defender AC should already have attacking from behind penalties
           applied.  Does not consider if defender is helpless.)
0D63 0DE2 Roll saving throw
          Stub: 00B0:0043
          Parameter 1: Pointer to Creature
          Parameter 2: int8 saving throw type (0...4)
          Parameter 3: int8 saving throw modifier
          Return in AL: Boolean success
          (Rolls 1d20; 1 immediately returns False, 20 immediately returns
          True.  Roll then accounts for provided modifier, inherent creature
          bonus, and creature effects.)
0DE3 0E2D Roll XDY
          Stub: 00B0:0048
          Parameter 1: uint8 dice (X)
          Parameter 2: uint8 sides (Y)
          Return in AL: uint8 total rolled
          (There is no check for integer overflow.)
0E2E 0E51 Roll damage dice
          Stub: 00B0:004D
          Parameter 1: uint8 dice (X)
          Parameter 2: uint8 sides (Y)
          Return in AL: uint8 total rolled
          (As above, but also sets DS:681C to damage dice.  Does not set
          DS:6818 and does not actually do damage.)
0E52 0F05 Add effect
          Stub: 00B0:0052
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 effect ID
          Parameter 3: uint16 minutes remaining of effect
          Parameter 4: uint8 effect strength
          Parameter 5: Boolean effect removal calls effect handler flag
0F06 0FD1 Combat put creature out of play with status
          Stub: 00B0:0057
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 status (3...8)
          Parameter 3: Pointer to String
          (* Print creature name and provided message.
           * Flag creature as out of play.
           * If creature was not set to Running, set current HP to 0.
           * Call 00BA:2637 end creature actions.
           * Call 100A remove effects after HP 0, even if not 0.
0FD2 1009 Remove invisibility (effect 25)
          Stub: 00B0:005C
          Parameter: Pointer to creature
          (Checks for and removes all such effects.  Nothing happens if the
          creature doesn't have invisibility.  Does not remove the invisible
          effect from Dust of Disappearance, or the effect of the Ring of
          Invisibility.)
100A 1040 Remove effects after hit points reduced to 0
          Stub: 00B0:0061
          Parameter: Pointer to Creature
          (Uses the array at DS:0C14; effect IDs removed: 7, 11, 30...32,
          51...54, 58, 59, 74, 75, 95, 98, 137.)
1041 1077 Remove effects from AI every round
          Stub: 00B0:0066
          Parameter: Pointer to Creature
          (Uses the array at DS:0C24; effect IDs removed: 74, 75.)
1078 1080 "is Cured"
1081 10E3 Remove effect with message
          Stub: 00B0:006B
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 effect ID to remove
          Return in AL: Boolean effect removed
          (If creature has effect, removes effect from creature and prints
          message saying creature "is cured".  This message is immediately
          overwritten in some cases.  Nothing happens if creature lacks
          effect.)
10E4 110C Strength modifier effect strength
          Stub: 00B0:0070
          Parameter 1: uint8 base Strength
          Parameter 2: uint8 extraordinary Strength
          Return in AL: uint8 extraordinary Strength + 1 if base Strength is
            18; base Strength + 100 otherwise
          (Caller is expected to set bit 128 if this is lower than what the
          creature already has.)
110D 115B Strength effect to Strength
          Stub: 00B0:0075
          Parameter 1: Pointer to Effect
          Parameter 2: Pointer 1 to uint8 base Strength
          Parameter 3: Pointer 2 to uint8 extraordinary Strength
          Return in AL: Boolean Strength changed
          Return in both Pointers: Strength score represented by effect
          (The effect is assumed to have ID 12 or 38; it is caller's
          responsibility to check this.)
115C 1286 Adjust for new Strength effect
          Stub: 00B0:007A
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 base Strength
          Parameter 3: uint8 extraordinary Strength
          Parameter 4: Pointer to uint8 effect strength
          Return in AL: Boolean if creature Strength changed
          (Searches for other effects that affect Strength, and adjusts both
          creature Strength and any existing effect affecting Strength.  Does
          not actually create the new effect.)
1287 128D "takes "
128E 12A0 " points of damage "
12A1 12B9 "takes 1 point of damage "
12BA 12C3 "from Fire"
12C4 12CD "from Cold"
12CE 12DE "from Electricity"
12DF 12E8 "from Acid"
12E9 12F3 "from Magic"
12F4 1300 "lost a spell"
1301 130A "Goes Down"
130B 1319 ", and is Dying"
131A 1339 Set of status conditions not in combat
133A 1343 "is killed"
1344 1647 Inflict non-weapon damage on creature
          Stub: 00B0:007F
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 damage
          Parameter 3: uint8 saving throw reduction type (0 = full damage,
            1 = no damage, 2 = half damage)
          Parameter 4: Boolean saving throw success
          (For both combat and non-combat; triggers non-weapon damage effects
          first.  Also handles consequences of damage.  All other attack roll
          and damage calculations come before this.)
1648 1655 "is Unaffected"
1656 173C Add effect with message
          Stub: 00B0:0084
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 effect ID
          Parameter 3: uint16 minutes remaining
          Parameter 4: uint8 effect strength
          Parameter 5: Boolean effect removal calls effect handler flag
          Parameter 6: Boolean always unaffected
          Parameter 7: Boolean saving throw result
          Parameter 8: Pointer to message String if saving throw fails
          (Caller's responsibility to determine result of saving throw.  If
          the saving throw is successful, the creature is immune to the effect,
          or caller specifies always unaffected, "is Unaffected" is printed
          and nothing else happens.  Otherwise, if minutes remaining exceeds
          that of an existing timed effect of the same effect ID, the existing
          effect is removed.  Then the effect is added to the creature as
          requested.)
173D 175E Set of status conditions that restore hit points
175D 1847 Restore hit points to creature
          Stub: 00B0:0089
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 hit points to restore
          Parameter 3: Boolean bypass mummy rot
          Return in AL: Boolean was healed or was already at maximum HP
          (Creature must be Okay, Animated, Unconscious, or Dying for this to
          work.)
1848 185B "stands up and grins"
185C 1868 "gets back up"
1869 1731 Revive dead Creature
          Stub: 00B0:008E
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 starting hit points
          Return in AL: Boolean was revived
          (Will not revive Creature during combat if there isn't space.)
1932 1936 Empty function
          Stub: 00B0:0020

Segment 439C (IDA overlay 27): (GAME.OVR - add 2C8CF for offset)
Menu and string linked list.
Begin End
0000 0066 Find member in String linked list with index
          Stub: 03C5:0025
          Parameter 1: int16 index
          Parameter 2: Pointer to String linked list
          Return in DX:AX: Pointer to String linked list member (nil if index
            invalid)
0067 00AA String linked list count
          Parameer: Pointer to String linked list
          Return in AX: uint16 count of items in String linked list
00AB 00CA Set of digits and uppercase letters
00CB 01B9 Parse horizontal menu string (nested procedure of 03BD)
          Parameter: Pointer to menu String
          (Sets enclosing scope's array of uint8: first element is undefined,
          second element is number of options, followed by beginning
          and ending index for each option.)
01BA 01D9 Set of digits and uppercase letters (same as 439C:00AB)
01DA 037C Display horizontal menu string (nested procedure of 03BD)
          Parameter: current horizontal menu option
          (Displays current option all highlighted, displays only the first
          character of other options highlighted, then clears the rest of the
          line.)
037D 039C Set with space, digits, and uppercase letters
039D 039C Set with nonzero digits and backslash
03BD 06FA Horizontal menu
          Stub: 03C5:002A
          Parameter 1: Pointer to query String
          Parameter 2: Pointer to menu String
          Parameter 3: uint8 query color (0...15)
          Parameter 4: uint8 menu normal color (0...15)
          Parameter 5: uint8 menu highlight color (0...15)
          Parameter 6: Boolean reinterpret '1'...'9' and '\'
          Parameter 7: Boolean animate animation data
          Parameter 8: Pointer to Boolean extended scan code flag
          Return in AL: uint8 0 if Escape is pressed
                        if Parameter 6 is True, return as extended scan code:
                          * keypad extended scan code if 1...4, 6...9 pressed
                          * " " if 5 pressed (equivalent of Alt-D)
                          * "7" if backslash is pressed (... what?)
                        extended scan code for any actual extended keypress
                        char code otherwise
          Return in both Boolean and DS:6B2C: AL is an extended scan code
          (The query and menu Strings combined must fit on the bottom line of
          the screen.  A character within the menu String is a valid menu
          choice if and only if it is either a digit or an uppercase character.
          If animation is desired, the different frames are displayed while
          waiting for a kepress.  Also called as part of vertical menu.)
06FB 0710 Clear bottom line of screen
          Stub: 03C5:002F
0C33 0CC4 Vertical menu move one page (nested procedure of 0D9A)
          Parameter: Boolean move down
0CC5 0D87 Vertical menu move one line (nested procedure of 0D9A)
          Parameter: Boolean move down
0D88 0D8D " Next"
0D8E 0D93 " Prev"
0D94 0D99 " Exit"
0D9A 10A9 Vertical menu
          Stub: 03C5:0034
          Parameter 1: Pointer to query String
          Parameter 2: Pointer to menu String (can be empty)
          Parameter 3: uint8 query color (0...15)
          Parameter 4: uint8 menu normal color (0...15)
          Parameter 5: uint8 menu highlight color (0...15)
          Parameter 6: int8 upper left char column
          Parameter 7: int8 upper left char row
          Parameter 8: int8 lower right char column
          Parameter 9: int8 lower right char row
          Parameter 10: Pointer to String linked list of menu choices
          Parameter 11: Boolean flag to add Exit to horizontal menu
          Parameter 12: Pointer 1 to Boolean unknown
          Parameter 13: Pointer 2 to int16 index
          Parameter 14: Pointer 3 to Pointer to selected String
          Return in AL: 0 if Escape pressed or Exit selected
                        char code otherwise
          Return at Pointer 2: uint16 index of selected String in list
                               (0 if Escape/Exit)
          Return at Pointer 3: Pointer to selected String
                               (nil if Escape/Exit)
10AA 10B0 "Yes No"
10B1 10D0 Set of valid answers to Yes/No question
10D1 113F Yes/No menu
          Stub: 03C5:0039
          Parameter 1: Pointer to query String
          Parameter 2: uint8 query color (0...15)
          Parameter 3: uint8 menu normal color (0...15)
          Parameter 4: uint8 menu highlight color (0...15)
          Return in AL: uint8 char code ("Y" or "N" only)
          (Implemented as horizontal menu.)
1140 11F2 Allocate String linked list
          Stub: 03C5:003E
          Parameter 1: int16 count of members in list
          Parameter 2: Pointer to Pointer String linked list
          Return at Pointer: Pointer to new String linked list
          (Every String in the new linked list is empty.)
11F3 1244 Free String linked list
          Parameter: Pointer to Pointer to String linked list
          (Frees all Strings in the linked list.)
1245 1249 Empty function
          Stub: 03C5:0020

Segment 44C1 (IDA overlay 28): (GAME.OVR - add 2DB87 for offset)
Map view.
Begin End
0000 00C6 Display wilderness map view
          Stub: 03CA:002A
016D 029F Display map view
          Stub: 03CA:0025
          (For both 3D map and wilderness.)
02A0 02A4 Empty function
          Stub: 03CA:0020

Segment 44EC (IDA overlay 29): (GAME.OVR - add 2DE38 for offset)
Wilderness graphics.
Begin End
0000 0205 Build wilderness map graphics
          Stub: 03CD:0025
          Parameter 1: int8 upper left X-coordinate
          Parameter 2: int8 upper left Y-coordinate
          (Places wilderness map graphics in view image buffer.)
0206 0206 ""
0207 0282 Draw wilderness noncombat windows
          Stub: 03CD:002A
0283 0287 Empty function
          Stub: 03CD:0020

Segment 4515 (IDA overlay 30): (GAME.OVR - add 2E0CE for offset)
Begin End
0000 004F Display image buffer
          Stub: 03D0:0025
          Parameter 1: int16 column in char
          Parameter 2: int16 row in char
          Parameter 3: Boolean animation flag
          Parameter 4: Pointer to image buffer
0050 006F Display portrait head
          Parameter 1: uint8 column in char
          Parameter 2: uint8 row in char
          Parameter 3: Pointer to image buffer
          (No special adjustments; would work for any images displayed simply.)
0070 0092 Display portrait body
          Parameter 1: uint8 column in char
          Parameter 2: uint8 row in char(same as head)
          Parameter 3: Pointer to image buffer
          (Adds 5 to char row to display body below head.)
0093 0096 "PIC"
0097 009C "FINAL"
009D 00A1 "*.dax"
00A2 048E Load animation data
          Stub: 03D0:002A
          Parameter 1: Pointer to file name without disk number
          Parameter 2: uint8 picture ID
          Parameter 3: Boolean transparency flag
          Parameter 4: Pointer to Pointer to animation data
          (Parameter 1 is expected to be "PIC", "FINAL", or "SPRIT".  Loads
          data from disk, then allocates and sets up image buffers for every
          frame.)
048F 04F7 Free animation data
          Stub: 03D0:002F
          Parameter: Pointer to Pointer to animation data
          (Frees all image buffers in the animation.)
04F9 05CE Display character portrait
          Stub: 03D0:0034
          (Uses the current creature.  Drawn in upper right of main window,
          and adds a border.)
05CF 05D3 "HEAD"
05D4 05D8 "BODY"
05D9 0696 Load portrait image buffers
          Stub: 03D0:003E
          Parameter 1: uint8 head DAX file ID (in HEAD?.DAX)
          Parameter 2: uint8 body DAX file ID (in BODY?.DAX)
          (Loading does not happen if file ID is 255 or matches the current ID.
          IDs and image buffer pointers are stored in the global variables
          at DS:6B00.)
0697 06E8 Display portrait image buffers
          Stub: 03D0:0039
          Parameter 1: uint8 column in char
          Parameter 2: uint8 row in char
          Parameter 3: Boolean display head image buffer only
06E9 0707 "Illegal range in Show3DSprite."
0708 07BF Display 3D monster sprite
          Parameter 1: uint8 monster distance (1...3)
          Parameter 2: Pointer to monster animation data
07C0 07C4 Empty function
          Stub: 03D0:0020

Segment 4592 (IDA overlay 31): (GAME.OVR - add 2E8F7 for offset)
3D map.
Begin End
031F 034F Validate 3D map coordinates
          Parameter 1: int8 X-coordinate
          Parameter 2: int8 Y-coordinate
          Return in AL: Boolean validity
          (Returns True if and only if both coordinates are 0...15.)
0350 047A Get barrier type
          Stub: 03D5:002F
          Parameter 1: int8 3D map X-coordinate
          Parameter 2: int8 3D map Y-coordinate
          Parameter 3: uint8 3D map facing (0...7)
          Return in AL: uint8 barrier (0...3)
          (If coordinates are not valid, returns 0 if map ID is 0 or 10;
          corrects coordinates to valid range otherwise.)
047B 0579 Get wall type
          Stub: 03D5:002A
          Parameter 1: int8 3D map X-coordinate
          Parameter 2: int8 3D map Y-coordinate
          Parameter 3: uint8 3D map facing (0...7)
          Return in AL: uint8 wall (0...15)
          (If coordinates are not valid, returns 0 if map ID is 0 or 10;
          corrects coordinates to valid range otherwise.)
057A 05F2 Get event
          Stub: 03D5:0034
          Parameter 1: int8 3D map X-coordinate
          Parameter 2: int8 3D map Y-coordinate
          Return in AL: uint8 event (0...255)
          (If coordinates are not valid, returns 0 if map ID is 0 or 10;
          corrects coordinates to valid range otherwise.)
05F3 05FC Display view image buffer
          (Simply calls 0464:1B52.  Probably was a wrapper that lost everything
          else.)
05FD 0DB3 Display 3D map view
          Stub: 03D5:0039
          Parameter 1: int8 3D map X-coordinate
          Parameter 2: int8 3D map Y-coordinate
          Parameter 3: uint8 3D map facing (0...7)
0DB4 0DBB "WALLDEF"
0DBC 0DC0 ".dax"
0DC1 0DE7 "Unable to load wallset in LoadWallSet."
0DE8 0E07 (unknown Set)
0E08 109C Load 3D wall set
          Stub: 03D5:003E
          Parameter 1: uint8 file ID
          Parameter 2: uint8 unknown
          (Loads from WALLDEF?.DAX; also loads related 8x8 symbol sets.)
109D 10A0 "GEO"
10A1 10A5 ".dax"
10A6 10C6 "Unable to load geo in Load3DMap"
10C7 1205 Load 3D map
          Parameter: uint8 map ID (0...32)
          Stub: 03D5:0043
1206 120A Empty function
          Stub: 03D5:0020

Segment 46B3 (IDA overlay 33): (GAME.OVR - add 2FB52 for offset)
Begin End
0000 002D Signum
          Stub: 03DB:0025
          Parameter: int16 value
          Return in AX: -1 if negative, 0 if zero, 1 if positive
          (Turbo Pascal doesn't have this; neither does C/C++.  BASIC
          interpreters of the era typically do have this.)
057B 0906 Is direction towards target
          Stub: 03DB:0034
          Parameter 1: int8 active creature X-coordinate
          Parameter 2: int8 active creature Y-coordinate
          Parameter 3: int8 target creature X-coordinate
          Parameter 4: int8 target creature Y-coordinate
          Parameter 5: uint8 direction (0...7; 8 or 255 for no direction)
          Return in AL: Boolean
          (* Always returns False if any parameter coordinate is out of bounds.
           * Always returns True if active and target creature either are or
             would be at the same location.
           * Otherwise, returns True only if the direction to the target is the
             best direction to take.)
0BD9 0BDD Empty function
          Stub: 03DB:0020

Segment 4771 (IDA overlay 34): (GAME.OVR - add 3073A for offset)
Combat map.
Begin End
0000 0067 Get icon tile delta
          Stub: 03E0:0025
          Parameter 1: uint8 icon size (0...4)
          Parameter 2: uint8 icon tile loop index (0...3)
          Parameter 3: Pointer to int8 icon X-coordinate delta
          Parameter 4: Pointer to int8 icon Y-coordinate delta
          Return in AL: Boolean Pointers have valid information
          Return at Pointers: icon coordinate deltas
          (For handling creatures whose icon takes more than 1 tile; callers
          are expected to iterate over all four values of parameter 2.  Uses
          the array at DS:2848; -1 represents an unused coordinate delta, as
          the icon primary coordinates are always at the upper left.  Always
          returns False if icon size is 0, used to indicate the creature is out
          of play.)
0068 00E2 Calculate creature combat arena coordinate deltas
00E3 0104 Set combat palette
          Stub: 03E0:002A
          (Combat mapping: color 0 to 8, color 8 to 0.  No effect if not EGA.)
0105 0126 Set noncombat palette
          Stub: 03E0:002F
          (Normal mapping: color 0 to 0, color 8 to 8.  No effect if not EGA.)
03A0 04BD Generate combat arena auxiliary arrays
          Stub: 03E0:0039
          (Generates:
           * Combat arena creature index array at DS:60DB
           * Creature X-coordinate combat arena delta array at DS:604B
           * Creature Y-coordinate combat arena delta array at DS:6093.)
04BE 052A Get contents of combat arena at coordinates
          Stub: 03E0:003E
          Parameter 1: int8 X-coordinate
          Parameter 2: int8 Y-coordinate
          Parameter 3: Pointer 1 to uint8 creature index (0 for no creature)
          Parameter 4: Pointer 2 to uint8 combat unknown 1 index
          Return at Pointers: contents of combat arena at requested location
          (Returns 0 in both pointers if coordinates are invalid.)
052B 06E8 Update combat map view image buffer
          Stub: 03E0:0043
          Parameter 1: int8 combat map view X-coordinate (valid range 0...6)
          Parameter 2: int8 combat map view Y-coordinate (valid range 0...6)
          Parameter 3: uint8 Creature index (can be 0)
          (Updates a single tile in the combat map view.  If supplied creature
          index is 0, determines if there is a creature to display; updates
          with combat map terrain if there isn't one.)
06E9 0719 Validate combat map view coordinates
          Stub: 03E0:0048
          Parameter 1: int8 combat map view X-coordinate (valid range 0...6)
          Parameter 2: int8 combat map view Y-coordinate (valid range 0...6)
          Return in AL: Boolean coordinates valid
071A 07D3 Is creature in combat map view
          Stub: 03E0:004D
          Parameter 1: Pointer to Creature
          Parameter 2: Boolean whole creature flag
          Return in AL: Boolean if creature is in map view
          (Always returns False if creature is out of play.  The Boolean
          parameter specifies if only part of a Creature is sufficient.)
07D4 0995 Build combat map view image buffer
          Parameter 1: int8 combat map view X-coordinate
          Parameter 2: int8 combat map view Y-coordinate
          Parameter 3: uint8 coordinate delta (3 for the full 7x7 view; 255 is
            valid but treated as special)
          Return in AL: Boolean if input parameters are valid
0996 0AF7 Display combat map view
          Stub: 03E0:0052
          Parameter 1: int8 X-coordinate (0...49)
          Parameter 2: int8 Y-coordinate (0...24)
          Parameter 3: uint8 coordinate delta (3 for the full 7x7 view; 255 is
            valid but treated as special)
          Parameter 4: uint8 direction (0...8, 8 = no direction)
0BE7 0C0E Get creature X-coordinate
          Stub: 03E0:005C
          Parameter: Pointer to Creature
          Return in AL: int8 X-coordinate (0...49)
0C0F 0C36 Get creature Y-coordinate
          Stub: 03E0:0061
          Parameter: Pointer to Creature
          Return in AL: int8 Y-coordinate (0...24)
0C37 0C5E Get creature icon size
          Stub: 03E0:0066
          Parameter: Pointer to Creature
          Return in AL: uint8 icon size (0...4), 0 means out of play
0C5F 0CB8 Get index of Creature in DS:65BD Creature array
          Stub: 03E0:006B
          Parameter: Pointer to Creature
          Return in AL: uint8 index (0 if not found)
0E11 01A6 Reduced to 0 HP graphics and sound
          Stub: 03E0:0075
          Parameter: Pointer to Creature
          (* Sets creature initiative, movement, spell being cast, and
             guarding flag to 0.
           * Display graphics and plays sound effect.)
10A7 1297 Is valid location for Creature
          Stub: 03E0:007A
          Parameter 1: Pointer to Creature
          Parameter 2: int8 X-coordinate
          Parameter 3: int8 Y-coordinate
          Parameter 4: Boolean unknown
          Return in AL: Boolean
          (Does more than simply return Boolean.)
1298 12FA Display combat map view centered at creature
          Stub: 03E0:007F
          Parameter 1: Pointer to Creature
          Parameter 2: uint8 coordinate delta (3 for the full 7x7 view; 255 is
            valid but treated as special)
          Parameter 3: Boolean unknown
12FB 12FF Empty function
          Stub: 03E0:0020

Segment 48A1 (IDA overlay 35): (GAME.OVR - add 31A6C for offset)
2D map tile set.
Begin End
0000 0021 "Start range error in Load24x24Set"
0022 00F0 Load 2D map tile set image buffer
          Parameter 1: Pointer to filename (without extension)
          Parameter 2: uint8 image buffer data additional size multiplier
          Parameter 3: int8 unknown and unused
          (Used for both combat and outdoors.  A 2D map tile set image buffer
          should always be 24x24 pixels, or 3x3 chars.  Quits to DOS if a disk
          error occurs.)
00F1 014D Copy 2D map tile to view image buffer
          Stub: 03E9:002A
          Parameter 1: int8 column in char
          Parameter 2: int8 row in char
          Parameter 3: uint8 tile ID
          Parameter 4: int8 unknown and unused
014E 01AF Free icon animation (2 image buffers each)
          Stub: 03E9:002F
          Parameter: uint8 icon animation index
01B0 01B5 "CHEAD"
01B6 01BB "CBODY"
01BC 01C2 "COMSPR"
01C3 01C7 "ICON"
01C8 04FB Load icon animation (2 image buffers each)
          Stub: 03E9:0034
          Parameter 1: Pointer to file name (without disk number)
          Parameter 2: uint8 ID of file in data archive
          Parameter 3: uint8 icon animation index
          (* "CBODY", "CHEAD", "COMSPR", and "ICON" do not have disk numbers
             appended; anything else does.
           * "CBODY" or "CHEAD" only: "S" or "T" is appended for short/tall;
             if "T", 64 is added to ID.)
0640 0644 Empty function
          Stub: 03E9:0020

Segment 4906 (IDA overlay 37): (GAME.OVR - add 3211F for offset)
Logging.  This presumably once had much more.
Begin End
0000 0003 " , "
0004 00F6 Print hit point drain log
          Stub: 03EE:0025
          Parameter 1: Pointer to String
          Parameter 2: uint8 maximum hit points before level drain
          Parameter 3: uint8 current hit points before level drain
          Parameter 4: uint8 level drained hit points before level drain
          (Does nothing unless STING Ctrl-D is active.)
00F7 00FB Empty function
          Stub: 03EE:0020

Segment 4916 (IDA overlay 39): (GAME.OVR - add 32235 for offset)
8x8 symbol.
Begin End
0000 001F Set of valid 8x8 sets (0...4).
0020 0024 "8x8d"
0025 0038 "unable to load 8x8D"
0039 003A "-"
003B 0139 Load 8x8 graphics symbol set
          Stub: 0428:0025
          Parameter 1: uint8 ID of file in data archive
          Parameter 2: uint8 8x8 set ID (0...4)
          (The pointer to the symbol set is stored in the array at DS:5E3A.
          The transparency color for an 8x8 symbol set is always 13, hot pink.
          Returns doing nothing if set ID is invalid; quits to DOS if there is
          any disk error.)
013A 015C "Bad symbol number in Put8x8Symbol."
015D 02AC Put 8x8 symbol
          Stub: 0428:002A
          Parameter 1: int8 char column
          Parameter 2: int8 char row
          Parameter 3: uint16 symbol number (1...286)
          Parameter 4: Boolean combat arena flag
          Parameter 5: Boolean unknown
          (Puts symbol on screen if combat area flag is False, otherwise
          copies symbol to combat area.  Mapping of symbol numbers to symbol
          sets:
                1...45: 0  For the ID within a set, subtract the lowest
              46...115: 1  symbol number in that set.
             116...185: 2
             186...255: 3
             256...286: 4)
02AD 02B1 Empty function
          Stub: 0428:0020
```

#### 12.6.4 - Data Segment

This assumes you are using v1.3.  The following is not comprehensive, although it's approaching that.

All provided addresses are in hexadecimal and are their location in the data segment (DS).  Gold Box Virtual Machine addresses and DS offsets are \*not\* the same, though I'd expect their equivalents to be same running on the original 6502 (not x86) architecture.

More complicated data structures are provided in the Data Structures section.

Executable addresses: These are loaded before any machine code executes and are present in the executable.  Anything declared by a programmer should not change unless the programmer does so (most of these are constant), but Turbo Pascal default global variables can (like errno in C).  To convert to the location in the decompressed executable, add 0xD0A0.

```text
Begin End
0000 0001 Pointed to by the nil near data pointer; should always be 0.  In most
          modern operating systems/programming langauges, attempting to
          dereference nil causes a fatal error; in DOS programs it does not,
          but for DS should only be done to check if some misbehaving code has
          put something here.  Not present before v1.3, so that's likely new
          intelligence on the compiler's part; the compiler does not print any
          error message before exiting if this is not 0, unlike more recent DOS
          compilers.
0002 0112 Copy protection array; size 13, 21 bytes each.
0113 0113 (byte alignment)
0114 0119 Effect IDs removed by Cure Disease, 1-indexed; size 6, 1 byte each.
011A 02B3 Temple spell String array; size 10, 41 bytes each.
02B4 02F1 (unknown)
02F2 02F5 Map direction to combat direction mapping array, 0-indexed; size 4, 1
          byte each.
02F6 0341 (unknown)
0342 0381 Gnome THAC0 bonus monster String array, 1-indexed; size 4, 16 bytes
          each.
0382 0401 Dwarf THAC0 bonus monster String array, 1-indexed; size 8, 16 bytes
          each.
0402 0481 Dwarf/gnome AC bonus vs. giant monster string array, 1-indexed; size
          8 (last 3 entries are empty), 16 bytes each.
0482 04B5 Turn undead table, by undead type then by cleric level, 1-indexed;
          size 10*10, 1 byte each.  Table only exists down to Vampire;
          0 = destroyed, -1 = 6+1d6 destroyed.
04B6 04DE 3D map exploration menu.
04DF 0507 2D map exploration menu.
0508 0530 Camp main menu String.
0531 0559 Camp magic menu String.
055A 0583 Camp alter menu String.
0584 05AC Camp order menu String array, 0-indexed; size 2, 41 bytes each.
05AD 05D5 (unknown)
05D6 05DD Item usability bit by class array, 0-indexed; size 8, 1 byte each.
05DE 05E5 Basic class bitmask by class array, 0-indexed; size 8, 1 byte each.
05E6 05EF (unknown)
05F0 0618 Main menu option String.
0619 07E6 Main menu option record array; size 11, 42 bytes each.  The last byte
          in each option is a Boolean that flags whether the option is valid
          (and may be changed).
07E7 07E7 (byte alignment)
07E8 08B4 Create character icon menu option string array, 1-indexed; size 5, 41
          bytes each.
08B5 08B5 (byte alignment)
08B6 08BD Starting HP dice by class array, 0-indexed; size 8, 1 byte each.
08BE 08C5 Starting HP sides by class array, 0-indexed; size 8, 1 byte each.
08C6 08C7 Character icon animation height marker array, 1-indexed; size 2, 1
          byte each.
08C8 08D7 NPC random head ID array, 0/1-indexed; size 2*8, 1 byte each.
          (The first dimension for these five arrays is gender.)
08D8 08E1 NPC cleric random body ID array, 0/1-indexed; size 2*5, 1 byte each.
08E2 08EB NPC fighter random body ID array, 0/1-indexed; size 2*5, 1 byte each.
08EC 08F5 NPC MU random body ID array, 0/1-indexed; size 2*5, 1 byte each.
08F6 08FF NPC thief random body ID array, 0/1-indexed; size 2*5, 1 byte each.
0900 090A Unknown Yarash's Pyramid array, 0-indexed; size 11, 1 byte each.
090B 091C Unknown Yarash's Pyramid array, 0-indexed; size 18, 1 byte each.
091D 092C Unknown Yarash's Pyramid array; size 16, 1 byte each.
092D 093C Unknown Yarash's Pyramid array; size 16, 1 byte each.
093D 094C Unknown Yarash's Pyramid array; size 16, 1 byte each.
094D 095E Unknown Yarash's Pyramid array, 0-indexed; size 9, 2 bytes each.
095F 0970 Unknown Yarash's Pyramid array, 0-indexed; size 9, 2 bytes each
0971 0971 (byte alignment)
0972 0AA1 Random item array; size 19, 16 bytes each.
0AA2 0C13 Spell level String array, 1-indexed; size 9, 41 bytes each.
0C14 0C23 Effect IDs to remove when reduced to 0 HP, 1-indexed; size 16, 1 byte
          each.
0C24 0C25 Effect IDs to remove with unknown trigger, 1-indexed; size 2, 1 byte
          each.
0C26 0C35 Sky/ceiling color map, 0-indexed; size 16, 1 byte each.
0C36 0C65 Wilderness map special location array, 1-indexed; size 9, 6 bytes
          each.
0C6C 0C7B Unknown animation data array; size 16, 1 byte each.
0C7C 0C8B Unknown animation data array; size 16, 1 byte each.
0C8C 0CD1 (unknown)
0CD2 0CE1 Unknown icon animation array; size 16, 1 byte each.
0CE2 0CF1 Unknown icon animation array; size 16, 1 byte each.
0CF2 0D01 Unknown icon animation array; size 16, 1 byte each.
0D02 0D15 (unknown)
0D16 0D19 Set of punctuation for splitting up String; 32...63 only, 4 bytes.
0D1A 0D23 Filename invalid char array, 1-indexed; size 10, 1 byte each.
0D24 0D37 Coin valuation in copper array; size 5, 4 bytes each.
0D38 0F02 Class String array, 0-indexed; size 17, 27 bytes each.
0F03 0F52 Race String array, 0-indexed; size 8, 10 bytes each.
0F53 0FEB Alignment String array, 0-indexed; size 9, 17 bytes each.
0FEC 0FF9 Gender String array, 0-indexed; size 2, 7 bytes each.
0FFA 1046 Money String array, 0-indexed; size 7, 11 bytes each.
1047 10BA Status String array, 0-indexed; size 9, 13 bytes each.
10BB 10BB (byte alignment)
10BC 25A6 Item name component String array, 1-indexed; size 255, 21 bytes each.
25A7 25A7 (byte alignment)
25A8 25BF Compass direction String array, 0-indexed; size 8, 3 bytes each.
25C0 25C8 Direction by Y/X-axis delta 2D array, -1/-1-indexed; size 3*3, 1 byte
          each.
25C9 25CC EGA font bitplane bitmask array, 0-indexed; size 4, 1 byte each.
25CD 25D4 CGA font color bitmask array, 0-indexed; size 4, 2 bytes each.
25D5 25E4 Font 16-color EGA to 4-color CGA mapping array; size 16, 1 byte each.
25E5 25F4 CGA position bitmask array; size 8, 2 bytes each.
25F5 25F5 (byte alignment)
25F6 25F9 EGA pixel bitplane bitmask array; size 4, 1 byte each.
25FA 2609 Color then column mapping to CGA value 2D array, 0-indexed; size 4*4,
          1 byte each.
260A 2611 (unknown)
2612 2631 Sound effect array; size 16, 2 bytes each.  It's just a table of
          int16 from -1...14.
2632 2721 "Insert disk # in drive " array, 1-indexed; size 8, 30 bytes each.
2722 272B Subtrahends to convert 8x8 symbol number to 8x8 set ID array; size 5,
          2 bytes each.
272C 2735 (unknown)
2736 273E X-axis delta by direction array, 0-indexed; size 9, 1 byte each.
273F 2747 Y-axis delta by direction array, 0-indexed, size 9, 1 byte each.
2748 284B Combat unknown 1 array, 1-indexed; size 65, 4 bytes each.
284C 286B Icon coordinate delta array, 1/0-indexed; size 4*4, 2 bytes each;
          unused coordinates are represented by (-1,-1).
286C 286F Helplessness effect ID array, 1-indexed; size 4, 1 byte each.
2870 287D Head ID to DAX ID mapping array, 1-indexed; size 14, 1 byte each.
287E 2889 Body ID to DAX ID mapping array, 1-indexed; size 12, 1 byte each.
288A 288B (unknown; probably unused)
288C 2894 Digit to extended scan code array, 1-indexed; size 9, 1 byte each.
2895 290D (unknown)
290E 2911 2x2 delta array index array, 1-indexed; size 4, 1 byte each.
2912 3209 Spell String array, 1-indexed; size 56, 41 bytes each.
320A 3639 Spell table, 1-indexed; size 67, 16 bytes each.  The first 56 entries
          are same spells given in Creature Format; the next 11 represent
          magical effects 80...90 in Item Format.  Spell ID 0 in some cases is
          the special case of the spell selection UI and is not part of this
          array.
363A 3647 GBVM clock component limit array, 0-indexed; size 7, 2 bytes each.
          This defines a round as 10 segments, but I don't believe that is ever
          directly used.
3648 3C77 Wilderness icon map, 0-indexed; size 36*44, 1 byte each.
3C78 3C7A Wilderness X-coordinate correction array, 2-indexed; size 3, 1 byte
          each.
3C7B 3C7B (byte alignment)
3C7C 3CD3 THAC0 by class then level (0...10) 2D array; size 8*11, 1 byte each.
          THAC0 is represented by (60 - THAC0).
3CD4 3CF5 (unknown)
3CF6 3CFB Default character icon colors, 1-indexed; size 6, 1 byte each.
3CFC 3D43 Thief ability table by level, 1-indexed; size 9, 8 bytes each.
3D44 3D7B Thief ability adjustment table by race, 1-indexed (monster race not
          included); size 7*8, 1 byte each .
3D7C 3DB2 Thief ability adjustment table by Dexterity, 9-indexed; size 11
          (9...19), 5 bytes each.  Any out-of-range Dexterity will result in
          out-of-bounds array values.
3DB3 3E22 Minimum/maximum statistics by race, 1-indexed (monster race not
          included); size 7, 16 bytes each.
3E23 3E76 Classes allowed by race array, 0-indexed; size 7, 12 bytes each
          (includes multi-class; monster race not included).  First byte is the
          number of classes, followed by the list of classes, padded with 0.
3E77 3F3A Starting age table, 4 bytes each, 0-indexed; size 7*7, 4 bytes each.
          Grouped by class (excluding monks and multi-class) then race
          (excluding monster).  Multi-classed characters use the highest age.
          Starting age is [byte 0] + [256 * byte 1] + [byte 2]d[byte 3].
3F3B 3F80 Age category table by race, 1-indexed (monster race not included);
          size 7, 10 bytes each .  Each entry is an array of 5 16-bit integers
          with the maximum age for each of the 5 age categories.
3F81 3FE6 Minimum statistics by class table (including multi-class); size 17, 6
          bytes each.
3FE7 4090 Alignments allowed by class table (including multi-class); size 17,
          10 bytes each.  First byte is the number of alignments, followed
          by the list of alignments, padded with 0.
4091 40A2 Constitution bonus hit point for non-warriors array, 3-indexed; size
          18 (3...20), 1 byte each.  Any Constitution outside of this will read
          out-of-bounds array values (see Statistic: Constitution for some).
40A3 4262 Experience and spells by class table, 0-indexed; size 8, 56 bytes
          each.
4263 4272 Starting gold array by class table, 0-indexed; size 8, 2 bytes each.
          First byte is number of dice to roll, second byte is number of sides.
4273 43DA Saving throw table, 0/1-indexed; size 8*9, 5 bytes each.  Arranged
          by class, then by level (1...9).
43DB 43DB (byte alignment)
43DC 43DD OvrResult.  (TPv6PG, p. 174.)
43DE 43DF (unknown)
43E0 43E1 OvrTrapCount.  (TPv6PG, p. 174.)
43E2 43E3 OvrLoadCount.  (TPv6PG, p. 174.)
43E4 43E4 OvrFileMode.  (TPv6PG, p. 174.)
43E5 43E5 (byte alignment)
43E6 43E7 Size of overlay probationary area, in units of 16 bytes.  (Not used
          by Pool of Radiance.)
43E8 43EB Overlay file position.
43EC 43ED OvrCodeList.  (TPv6PG, p. 137.)
43EE 43EF OvrHeapSize.  (TPv6PG, p. 137.)
43F0 43F3 OvrDebugPtr. (TPv6PG, p. 137; points to 0AA2:02E5).
43F4 43F5 OvrHeapOrg.  (TPv6PG, p. 210.)
43F6 43F7 OvrHeapPtr.  (TPv6PG, p. 137.)
43F8 43F9 OvrHeapEnd.  (TPv6PG, p. 210.)
43FA 43FB OvrLoadList.  (TPv6PG, p. 137.)
43FC 43FD OvrDosHandle.  (TPv6PG, p. 137.)
43FE 43FF OvrEmsHandle.  (TPv6PG, p. 137.  Not used by Pool of Radiance.)
4400 4403 HeapOrg.  (TPv6PG, p. 211.)
4404 4407 HeapPtr.  (TPv6PG, p. 211.)
4408 440B HeapEnd.  (TPv6PG, p. 210.)
440C 440F FreeList.  (TPv6PG, p. 215.)
4410 4413 (unknown; everything on TPv6PG pp. 136-137 is accounted for)
4414 4417 HeapError (TPv6PG, p. 217; starts at 0AF8:00A9, redefined by SSI.)
4418 441B ExitProc.  (TPv6PG chapter 19.  Not used by Pool of Radiance.)
441C 441D Runtime error code; also ExitCode (TPv6PG chapter 19).
441E 4421 ErrorAddr.  (TPv6PG chapter 19.)
4422 4423 PrefixSeg.  (TPv6PG, p. 138.)
4424 4425 StackLimit.  (TPv6PG, p. 138.  Not checked by Pool of Radiance.)
4426 4427 Current IOResult code, aka InOutRes (TPv6PG, p. 138, 342).  The
          documentation is not consistent on whether this is signed or not,
          though it should always be 0...199 anyway.
4428 442B RandSeed.  (Current value of the RNG seed.)
442C 442C FileMode.  (TPv6PG, p. 133.)
442D 442D Test8087.  (TPv6PG, p. 138; always 0 if {$N-}.)

Global variables not predefined in the executable: these begin at DS:442E.
These are *not* automatically set to 0 as they would be in C/C++.
Begin End
442E 442E ECL return control to player flag.
442F 442F ECL opcode 20 NEWECL done flag.
4430 4430 ECL opcode 0A LOAD CHARACTER executed without removing creature flag.
4431 4431 ECL opcode 21 LOAD FILES or 37 LOAD PIECES executed flag.
4432 4432 Entering main game loop flag.
4433 4433 ECL opcode 37 LOAD PIECES executed flag.
4434 4434 ECL opcode 21 LOAD FILES executed flag.
4435 4435 Creature list size (0-indexed, maximum 63).
4436 4439 (unknown Pointer to Creature)
443A 443A At least one monster defeated flag.
443B 443B Party fled combat flag.
443C 443C (unknown 8-bit)
443D 443D (unknown 8-bit)
443E 443E (unknown, always 0)
465C 465C Game initialization 2 loop index.
4660 4660 ITEMS file found flag.  (Not ever used.)
4661 468B Game directory copy for game initialiation 2.  This is copied from
          DS:547C, then DS:547C is erased, some initialization is done, then
          this copy gets copied back to DS:547C.
468C 470B ITEMS File variable.
470C 470C STING free training flag.
470D 470D (byte alignment)
470E 4711 Win game Pointer to image buffer.
4712 4712 Win game interface state backup.
4713 4715 Win game String buffer.
4716 4719 Temporary pointer 1 to creature.
471A 471D Temporary pointer 2 to creature.
471E 4765 Unknown creature Boolean array, 1-indexed; size 72, 1 byte
          each.  Believed to be related to effect timers.
4766 4769 Pointer to spell list String linked list.
476A 47A1 Spell list array, 0-indexed; size 56, 1 byte each.  (In some cases,
          the array size is 21; overlaps with the below in this case.)
477F 483E Spell scroll pointer array, 0-indexed; size 48, 4 bytes each.
          (Overlaps with the above.)
483F 4842 (unknown, unreferenced)
4843 4843 Spell list count of scroll spells.
4844 4844 Spellcasting temp variable 1.  (I have no idea why this is global.)
4845 4845 Spellcasting temp variable 2.  (Ditto.)
4846 4847 Creature equipped items encumbrance.
4848 484B Pointer to reserved graphical area.  Larger if Tandy graphics is
          chosen.  (I don't see the reason to store this, since the beginning
          of this space seems to be always identical to HeapEnd.)
484C 484C POOL.CFG single character read.
484D 494C POOL.CFG File variable, when reading.
494D 49CC POOL.CFG File variable, when checking that it exists.
49CD 49CD IOResult code checking for existence of POOL.CFG.
49CE 49CF IOResult code checking for existence of any other file.
49D0 49D0 (unknown; checked when out of memory but never defined)
49D1 49D1 Full intro flag (line 5 in POOL.CFG).
49D2 49D5 Pointer to Gold Box Virtual Machine zone 0 ($4900-$4CFF), bytes are
          16-bit.  To convert pointer addends to GBVM addresses, divide by 2
          then add $4900.
49D6 49D9 Pointer to Gold Box Virtual Machine zone 1 ($6B00-$6EFF), bytes are
          usually 16-bit (bytes here may be 8-bit on an address-by-address
          basis and depend on whether the VM is being read from or written to).
          To convert pointer addends to GBVM addresses, divide by 2 then add
          $6B00.
49DA 49DD Pointer to Gold Box Virtual Machine zone 2 ($9700-$98FF), bytes are
          16-bit.  To convert pointer addends to GBVM addresses, divide by 2
          then add $9700.
49DE 49E1 Pointer to ECL script aka Gold Box Virtual Machine zone 3 ($9900-
          $B6FF), bytes are 8-bit.
49E2 49E2 Delay (0...9).  Should be consistent with GBVM $49FC.
49E3 49E4 ECL script vm_run_1 GBVM address.
49E5 49E6 ECL script search_location GBVM address.
49E7 49E8 ECL script pre_camp_check GBVM address.
49E9 49EA ECL script camp_interrupted GBVM address.
49EB 49EC ECL script initial_entry GBVM address.
49ED 49EE ECL script instruction pointer (IP).  (Virtual pointer, not actual.)
49EF 49F2 (unknown, unreferenced)
49F3 49F3 Interface state:
            0 main menu (includes training hall)
            1 shop or temple
            2 camp
            3 moving outdoors
            4 moving indoors
            5 combat
            6 loot
            7 won game
49F4 49F4 Exit combat at end of round flag (unused).
49F5 49F5 Portraits setting flag.  Should be consistent with bit 1 of GBVM
          $49FF.
49F6 49F6 Monster pictures setting flag.  Should be consistent with bit 2 of
          GBVM $49FF.
49F7 49F7 STING hit point debugging flag (prints after draining if on).
49F8 49F8 Loaded saved game flag.
49F9 49F9 Party location type, previous (as below).
49FA 49FA Party location type, current:
            1 any 3D map
            2 Western Wilderness
            3 Central Wilderness
            4 Eastern Wilderness
49FB 49CD Uninterrupted resting time when disturbable, in ticks; resets to 0
          upon starting the game or when rolling for being disturbed.
49FD 49FD Current portrait head file ID (distinction vs. DS:6B00 unknown).
49FE 49FE Current portrait head file ID (distinction vs. DS:6B05 unknown).
49FF 49FF Party defeated flag.
4A00 4A00 Delay in printing message to message window flag
4A01 4A01 (byte alignment)
4A02 4A02 Register record AL.  (For Intr call; see TPv6LR, p. 80.)
4A03 4A03 Register record AH.
4A04 4A04 Register record BL.
4A05 4A05 Register record BH.
4A06 4A06 Register record CL.
4A07 4A07 Register record CH.
4A08 4A08 Register record DL.
4A09 4A09 Register record DH.
4A0A 4A0B Register record BP.
4A0C 4A0D Register record SI.
4A0E 4A0F Register record DI.
4A10 4A11 Register record DS.
4A12 4A13 Register record ES.
4A14 4A15 Register record FLAGS.
4A16 4A17 EGA video memory segment for currently displayed page.
4A18 4A19 EGA video memory segment for other page.  (SSI apparently planned to
          support multiple EGA pages, but never uses more than one.)
4A1A 4A1A Other EGA page number (always 0).
4A1B 4A1B Currently displayed EGA page number (always 0).
4A1C 4A1C Original video mode (from INT 10 AH 0F).
4A1D 4A1D Current video mode (from INT 10 AH 0F).
4A1E 4A1E Video mode (line 1 in POOL.CFG):
            0 CGA
            1 EGA
            2 Tandy
4A1F 4A1F (byte alignment)
4A20 4A23 Pointer to view image buffer (maximum 168x168 pixels); 168x168 pixels
          is the size of the combat map view.  Can be smaller.
4A24 4A27 Pointer to icon image buffer (24x24 pixels).
4A28 4ACF (unknown Boolean array, 0-indexed; size 168, 1 byte each)
4AD0 4C1F (unknown array, 0-indexed; size 168, 2 bytes each.  Believed to be
          an offset related to a view image buffer.)
4C20 4D6F (unknown array, 0-indexed; size 168, 2 bytes each.  Believed to be
          some kind of lower limit of a view image buffer.)
4D70 4EBF (unknown array, 0-indexed; size 168, 2 bytes each.  Believed to be
          some kind of upper limit of a view image buffer.)
4EC0 504F CGA graphics segment array by row, size 200.
5050 51DF EGA graphics offset array by row, size 200.
51E0 536F Tandy graphics segment array by row, size 200.
5370 5370 (unknown, always 1)
5371 5371 (byte alignment)
5372 5372 Current sound setting (line 5 of POOL.CFG):
            0 Tandy
            1 PC
            2 silent
5373 5373 Initial sound setting (as above, but only 0/1 possible).
5374 5375 (unknown uint16 sound variable)
5376 5376 Virtual disk number.  Should be consistent with GBVM $6E12.
5377 5377 Previous virtual disk number.
5378 5379 (unknown, always 1)
537A 5479 Save directory.  (Line 4 of POOL.CFG.  DS:537B is the save disk drive
          letter.)
547A 547B (unknown, always 1)
547C 557B Game directory.  (Line 3 of POOL.CFG.  DS:547D is the game disk drive
          letter.)
557C 557C Flag for suppressing insert disk prompt.
557D 557D Recently saved game flag.
557E 5581 Pointer to DAX compressed file.  Only valid in 0802:0716 call.
5582 5D81 ITEMS (without 2-byte header).
5D82 5D91 (unknown; most likely a spurious additional ITEMS entry)
5D92 5D95 Pointer to current creature.  Outside of combat, should be a
          character consistent with the value of GBVM $6DB1 and $6DB4.
5D96 5D99 Pointer to linked list of creatures.
5D9A 5D9D Unknown Pointer to item.
5E1E 5E1F ITEMS BlockRead Result.
5E20 5E23 Pointer to font.  Each entry in the font table is 8 bytes.
5E24 5E24 Current char column.  (Equivalent of WhereX.)
5E25 5E25 Current char row.  (Equivalent of WhereY.)
5E26 5E39 (unknown)
5E3A 5E4D Pointer to current 8x8 symbol sets array (8x8 image buffers); size 5,
          4 bytes each.
5E4E 5E51 Pointer to current 8x8 symbol image buffer.
5E52 5E55 Pointer to 2D map tile set image buffer 1.
5E56 5E59 Pointer to 2D map tile set image buffer 2.
5E5A 5F2F Icon animation array, 0-indexed; size 26, 8 bytes each (as pairs of
          Pointers to image buffers)
          By index (some of these overlap):
              0...7 CHEAD/CBODY (party, no overlap with anything else)
             8...11 CPIC 0...3 (transparency color 0)
             9...11 ICON 0...2 (transparency color 0)
            11...12 temporary working copies
            13...24 COMSPR 0...11 (transparency color 0)
                 25 COMSPR 25  (transparency color 0)
5F2A 5F2A Current size of creature pointer array at DS:65BD.
5F2B 604A Combat arena location array, 1-indexed; size 72, 4 bytes each.
604B 6092 Creature X-coordinate combat arena delta array, 1-indexed; size 72, 1
          byte each.
6093 60DA Creature Y-coordinate combat arena delta array, 1-indexed; size 72, 1
          byte each.
60DB 65BC Combat arena creature index 2D array, 0-indexed; size 50*25, 1 byte
          each.  Creatures that occupy more than 1 tile likewise occupy more
          than 1 in the 2D array.
65BD 66DC Creature Pointer array, 1-indexed; size 72, 4 bytes each.
66DD 6714 Combat downed character array, 1-indexed; size 8, 7 bytes each.
6715 6715 Size of array at DS:66DD.
6716 6719 Pointer to combat arena.
671A 671A Count of potential targets within range.
671B 67F2 Combat target data array, 1-indexed; size 72, 3 bytes each.
67F3 67F3 (byte alignment)
67F4 680F Treasure money array, 0-indexed (copper...jewelry); size 7, 4 bytes
          each.
6810 6813 Treasure pointer to items list.
6814 6815 Team count array by hostility, 0-indexed; size 2, 1 byte each.
6816 6816 Current saving throw.
6817 6817 Current effect ID to check.  (Set to 0 if check succeeds.)
6818 6818 Current damage.
6819 6819 Current element bitmask:
            bit 1 fire
            bit 2 cold
            bit 4 electricity
            bit 8 magic
            bit 16 acid
681A 681A Current attack *or* current movement times 2.
681B 681B Current spell being cast.
681C 681C Current damage dice.
681D 681D Current creature calculating movement flag.
681E 681E Current suppress targeting flag.
681F 681F Effect lock flag.  (Some effects do not trigger if this is on; this
          is a de facto synchronization mechanism, as effects are on timers.)
6820 6820 Current spell affects multiple targets flag.
6821 6821 Redraw inventory menu flag.
6822 6822 Current attack roll.
6823 6824 Current number of hits this round array (primary/secondary),
          1-indexed; size 2, 1 byte each.
6825 6825 Current morale.
6826 6829 Pointer to other creature that current creature is interacting with.
682A 682A Current saving throw type (0...4).
682B 682B (byte alignment)
682C 6A57 Effect function Pointer array, 1-indexed; size 139, 4 bytes each.
6A58 6A5B Pointer to 3D wall graphics.
6A5C 6A5F Pointer to 3D map.
6A60 6A60 Color of sky/ceiling (after mapping, uses standard 16-color palette).
6A61 6A61 (unknown 8-bit)
6A62 6A62 (unknown 8-bit)
6A63 6A63 (unknown 8-bit)
6AAC 6AAC Automap flag.
6AAD 6AAD GBVM $C04B (8-bit byte, current X-coordinate)
6AAE 6AAE GBVM $C04C (8-bit byte, current Y-coordinate)
6AAF 6AAF GBVM $C04D or $033D (8-bit byte, current facing; $C04D does not
          include NE/SE/SW/NW, $033D does)
6AB0 6AB0 GBVM $C04E (8-bit byte, current wall for square and facing)
6AB1 6AB1 GBVM $C04F (8-bit byte, current square event)
6AB2 6AB3 GBVM $4AF9 (16-bit byte, function unknown)
6AB4 6AB5 GBVM $4AFC (16-bit byte, function unknown)
6AB6 6AB7 GBVM $4AFA (16-bit byte, function unknown)
6AB8 6AB9 GBVM $4AFD (16-bit byte, function unknown)
6ABA 6ABB GBVM $4AFB (16-bit byte, function unknown)
6ABC 6ABD GBVM $4AFE (16-bit byte, function unknown)
6ABE 6AFF Animation data.
6B00 6B00 Current portrait head file ID (distinction vs. DS:49FD unknown).
6B01 6B04 Current portrait head image buffer pointer.
6B05 6B05 Current portrait body file ID (distinction vs. DS:49FE unknown).
6B06 6B09 Current portrait body image buffer pointer.
6B0A 6B12 Current picture archive file name ("PIC", "FINAL", or "SPRIT").
6B13 6B1B (unknown; likely extra space for above String)
6B1C 6B1C Current picture archive file ID.
6B29 6B2A Vertical menu index.
6B2B 6B2B Current horizontal menu choice (1-indexed)
6B2C 6B2C Extended scan code flag.  (Not actually used.)
6B80 6B83 Pointer to current scroll.  (Not necessarily actually a scroll.)
6B84 6C93 Spell function Pointer array, 0-indexed; size 68, 4 bytes each.
6C94 6C94 Number of targeted creatures
6C95 6DB4 Target creature Pointer array, 1-indexed; size 72, 4 bytes each.
6DB5 6DB8 (unknown Pointer to Creature)
6DB9 6DB9 Target X-coordinate in combat arena (0...49).
6DBA 6DBA Target Y-coordinate in combat arena (0...24).
6DBB 6DBE Pointer to linked list of Stinking Clouds.
6DBF 6DBF Using item flag.
6DC0 6DC0 Treasure money flag.
6DC1 6DC1 (byte alignment)
6DC2 6DCF Resting time as GBVM clock array, 0-indexed; size 7, 2 bytes each.
6DD0 6DD7 Spell preparation time in ticks array; size 8, 1 byte each.
6DD8 6DD9 Resting time this day in ticks (5 minutes), resets to 0 at 288.
6DDA 6DDA Flag to suppress drawing border around window message.
6DDB 6DDB (byte alignment)
6DDC 6DDC (unknown)
6DDD 6DDD (byte alignment)
6DDE 6DE0 Door opening Boolean array, 0-indexed (0 = bash, 1 = pick,
          2 = knock); size 3, 1 byte each.
6DE1 6DE1 (byte alignment)
6DE2 6DE2 (unknown, always 1)
6DE3 6DE3 Combat round counter, 0-indexed.
6DE4 6DE4 (unknown, unreferenced)
6DE5 6E2C Potential target creature index array, 1-indexed; size 72, 1 byte
          each.
6E2D 6E2E Current number of attacks made array (primary/secondary), 1-indexed;
          size 2, 1 byte each.
6E2F 6E2F Hostile creature hit points percent remaining.
6E30 6E30 Quick combat magic flag.  (Toggled by Alt-M.)
6E31 6E31 Current creature done this round flag.
6E32 6E35 (unknown, unreferenced)
6E36 6E39 (unknown Pointer to image buffer)
6F68 6F68 GBVM $C059 (8-bit byte, function unknown)
6F69 6F69 GBVM $C05F (8-bit byte, function unknown)
6F6A 6F6B GBVM $00FB (16-bit byte, function unknown)
6F6C 6F6D GBVM $00FC (16-bit byte, function unknown)
6F6E 6F6F GBVM $00B1 (16-bit byte, function unknown)
6F70 6F73 Pointer to ECL stack top function return GBVM address.
6F74 6F77 Pointer to ECL stack second-from-top function return GBVM address.
6F78 6F78 Result of ECL COMPARE, equality.
6F79 6F79 Result of ECL COMPARE, inequality.
6F7A 6F7A Result of ECL COMPARE, less than.
6F7B 6F7B Result of ECL COMPARE, greater than.
6F7C 6F7C Result of ECL COMPARE, less than or equal.
6F7D 6F7D Result of ECL COMPARE, greater than or equal.
6F7E 6F7E Previous ECL opcode.  (Never referenced othgerwise.)
6F7F 6F7F Current ECL opcode.
6F80 6F80 (unknown, unreferenced)
6F81 6F81 Current monster ID.
6F82 6F82 Current monster picture ID.
6F83 6F83 Current icon animation index (0...7 for party, 8+ for other).
7006 7045 GBVM temp variable type array, 1-indexed; size 64, 1 byte each.
7046 7085 GBVM temp variable upper byte array, 1-indexed; size 64, 1 byte each.
7086 70C5 GBVM temp variable lower byte array, 1-indexed; size 64, 1 byte each.
70C6 70C6 (unknown; used only for bronze dragon breath attack)
70C7 70C7 Current picture number of animation frames (max 8).
70C8 ???? GBVM string value array, 1-indexed; size unknown (must be at least 5
          to accommodate vertical menu; maximum 20), 256 bytes each.
84C8 84C9 Unknown monster picture/sprite Boolean array; size 2, 1 byte each.
84CA 84CB (unknown, unreferenced)
84CC 84CD GBVM $03DE (16-bit byte, sound effect)
84CE 84CF GBVM $00B8 (16-bit byte, function unknown)
84D0 84D1 GBVM $00B9 (16-bit byte, function unknown)
84D2 84D2 Dump creature with ECL LOAD CHARACTER for GBVM $6C00 flag.
84D3 84D3 Dump creature with ECL LOAD CHARACTER for GBVM $6B00 flag.
84D4 84D4 Duel flag.
84D5 84D5 Count of characters who are not Animated after combat.
84D6 84D9 Share of experience after combat (before stat or multiclass adjust).
84DA 84DA Combat won flag.
84DB 84DB (byte alignment)
84DC 84DC ECL script ID.
84DD 84DD Search mode flag.  Backup of GBVM $6DCA, which is transiently set
          during a "L"ook command.
84DE 84DE ECL 3D CLEAR BOX executed flag.
84DF 84DF (unknown, set by ECL opcode 3C PROTECTION)
84E0 84E0 ECL currently displaying graphics flag.
84E1 84E1 (unknown)
84E2 84E2 (unknown, set by ECL opcode 3C PROTECTION)
84E3 84E3 ECL displaying monster sprite flag.
84E4 84E4 (unknown)
84E5 84E5 ECL write to GBVM $C059 or $C05F flag.
84E6 84E6 ECL write moved party flag.
84E7 84E7 Creature list contains hostile monsters flag.
84E8 84E8 Redraw sky/ceiling in 3D view flag.
84E9 84E9 Currently in ECL opcode 29 ENCOUNTER MENU flag.
84EA 84EA Copy of GBVM $6DE1.
84EB 84EF (unknown, unreferenced)
84F0 84F0 CheckBreak.  (TPv6PG, p. 203.  Default is 1, set to 0 by SSI.)
84F1 84F1 CheckEof.  (TPv6PG, p. 203.)
84F2 84F2 DirectVideo.  (TPv6PG, p. 203.)
84F3 84F3 CheckSnow.  (TPv6PG, p. 203.)
84F4 84F5 LastMode.  (TPv6PG, p. 204.)
84F6 84F6 TextAttr.  (TPv6PG, p. 204.)
84F7 84F7 (byte alignment)
84F8 84F9 WindMin.  (TPv6PG, p. 205.)
84FA 84FB WindMax.  (TPv6PG, p. 205.)
84FC 84FD Empty loop speed measurement; used in Turbo Pascal Delay procedure.
84FE 84FF Default and largest possible WindMax (in same format as WindMax).
8500 8500 Backup value of TextAttr.
8501 8501 Internal char buffer for ReadKey.
8502 8502 Flag for Ctrl-Break pressed.
8503 8503 (byte alignment)
8504 8507 OvrReadBuf (TPv6PG, p. 175.)
8508 8607 Input console text File variable.  (TPv6PG, p. 131.)
8608 8707 Output console text File variable.  (TPv6PG, p. 131.)
8708 870B SaveInt00.  (For all of the SaveInt Pointers, see TPv6PG, p. 139.
          These never get used during gameplay; their only use is to restore
          pre-startup DOS conditions.)
870C 870F SaveInt02.
8710 8713 SaveInt1B.
8714 8717 SaveInt21.
8718 871B SaveInt23.
871C 871F SaveInt24.
8720 8723 SaveInt34.
8724 8727 SaveInt35.
8728 872B SaveInt36.
872C 872F SaveInt37.
8730 8733 SaveInt38.
8734 8737 SaveInt39.
8738 873B SaveInt3A.
873C 873F SaveInt3B.
8740 8743 SaveInt3C.
8744 8747 SaveInt3D.
8748 874B SaveInt3E.
874C 874F SaveInt3F.
8750 8753 SaveInt75.
8754 8755 GetMem number of bytes to reserve.
8756 875F (segment byte alignment; end of DS, followed by SS)
```

#### 12.6.5 - Code Hacking

This section mostly presumes you are modifying v1.3.  All of these changes are straightforward and small, but none have been truly tested; experiment at your own risk.  The intent here is as much to demonstrate how to make changes as to actually suggest them.

Any disassembly is from IDA Pro and uses its conventions.  Locations vary with game version; the listed ones are for v1.3 unless otherwise specified.

Removing the copy protection This should work for any version:

```text
  ; GAME.OVR in 197F:00FD copy protection
    1E                push    ds
    57                push    di
  ; The below xx xx xx xx varies with version (string comparison library call):
  ;    24 07 2E 0C in v1.2
  ;    10 0C F8 0A in v1.3
    9A xx xx xx xx    call    sub_BB90
    75 02             jnz     short loc_19B20
  ; ^^^^^ GOG patch: replace with 90 90 (nop / nop)
  ;        my patch: replace with 74 02 (jz short loc_19B20)
    EB 25             jmp     short loc_19B45
```

If you have a version for which the above does not work (this solution is inelegant but always works):\
(1) Open START.EXE or ST.EXE, whichever you have\
(2) Search for this text string: "BEWARE"\
(3) Replace this text and all subsequent 6-letter code words with "XXXXXX" (or any other all-capitals 6-letter string of your choice).  There should be 13 of these, with the last one being "WYVERN". You can now enter your 6-letter string instead of having to use the code wheel.

Any of these fixes should precisely preserve original game behavior, which then-contemporary cracks often do not; completely suppressing any randomized documentation question changes RNG seeding.  That only matters for either in-depth analysis like this, or stunt runs and speed runs.  (It's good to know that GOG does it properly.)

My change to GOG's patch only matters if you want to see what happens if you enter a wrong answer, by entering a correct answer.  That doesn't really matter here, but it does in games which have entertaining responses to copy protection failures, like Curse of the Azure Bonds.

Paralysis spell saving throw fixes To make the three paralysis spells use the correct saving throws:

```text
  ; START.EXE in DS:320A spell array
  ; Change 1: change cleric Hold Person to save vs. paralysis
    00 02 06 00 04 01 06 00 01 04 34 01 05 07 01 00
  ;                            ^^ change 04 to 00

  ; Change 2: change magic-user Hold Person to save vs. paralysis
    01 03 0C 00 00 02 07 00 01 04 34 01 03 06 01 00
  ;                            ^^ change 04 to 00

  ; Change 3: change Wand of Paralyzation to save vs. rod/staff/wand
    02 06 06 00 00 00 04 00 01 00 34 01 00 07 01 00
  ;                            ^^ change 00 to 02
```

This won't fix the Wand of Fireballs or Wand of Lightning Bolt.

ECL opcode 23 SURPRISE fix To apply surprise modifiers correctly:

```text
  ; GAME.OVR in 19B5:16C9 ECL opcode 23 SURPRISE
    8A 46 F8          mov     al, [bp+var_8]
    30 E4             xor     ah, ah
    8B D0             mov     dx, ax
    8A 46 FB          mov     al, [bp+var_5]
  ;       ^^ change to FA (mov al, [bp+var_6])
    30 E4             xor     ah, ah
    40                inc     ax
    40                inc     ax
    2B C2             sub     ax, dx
    88 46 F7          mov     [bp+var_9], al
    8A 46 FA          mov     al, [bp+var_6]
  ;       ^^ change to FB (mov al, [bp+var_5])
    30 E4             xor     ah, ah
    8B D0             mov     dx, ax
```

ECL opcode 34 ECL CLOCK fix This should make time pass properly (in minutes, up to 255), if you change a script to add this opcode (this will have no effect otherwise):

```text
  ; GAME.OVR in 19B5:2AC1 ECL opcode 34 ECL CLOCK
    B0 01             mov     al, 1
    50                push    ax
    9A 2A 00 2B 00    call    sub_2DA
    8A 46 FF          mov     al, [bp+var_1]
  ; ^^^^^^^^ change to B0 01 90 (mov al, 1 / nop); var_1 is not initialized
    50                push    ax
    9A 25 00 2B 00    call    sub_2D5
```

ECL opcode 3B SPELL fix This doesn't work because GBVM addresses are cast to uint8.  To fix in the one place where this opcode gets used:

```text
  ; GAME.OVR in 19B5:2C03 ECL opcode 3B SPELL
  ; Change #1: read GBVM addresses correctly
    55                push    bp
    89 E5             mov     bp, sp
    83 EC 0A          sub     sp, 0Ah
  ;       ^^ change to 0C (to reserve 2 extra bytes on the stack)
    B0 03             mov     al, 3
    50                push    ax
    9A 2A 00 2B 00    call    sub_2DA
    B0 01             mov     al, 1
    50                push    ax
    9A 25 00 2B 00    call    sub_2D5
    88 46 FF          mov     [bp+var_1], al
    A0 87 70          mov     al, byte_13846+1
    50                push    ax
    A0 47 70          mov     al, byte_13806+1
    50                push    ax
    9A 4D 00 2B 00    call    sub_2FD
    88 46 F7          mov     [bp+var_9], al
  ; ^^^^^^^^ change to 89 46 F6 (mov [bp+var_A], ax)
    A0 88 70          mov     al, byte_13846+2
    50                push    ax
    A0 48 70          mov     al, byte_13806+2
    50                push    ax
    9A 4D 00 2B 00    call    sub_2FD
    88 46 F6          mov     [bp+var_A], al
  ; ^^^^^^^^ change to 89 46 F4 (mov [bp+var_C], ax)

  ; Change #2: write to GBVM addresses correctly
    8A 46 F7          mov     al, [bp+var_9]
  ; ^^^^^^^^ change to 8B 46 F6 (mov ax, [bp+var_A])
    30 E4             xor     ah, ah
  ; ^^^^^ change all to 90 (nop)
    50                push    ax
    8A 46 FE          mov     al, [bp+var_2]
    30 E4             xor     ah, ah
    50                push    ax
    9A 52 00 2B 00    call    sub_302
    8A 46 F6          mov     al, [bp+var_A]
  ; ^^^^^^^^ change to 8B 46 F4 (mov ax, [bp+var_C])
    30 E4             xor     ah, ah
  ; ^^^^^ change all to 90 (nop)
    50                push    ax
    8A 46 FD          mov     al, [bp+var_3]
    30 E4             xor     ah, ah
    50                push    ax
    9A 52 00 2B 00    call    sub_302
```

Mirror Image fix The Mirror Image effect handler checks that a spell is being cast before it will function, which is neither how it works in Gold Box games beginning with Secret of the Silver Blades, nor is that what the PHB says should happen.  To remove this check:

```text
  ; GAME.OVR in 2715:09C0 Mirror Image effect handler
    3C 01             cmp     al, 1
    76 5A             jbe     short loc_27B87
    80 3E 1B 68 00    cmp     byte_12FDB, 0
  ; ^^^^^^^^^^^^^^ change all to 90 (nop)
    76 53             jbe     short loc_27B87
  ; ^^^^^ change all to 90 (nop)
    80 3E 20 68 00    cmp     byte_12FE0, 0
    75 4C             jnz     short loc_27B87
```

Spellcasting delay patch Spellcasting delay is more than three times that of tabletop version.  If you want to change spellcasting time to be more true to the original rules (this will significantly affect game balance, as the balancing features of weapon speed delays and additional wands/scrolls/potions aren't present):

```text
  ; GAME.OVR in 2AA0:2414 combat cast spell
    30 E4             xor     ah, ah
    99                cwd
    B9 03 00          mov     cx, 3
  ;    ^^ change 03 to 01 (or whatever other divisor you prefer)
    F7 F1             div     cx
```

Random item generation fixes To fix some of the gibberish items you can get with random items:

```text
  ; GAME.OVR in 3C1F:1010 generate random item
  ; Change #1: fix for Javelin of Lightning
    88 46 FF          mov     [bp+var_1], al
    80 7E FF 05       cmp     byte ptr [bp+var_1], 5
    75 04             jnz     short loc_3D2C9
    C6 46 FC 90       mov     byte ptr [bp+var_4], 90h
  ;          ^^ change 90 to 69 (105 = Javelin of Lightning)

  ; Change #2: fix for Wand of Lightning
    B0 01             mov     al, 1
    50                push    ax
    B0 03             mov     al, 3
    50                push    ax
    9A 48 00 B0 00    call    sub_B48
    30 E4             xor     ah, ah
    40                inc     ax
  ; ^^ change 40 to 90 (nop); changes 1d3+1 to 1d3
    88 46 FF          mov     [bp+var_1], al
    8A 46 FF          mov     al, [bp+var_1]

  ; Change #3: fix for potion generation
    3C 47             cmp     al, 47h
    75 41             jnz     short loc_3D9CC
    B0 01             mov     al, 1
    50                push    ax
    B0 0B             mov     al, 0Bh
  ;    ^^ change 0B to 0A; changes 1d11 to 1d10
    50                push    ax
    9A 48 00 B0 00    call    sub_B48
```

This won't fix the blank items you sometimes get, or enable Gauntlets of Ogre Power as a random item.
