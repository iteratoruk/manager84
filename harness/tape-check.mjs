// Outside the seal. Scenario: Martin's saved block survives switching the machine off.
import { check, finish, newMachine, switchOn, type } from "./bench.mjs";
import { recordTape } from "./tape-recorder.mjs";

// Three cassette blocks, the last one short. Every byte value appears, and no two blocks are alike.
const START = 0x3000;
const LENGTH = 0x280;
const expected = Array.from({ length: LENGTH }, (_, i) => (i * 7 + (i >> 8)) & 0xff);

const SECOND = 2000000;
const session = await newMachine();

const block = () => session.readMemory(START, LENGTH);
const wrongBytes = () => block().filter((byte, i) => byte !== expected[i]).length;

// Given Martin has a block of known bytes in memory
await switchOn(session);
await type(session, "FOR I%=0 TO &27F:I%?&3000=I%*7+I%DIV256:NEXT");
check("the block holds the known bytes", wrongBytes() === 0);

// And he has saved it to cassette with *SAVE
const cassette = recordTape(session);
const prompt = await type(session, "*SAVE BLOCK 3000 +280");
check("the machine asks for RECORD", prompt.includes("RECORD then RETURN"));
const saved = await type(session, "");
check("the machine says it saved the whole block", /BLOCK\s+02 0280/.test(saved));

// When the machine is reset and the block's memory is cleared
session.reset(true);
await switchOn(session);
await type(session, "FOR I%=0 TO &27F:I%?&3000=0:NEXT");
check("the block is cleared", block().every((byte) => byte === 0));

// And he plays the cassette back with *LOAD
await session.loadTape("cassette.uef", cassette.uef());
await session.type("*LOAD BLOCK");
await session.runFor(60 * SECOND); // *LOAD waits for ever if the file is not on the tape
const loaded = session.drainOutput().screenText;
check("the machine says it loaded the whole block", /BLOCK\s+02 0280/.test(loaded), JSON.stringify(loaded.trim()));

// Then every byte of the block is the same as before
check("every byte is the same as before", wrongBytes() === 0, `${wrongBytes()} of ${LENGTH} wrong`);

finish(session);
