# Founding document: the 1984 football manager

Working title to be chosen by the brothers. This is the frame for the build, in the same spirit as the Open Press cast list: it says how decisions get made. It is not character fiction.

Status markers: **[settled]** is agreed. **[proposed]** is a first offer and can be struck. **[open]** needs a decision.

## 1. The frame

- **[settled]** Summer 1984. Martin and Miles McCarthy live in Manchester. Both are United fans.
- **[settled]** The machine is a BBC Micro Model B, acquired 1983. Cassette only. No disc drive.
- **[settled]** Martin writes the code and stands for the minimal-code constraint. Miles stands for the behaviour, ever bigger. Martin cuts him short.
- **[settled]** Martin is 11 and Miles is 9.
- **[settled]** A ghost character may be called upon: the expert adult who runs the computer shop round the corner and helps Martin turn BASIC into working assembler. He needs no name; "George" will do if one is needed. The shop opens at random hours and appears to sell little stock. George is large, rotund, unhygienic, lives alone, and knows everything.
- **[proposed]** Claude Code works as Martin. Christopher speaks for Miles when he chooses to, and is the final arbiter always.

## 2. The seal

Nothing inside the game may know anything after summer 1984.

- **Technical seal.** BBC BASIC II on OS 1.20. The library is the User Guide and the Advanced User Guide. Acorn User, The Micro User and Beebug are fair sources for technique.
- **Epistemic seal.** The brothers' football knowledge comes from Shoot!, Match, a Panini album, the Rothmans yearbook and Match of the Day. The ratings are not a model of football. They are a model of what two United fans in Manchester believe about football.

## 3. The purity rule

- All game source is BBC BASIC II. Machine code is allowed only through BASIC's inline assembler.
- No cross-assemblers, no modern libraries, no code generators inside the seal.
- Outside the seal: git, the emulator, and a test harness that types at the machine and reads the screen. The tests are from the future. The code is not.
- Tests seed the random number generator (RND with a negative argument) so that a match can be replayed and asserted on.
- **[settled]** The harness is the room, never the machine. It may be fingers, eyes and a cassette deck. It reads state freely, by screen or by address. It writes nothing that a person at the keyboard could not type, and it does no work on the game's behalf.
- **[settled]** The machine's own listing is the source. A program is typed in, listed back with `LIST`, and what the machine prints is what gets committed to `src/`. Where a text file and the Beeb disagree, the Beeb is right.
- **[settled]** A second machine before release. The finished tape is loaded on another emulator, or on real hardware if any can be found, before version 1.0 is called done. The target is the BBC Micro, not jsbeeb.
- **[proposed]** Martin's own code stays within reach of a bright 11-year-old with the User Guide: BASIC first, procedures over cleverness. Assembler comes from George.

### George's rules [proposed]

- George knows everything, up to summer 1984. The seal applies to him too.
- George translates. He does not design. Every routine exists first in Martin's BASIC and passes its tests.
- George's assembler must give identical results to the BASIC from the same seed. The BASIC version stays in the repo as the oracle and does not ship.
- A visit needs a reason on the ledger: a measured time or a measured byte count.
- The shop is open at random, so ask the Beeb before a visit. `RND(3)=1` means open. Shut means Martin carries on in BASIC and tries again next session.
- George's code is his own: terse and uncommented. Martin does not modify it. A change means another visit.

## 4. Scope of version 1.0

- **[settled]** First Division and FA Cup only.
- **[proposed]** Relegation means the sack and the end of the game. This is in character and saves implementing a second division.
- **[proposed]** The three promoted clubs each season come from a short fixed list of names with a rating.
- **[proposed]** The FA Cup starts at the third round. Opponents from outside the First Division are a name and a rating from a fixed list. Manchester City live on this list in 1984/85.
- Out of scope for 1.0, and therefore Miles's list for 2.0: the other three divisions, Europe, the League Cup, youth teams.

## 5. The byte ledger

On a cassette machine in Mode 7, PAGE is &E00 and HIMEM is &7C00. That leaves **28,160 bytes** for program, data and BASIC's own workspace. This number opens every session, with bytes free beside it.

Opening split **[proposed]**:

