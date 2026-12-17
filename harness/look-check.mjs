// Outside the seal. The look of a United programme. Scenarios: The cover. The match. The results and the table.
import { check, finish, newMachine, press, switchOn, type } from "./bench.mjs";
import { FRAME, FRAMES_IN_A_MINUTE, KICK_OFF, LOAD, fillDataBlock, find, look, picture, playToResults, typeProgram } from "./scoreboard.mjs";

const SECOND = 50 * FRAME;

const session = await newMachine();
await switchOn(session);
await fillDataBlock(session);
await typeProgram(session);

// A line is red if its paper is red all the way across, but for the two spaces that it takes to turn it red
const isRed = (line) => line.slice(2).every(({ paper }) => paper === "red");
const describe = (seen) => (seen ? `${seen.ink ?? "two colours"} on ${seen.paper}${seen.tall ? ", tall" : ""}` : "not there");

// When Miles starts the game
await session.type("RUN");
await session.runFor(2 * SECOND);
const cover = picture(session);

// Then he sees a red cover with the title in tall letters
const redLines = cover.findIndex((line) => !isRed(line));
check("the top half of the screen is a red cover", redLines >= 12, `${redLines} red lines`);
for (const title of ["FIRST DIVISION", "SEASON 1984-85"]) {
    const seen = find(cover, title);
    check(`${title} is in tall letters on it`, seen?.paper === "red" && seen.tall === true, describe(seen));
}
const ground = find(cover, "Old Trafford, 3 o'clock");
check("so is where and when the match is", ground?.paper === "red", describe(ground));

// And under it which keys kick off and load a season
for (const prompt of [KICK_OFF, LOAD]) {
    const seen = find(cover, prompt);
    check(`${prompt} is under it`, seen?.paper === "black" && seen.row > redLines, describe(seen));
}

// Scenario: The match. Given Miles is watching a match. United are away, and both clubs score
const CLUBS = ["WATFORD", "MAN UTD"];
await press(session, "Escape");
await session.runFor(SECOND);
await type(session, "X=RND(-42)");
await session.type('PROCmatch("WATFORD     ",6,"MAN UTD     ",9)');
const playing = async (isSo) => {
    for (let frame = 0; frame < FRAMES_IN_A_MINUTE && !isSo(look(session, CLUBS)); frame++) await session.runFor(FRAME);
    await session.runFor(5 * FRAME);
    return picture(session);
};
const onRed = (seen) => seen?.paper === "red" && seen.tall === true;

// Then the clock is in tall letters on a red heading
const halfTime = await playing((match) => match?.minute >= 45);
const clock = find(halfTime, "MINUTE 4");
check("the clock is in tall letters on red", onRed(clock), describe(clock));
check("the red goes right across the top", halfTime.slice(0, 4).every(isRed));
const fullTime = await playing((match) => match?.over);
const whistle = find(fullTime, "FULL TIME");
check("so is FULL TIME", onRed(whistle), describe(whistle));

// And the two clubs and their scores are in tall letters below it
const words = (line) => line.map(({ character }) => character).join("");
const scoreLine = fullTime.findIndex((line) => /WATFORD +\d+ +MAN UTD +\d+/.test(words(line)));
const tall = scoreLine >= 0 && fullTime[scoreLine].every(({ character, tall }) => character === " " || tall);
check("the clubs and their scores are in tall letters below it", tall && scoreLine > 3, scoreLine < 0 ? "not there" : `line ${scoreLine}`);

// And each United goal has a red bar behind it, and the other club's goals do not
const goals = fullTime
    .map((line, row) => ({ line, row, club: /^ *\d+ +([A-Z ]+?) *$/.exec(words(line))?.[1] }))
    .filter(({ club, row }) => CLUBS.includes(club) && row > scoreLine + 1);
const [theirs, uniteds] = CLUBS.map((name) => goals.filter(({ club }) => club === name));
check("both clubs have scored", uniteds.length > 0 && theirs.length > 0, `United ${uniteds.length}, Watford ${theirs.length}`);
check("each United goal has a red bar", uniteds.length > 0 && uniteds.every(({ line }) => isRed(line)));
check("the other club's goals do not", theirs.length > 0 && theirs.every(({ line }) => line.every(({ paper }) => paper === "black")));

// Scenario: The results and the table. Given Miles is looking at the results
await type(session, "CLS");
await session.type("RUN");
await session.runFor(2 * SECOND);
await press(session, "Space");
await playToResults(session);
const page = picture(session);

// Then the page has a red heading that says what it is
const results = find(page, "RESULTS");
check("the results have a red heading in tall letters", onRed(results) && page.slice(0, 4).every(isRed), describe(results));

// And United's line has a red bar behind it, and no other line has
function unitedStandOut(lines, pattern, count) {
    const clubs = lines.filter((line) => pattern.test(words(line)));
    const red = clubs.filter(isRed);
    const plain = clubs.filter((line) => line.every(({ paper }) => paper === "black"));
    return clubs.length === count && red.length === 1 && words(red[0]).includes("MAN UTD") && plain.length === count - 1;
}
check("United's result has the only red bar", unitedStandOut(page, /^ *[A-Z ]+? +\d+ +[A-Z ]+? +\d+ *$/, 11));

// Or at the table
await press(session, "Space");
await session.runFor(8 * SECOND);
const table = picture(session);
const heading = table.find((line) => /LEAGUE TABLE +P +W +D +L +F +A +PTS/.test(words(line)));
check("the table has a red heading that says what it is", heading !== undefined && isRed(heading));
check("United's line has the only red bar", unitedStandOut(table, /^ *\d+ +[A-Z ]+?(?: +\d+){7} *$/, 22));

finish(session);
