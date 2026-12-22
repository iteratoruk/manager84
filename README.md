# manager84

A football management game for a cassette-only BBC Micro Model B, written as if in the summer of 1984.

It is being built now, on an emulator, under rules that keep everything inside the game on the 1984 side of a line. The game is BBC BASIC II. It has 28,160 bytes to live in. It loads from tape.

This is a retro-programming exercise, not a product. It is unfinished.

## What it does today

- Loads from a cassette image with `CHAIN""`, as a three-file master tape.
- Lets Miles pick eleven from Manchester United's squad of seventeen before each match.
- Plays the real opening day of the 1984/85 First Division, 25 August 1984.
- Shows Manchester United's match minute by minute, with goals arriving as the clock ticks and the scorer's name on each of United's.
- Brings in the other ten results, then the league table.
- Plays on through 42 Saturdays to a final table and a champion.
- Saves and loads a season on tape, in 128 bytes.

The whole game is one BASIC program of 181 lines, plus a two-line loader. The team he picks decides who scores, but not yet how well United play. There are no transfers and no FA Cup yet.

## Why do this

I run a series of these exercises. Each one picks a date, seals a machine at that date, and builds something on it that could have existed then. They are about three things.

**Fun.** This is a game about making a game. Nobody is waiting for it.

**Memory.** I learned to program on 8-bit micros in the early 1980s, and a good deal of what I learned then has had no use since. This is a way to find out how much of it is still there. It is also about memory in the other sense. The machine has 32K, and after the screen and the operating system have taken theirs, the game gets 28,160 bytes for program and data together.

**Forgotten constraints.** Modern practice assumes that space, speed and storage are free. In 1984 every feature had a price in bytes, a table stored in `DATA` statements cost its size twice, and saving your work took a cassette and a minute of your life. Those limits forced design decisions that nobody has to make any more. Working inside them again shows which habits were skill and which were only abundance.

## The cast

The rules are framed by a small cast. They are not here to tell a story. They are here so that every technical argument has two sides, each with a reason, and so that decisions get made the way they would have been made in that house in that year.

| Who | What they are | What they stand for |
|---|---|---|
| **Martin McCarthy**, 11 | Writes the code. | The least code that works. He keeps the byte ledger and says no. |
| **Miles McCarthy**, 9 | His younger brother. | The behaviour, ever bigger. Every feature request is his. |
| **"George"** | The man who runs the computer shop round the corner. The shop opens at random hours and appears to sell little stock. He is large, rotund, unhygienic, lives alone, and knows everything. | Machine code. He turns Martin's BASIC into assembler, on conditions. |

The brothers live in Manchester and support United. The family's BBC Micro arrived in 1983, with a cassette recorder and no disc drive. Both facts matter to the code.

Some decisions the cast has already made:

- Miles wanted goals to appear as the minutes tick by. Martin built it. It is recorded as a Miles demand that may be argued back later.
- Miles wanted the game to remember every result. Martin overruled him and kept running totals only, because otherwise there would be no room for picking the team, and Miles cares more about picking the team.
- The fixture list after the opening day comes from a rule and not from the real season. One stored list of eleven matches and the number of the week give all 42 Saturdays.

## The rules

The full set is in [FOUNDING.md](FOUNDING.md), where each item is marked settled, proposed or open. These are the ones that shape everything. Some of them are still marked proposed there, and that document is the authority.

### The seal

Nothing inside the game may know anything after summer 1984.

- **Technical.** BBC BASIC II on OS 1.20. The reference library is the User Guide and the Advanced User Guide.
- **Epistemic.** The brothers know football from magazines, a sticker album and Match of the Day. The club ratings are not a model of football. They are a model of what two United fans aged 11 and 9 believe about football.

### The purity rule

- All game source is BBC BASIC II. Machine code is allowed only through BASIC's own inline assembler.
- No cross-assemblers, no modern libraries and no code generators inside the seal.
- The machine's own listing is the source. A program is typed in, listed back with `LIST`, and what the machine prints is what gets committed. Where a text file and the Beeb disagree, the Beeb is right.