| Purpose | Bytes |
|---|---|
| Program (tokenised BASIC) | 16,384 |
| Data block | 8,192 |
| Headroom (variables, stack) | 3,584 |
| **Total** | **28,160** |

**[settled]** The data block is 8,192 bytes at `&5C00`, and the program brings HIMEM down to it. It starts with the 22 clubs in alphabetical order, so that clubs level in the table fall into place, 13 bytes each: a 12-character name padded with spaces, then the rating. At byte 286 are the club numbers of the opening day's eleven fixtures, home then away, with United's first. At byte 308 are the running totals, five bytes a club in the same order: won, drawn, lost, goals for, goals against. Byte 418 is the number of Saturdays played before the one on the table. Bytes 419 to 435 are United's seventeen players, 1 for each who is in the team. Bytes 436 to 452 are their marks out of 9. Their surnames start at byte 453, one after another, with 128 added to the last letter of each to show where it ends. `src/clubs.bas` fills the clubs, the fixtures and the marks and the surnames, and does not ship. The other two lines of the split are still **[proposed]**.

House rules **[proposed]**:

- Every feature is priced in bytes before it is built. Martin keeps the ledger.
- Miles has an allowance of 1,024 bytes inside the data block for random events in his own voice.
- Data lives in one reserved block, read and written with the `?` operator. Integer arrays cost four bytes an element and are not used for the database.
- Data is not held in DATA statements, which store everything twice. **[settled]** The cassette carries three files: a small loader, the data block, and the program. The loader fetches the block with `*LOAD` and then chains the program. Only the bytes of the block in use go on the tape, which is 579 today.
- The whole game state is that one block. Saving a season is a `*SAVE` of it to tape.
- A% to Z% are the working variables. REMs do not ship.

## 6. Who has a name

**[settled]** Miles wants every name in the Panini album. United's squad is named now. Martin sets 2,075 bytes of the data block aside for the other 21 clubs, and does not type them in until something in the game shows them. The whole album, with Chelsea, Newcastle and Sheffield Wednesday filled in, is about 2,175 bytes: surnames only, with one byte more for each player.

**[settled]** The album is Panini's Football 84, last season's. It is the starting point for who exists. The brothers bring United's squad up to date for August 1984 from Shoot! and the like, so players who have left are out and the summer's signings are in.

**[open]** Chelsea, Newcastle and Sheffield Wednesday were in the Second Division, and the album gives them a badge and a team photo but no players of their own. Who plays for them can wait until the other clubs are named.

## 7. The bias table

The honest column is banded from the 1983/84 final table. The McCarthy column is what ships. Only the shipped number costs a byte; this document is where the prejudice is recorded.

Adjustments marked **[settled]** come from canon. The rest are honest until the brothers form an opinion.

| Club | 1983/84 | Honest | McCarthy | Note |
|---|---|---|---|---|
| Liverpool | 1st | 9 | 7 | **[settled]** slighted |
| Southampton | 2nd | 8 | 8 | |
| Nottingham Forest | 3rd | 8 | 8 | |
| Manchester United | 4th | 8 | 9 | **[settled]** over-rated |
| Queens Park Rangers | 5th | 8 | 8 | |
| Arsenal | 6th | 7 | 6 | **[settled]** slighted |
| Everton | 7th | 7 | 7 | |
| Tottenham Hotspur | 8th | 7 | 8 | **[settled]** "contenders"; Hoddle carries a "quality" flag |
| West Ham United | 9th | 7 | 7 | |
| Aston Villa | 10th | 7 | 7 | |
| Watford | 11th | 6 | 6 | |
| Ipswich Town | 12th | 6 | 6 | |
| Sunderland | 13th | 6 | 6 | |
| Norwich City | 14th | 5 | 5 | |
| Leicester City | 15th | 5 | 5 | |
| Luton Town | 16th | 5 | 5 | |
| West Bromwich Albion | 17th | 5 | 5 | |
| Stoke City | 18th | 5 | 5 | |
| Coventry City | 19th | 5 | 5 | |
| Chelsea | promoted | 5 | 5 | |
| Sheffield Wednesday | promoted | 5 | 5 | |
| Newcastle United | promoted | 5 | 5 | |

Manchester City: Second Division in 1984/85. **[settled]** slighted, so their Cup-list rating is marked down.

