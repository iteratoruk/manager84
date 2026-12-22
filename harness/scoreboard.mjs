// Outside the seal. Types the match program in, and reads a match off the screen as Miles would.
import { readFileSync } from "node:fs";
import { press, type, typeIn } from "./bench.mjs";

const source = (name) => readFileSync(new URL(`../src/${name}`, import.meta.url), "ascii");

// What the opening screen tells Miles to press
export const PICK = "SPACE Pick the team";
export const LOAD = "Load a season";
// And what the results and the table tell him
export const TABLE = "SPACE League table";
export const SAVE = "Save the season";
export const NEXT = "SPACE Next Saturday";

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

const COLOURS = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

// The 25 lines as Miles sees them now, in colour. Each character has its ink and its paper, and is tall if it is the top
// half of a double-height letter whose bottom half is on the line below.
export function picture(session) {
    const [low, high] = session.readMemory(0x350, 2);
    const top = (high << 8) + low - 0x7c00;
    const memory = session.readMemory(0x7c00, 1024);
    const code = (row, column) => memory[(top + row * 40 + column) % 1024] & 0x7f;
    const lines = Array.from({ length: 25 }, (_, row) => {
        let [ink, paper, double] = ["white", "black", false];
        return Array.from({ length: 40 }, (_, column) => {
            const byte = code(row, column);
            if (byte === 0x1c) paper = "black";
            if (byte === 0x1d) paper = ink;
            if (byte === 0x0c) double = false;
            const seen = { character: byte > 31 && byte < 127 ? String.fromCharCode(byte) : " ", ink, paper, double };
            if (byte > 0 && byte < 8) ink = COLOURS[byte];
            if (byte === 0x0d) double = true;
            return seen;
        });
    });
    return lines.map((line, row) =>
        line.map(({ double, ...seen }, column) => {
            const below = lines[row + 1]?.[column];
            return { ...seen, tall: double && below?.double === true && below.character === seen.character };
        }),
    );
}

// Where the words are in the picture: the line they are on, and how they look. Undefined if they are not there.
export function find(lines, words) {
    for (const [row, line] of lines.entries()) {
        const column = line.map(({ character }) => character).join("").indexOf(words);
        if (column < 0) continue;
        const letters = line.slice(column, column + words.length).filter(({ character }) => character !== " ");
        const all = (key) => (letters.every((letter) => letter[key] === letters[0][key]) ? letters[0][key] : undefined);
        return { row, ink: all("ink"), paper: all("paper"), tall: all("tall") };
    }
}

// A line is red if its paper is red all the way across, but for the two spaces that it takes to turn it red
export const isRed = (line) => line.slice(2).every(({ paper }) => paper === "red");

// United's squad for August 1984, as it goes up on the screen. Bailey is the only goalkeeper.
export const GOALKEEPER = "BAILEY";
// The mark out of 9 is what the brothers think of each.
export const MARKS = {
    ...{ [GOALKEEPER]: 8, ALBISTON: 7, DUXBURY: 8, MCQUEEN: 7, MCGRATH: 7, MORAN: 8, HOGG: 6 },
    ...{ MOSES: 7, MUHREN: 8, ROBSON: 9, STRACHAN: 9, OLSEN: 8, GRAHAM: 6 },
    ...{ STAPLETON: 8, WHITESIDE: 9, BRAZIL: 7, HUGHES: 9 },
};
export const SQUAD = Object.keys(MARKS);

// The players on the screen now: the key for each, if he has one, his mark, and whether he is in. A player who is in has a red bar.
export function team(session) {
    return picture(session)
        .map((line) => ({ line, seen: /^ *(?:([A-Z]) +)?([A-Z]{2,})(?: +(\d))? *$/.exec(line.map(({ character }) => character).join("")) }))
        .filter(({ seen }) => seen && SQUAD.includes(seen[2]))
        .map(({ line, seen }) => ({ name: seen[2], key: seen[1], mark: seen[3] && Number(seen[3]), picked: isRed(line) }));
}

// Miles presses SPACE to pick the team, puts players in until he has eleven, and presses SPACE to kick off.
export async function kickOff(session) {
    await press(session, "Space");
    await session.runFor(2 * 50 * FRAME);
    await fillTeam(session);
}

// He is already picking the team
export async function fillTeam(session) {
    const players = team(session);
    const spaces = 11 - players.filter(({ picked }) => picked).length;
    for (const { key } of players.filter(({ key, picked }) => key && !picked).slice(0, spaces)) await press(session, `Key${key}`);
    await press(session, "Space");
}

// Martin types a team straight into the data block, for a match with no Saturday round it: Bailey and the next ten.
export async function typeTeam(session) {
    await type(session, "FOR I%=419 TO 435:I%?HIMEM=-(I%<430):NEXT");
}

// Whose goal it is: a goal with a player's name on it is United's
export const clubOf = (scorer) => (SQUAD.includes(scorer) ? "MAN UTD" : scorer);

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
            .filter((goal) => goal && clubs.includes(clubOf(goal[2])))
            .map((goal) => ({ minute: Number(goal[1]), club: clubOf(goal[2]), scorer: goal[2] })),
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