### The room and the machine

The tests are modern JavaScript, and they sit outside the seal. They are the room around the computer: fingers, eyes and a cassette deck. They may read anything, by screen or by memory address. They may write nothing that a person at the keyboard could not type, and they do no work on the game's behalf.

The tests are from the future. The code is not.

### The byte ledger

Every session opens with one number: bytes free out of 28,160. Every feature is priced in bytes before it is built.

- All game data lives in one block of memory, read and written a byte at a time.
- Saving a season is a `*SAVE` of part of that block.
- Miles has an allowance of 1,024 bytes for random events in his own voice. None of it has been spent.

### George's rules

Assembler is the way out when BASIC is too slow or too big, and it is deliberately hard to reach. None has been needed yet.

- George translates. He does not design. Every routine exists first in Martin's BASIC and passes its tests.
- His assembler must give the same results as the BASIC from the same random seed. The BASIC stays in the repository as the oracle.
- A visit needs a measured reason: a time or a byte count.
- The shop is open at random. The Beeb is asked first, and `RND(3)=1` means open.
- Martin does not modify George's code. A change means another visit.

### The bias table

Each club has a rating from 1 to 9. The honest rating comes from the 1983/84 final table. The rating that ships is the brothers' opinion. Manchester United, fourth that season, are a 9. Liverpool, who won the league, are a 7. FOUNDING.md records both columns, so the prejudice is documented even though only one number costs a byte.

## Known departures from 1984

The aim is an environment as close to the period as can reasonably be made. Where it falls short, the gap is written down, with the rule that answers it.

| Departure | What answers it |
|---|---|
| The emulated Model B has a disc ROM fitted, which leaves 25,344 bytes. | Every session starts with a boot ritual, `*TAPE`, `PAGE=&E00`, `NEW`, the commands a disc owner would type to run a tape game. |
| The emulator loads tapes but cannot record them. | A recorder in the test harness captures what the machine sends to the cassette port. |
| The emulator's tape speed is wrong. | Saves are never timed. Processor timings are cycle-accurate and are trusted. |
| The target could drift from the BBC Micro to the emulator. | The finished tape must load on a second emulator, or real hardware, before version 1.0. |
| The labour is not emulated. Martin had forty columns and a cassette. The code here is written with an editor and tests that run in seconds. | Nothing. It is a real gap, and it is not faked with rituals. |

## How it is built

The code is written by [Claude Code](https://claude.ai/code), Anthropic's coding agent, working as Martin under the rules above. I speak for Miles when I feel like it, and I am the arbiter always. Work proceeds by scenario: a behaviour is agreed, a failing test is written, and then the least BASIC that passes it.

[CLAUDE.md](CLAUDE.md) holds the working instructions for a session. FOUNDING.md is the frame for every decision.

## Running it

You need git and Node 24.15 or later. The emulator is [jsbeeb](https://github.com/mattgodbolt/jsbeeb), pinned as a submodule.

```sh
git clone https://github.com/iteratoruk/manager84.git
cd manager84
./setup.sh
```

`setup.sh` fetches the pinned emulator, installs its dependencies and runs the boot check. Each file in `harness/` ending `-check.mjs` is a test, run directly:

```sh
node harness/boot-check.mjs      # the machine boots and reports 28,160 bytes
node harness/play-check.mjs      # loads the master tape and plays the opening day
node harness/source-check.mjs    # src/ matches what the machine lists
```

To play it yourself, make the tape:

```sh
node harness/make-tape.mjs       # writes tmp/saturday.uef
```

Load that file as a tape in jsbeeb's browser version. At the BBC's prompt type `*TAPE`, then `CHAIN""`.

## Layout

| Path | What it is |
|---|---|
| `src/` | The game, in BBC BASIC II. Inside the seal. |
| `harness/` | The tests and the tape recorder. Outside the seal. |
| `tools/jsbeeb/` | The emulator, as a submodule. |
| `FOUNDING.md` | The frame: cast, seal, rules, ledger, decisions. |
| `CLAUDE.md` | Working instructions for a coding session. |
