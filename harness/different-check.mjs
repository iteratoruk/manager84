// Outside the seal. Scenario: A different Saturday.
import { check, finish, newMachine, press, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, allResults, fillDataBlock, look, screen, typeProgram } from "./scoreboard.mjs";

const UNITED = ["MAN UTD", "WATFORD"];
const SECOND = 50;
const saysPressSpace = (session) => screen(session).some((line) => line.includes("PRESS SPACE TO KICK OFF"));

// Miles switches the Beeb on and plays the opening day. He never chooses the random numbers himself.
async function playOpeningDay(framesBeforeKickOff) {
    const session = await newMachine();
    await switchOn(session);
    await fillDataBlock(session);
    await typeProgram(session);
    await type(session, "CLS");
    await session.type("RUN");

    // The match waits for him to press SPACE
    let waited = true;
    for (let frame = 0; frame < framesBeforeKickOff; frame++) {
        await session.runFor(FRAME);
        if (look(session, UNITED)) waited = false;
    }
    const told = saysPressSpace(session);
    await press(session, "Space");
    await session.runFor(SECOND * FRAME);
    const kickedOff = look(session, UNITED) !== null;
    const cleared = !saysPressSpace(session);

    for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !look(session, UNITED)?.over; frame++) await session.runFor(FRAME);
    await press(session, "Space");
    await session.runFor(15 * SECOND * FRAME);
    const results = allResults(session).map(({ home, away, score }) => `${home} ${score} ${away}`);
    session.destroy();
    return { waited, told, kickedOff, cleared, results };
}

// Given Miles has played the opening day
const first = await playOpeningDay(3 * SECOND);
check("the match waits for him to kick off", first.waited);
check("the screen tells him to press SPACE", first.told);
check("SPACE kicks it off", first.waited && first.kickedOff);
check("the message goes when the match starts", first.told && first.cleared);

// And he has switched the Beeb off and on again, when he plays it again. This time he is a fifth of a second slower.
const second = await playOpeningDay(3 * SECOND + 10);
check("he sees eleven results both times", first.results.length === 11 && second.results.length === 11);

// Then the results are not all the same as last time
const same = first.results.filter((result) => second.results.includes(result));
check("the results are not all the same as last time", same.length < 11, `${same.length} the same`);

finish();
