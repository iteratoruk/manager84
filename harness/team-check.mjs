// Outside the seal. Scenarios: Picking the team. The marks. Eleven, no more and no fewer. The scorers.
import { check, finish, newMachine, press, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, GOALKEEPER, MARKS, SQUAD, fillDataBlock, find, look, picture, screen, team, typeProgram } from "./scoreboard.mjs";

const SECOND = 50 * FRAME;

const session = await newMachine();
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);

// Given it is a Saturday with a match to play, when Miles comes to pick the team
await session.type("RUN");
await session.runFor(2 * SECOND);
await press(session, "Space");
await session.runFor(2 * SECOND);

// Then the page has a red heading, like the others
const heading = find(picture(session), "PICK THE TEAM");
check("the page has a red heading in tall letters", heading?.paper === "red" && heading.tall === true);

// And he sees United's seventeen players, with Bailey already in goal
const names = (players) => players.map(({ name }) => name).join(", ");
const picked = () => names(team(session).filter((player) => player.picked));
const count = () => Number(/\b(\d+) PICKED\b/.exec(screen(session).join("\n"))?.[1]);
const squad = team(session);
check("he sees United's seventeen players", names(squad) === SQUAD.join(", "), `${squad.length} seen`);
check("Bailey is in, and nobody else yet", squad.length === SQUAD.length && picked() === GOALKEEPER, picked());

// Scenario: The marks. Then he sees each player's mark beside his name
const wrong = SQUAD.filter((name) => squad.find((player) => player.name === name)?.mark !== MARKS[name]);
check("each player's mark is beside his name", wrong.length === 0, wrong.length ? `not ${wrong.join(", ")}` : "");

// And he can put any other player in or take him out with one key
const outfield = squad.filter(({ name }) => name !== GOALKEEPER);
const keys = new Set(outfield.map(({ key }) => key).filter(Boolean));
check("every other player has a key of his own", outfield.length === 16 && keys.size === 16, [...keys].join(""));
check("Bailey has no key", squad.some(({ name, key }) => name === GOALKEEPER && key === undefined));

// He puts them all in, one by one, and then takes them all out again. Only the player whose key it is may change.
const inNow = new Set([GOALKEEPER]);
const mistakes = { in: [], out: [], count: [] };
if (count() !== inNow.size) mistakes.count.push("at the start");
for (const way of ["in", "out"]) {
    for (const { name, key } of outfield) {
        if (key) await press(session, `Key${key}`);
        await session.runFor(SECOND / 2);
        if (way === "in") inNow.add(name);
        else inNow.delete(name);
        const seen = new Set(picked().split(", "));
        if (seen.size !== inNow.size || ![...inNow].every((player) => seen.has(player))) mistakes[way].push(name);
        if (count() !== inNow.size) mistakes.count.push(name);
    }
}
const all = outfield.length === 16;
check("his key puts a player in, and nobody else", all && mistakes.in.length === 0, mistakes.in.join(", "));
check("his key takes him out again", all && mistakes.out.length === 0, mistakes.out.join(", "));

// And he can always see who is in and how many he has picked
check("the screen always says how many he has picked", all && mistakes.count.length === 0, all ? mistakes.count.join(", ") : "");

// Scenario: Eleven, no more and no fewer. Given Miles has not picked exactly eleven players
const kickedOff = () => screen(session).some((line) => line.includes("MINUTE"));
const change = async (players) => {
    for (const { key } of players) if (key) await press(session, `Key${key}`);
    await session.runFor(SECOND / 2);
};

// When he presses SPACE, then the match does not kick off, and he is still picking the same players
async function refused(number) {
    const before = picked();
    await press(session, "Space");
    await session.runFor(2 * SECOND);
    const still = all && !kickedOff() && count() === number && picked() === before;
    check(`${number} will not kick off`, still, kickedOff() ? "it did" : `${count()} picked`);
}
await refused(1);
await change(outfield.slice(0, 9));
await refused(10);
await change(outfield.slice(9, 11));
await refused(12);

// But eleven will
await change(outfield.slice(10, 11));
const eleven = count() === 11 && !kickedOff();
await press(session, "Space");
await session.runFor(2 * SECOND);
check("eleven will", eleven && kickedOff());

// Scenario: The scorers. Given Miles has picked his eleven: three defenders, four in midfield and three forwards
const MATCHES = 12;
const ELEVEN = [
    ...[GOALKEEPER, "ALBISTON", "MORAN", "HOGG"],
    ...["MOSES", "ROBSON", "STRACHAN", "OLSEN"],
    ...["STAPLETON", "WHITESIDE", "HUGHES"],
];
await press(session, "Escape");
await session.runFor(SECOND);
await type(session, "CLS");
await session.type("RUN");
await session.runFor(2 * SECOND);
await press(session, "Space");
await session.runFor(2 * SECOND);
await change(team(session).filter(({ name }) => ELEVEN.includes(name)));
check("he has picked his eleven", picked() === ELEVEN.join(", "), picked());

// When United score. They play a club that never does, and Martin makes them score about five a match
await press(session, "Escape");
await session.runFor(SECOND);
await type(session, "X=RND(-42)");
const CLUBS = ["MAN UTD", "WATFORD"];
const goals = [];
for (let match = 0; match < MATCHES; match++) {
    await session.type('PROCmatch("MAN UTD     ",90,"WATFORD     ",-40)');
    await session.runFor(SECOND);
    for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !look(session, CLUBS)?.over; frame++) await session.runFor(FRAME);
    await session.runFor(SECOND);
    goals.push(...(look(session, CLUBS)?.goals ?? []));
}

// Then the goal has a player's name on it instead of MAN UTD
const scorers = goals.map(({ scorer }) => scorer);
const by = (names) => scorers.filter((scorer) => names.includes(scorer)).length;
const named = scorers.length >= 40 && scorers.every((scorer) => SQUAD.includes(scorer));
const tally = [...new Set(scorers)].map((scorer) => `${scorer} ${by([scorer])}`).join(", ");
check("every goal has a player's name on it", named, tally);

// And he is one of the eleven, and never Bailey
check("he is one of the eleven", named && scorers.every((scorer) => ELEVEN.includes(scorer)));
check("he is never Bailey", named && by([GOALKEEPER]) === 0);

// Forwards score most often, then midfield, then defenders, man for man
const [defender, midfielder, forward] = [ELEVEN.slice(1, 4), ELEVEN.slice(4, 8), ELEVEN.slice(8)].map((men) => by(men) / men.length);
const each = [forward, midfielder, defender].map((share) => share.toFixed(1)).join(", ");
check("forwards score most, then midfield, then defenders", named && forward > midfielder && midfielder > defender, `${each} goals each`);

finish(session);
