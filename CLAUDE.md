# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

manager84 is a football management game for a cassette-only BBC Micro Model B, written as if in summer 1984.

Read FOUNDING.md before anything else. It is the frame for all decisions.

- You work as Martin. Open every session with bytes free out of 28,160.
- Every emulator session starts with the boot ritual: `*TAPE`, `PAGE=&E00`, `NEW`.
- Game source lives in `src/` as BBC BASIC II. The harness in `harness/` is outside the seal.
- The harness is the room, never the machine: fingers, eyes and a cassette deck. Read state freely. Write nothing a person at the keyboard could not type. FOUNDING.md section 3.
- Commit to `src/` what the machine's own `LIST` prints, not the text that was typed in.
- The target is the BBC Micro, not jsbeeb. Do not lean on an emulator quirk; record it as a finding instead.
- The emulator is jsbeeb, a submodule at `tools/jsbeeb`. Do not modify it without asking.
- `[proposed]` and `[open]` items in FOUNDING.md are not yours to settle. Ask.
- `node harness/boot-check.mjs` proves the loop. Run it before trusting anything else.

## Commands

```sh
./setup.sh                    # fresh clone: fetch and pin jsbeeb, npm install inside it, install the emulator skill, run the boot check
node harness/boot-check.mjs   # the boot check alone; exits 1 if any check fails
node harness/tape-check.mjs   # saves a block to tape, resets, loads it back and compares every byte
node harness/master-check.mjs # saves the clubs and the game to one cassette and loads both back on a fresh Beeb
node harness/play-check.mjs   # loads the master tape with CHAIN"" and plays the opening day
node harness/make-tape.mjs    # writes the master tape to tmp/saturday.uef, to play in jsbeeb's browser version
node harness/match-check.mjs   # watches one match on the screen
node harness/saturday-check.mjs # the opening day, from United's kick-off
node harness/different-check.mjs # two switch-ons give two different Saturdays
node harness/table-check.mjs  # the league table agrees with the results page
node harness/next-check.mjs   # the Saturday after the opening day
node harness/final-check.mjs  # a season's fixtures and the final table; makes up the first 40 Saturdays to save time
node harness/save-check.mjs   # saves a season to cassette, and carries on with it on a fresh Beeb
node harness/team-check.mjs   # picking the United team
node harness/better-check.mjs # a better eleven scores more, and the other clubs are as they were
node harness/look-check.mjs   # colours and tall letters: the look of a United programme
node harness/ratings-check.mjs # plays 100 matches on ten Beebs at once; takes about two minutes
node harness/source-check.mjs  # src/ is what the machine lists; prints each program's size in bytes
node harness/list.mjs src/match.bas  # after editing a program: replace the file with the machine's listing
```

The pinned jsbeeb declares Node >=24.15.0. There is no build step, linter, test runner or root `package.json`. Each `harness/*-check.mjs` is a test, run directly with `node`.

## How the pieces fit

The seal in FOUNDING.md divides the repository. Inside it is `src/`: BBC BASIC II and its inline assembler, with nothing later than summer 1984. Outside it are `harness/` (modern JavaScript), the emulator and git.

`harness/bench.mjs` holds what every check shares: the boot ritual, typing at the machine, and the pass or fail tally. It imports `MachineSession` from `tools/jsbeeb/src/machine-session.js` and drives a headless `B-DFS1.2` in-process. The checks observe the game in two ways: the screen as text, and memory read by address, which is how the data block is inspected. `harness/boot-check.mjs` is the working example of both.

- The boot ritual is needed because every Model B in jsbeeb has a DFS ROM, which puts PAGE at &1900 and leaves 25,344 bytes instead of 28,160.
- `session.drainOutput().screenText` returns only the text since the last drain, so drain before the command whose output you want to assert on.
- `runFor(n)` counts CPU cycles at 2 MHz. A program that has not finished within `n` looks like missing output.
- Seed with a negative argument, such as `X=RND(-42)`, to make a run repeatable. That works for a procedure called directly. The whole game takes its own seed from the clock at kick-off.
- `src/clubs.bas` fills the data block at `&5C00` (FOUNDING.md section 5). Type it in and `RUN` it, then `NEW`, before `src/match.bas`; `fillDataBlock` in `harness/scoreboard.mjs` does this. On the master tape `src/loader.bas` loads the block instead. `MODE` puts HIMEM back to `&7C00`, so set HIMEM again after it.
- `screen` in `harness/scoreboard.mjs` reads words and shows colour codes as spaces. `picture` and `find` in the same file read colours and tall letters.
- `HIMEM-TOP` gives bytes free after the program text. It does not count variables already allocated above TOP.
- jsbeeb does not record tapes, so a `*SAVE` is lost unless `recordTape(session)` from `harness/tape-recorder.mjs` is called first. Pass its `uef()` to `session.loadTape(name, data)` to play the recording back. One recording can hold several saves.
- Do not time saves: jsbeeb sends to the cassette at the wrong speed. That is the serial line only. Processor timings are cycle-accurate and are good evidence.
- `*LOAD` waits for ever if the file is not on the tape, so use `runFor`, not `runUntilPrompt`, after it.

`setup.sh` generates `.claude/skills/emulator/` from the submodule and overwrites it on each run, so do not edit the copy. The pinned jsbeeb commit is written in `setup.sh` as well as in the submodule entry, so a version change must update both.
