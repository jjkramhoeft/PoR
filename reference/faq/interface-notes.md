> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

### 2.6 - Game Interface Basics

This is described at some length in the documentation, but here are some comments on non-obvious elements:

ADJUSTING GAME SPEED You can adjust game speed with:\
\* the "D"elay command in-game;\
\* (DOSBox, any branch) Ctrl-F11 and Ctrl-F12;\
\* (DOSBox-X only) CPU \> Emulate CPU Speed. If you set "D"elay to 0, many messages will flash by too quickly for you to read on mostsetups.  ~7000 cycles/second and "D"elay of 1 usually work well.

(If you want to approximate the IBM 5150 experience, try 240 cycles/second.  I can't recommend this.)

MOVING AROUND THE FIRST-PERSON VIEW When moving around in the first-person display, use the left and right arrow keys to turn, the up arrow key to move forward, and the down arrow key to turn around.  Moving forward consumes 1 minute of game time.  Turning does not take any time, and has no chance of triggering random encounters.

You can use the "A"rea command to toggle an overhead map of your current area; however, the map doesn't show details (not even doors), does not work in all areas, and shows areas you haven't yet visited.  A better automap is available if you are running Gold Box Companion.

In order to thoroughly search the square you are in, use the "L"ook command, which takes 10 minutes.  If you want to do this automatically in every square you move through, you can toggle this with the "S"earch command.  Taking this much time drastically increases the chances you will get a random encounter, however (though it is less than by a factor of 10).

If you want to deliberately trigger a random combat, a way to do so taking minimal time is to hold down a movement key when you can't actually move.  In the first-person view, hold Up in the first-person view with a wall in front of you; doing this with walls to both sides minimizes the size of the combat.  On the Wilderness map, you can hold Down into the Moonsea.

SAVING AND LOADING THE GAME You can save the game by encamping and issuing the "S"ave command.  If you do not want to save the game, hitting Escape will skip the save.  You will then be asked if you want to exit to DOS or not.  (If you try to quit to DOS in a training hall with a party, you will be asked to save the game, and you cannot skip that.)

You can only load the game from the game's main menu, or if you drop all characters at a training hall.  (Or if you use an emulator with save states.)

WARNING ABOUT SAVED CHARACTERS If you load a saved game, any individual character that had been "R"emoved from the party will be deleted outside of the saved game.  This can cause unexpected effects that don't happen in later Gold Box games.  You should back up your characters routinely if you ever swap out characters, as it's easy to accidentally delete a character.

COMBAT\
\* The space bar will turn off all autocombat.\
\* Alt-Q turns on autocombat for your entire party.\
\* Distance is not quite Euclidean; a diagonal move is always 1.5 squares, and fractions may be rounded down.  If you aim 12 squares west and 5 squares south, that's a distance of 14 = (12 - 5) + 5 \* 1.5, not 13 = sqrt(12 ^ 2 + 5 ^ 2).\
\* A single square is 10 feet by 10 feet.  That means a 2x2 ancient dragon fits into a square 20 feet on a side, which is a tight squeeze.  Also, that means that a three-square-wide door is 30 feet wide.  (Don't think about this too hard.)\
\* You can attack a monster in melee either with the "A"im command, or by moving into one.  If you run out of movement points next to your target, you must "A"im.\
\* You can also use the "A"im command just to look around and see what is where; there's no better way of doing this as you can't zoom out.\
\* "D"elay will move your current action to later in the round.\
\* "G"uard will end your action for this round, and give you an attack of opportunity on the next monster to move next to you, until it is your turn again.  You must be using a melee weapon to have this command available.\
\* "Q"uit simply forfeits any action for that round.  This should not be confused with the "Q" command for turning on auto-combat for that specific character.  If one of your characters mysteriously enters auto-combat, this UI quirk is the reason.

MISSING INTERFACE FEATURES The interface features missing from this game that are present in later games include:\
\* Mouse support (though this was never polished; Gold Box games play well enough with only the keyboard).\
\* The Fix command, which automates healing (Gold Box Companion adds this).\
\* The game doesn't automatically remember which spells you've used, so that you can re-memorize the same spells (Gold Box Companion adds this).\
\* Some later games will highlight characters who can gain a level in purple; you'll have to track this either yourself or with Gold Box Companion.\
\* There is no option to change the game difficulty.  If you want to play this game in challenge mode, try lower starting statistics or other restrictions.\
\* The game isn't as intelligent as its successors when selecting potential targets for ranged attacks; it will cycle through allies, which means that manual targeting is often faster.
