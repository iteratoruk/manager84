// Outside the seal. Scenario: Martin's saved block survives switching the machine off.
import { MachineSession } from "../tools/jsbeeb/src/machine-session.js";
import { recordTape } from "./tape-recorder.mjs";

// Three cassette blocks, the last one short. Every byte value appears, and no two blocks are alike.
const START = 0x3000;
const LENGTH = 0x280;
const expected = Array.from({ length: LENGTH }, (_, i) => (i * 7 + (i >> 8)) & 0xff);

const SECOND = 2000000;
const session = new MachineSession("B-DFS1.2");
await session.initialise();

async function type(line) {
    await session.type(line);
    return (await session.runUntilPrompt()).screenText;
}

async function switchOn() {
    await session.boot(10);
    session.drainOutput();
    await type("*TAPE");
    await type("PAGE=&E00");
    await type("NEW");
}

const failures = [];
function check(name, ok, detail) {
    console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  (" + detail + ")" : ""}`);
    if (!ok) failures.push(name);
}

const block = () => session.readMemory(START, LENGTH);
const wrongBytes = () => block().filter((byte, i) => byte !== expected[i]).length;

// Given Martin has a block of known bytes in memory
await switchOn();
await type("FOR I%=0 TO &27F:I%?&3000=I%*7+I%DIV256:NEXT");
check("the block holds the known bytes", wrongBytes() === 0);

// And he has saved it to cassette with *SAVE
const cassette = recordTape(session);
const prompt = await type("*SAVE BLOCK 3000 +280");
check("the machine asks for RECORD", prompt.includes("RECORD then RETURN"));
const saved = await type("");
check("the machine says it saved the whole block", /BLOCK\s+02 0280/.test(saved));

// When the machine is reset and the block's memory is cleared
session.reset(true);
await switchOn();
await type("FOR I%=0 TO &27F:I%?&3000=0:NEXT");
check("the block is cleared", block().every((byte) => byte === 0));

// And he plays the cassette back with *LOAD
await session.loadTape("cassette.uef", cassette.uef());
await session.type("*LOAD BLOCK");
await session.runFor(60 * SECOND); // *LOAD waits for ever if the file is not on the tape
const loaded = session.drainOutput().screenText;
check("the machine says it loaded the whole block", /BLOCK\s+02 0280/.test(loaded), JSON.stringify(loaded.trim()));

// Then every byte of the block is the same as before
check("every byte is the same as before", wrongBytes() === 0, `${wrongBytes()} of ${LENGTH} wrong`);

session.destroy();
if (failures.length) {
    console.error(`${failures.length} check(s) failed`);
    process.exit(1);
}
