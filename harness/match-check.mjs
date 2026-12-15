// Outside the seal. Scenario: A goal goes up in the minute it is scored.
import { readFileSync } from "node:fs";
import { MachineSession } from "../tools/jsbeeb/src/machine-session.js";

const CLUBS = ["MANCHESTER UNITED", "LIVERPOOL"];
const FRAME = 40000;
const FRAMES_IN_A_MINUTE = 50 * 60;
const program = readFileSync(new URL("../src/match.bas", import.meta.url), "ascii");

const session = new MachineSession("B-DFS1.2");
await session.initialise();

async function type(line) {
    await session.type(line);
    return (await session.runUntilPrompt()).screenText;
}

const failures = [];
function check(name, ok, detail) {
    console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  (" + detail + ")" : ""}`);
    if (!ok) failures.push(name);
}

// The 25 lines of the Mode 7 screen as Miles sees them now, wherever scrolling has left the top line.
function screen() {
    const [low, high] = session.readMemory(0x350, 2);
    const top = (high << 8) + low - 0x7c00;
    const memory = session.readMemory(0x7c00, 1024);
    return Array.from({ length: 25 }, (_, row) =>
        Array.from({ length: 40 }, (_, column) => {
            const byte = memory[(top + row * 40 + column) % 1024];
            return byte > 31 && byte < 127 ? String.fromCharCode(byte) : " ";
        }).join(""),
    );
}

// What the screen says: the clock, each club's score, and a line for each goal.
function look() {
    const lines = screen();
    const text = lines.join("\n");
    const clock = /\bMINUTE +(\d+)/.exec(text);
    const scores = CLUBS.map((club) => new RegExp(`${club} +(\\d+)`).exec(text));
    if (!clock || scores.includes(null)) return null;
    return {
        minute: Number(clock[1]),
        score: scores.map((score) => Number(score[1])),
        goals: lines
            .map((line) => /^ *(\d+) +([A-Z ]+?) *$/.exec(line))
            .filter((goal) => goal && CLUBS.includes(goal[2]))
            .map((goal) => ({ minute: Number(goal[1]), club: goal[2] })),
    };
}

// Given Manchester United are at home to Liverpool
await session.boot(10);
for (const line of ["*TAPE", "PAGE=&E00", "NEW", ...program.split("\n").filter(Boolean)]) await type(line);
await type("X=RND(-42)");

// When the clock reaches a minute in which a club scores
const looks = [];
await session.type("RUN");
for (let frame = 0; frame < FRAMES_IN_A_MINUTE; frame++) {
    const seen = look();
    if (seen) looks.push(seen);
    await session.runFor(FRAME);
}
// The last look in each minute, when everything that happened in it has gone up.
const minutes = looks.filter((seen, i) => seen.minute !== looks[i + 1]?.minute);
const ticks = minutes.map((seen) => seen.minute);
check("the minutes tick by one at a time", ticks.length > 1 && ticks.every((m, i) => m === i + 1), `${ticks.length} seen`);

const kickOff = { score: [0, 0], goals: [] };
const goals = minutes.at(-1)?.goals ?? [];
check("there is a goal to see", goals.length > 0, goals.map((goal) => `${goal.minute} ${goal.club}`).join(", "));

// Then Miles sees that minute and that club's name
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
const noSign = looks.every((seen) =>
    CLUBS.every((club, c) => {
        const due = goals.filter((goal) => goal.club === club && goal.minute <= seen.minute).length;
        return seen.score[c] <= due && seen.goals.filter((goal) => goal.club === club).length <= due;
    }),
);
check("there is no sign of a goal before its minute", goals.length > 0 && noSign);

session.destroy();
if (failures.length) {
    console.error(`${failures.length} check(s) failed`);
    process.exit(1);
}
