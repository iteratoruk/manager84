// Outside the seal. Types the match program in, and reads a match off the screen as Miles would.
import { readFileSync } from "node:fs";
import { press, type, typeIn } from "./bench.mjs";

const source = (name) => readFileSync(new URL(`../src/${name}`, import.meta.url), "ascii");

export const FRAME = 40000;
export const FRAMES_IN_A_MINUTE = 50 * 60;

export async function typeProgram(session) {
    await typeIn(session, source("match.bas"));
}

export async function typeLoader(session) {
    await typeIn(session, source("loader.bas"));
}

// Martin's clubs program fills the data block, which NEW leaves alone.
export async function fillDataBlock(session) {
    await typeIn(session, source("clubs.bas"));
    await type(session, "RUN");
    await type(session, "NEW");
}

// The 25 lines of the Mode 7 screen as Miles sees them now, wherever scrolling has left the top line.
export function screen(session) {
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

// What the screen says: the clock or full time, each club's score, and a line for each goal.
export function look(session, clubs) {
    const lines = screen(session);
    const text = lines.join("\n");
    const clock = /\bMINUTE +(\d+)/.exec(text);
    const scores = clubs.map((club) => new RegExp(`${club} +(\\d+)`).exec(text));
    const over = /\bFULL TIME\b/.test(text);
    if (!(clock || over) || scores.includes(null)) return null;
    return {
        over,
        minute: clock ? Number(clock[1]) : null,
        score: scores.map((score) => Number(score[1])),
        goals: lines
            .map((line) => /^ *(\d+) +([A-Z ]+?) *$/.exec(line))
            .filter((goal) => goal && clubs.includes(goal[2]))
            .map((goal) => ({ minute: Number(goal[1]), club: goal[2] })),
    };
}

// The results on the screen now, such as "QPR 1 WEST BROM 0".
export function allResults(session) {
    return screen(session)
        .map((line) => /^ *([A-Z ]+?) +(\d+) +([A-Z ]+?) +(\d+) *$/.exec(line))
        .filter(Boolean)
        .map(([, home, homeScore, away, awayScore]) => ({ home, away, score: `${homeScore}-${awayScore}` }));
}

// The table on the screen now: a position, a club and seven numbers on each line.
export function leagueTable(session) {
    return screen(session)
        .map((line) => /^ *(\d+) +([A-Z ]+?)((?: +\d+){7}) *$/.exec(line))
        .filter(Boolean)
        .map(([, position, club, numbers]) => {
            const [played, won, drawn, lost, goalsFor, against, points] = numbers.trim().split(/ +/).map(Number);
            return { position: Number(position), club, played, won, drawn, lost, goalsFor, against, points };
        });
}

// Miles watches the match that is on, presses SPACE at full time, and waits for the other results. Gives back them all.
export async function playToResults(session) {
    const fullTime = () => screen(session).some((line) => line.includes("FULL TIME"));
    for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !fullTime(); frame++) await session.runFor(FRAME);
    await press(session, "Space");
    // He is impatient, and presses SPACE while they come in. The Beeb forgets it.
    await session.runFor(5 * 50 * FRAME);
    await press(session, "Space");
    await session.runFor(15 * 50 * FRAME);
    return allResults(session);
}
