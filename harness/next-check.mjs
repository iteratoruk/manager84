// Outside the seal. Scenarios: The next Saturday. The table adds up.
import { check, finish, newMachine, press, switchOn } from "./bench.mjs";
import { FRAME, allResults, fillDataBlock, leagueTable, playToResults, screen, typeProgram } from "./scoreboard.mjs";

const SECOND = 50 * FRAME;
const CLUBS = 22;

const session = await newMachine();
const says = (words) => screen(session).some((line) => line.includes(words));
// The match being played now, if there is one
const matchOn = () => (/\bMINUTE +\d/.test(screen(session).join("\n")) ? allResults(session)[0] : undefined);
const clubsIn = (results) => results.flatMap(({ home, away }) => [home, away]);
const unitedIn = (results) => results.find((result) => clubsIn([result]).includes("MAN UTD"));
const opponent = ({ home, away }) => (home === "MAN UTD" ? away : home);

// Given Miles has seen the table after the opening day
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
await session.type("RUN");
await session.runFor(SECOND);
await press(session, "Space");
const firstDay = await playToResults(session);
await press(session, "Space");
// He is impatient, and presses SPACE while it is being drawn. The Beeb forgets it.
await session.runFor(SECOND);
await press(session, "Space");
await session.runFor(8 * SECOND);
check("he has seen the whole table", leagueTable(session).length === CLUBS, `${leagueTable(session).length} clubs`);

// And the screen tells him to press SPACE for the next Saturday
check("the screen tells him to press SPACE for the next Saturday", says("PRESS SPACE FOR THE NEXT SATURDAY"));

// When he presses SPACE, then he watches United play a different club
await press(session, "Space");
await session.runFor(2 * SECOND);
const match = matchOn();
const different = match && clubsIn([match]).includes("MAN UTD") && opponent(match) !== opponent(unitedIn(firstDay));
check("he watches United play a different club", different === true, match ? `${match.home} v ${match.away}` : "no match on");

// And the other ten results come in, with every club playing once
const secondDay = match ? await playToResults(session) : [];
check("there are eleven results", secondDay.length === 11, `${secondDay.length} seen`);
const playing = clubsIn(secondDay);
check("every club plays once", playing.length === CLUBS && new Set(playing).size === CLUBS, `${new Set(playing).size} clubs`);
const watched = match && unitedIn(secondDay);
check("United's result is the match he watched", watched?.home === match?.home && watched?.away === match?.away && Boolean(watched));

// The results are listed as they are on the opening day: in order of home team, with United's in its place
const homes = secondDay.map(({ home }) => home);
check("they are in order of home team", homes.length === 11 && homes.join() === [...homes].sort().join(), homes.join(", "));

// Scenario: The table adds up. Given Miles has played two Saturdays, when he looks at the table
await press(session, "Space");
await session.runFor(8 * SECOND);
const rows = match ? leagueTable(session) : [];

// Then each club has played two matches
check("each club has played two matches", rows.length === CLUBS && rows.every(({ played }) => played === 2), `${rows.length} clubs`);

// And each club's line is the results of both Saturdays added together
const totals = new Map(clubsIn(firstDay).map((club) => [club, { won: 0, drawn: 0, lost: 0, goalsFor: 0, against: 0 }]));
const add = (club, goalsFor, against) => {
    const total = totals.get(club);
    total[goalsFor > against ? "won" : goalsFor < against ? "lost" : "drawn"]++;
    total.goalsFor += goalsFor;
    total.against += against;
};
for (const { home, away, score } of [...firstDay, ...secondDay]) {
    const [h, a] = score.split("-").map(Number);
    add(home, h, a);
    add(away, a, h);
}
const wrong = rows.filter((row) => Object.entries(totals.get(row.club)).some(([column, value]) => row[column] !== value));
check("each line is both Saturdays added together", rows.length === CLUBS && wrong.length === 0, wrong.map(({ club }) => club).join(", "));

// And clubs are in order of points, even where goal difference alone would put them differently
const difference = ({ goalsFor, against }) => goalsFor - against;
const falls = rows.some((row, i) => i > 0 && row.points > rows[i - 1].points);
const disagree = rows.flatMap((upper) => rows.filter((lower) => upper.points > lower.points && difference(upper) < difference(lower)).map((lower) => [upper, lower]));
const example = disagree.length ? `${disagree[0][0].club} above ${disagree[0][1].club}` : "goal difference never disagrees";
check("they are in order of points", rows.length === CLUBS && !falls && disagree.length > 0, example);

finish(session);
