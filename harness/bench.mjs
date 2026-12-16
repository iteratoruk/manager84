// Outside the seal. What every check needs: the cassette machine, a way to type at it, and a tally of failures.
import { MachineSession } from "../tools/jsbeeb/src/machine-session.js";

export async function newMachine() {
    const session = new MachineSession("B-DFS1.2");
    await session.initialise();
    return session;
}

export async function type(session, line) {
    await session.type(line);
    return (await session.runUntilPrompt()).screenText;
}

// One key down and up again, with no RETURN after it.
export async function press(session, key) {
    session.keyDown(key);
    await session.runFor(200000);
    session.keyUp(key);
    await session.runFor(200000);
}

export async function typeIn(session, program) {
    for (const line of program.split("\n").filter(Boolean)) await type(session, line);
}

// Boots, then performs the boot ritual that makes the disc machine a cassette machine.
export async function switchOn(session) {
    await session.boot(10);
    session.drainOutput();
    for (const line of ["*TAPE", "PAGE=&E00", "NEW"]) await type(session, line);
}

const failures = [];
export function check(name, ok, detail) {
    console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  (" + detail + ")" : ""}`);
    if (!ok) failures.push(name);
}

export function finish(session) {
    session?.destroy();
    if (failures.length) {
        console.error(`${failures.length} check(s) failed`);
        process.exit(1);
    }
}
