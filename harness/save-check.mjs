// Outside the seal. Scenarios: Miles saves the season. Miles carries on later. Miles changes his mind.
import { check, finish, newMachine, press, switchOn } from "./bench.mjs";
import { FRAME, fillDataBlock, leagueTable, playToResults, screen, typeProgram } from "./scoreboard.mjs";
import { recordTape } from "./tape-recorder.mjs";

const SECOND = 50 * FRAME;
const CLUBS = 22;

const says = (session, words) => screen(session).some((line) => line.includes(words));
const text = (table) => JSON.stringify(table);
const fixtures = (results) => results.map(({ home, away }) => `${home} v ${away}`).join(", ");

// Looks every fiftieth of a second until it is so, or gives up. Says whether it was.
async function waitUntil(session, seconds, isSo) {
    for (let frame = 0; frame < seconds * 50 && !isSo(); frame++) await session.runFor(FRAME);
    return isSo();
}

const atTable = (session) => leagueTable(session).length === CLUBS && says(session, "PRESS SPACE FOR THE NEXT SATURDAY");
const atStart = (session) => says(session, "PRESS SPACE TO KICK OFF") && !says(session, "MINUTE");

async function startGame() {
    const session = await newMachine();
    await switchOn(session);
    await fillDataBlock(session);
    await typeProgram(session);
    await session.type("RUN");
    await session.runFor(2 * SECOND);
    return session;
}

// SPACE, a Saturday, and SPACE again for the table. Gives back the results.
async function playSaturday(session) {
    await press(session, "Space");
    const results = await playToResults(session);
    await press(session, "Space");
    await waitUntil(session, 10, () => atTable(session));
    await session.runFor(SECOND);
    return results;
}

// Given Miles is looking at the table after a Saturday: his second, so that the next is not the one after the opening day
const first = await startGame();
const openingDay = await playSaturday(first);
await playSaturday(first);
const left = leagueTable(first);
check("he is looking at the table after two Saturdays", atTable(first) && left.every(({ played }) => played === 2));

// And the screen tells him to press S to save the season
check("the screen tells him to press S to save", atTable(first) && says(first, "PRESS S TO SAVE THE SEASON"));

// Scenario: Miles changes his mind. Given he has pressed S, when he presses ESCAPE, then he is back with nothing lost
const askedToRecord = () => waitUntil(first, 5, () => says(first, "RECORD then RETURN"));
await press(first, "KeyS");
const asked = await askedToRecord();
if (asked) await press(first, "Escape");
const back = await waitUntil(first, 10, () => atTable(first));
check("ESCAPE instead of saving takes him back to the table", asked && back && text(leagueTable(first)) === text(left));

// Scenario: Miles saves the season. When he presses S and records it on his cassette
const cassette = recordTape(first);
await press(first, "KeyS");
check("S asks him to record", await askedToRecord());
await press(first, "Enter");
await waitUntil(first, 5, () => !atTable(first));

// Then he is looking at the same table again
const again = await waitUntil(first, 60, () => atTable(first));
const tape = cassette.uef();
check("he is looking at the same table again", asked && again && text(leagueTable(first)) === text(left));

// And he can go on to the next Saturday
const due = await playSaturday(first);
const goesOn = due.length === 11 && fixtures(due) !== fixtures(openingDay) && leagueTable(first).every(({ played }) => played === 3);
check("he can go on to the next Saturday", asked && goesOn, `${due.length} results`);
first.destroy();

// Scenario: Miles carries on later. Given he has switched the Beeb off and on and loaded the game again
const second = await startGame();
// And the screen tells him to press L to load a season
check("the screen tells him to press L to load", atStart(second) && says(second, "PRESS L TO LOAD A SEASON"));

// Scenario: Miles changes his mind. He presses L with no cassette in, and then ESCAPE
const searching = () => waitUntil(second, 5, () => says(second, "Searching"));
await press(second, "KeyL");
const searched = await searching();
await second.runFor(5 * SECOND);
if (searched) await press(second, "Escape");
const restarted = await waitUntil(second, 10, () => atStart(second));
check("ESCAPE instead of loading takes him back to the start", searched && restarted && says(second, "PRESS L TO LOAD A SEASON"));

// When he presses L and plays his cassette
await second.loadTape("season.uef", tape);
await press(second, "KeyL");
check("L looks for the season", await searching());

// Then he sees the table as he left it
const loaded = await waitUntil(second, 60, () => atTable(second));
check("he sees the table as he left it", loaded && text(leagueTable(second)) === text(left));

// And the next Saturday is the one that was due, not the opening day
const played = loaded ? await playSaturday(second) : [];
check("the next Saturday is the one that was due", played.length === 11 && fixtures(played) === fixtures(due), fixtures(played.slice(0, 1)));

// And its results are added to the table he loaded
const before = new Map(left.map((row) => [row.club, row]));
const sums = new Map();
for (const { home, away, score } of played) {
    const [h, a] = score.split("-").map(Number);
    for (const [club, goalsFor, against] of [[home, h, a], [away, a, h]]) {
        const was = before.get(club);
        sums.set(club, [3, was.goalsFor + goalsFor, was.against + against, was.points + (goalsFor > against ? 3 : goalsFor === against ? 1 : 0)].join());
    }
}
const after = leagueTable(second);
const wrong = after.filter((row) => sums.get(row.club) !== [row.played, row.goalsFor, row.against, row.points].join());
check("its results are added to the table he loaded", loaded && after.length === CLUBS && wrong.length === 0, `${wrong.length} clubs wrong`);

finish(second);
