// Outside the seal. Scenarios: A better team scores more. The other clubs are as they were.
import { check, finish, newMachine, switchOn, type } from "./bench.mjs";
import { FRAME, fillDataBlock, screen, typeProgram, typeTeam } from "./scoreboard.mjs";

const SECOND = 50 * FRAME;
const MATCHES = 40;

const session = await newMachine();
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);
await typeTeam(session);
await type(session, "S%=0");

// Martin plays a fixture many times over without the clock, always from the same seed. Gives back each club's goals.
async function play(fixture) {
    await type(session, "CLS");
    await type(session, "X=RND(-42):U%=0:Z%=0");
    const minutes = "FOR M%=1 TO 90:A%=A%-FNscored(H%):B%=B%-FNscored(V%):NEXT";
    await session.type(`FOR G%=1 TO ${MATCHES}:${fixture}:PROCkickoff:${minutes}:U%=U%+A%:Z%=Z%+B%:NEXT:PRINT"GOALS ";U%;" ";Z%`);
    const goals = () => /^GOALS (\d+) (\d+)/m.exec(screen(session).join("\n"));
    for (let seconds = 0; seconds < 4 * MATCHES && !goals(); seconds++) await session.runFor(SECOND);
    return goals()?.slice(1).map(Number) ?? [NaN, NaN];
}

// He gives the eleven who are playing one mark, and the six who are left out another
const mark = (playing, leftOut) => type(session, `FOR I%=0 TO 16:I%?(HIMEM+436)=${leftOut}+${playing - leftOut}*I%?(HIMEM+419):NEXT`);
const same = (one, other) => one.join() === other.join();
const scores = (one, other) => `${one.join("-")} and ${other.join("-")}`;

// Given two elevens, one of much better players than the other, when each plays the same club over many matches
await mark(9, 1);
const better = await play("PROCfixture(0)");
await mark(1, 9);
const worse = await play("PROCfixture(0)");

// Then the better eleven scores more goals, and lets in fewer
check("the better eleven scores more goals", better[0] > worse[0], `${better[0]} and ${worse[0]} in ${MATCHES} matches`);
check("it lets in fewer", better[1] < worse[1], `${better[1]} and ${worse[1]}`);

// United are the average of the eleven, plus one point: eleven 8s play Watford, who are a 6, just as a 9 does
await mark(8, 1);
const eights = await play("PROCfixture(0)");
const nine = await play("H%=9:V%=6");
check("eleven 8s make United a 9", same(eights, nine), scores(eights, nine));
await mark(4, 9);
const fours = await play("PROCfixture(0)");
const five = await play("H%=5:V%=6");
check("eleven 4s make them a 5", same(fours, five), scores(fours, five));

// Scenario: The other clubs are as they were. Arsenal are a 6 and Chelsea are a 5
const arsenal = await play("PROCfixture(1)");
const six = await play("H%=6:V%=5");
check("a match without United is as it was", same(arsenal, six), scores(arsenal, six));

finish(session);
