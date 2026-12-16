// Outside the seal. Scenario: The better club usually wins, but not always.
// Ten Beebs play side by side, because 100 matches on one take over an hour of its time.
import { once } from "node:events";
import { Worker } from "node:worker_threads";
import { check, finish } from "./bench.mjs";

const SEEDS = [42, 1963, 1968, 1977, 1983];
const TIMES = 10;

async function play(seed, home, away) {
    const beeb = new Worker(new URL("./one-beeb.mjs", import.meta.url), {
        workerData: { seed, times: TIMES, home, away },
        stdout: true,
    });
    const [scores] = await once(beeb, "message");
    return scores;
}

// Given a club rated 9 and a club rated 5
const nine = { name: "MANCHESTER UNITED", rating: 9 };
const five = { name: "CHELSEA", rating: 5 };

// When they play each other 100 times, half of them at each ground
// Each seed is used at both grounds, so if ratings counted for nothing the clubs would finish level.
const results = (
    await Promise.all(
        SEEDS.flatMap((seed) => [
            play(seed, nine, five),
            play(seed, five, nine).then((scores) => scores.map(([home, away]) => [away, home])),
        ]),
    )
).flat();
const wins = results.filter(([strong, weak]) => strong > weak).length;
const upsets = results.filter(([strong, weak]) => strong < weak).length;
check("they play 100 times", results.length === 100, `${results.length} played`);

// Then the club rated 9 wins more often than the club rated 5
check("the club rated 9 wins more often", wins > upsets, `won ${wins}, drew ${results.length - wins - upsets}, lost ${upsets}`);

// And the club rated 5 wins at least once
check("the club rated 5 wins at least once", upsets > 0);

finish();
