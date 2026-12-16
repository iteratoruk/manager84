// Outside the seal. Scenario: Martin makes the master tape.
import { check, finish, newMachine, switchOn, type } from "./bench.mjs";
import { fillDataBlock, typeProgram } from "./scoreboard.mjs";
import { recordTape } from "./tape-recorder.mjs";

const SECOND = 2000000;
const PAGE = 0x0e00;
const CLUBS = 0x5c00;
const CLUBS_LENGTH = 0x134;
const LONGEST_LEADER = 27; // seconds: the most that one leader on the recording can hold

const clubs = (session) => session.readMemory(CLUBS, CLUBS_LENGTH);
const programLength = async (session) => Number((await type(session, "PRINT;TOP-PAGE")).match(/^\s*(\d+)\s*$/m)[1]);
const program = async (session) => session.readMemory(PAGE, await programLength(session));
const different = (before, after) => before.filter((byte, i) => byte !== after[i]).length + Math.abs(before.length - after.length);

// He types the save, presses RECORD and RETURN, and waits for the prompt
async function save(session, command) {
    await type(session, command);
    return type(session, "");
}

// Loading waits for ever if the file is not on the tape, so give up after three minutes. Says whether it loaded.
async function load(session, command, name) {
    session.drainOutput();
    await session.type(command);
    const finished = new RegExp(`${name} +\\d\\d [0-9A-F]{4}\\s+>`);
    let seen = "";
    for (let waited = 0; waited < 180 && !finished.test(seen); waited++) {
        await session.runFor(SECOND);
        seen += session.drainOutput().screenText;
    }
    return finished.test(seen);
}

// Given Martin has saved the clubs to a cassette
const martins = await newMachine();
await switchOn(martins);
await fillDataBlock(martins);
const clubsBefore = clubs(martins);
const cassette = recordTape(martins);
const savedClubs = await save(martins, `*SAVE CLUBS ${CLUBS.toString(16).toUpperCase()} +${CLUBS_LENGTH.toString(16)}`);
check("the machine says it saved the clubs", /CLUBS +01 0134/.test(savedClubs));

// And the cassette motor has been off for longer than one leader can last
await martins.runFor((LONGEST_LEADER + 3) * SECOND);

// And he has saved the program to the same cassette
await typeProgram(martins);
const programBefore = await program(martins);
const savedProgram = await save(martins, 'SAVE "SATURDAY"');
const lengthInHex = programBefore.length.toString(16).toUpperCase().padStart(4, "0");
check("the machine says it saved the program", new RegExp(`SATURDAY +\\d\\d ${lengthInHex}`).test(savedProgram), `${programBefore.length} bytes`);

let tape = null;
let fault = "";
try {
    tape = cassette.uef();
} catch (error) {
    fault = error.message;
}
check("both are on one recording", tape !== null, fault);
martins.destroy();

// When the machine is switched off and on, and he plays the cassette from the start
const session = await newMachine();
await switchOn(session);
check("the clubs are gone", different(clubsBefore, clubs(session)) > 0);
if (tape) await session.loadTape("master.uef", tape);
const loadedClubs = tape !== null && (await load(session, "*LOAD CLUBS", "CLUBS"));
const loadedProgram = loadedClubs && (await load(session, 'LOAD "SATURDAY"', "SATURDAY"));
check("both load from the cassette", loadedClubs && loadedProgram);

// Then the program loads and is the same as before
const wrongInProgram = loadedProgram ? different(programBefore, await program(session)) : programBefore.length;
check("the program is the same as before", wrongInProgram === 0, `${wrongInProgram} of ${programBefore.length} bytes wrong`);

// And every byte of the data block is the same as before
const wrongInClubs = different(clubsBefore, clubs(session));
check("every byte of the clubs is the same as before", wrongInClubs === 0, `${wrongInClubs} of ${CLUBS_LENGTH} wrong`);

finish(session);
