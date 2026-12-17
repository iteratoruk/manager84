// Outside the seal. Scenarios: A season of fixtures. The final table. The season stops there.
// Martin takes a short cut: he stops the game, asks it for its fixtures, and makes up the results of the first 40 Saturdays.
import { readFileSync } from "node:fs";
import { check, finish, newMachine, press, switchOn, type } from "./bench.mjs";
import { FRAME, fillDataBlock, leagueTable, playToResults, screen, typeProgram } from "./scoreboard.mjs";

const SECOND = 50 * FRAME;
const CLUBS = 22;
const SATURDAYS = 42;
const NOTEBOOK = 0x4000; // spare memory between the program and the clubs

const session = await newMachine();
const says = (words) => screen(session).some((line) => line.includes(words));
const heading = () => says("P  W  D  L  F  A PTS");

// The line of the program that shows the table after each Saturday
const program = readFileSync(new URL("../src/match.bas", import.meta.url), "ascii");
const showTable = Number(/^ *(\d+) REPEAT$/m.exec(program)[1]);

// Martin runs the game, so that it sets itself up, and stops it before kick-off
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
await session.type("RUN");
await session.runFor(2 * SECOND);
await press(session, "Escape");

// Scenario: A season of fixtures. He has the game note down the two clubs in every match of 42 Saturdays
const eachMatch = `FOR S%=0 TO ${SATURDAYS - 1}:FOR F%=0 TO 10`;
await session.type(`${eachMatch}:I%=&${NOTEBOOK.toString(16)}+S%*22+F%*2:?I%=FNclub(F%,0):I%?1=FNclub(F%,1):NEXT:NEXT`);
await session.runFor(60 * SECOND);
const noted = session.readMemory(NOTEBOOK, SATURDAYS * CLUBS);
const season = Array.from({ length: SATURDAYS }, (_, week) => [...noted.slice(week * CLUBS, (week + 1) * CLUBS)]);
check("every club plays every Saturday", season.every((clubs) => new Set(clubs).size === CLUBS && Math.max(...clubs) < CLUBS));

// Then each club has played every other club twice, once at home and once away
const fixtures = new Set(season.flatMap((clubs) => Array.from({ length: 11 }, (_, i) => `${clubs[2 * i]} v ${clubs[2 * i + 1]}`)));
check("each club plays every other home and away", fixtures.size === CLUBS * (CLUBS - 1), `${fixtures.size} of ${CLUBS * (CLUBS - 1)} different fixtures`);

// He makes up 40 Saturdays of results, and starts the game again at the table after the 40th
await session.type("FOR S%=0 TO 39:FOR F%=0 TO 10:PROCfixture(F%):A%=RND(4)-1:B%=RND(3)-1:PROCtotal(X%,A%,B%):PROCtotal(Y%,B%,A%):NEXT:NEXT");
await session.runFor(150 * SECOND);
await type(session, "S%=39");
await session.type(`GOTO ${showTable}`);
await session.runFor(5 * SECOND);
await press(session, "Space");

// Miles plays the 41st Saturday, and there is one more to come
async function playSaturday() {
    const results = await playToResults(session);
    await press(session, "Space");
    await session.runFor(8 * SECOND);
    return results;
}
await playSaturday();
const played = () => [...new Set(leagueTable(session).map((row) => row.played))].join(", ");
check("after 41 Saturdays he is offered the last", played() === "41" && says("NEXT SATURDAY") && !says("FINAL TABLE"), `${played()} played`);

// Scenario: The final table. Given Miles has seen the results of the 42nd Saturday, when he presses SPACE for the table
await press(session, "Space");
const last = await playSaturday();
check("he has seen eleven results on the 42nd Saturday", last.length === 11, `${last.length} seen`);

// Then each club has played 42 matches
const rows = leagueTable(session);
check("each club has played 42 matches", rows.length === CLUBS && played() === "42", `${rows.length} clubs, ${played()} played`);

// And the screen says it is the final table, and names the club at the top as champions
check("the screen says it is the final table", says("FINAL TABLE") && heading());
check("it names the club at the top as champions", says(`${rows[0]?.club} ARE CHAMPIONS`), rows[0]?.club);

// And it does not offer him another Saturday
check("it does not offer him another Saturday", rows.length === CLUBS && !says("NEXT SATURDAY"));

// Scenario: The season stops there. When he presses SPACE, then no more matches are played
await press(session, "Space");
await session.runFor(5 * SECOND);
const still = leagueTable(session);
check("no more matches are played", !says("MINUTE") && still.length === CLUBS && played() === "42" && heading());

finish(session);
