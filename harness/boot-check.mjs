// Outside the seal. Boots a headless Model B, performs the boot ritual,
// and proves the loop: type a program, run it, read the screen, peek memory.
import { check, finish, newMachine, switchOn, type } from "./bench.mjs";

const TOTAL = 28160;
const session = await newMachine();

await switchOn(session);

const mem = await type(session, "PRINT ~PAGE,~HIMEM,HIMEM-PAGE");
check("PAGE is &E00 and HIMEM is &7C00", /\bE00\s+7C00\b/.test(mem));
check(`machine reports ${TOTAL} bytes`, mem.includes(String(TOTAL)));

for (const line of [
    "10 DIM B% 255",
    "20 X=RND(-42)",
    "30 FOR I%=0 TO 3:B%?I%=RND(9):NEXT",
    '40 PRINT "BLOCK AT ";~B%',
    '50 PRINT "FREE ";HIMEM-TOP',
]) {
    await type(session, line);
}
const run = await type(session, "RUN");
const block = /BLOCK AT\s+([0-9A-F]+)/.exec(run);
const free = /FREE\s+(\d+)/.exec(run);
check("typed program runs and the screen reads back", Boolean(block && free));

if (block) {
    const addr = parseInt(block[1], 16);
    const peeked = [0, 1, 2, 3].map((i) => session._machine.readbyte(addr + i));
    check("seeded RND is repeatable and the block can be peeked", peeked.join(",") === "9,4,1,5", peeked.join(","));
}
if (free) console.log(`bytes free with this test program loaded: ${free[1]} of ${TOTAL}`);

finish(session);
