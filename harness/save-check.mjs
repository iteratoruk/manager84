// Outside the seal. Scenarios: Miles saves the season. Miles carries on later. Miles changes his mind. The same team next week.
import { check, finish, newMachine, press, switchOn } from "./bench.mjs";
import { FRAME, LOAD, NEXT, PICK, SAVE, fillDataBlock, fillTeam, leagueTable, playToResults, screen, team, typeProgram } from "./scoreboard.mjs";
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

const atTable = (session) => leagueTable(session).length === CLUBS && says(session, NEXT);
const atStart = (session) => says(session, PICK) && !says(session, "MINUTE");

async function startGame() {
    const session = await newMachine();
    await switchOn(session);
    await fillDataBlock(session);
    await typeProgram(session);
    await session.type("RUN");
    await session.runFor(2 * SECOND);
    return session;
}

// Each time he picks the team: who was in when he came to it, and who was in when he had finished
const picks = [];
const whoIsIn = (session) => team(session).filter(({ picked }) => picked).map(({ name }) => name);

// The team, a Saturday, and SPACE again for the table. Gives back the results. He may change his mind about some players.
async function playSaturday(session, changes = []) {
    await press(session, "Space");
    await session.runFor(2 * SECOND);
    const came = whoIsIn(session);
    for (const { key } of team(session).filter(({ name }) => changes.includes(name))) await press(session, `Key${key}`);
    await session.runFor(SECOND / 2);
    picks.push({ came, left: whoIsIn(session) });
    await fillTeam(session);
    const results = await playToResults(session);
    await press(session, "Space");
    await waitUntil(session, 10, () => atTable(session));
    await session.runFor(SECOND);
    return results;
}

// Given Miles is looking at the table after a Saturday: his second, so that the next is not the one after the opening day
const first = await startGame();
const openingDay = await playSaturday(first);
// Scenario: The same team next week. When he comes to pick the team for the second Saturday, he drops one man for another
await playSaturday(first, ["ALBISTON", "HUGHES"]);
const left = leagueTable(first);
check("he is looking at the table after two Saturdays", atTable(first) && left.every(({ played }) => played === 2));

// And the screen tells him to press S to save the season
check("the screen tells him to press S to save", atTable(first) && says(first, SAVE));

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

// Then last week's eleven are already in, and so is the change he made
const [, secondWeek, thirdWeek] = picks;
const names = (players) => players.join(", ");
check("last week's eleven are already in", secondWeek.came.length === 11 && !secondWeek.came.includes("HUGHES"), names(secondWeek.came));
const changed = secondWeek.left.length === 11 && secondWeek.left.includes("HUGHES") && !secondWeek.left.includes("ALBISTON");
check("the week after, so is the man he brought in", changed && names(thirdWeek.came) === names(secondWeek.left), names(thirdWeek.came));

// Scenario: Miles carries on later. Given he has switched the Beeb off and on and loaded the game again
const second = await startGame();
// And the screen tells him to press L to load a season
check("the screen tells him to press L to load", atStart(second) && says(second, LOAD));

// Scenario: Miles changes his mind. He presses L with no cassette in, and then ESCAPE
const searching = () => waitUntil(second, 5, () => says(second, "Searching"));
await press(second, "KeyL");
const searched = await searching();
await second.runFor(5 * SECOND);
if (searched) await press(second, "Escape");
const restarted = await waitUntil(second, 10, () => atStart(second) && says(second, LOAD));
check("ESCAPE instead of loading takes him back to the start", searched && restarted);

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

// And his eleven are still in
const reloaded = picks[3]?.came ?? [];
check("his eleven are still in", changed && names(reloaded) === names(secondWeek.left), names(reloaded));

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
