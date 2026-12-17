// Outside the seal. Scenarios: A goal goes up in the minute it is scored. The final score.
import { check, finish, newMachine, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, fillDataBlock, look, typeProgram, typeTeam } from "./scoreboard.mjs";

const CLUBS = ["MAN UTD", "LIVERPOOL"];

const session = await newMachine();

// Given Manchester United are at home to Liverpool
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
await typeTeam(session);
await type(session, "X=RND(-42)");

// When the clock reaches a minute in which a club scores
const looks = [];
await session.type('PROCmatch("MAN UTD",9,"LIVERPOOL",7)');
for (let frame = 0; frame < FRAMES_IN_A_MINUTE; frame++) {
    const seen = look(session, CLUBS);
    if (seen) looks.push({ ...seen, frame });
    await session.runFor(FRAME);
}
// The last look in each minute, when everything that happened in it has gone up.
const played = looks.filter((seen) => !seen.over);
const minutes = played.filter((seen, i) => seen.minute !== played[i + 1]?.minute);
const ticks = minutes.map((seen) => seen.minute);
check("the minutes tick by one at a time", ticks.length > 1 && ticks.every((m, i) => m === i + 1), `${ticks.length} seen`);

const kickOff = { score: [0, 0], goals: [] };
const goals = minutes.at(-1)?.goals ?? [];
check("there is a goal to see", goals.length > 0, goals.map((goal) => `${goal.minute} ${goal.scorer}`).join(", "));

// Then Miles sees that minute and who scored
const goesUp = minutes.every((seen, i) => {
    const before = minutes[i - 1] ?? kickOff;
    return seen.goals.slice(before.goals.length).every((goal) => goal.minute === seen.minute);
});
check("each goal goes up in its own minute", goals.length > 0 && goesUp);

// And that club's score goes up by one
const scoreFollows = minutes.every((seen, i) => {
    const before = minutes[i - 1] ?? kickOff;
    const scored = seen.goals.slice(before.goals.length);
    return CLUBS.every((club, c) => seen.score[c] - before.score[c] === scored.filter((goal) => goal.club === club).length);
});
check("the score goes up by one with each goal", goals.length > 0 && scoreFollows);

// And he has seen no sign of the goal before that minute
const noSign = played.every((seen) =>
    CLUBS.every((club, c) => {
        const due = goals.filter((goal) => goal.club === club && goal.minute <= seen.minute).length;
        return seen.score[c] <= due && seen.goals.filter((goal) => goal.club === club).length <= due;
    }),
);
check("there is no sign of a goal before its minute", goals.length > 0 && noSign);

// When the clock reaches 90, then Miles sees that the match is over
const final = looks.find((seen) => seen.over);
check("full time comes after 90 minutes", Boolean(final) && ticks.at(-1) === 90, `last minute seen ${ticks.at(-1)}`);
// The tall letters change a half at a time, so he looks again when they have settled
const settled = looks.at(-1);
check("full time takes the place of the clock", settled?.over === true && settled.minute === null);

// And each club's score is the number of its goals he has seen
const tally = CLUBS.map((club) => goals.filter((goal) => goal.club === club).length);
check("the final score is the goals he has seen", final?.score.join() === tally.join(), `${final?.score.join("-")}, saw ${tally.join("-")}`);

// And less than a minute has passed since kick-off
const seconds = final && (final.frame - looks[0].frame) / 50;
check("less than a minute has passed", seconds < 60, `${seconds} seconds`);

finish(session);
