// Outside the seal. One Beeb of several: plays a fixture over and over at its own pace and reports the final scores.
import { parentPort, workerData } from "node:worker_threads";
import { newMachine, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, fillDataBlock, look, typeProgram, typeTeam } from "./scoreboard.mjs";

const { seed, times, home, away } = workerData;
const session = await newMachine();
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
await typeTeam(session);
await type(session, `X=RND(-${seed})`);
await type(session, "CLS");
// The INKEY holds full time on the screen long enough to be seen.
await session.type(
    `FOR G=1 TO ${times}:PROCmatch("${home.name}",${home.rating},"${away.name}",${away.rating}):W=INKEY(10):NEXT`,
);

const scores = [];
let wasOver = false;
// Gives up if a match is not over within a minute.
for (let waited = 0; waited < FRAMES_IN_A_MINUTE && scores.length < times; waited += 2) {
    const seen = look(session, [home.name, away.name]);
    const over = seen?.over ?? false;
    if (over && !wasOver) {
        scores.push(seen.score);
        waited = 0;
    }
    wasOver = over;
    await session.runFor(2 * FRAME);
}
session.destroy();
parentPort.postMessage(scores);
