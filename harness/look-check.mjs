// Outside the seal. The look of a United programme. Scenario: The cover.
import { check, finish, newMachine, switchOn } from "./bench.mjs";
import { FRAME, KICK_OFF, LOAD, fillDataBlock, find, picture, typeProgram } from "./scoreboard.mjs";

const SECOND = 50 * FRAME;

const session = await newMachine();
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);

// A line is red if its paper is red all the way across, but for the two spaces that it takes to turn it red
const isRed = (line) => line.slice(2).every(({ paper }) => paper === "red");
const describe = (seen) => (seen ? `${seen.ink ?? "two colours"} on ${seen.paper}${seen.tall ? ", tall" : ""}` : "not there");

// When Miles starts the game
await session.type("RUN");
await session.runFor(2 * SECOND);
const cover = picture(session);

// Then he sees a red cover with the title in tall letters
const redLines = cover.findIndex((line) => !isRed(line));
check("the top half of the screen is a red cover", redLines >= 12, `${redLines} red lines`);
for (const title of ["FIRST DIVISION", "SEASON 1984-85"]) {
    const seen = find(cover, title);
    check(`${title} is in tall letters on it`, seen?.paper === "red" && seen.tall === true, describe(seen));
}
const ground = find(cover, "Old Trafford, 3 o'clock");
check("so is where and when the match is", ground?.paper === "red", describe(ground));

// And under it which keys kick off and load a season
for (const prompt of [KICK_OFF, LOAD]) {
    const seen = find(cover, prompt);
    check(`${prompt} is under it`, seen?.paper === "black" && seen.row > redLines, describe(seen));
}

finish(session);
