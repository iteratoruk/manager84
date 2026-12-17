// Outside the seal. Scenario: The next Saturday.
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

finish(session);
