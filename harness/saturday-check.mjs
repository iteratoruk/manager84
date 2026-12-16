// Outside the seal. Scenarios: United's match comes first. The results come in. Everybody plays once.
import { check, finish, newMachine, press, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, fillDataBlock, look, screen, typeProgram } from "./scoreboard.mjs";

const UNITED = ["MAN UTD", "WATFORD"];
// The other ten fixtures of Saturday 25 August 1984.
const OTHERS = [
    ["ARSENAL", "CHELSEA"],
    ["ASTON VILLA", "COVENTRY"],
    ["EVERTON", "SPURS"],
    ["LEICESTER", "NEWCASTLE"],
    ["LUTON", "STOKE"],
    ["NORWICH", "LIVERPOOL"],
    ["QPR", "WEST BROM"],
    ["SHEFF WED", "NOTTM FOREST"],
    ["SUNDERLAND", "SOUTHAMPTON"],
    ["WEST HAM", "IPSWICH"],
];
const SECOND = 50;

const session = await newMachine();
const finalScore = () => {
    const seen = look(session, UNITED);
    return seen?.over ? seen.score.join("-") : null;
};
// The results on the screen now, such as "QPR 1 WEST BROM 0".
const allResults = () =>
    screen(session)
        .map((line) => /^ *([A-Z ]+?) +(\d+) +([A-Z ]+?) +(\d+) *$/.exec(line))
        .filter(Boolean)
        .map(([, home, homeScore, away, awayScore]) => ({ home, away, score: `${homeScore}-${awayScore}` }));
// All but United's, as a map from the fixture to its score.
const results = () =>
    new Map(
        allResults()
            .filter(({ home, away }) => ![home, away].includes("MAN UTD"))
            .map(({ home, away, score }) => [`${home} v ${away}`, score]),
    );
const otherClubs = () => OTHERS.flat().filter((club) => screen(session).some((line) => line.includes(club)));

// Given it is Saturday and all 22 clubs have a match
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
await type(session, "X=RND(-42)");
await type(session, "CLS");
await session.type("RUN");
// Miles is impatient and presses SPACE during the match. The Beeb remembers it.
await session.runFor(5 * SECOND * FRAME);
await press(session, "Space");

// When United's match reaches full time
const early = new Set();
for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !finalScore(); frame++) {
    otherClubs().forEach((club) => early.add(club));
    await session.runFor(FRAME);
}
const score = finalScore();
check("United play Watford at home to full time", score !== null, score);

// Then Miles has seen no other result
otherClubs().forEach((club) => early.add(club));
check("no other club has been seen", early.size === 0, [...early].join(", "));

// And the final score stays up until he presses SPACE
await session.runFor(10 * SECOND * FRAME);
check("the final score stays up", score !== null && finalScore() === score);
await press(session, "KeyA");
await session.runFor(SECOND * FRAME);
check("another key does not move it on", score !== null && finalScore() === score);
await press(session, "Space");

// Scenario: The results come in. Miles watches for twenty seconds.
const looks = [];
for (let frame = 0; frame < 20 * SECOND; frame++) {
    looks.push({ frame, moved: finalScore() === null, results: results() });
    await session.runFor(FRAME);
}
check("SPACE moves it on", score !== null && looks.slice(0, SECOND).some((seen) => seen.moved));

// Then the other ten results come in, and each shows both clubs and their scores
const last = looks.at(-1).results;
const missing = OTHERS.map(([home, away]) => `${home} v ${away}`).filter((fixture) => !last.has(fixture));
check("the other ten results come in", missing.length === 0 && last.size === 10, missing.length ? `missing ${missing.join(", ")}` : "");
console.log([...last].map(([fixture, result]) => `     ${fixture} ${result}`).join("\n"));

// One at a time
const oneByOne = looks.every((seen, i) => seen.results.size - (looks[i - 1]?.results.size ?? 0) <= 1);
check("they come in one at a time", last.size > 1 && oneByOne);

// And the results already in stay on the screen
const stay = looks.every((seen, i) => [...(looks[i - 1]?.results ?? [])].every(([fixture, result]) => seen.results.get(fixture) === result));
check("the results already in stay up", last.size > 1 && stay);

// And the last is in within 15 seconds
const allIn = looks.find((seen) => seen.results.size === 10);
check("the last is in within 15 seconds", allIn?.frame < 15 * SECOND, allIn ? `${allIn.frame / SECOND} seconds` : "never");

// They are matches, not just names: about three goals each, so about thirty in all
const goals = [...last.values()].flatMap((result) => result.split("-").map(Number)).reduce((sum, n) => sum + n, 0);
check("there are about three goals a match", goals >= 15 && goals <= 45, `${goals} in all`);

// Scenario: Everybody plays once. When all the results are in, then Miles sees eleven, with United's among them
const page = allResults();
const uniteds = page.filter(({ home, away }) => home === UNITED[0] && away === UNITED[1]);
check("there are eleven results", page.length === 11, `${page.length} seen`);
check("United's is among them, as he saw it finish", uniteds.length === 1 && uniteds[0].score === score, uniteds[0]?.score);

// And each of the 22 clubs is in exactly one of them
const clubs = page.flatMap(({ home, away }) => [home, away]);
const wrong = [...UNITED, ...OTHERS.flat()].filter((club) => clubs.filter((seen) => seen === club).length !== 1);
check("every club has played once", clubs.length === 22 && wrong.length === 0, wrong.join(", "));

// And they are in alphabetical order by home team, with United's in its place
const homes = page.map(({ home }) => home);
const inOrder = [UNITED, ...OTHERS].map(([home]) => home).sort();
check("they are in order of home team", homes.join() === inOrder.join(), homes.join(", "));

finish(session);
