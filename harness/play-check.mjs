// Outside the seal. Scenario: Miles plays the tape.
import { check, finish, newMachine, press, switchOn } from "./bench.mjs";
import { makeMasterTape } from "./master-tape.mjs";
import { FRAME, KICK_OFF, FRAMES_IN_A_MINUTE, allResults, look, screen } from "./scoreboard.mjs";

const UNITED = ["MAN UTD", "WATFORD"];
const SECOND = 50 * FRAME;

// Given the Beeb has just been switched on, and the master tape is rewound in the cassette deck
const tape = await makeMasterTape();
const session = await newMachine();
await switchOn(session);
await session.loadTape("master.uef", tape);

const ready = () => screen(session).some((line) => line.includes(KICK_OFF));
const started = () => look(session, UNITED) !== null;
const onScreen = () =>
    screen(session)
        .map((line) => line.trim())
        .filter(Boolean)
        .join(" / ");

// When Miles types CHAIN"". He is impatient, and presses SPACE every three seconds while it loads
await session.type('CHAIN""');
let seconds = 0;
for (; seconds < 180 && !ready() && !started(); seconds++) {
    if (seconds % 3 === 2) await press(session, "Space");
    else await session.runFor(SECOND);
}

// Then the game tells him to press SPACE to kick off, with nothing more to type
const loaded = ready();
check("the game loads and tells him to press SPACE", loaded, loaded ? "" : onScreen());

// And any SPACE he pressed while it was loading has not started the match
await session.runFor(5 * SECOND);
check("SPACE pressed while it loads does not start the match", loaded && ready() && !started());

// And he can play the opening day through to eleven results
await press(session, "Space");
await session.runFor(SECOND);
check("SPACE kicks off", loaded && started());
for (let frame = 0; loaded && frame < FRAMES_IN_A_MINUTE && !look(session, UNITED)?.over; frame++) await session.runFor(FRAME);
check("United's match reaches full time", look(session, UNITED)?.over === true);
await press(session, "Space");
await session.runFor(15 * SECOND);
const results = allResults(session);
check("he sees eleven results", results.length === 11, `${results.length} seen`);

finish(session);
