// Outside the seal. Scenario: Picking the team.
import { check, finish, newMachine, press, switchOn } from "./bench.mjs";
import { FRAME, GOALKEEPER, fillDataBlock, find, picture, screen, team, typeProgram } from "./scoreboard.mjs";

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

// And he sees United's sixteen players, with Bailey already in goal
const names = (players) => players.map(({ name }) => name).join(", ");
const picked = () => names(team(session).filter((player) => player.picked));
const count = () => Number(/\b(\d+) PICKED\b/.exec(screen(session).join("\n"))?.[1]);
const squad = team(session);
check("he sees United's sixteen players", squad.length === 16 && new Set(squad.map(({ name }) => name)).size === 16, `${squad.length} seen`);
check("Bailey is in, and nobody else yet", squad.length === 16 && picked() === GOALKEEPER, picked());

// And he can put any other player in or take him out with one key
const outfield = squad.filter(({ name }) => name !== GOALKEEPER);
const keys = new Set(outfield.map(({ key }) => key).filter(Boolean));
check("every other player has a key of his own", outfield.length === 15 && keys.size === 15, [...keys].join(""));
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
const all = outfield.length === 15;
check("his key puts a player in, and nobody else", all && mistakes.in.length === 0, mistakes.in.join(", "));
check("his key takes him out again", all && mistakes.out.length === 0, mistakes.out.join(", "));

// And he can always see who is in and how many he has picked
check("the screen always says how many he has picked", all && mistakes.count.length === 0, all ? mistakes.count.join(", ") : "");

finish(session);