The 1 to 9 scale is **[settled]**. A rating fits in a nibble.

## 8. Spike 0

Before any game code, prove the loop on a headless Model B. The jsbeeb repository carries a headless emulator skill (`.claude/skills/emulator/SKILL.md`, built on `src/machine-session.js`).

Already run once, on 15 December 2026, against jsbeeb commit `8444206` with Node 22:

- **Verified.** Model `B-DFS1.2` boots headless. A typed program runs, and the Mode 7 screen reads back as text. `RND(-42)` gives a repeatable sequence. A block reserved with `DIM B% 255` can be peeked from the harness with `readbyte`.
- **Finding: the boot ritual.** Every Model B in jsbeeb has a DFS ROM fitted, so PAGE boots at &1900 and the machine reports 25,344 bytes. Typing `*TAPE`, `PAGE=&E00`, `NEW` makes it the cassette machine, and it then reports 28,160. Every session and every test starts with this ritual.
- **Finding: no tape recording.** jsbeeb loads tape images but does not record them. A `*SAVE` to tape goes nowhere.

Completed on 15 December 2026, against the same commit with Node 24.24.0:

- **Verified: the loop.** `harness/boot-check.mjs` reproduces the steps above in the project's own harness.
- **Verified: bytes free.** 28,160 of 28,160 after the boot ritual with nothing loaded. The boot check's own test program leaves 28,063.
- **[settled] Tape recording.** `harness/tape-recorder.mjs` is a tap outside the seal. It captures the bytes written to the cassette port and wraps them as a UEF image, which `loadTape` plays back after a reset. `harness/tape-check.mjs` proves it with a 640-byte block: saved, cleared, loaded, and the same in every byte.
- **Finding: writes that never reach the tape.** Between blocks the MOS holds the serial chip in master reset but goes on writing to it. Those bytes are not sent, so the recorder ignores them.
- **Finding: a stopped tape records nothing.** The recorder first counted time with the cassette motor off as leader tone, so a second `*SAVE` more than about 27 seconds after the first made `uef()` throw an error. It now counts time only while the motor runs, and one recording can hold any number of saves.
- **Finding: tape speed is wrong, processor speed is not.** jsbeeb sends to the cassette at 300 baud, about 33 ms a byte, where the real machine's 1200 baud takes about 8 ms. Do not time saves in the emulator. This applies to the serial line only. The processor is emulated cycle for cycle, so a measured time for the match engine is good evidence for a visit to George.

### The master tape

**[settled]** As Miles, I want to load the game from a cassette, so that I can play the opening day without Martin typing it in. The files are `LOADER`, `CLUBS` and `SATURDAY`, in that order, until the game has a name. The clubs come before the program because the loader needs them first. `harness/master-check.mjs` proves the first scenario and `harness/play-check.mjs` the second.

```gherkin
Scenario: Martin makes the master tape
  Given Martin has saved the data block to a cassette
  And the cassette motor has been off for longer than one leader can last
  And he has saved the program to the same cassette
  When the machine is reset and he plays the cassette from the start
  Then the program loads and is the same as before
  And every byte of the data block is the same as before

Scenario: Miles plays the tape
  Given the Beeb has just been switched on
  And the master tape is rewound in the cassette deck
  When Miles types CHAIN"" and presses PLAY
  Then the game says PRESS SPACE TO KICK OFF, with nothing more to type
  And any SPACE he pressed while it was loading has not started the match
  And he can play the opening day through to eleven results
```

## 9. Open decisions

