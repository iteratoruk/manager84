// Outside the seal. Types the match program in, and reads a match off the screen as Miles would.
import { readFileSync } from "node:fs";
import { type, typeIn } from "./bench.mjs";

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
