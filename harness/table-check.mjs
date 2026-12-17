// Outside the seal. Scenarios: The table after the opening day. The clubs are in the right order. The opening day again.
import { check, finish, newMachine, press, switchOn } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, allResults, fillDataBlock, look, screen, typeProgram } from "./scoreboard.mjs";

const UNITED = ["MAN UTD", "WATFORD"];
const SECOND = 50 * FRAME;

const session = await newMachine();
const says = (words) => screen(session).some((line) => line.includes(words));
// The table on the screen now: a position, a club and seven numbers on each line.
const table = () =>
    screen(session)
        .map((line) => /^ *(\d+) +([A-Z ]+?)((?: +\d+){7}) *$/.exec(line))
        .filter(Boolean)
        .map(([, position, club, numbers]) => {
            const [played, won, drawn, lost, goalsFor, against, points] = numbers.trim().split(/ +/).map(Number);
            return { position: Number(position), club, played, won, drawn, lost, goalsFor, against, points };
        });

// Miles types RUN and plays until all the results are in. Gives back the results.
async function playOpeningDay() {
    await session.type("RUN");
    await session.runFor(SECOND);
    await press(session, "Space");
    for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !look(session, UNITED)?.over; frame++) await session.runFor(FRAME);
    await press(session, "Space");
    // He is impatient, and presses SPACE while they come in. The Beeb forgets it.
    await session.runFor(5 * SECOND);
    await press(session, "Space");
    await session.runFor(15 * SECOND);
    return allResults(session);
}

// He presses SPACE for the table. Gives back its lines.
async function seeTable() {
    await press(session, "Space");
    await session.runFor(10 * SECOND);
    return table();
}

// The clubs whose wins, draws, defeats or goals are not what the results say
function disagreeing(rows, results) {
    const expected = new Map();
    for (const { home, away, score } of results) {
        const [h, a] = score.split("-").map(Number);
        expected.set(home, { won: +(h > a), drawn: +(h === a), lost: +(h < a), goalsFor: h, against: a });
        expected.set(away, { won: +(a > h), drawn: +(h === a), lost: +(a < h), goalsFor: a, against: h });
    }
    return rows
        .filter((row) => Object.entries(expected.get(row.club) ?? { won: NaN }).some(([column, value]) => row[column] !== value))
        .map(({ club }) => club);
}

// Given Miles has seen all eleven results
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
const results = await playOpeningDay();
check("he has seen all eleven results", results.length === 11, `${results.length} on the screen`);

// And the screen tells him to press SPACE for the table
check("the screen tells him to press SPACE for the table", says("PRESS SPACE FOR THE TABLE"));

// When he presses SPACE
const rows = await seeTable();

// Then he sees all 22 clubs, each having played one match
const played = results.flatMap(({ home, away }) => [home, away]).sort();
const listed = rows.map(({ club }) => club).sort();
check("all 22 clubs are in the table, once each", rows.length === 22 && listed.join() === played.join(), `${rows.length} seen`);
check("the columns have their headings", screen(session).some((line) => /\bP +W +D +L +F +A +PTS\b/.test(line)));
check("each has played one match", rows.length === 22 && rows.every((row) => row.played === 1));

// And each club's wins, draws, defeats and goals agree with the results he saw
const disagree = disagreeing(rows, results);
check("they agree with the results he saw", rows.length === 22 && disagree.length === 0, disagree.join(", "));

// And a win is worth three points and a draw one
const unfair = rows.filter(({ won, drawn, points }) => points !== 3 * won + drawn);
check("three points for a win and one for a draw", rows.length === 22 && unfair.length === 0, unfair.map(({ club }) => club).join(", "));

// Scenario: The clubs are in the right order. Each rule settles only what the rules before it leave level.
const RULES = [
    ["points", (a, b) => b.points - a.points],
    ["goal difference", (a, b) => b.goalsFor - b.against - (a.goalsFor - a.against)],
    ["goals scored", (a, b) => b.goalsFor - a.goalsFor],
    ["alphabetical", (a, b) => (a.club < b.club ? -1 : 1)],
];
const pairs = rows.slice(1).map((row, i) => [rows[i], row]);
for (const [i, [rule, compare]] of RULES.entries()) {
    const level = (a, b) => RULES.slice(0, i).every(([, earlier]) => earlier(a, b) === 0);
    const wrong = pairs.filter(([a, b]) => level(a, b) && compare(a, b) > 0);
    // A day on which the rule never has to separate two clubs proves nothing about it
    const used = rows.some((a) => rows.some((b) => a !== b && level(a, b) && compare(a, b) !== 0));
    const said = wrong.length ? `${wrong[0].map(({ club }) => club).join(" above ")}, ${wrong.length} wrong` : used ? "" : "no clubs to separate";
    check(`in order: ${rule}`, rows.length === 22 && used && wrong.length === 0, said);
}
check("they are numbered from 1 to 22", rows.length === 22 && rows.every(({ position }, i) => position === i + 1));

// Scenario: The opening day again. Given Miles has seen the table, when he types RUN and plays the opening day again
const resultsAgain = await playOpeningDay();
const rowsAgain = await seeTable();

// Then each club has still played only one match
const mostPlayed = Math.max(...rowsAgain.map(({ played }) => played));
check("the second time, each has still played one match", rowsAgain.length === 22 && mostPlayed === 1, `${mostPlayed} played`);
const disagreeAgain = disagreeing(rowsAgain, resultsAgain);
const agreeAgain = rowsAgain.length === 22 && resultsAgain.length === 11 && disagreeAgain.length === 0;
check("the table is of the second day's results alone", agreeAgain, `${disagreeAgain.length} clubs wrong`);

finish(session);