- The name of the game, and of the brothers' label.
- Who plays for the three promoted clubs (section 6).
- Which lower-division clubs make the Cup list.
- Whether the player may manage any club, or whether Miles insists nobody would want anyone but United.
- What a match looks like on screen in Mode 7. **[settled]** for the first attempt: goals appear as the minutes tick by. This is a Miles demand and may be argued back later. The clock is at the top, the two clubs and their scores are below it, and under them is a line for each goal with its minute and who scored: the player for United, and the club for anyone else. United's goals have a red bar behind them.
- How many goals. **[settled]** About three a match between equal clubs. Four or five by one club is rare, and comes out of the chance in each minute with no special case in the code.
- How ratings count. **[settled]** The two clubs share the goals in proportion to their ratings, so a 9 and a 7 share them 9 to 7. In each minute a club's chance is its rating out of 30 times the two ratings added together. Martin can explain it.
- The first Saturday. **[settled]** The real opening day, 25 August 1984: Man Utd v Watford, Arsenal v Chelsea, Aston Villa v Coventry, Everton v Spurs, Leicester v Newcastle, Luton v Stoke, Norwich v Liverpool, QPR v West Brom, Sheff Wed v Nottm Forest, Sunderland v Southampton, West Ham v Ipswich. United's match is watched first, then the other ten results come in. The results are listed in alphabetical order by home team, with United's in its place.
- Kick-off. **[settled]** The cover says `SPACE Pick the team` and waits. The moment Miles presses it, read from the Beeb's clock, seeds the random numbers, so each Saturday is different. Without it every switch-on gave the same eleven results.
- Picking the team. **[settled]** Before each match Miles sees United's seventeen players. Each has a letter that puts him in or takes him out, and a red bar when he is in. Bailey is the only goalkeeper, so he is always in and has no letter. SPACE does nothing until exactly eleven are in, and the count on the page shows why. Last week's eleven are already in when he comes to the next match, and the team is saved with the season.
- What the brothers think of each player. **[settled]** A mark out of 9, shown beside his name. Robson, Strachan, Whiteside and Hughes are 9. Bailey, Duxbury, Moran, Muhren, Olsen and Stapleton are 8. Albiston, McQueen, McGrath, Moses and Brazil are 7. Hogg and Graham are 6. Hughes is over-rated on purpose, as a bright prospect who scored twice against Coventry in April. Miles would like marks for separate qualities one day, and for the manager to make a difference too. Martin has told him to hold his horses.
- How good United are. **[settled]** The average mark of the eleven Miles picked, plus one point. The plus one is the brothers' bias, the same one that made an honest 8 into a 9. The best eleven is about 9.3 and the weakest about 8.2. To keep to whole numbers the game adds up the eleven marks, adds 11, and counts every other club's rating eleven times. Miles imagines the plus one becoming the manager's doing one day. Martin has not agreed to it.
- Who scores for United. **[settled]** It is drawn out of a hat. Each defender who is playing has one ticket, each midfielder two and each forward five. Bailey has none. The order of the squad in the data block says who is which.
- The fixtures. **[settled]** They come from rules and do not follow the real 1984/85 list after the opening day. Each club plays every other club home and away, and that is the season. Martin points out that this will matter when there is more than one season. The game works each Saturday out from the opening day's list and the number of the week: United stand still and the other clubs move round one place. From the 22nd Saturday home and away are swapped. The list itself never changes.
- The end of the season. **[settled]** After 42 Saturdays the table says `FINAL TABLE` and names the club at the top, as in `MAN UTD ARE CHAMPIONS`. That is the pay-off for Miles. The game stops there for now.
- Saving the season. **[settled]** Miles saves from the table and loads from the opening screen. The file is always called `SEASON` and is 128 bytes, the running totals, the week and the team, so he must rewind and record over the old one. ESCAPE while saving or loading takes him back with nothing lost.
- The look. **[settled]** A United programme: red headings with tall letters, and a red bar behind United wherever they appear. Martin likes that he can still find them on his monochrome monitor. The cover says `FIRST DIVISION`, `SEASON 1984-85` and `Old Trafford, 3 o'clock` until the game has a name. Miles wants each club to have its own colours once he can manage another club. Martin has not said no.
- What the game remembers. **[settled]** Running totals for each club, and not every result. Miles wanted every result. Martin overruled him, because they would never then fit in picking the team, and Miles is attached to picking the team. Played, points and goal difference are worked out from the totals.
- The order of the league table. **[settled]** Points, three for a win and one for a draw, then goal difference, then goals scored. Clubs still level are in alphabetical order.
- What comes after the first Saturday. **[settled]** First, seeing the league table after a round of fixtures. Second, playing on through a season. A period look for the screens, and picking the team so that Miles can be sure of Robson, come later.
- Club names. **[settled]** As fans say them, at most 12 characters, spelled as in the line above. Full names do not fit a result on one 40-column line.
