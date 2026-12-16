// Outside the seal. Scenario: United's match comes first.
import { check, finish, newMachine, press, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, look, screen, typeProgram } from "./scoreboard.mjs";

const UNITED = ["MAN UTD", "WATFORD"];
// The other ten fixtures of Saturday 25 August 1984.
const OTHERS = [
    ["ARSENAL", "CHELSEA"],
    ["ASTON VILLA", "COVENTRY"],
    ["EVERTON", "SPURS"],
    ["LEICESTER", "NEWCASTLE"],
    ["LUTON", "STOKE"],
    ["NORWICH", "LIVERPOOL"],
    ["QPR", "WEST BROM"],
    ["SHEFF WED", "NOTTM FOREST"],
    ["SUNDERLAND", "SOUTHAMPTON"],
    ["WEST HAM", "IPSWICH"],
];
const SECOND = 50;

const session = await newMachine();
const finalScore = () => {
    const seen = look(session, UNITED);
    return seen?.over ? seen.score.join("-") : null;
};
const otherClubs = () => OTHERS.flat().filter((club) => screen(session).some((line) => line.includes(club)));

// Given it is Saturday and all 22 clubs have a match
await switchOn(session);
await typeProgram(session);
await type(session, "X=RND(-42)");
await type(session, "CLS");
await session.type("RUN");
// Miles is impatient and presses SPACE during the match. The Beeb remembers it.
await session.runFor(5 * SECOND * FRAME);
await press(session, "Space");

// When United's match reaches full time
const early = new Set();
for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !finalScore(); frame++) {
    otherClubs().forEach((club) => early.add(club));
    await session.runFor(FRAME);
}
const score = finalScore();
check("United play Watford at home to full time", score !== null, score);

// Then Miles has seen no other result
otherClubs().forEach((club) => early.add(club));
check("no other club has been seen", early.size === 0, [...early].join(", "));

// And the final score stays up until he presses SPACE
await session.runFor(10 * SECOND * FRAME);
check("the final score stays up", score !== null && finalScore() === score);
await press(session, "KeyA");
await session.runFor(SECOND * FRAME);
check("another key does not move it on", score !== null && finalScore() === score);
await press(session, "Space");
await session.runFor(SECOND * FRAME);
check("SPACE moves it on", score !== null && finalScore() === null);

finish(session);
