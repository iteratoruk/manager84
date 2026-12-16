// Outside the seal. Types a program in and takes down what the machine's own LIST prints.
import { newMachine, switchOn, type, typeIn } from "./bench.mjs";

const WRCHV = 0x20e;

export async function listBack(source) {
    const session = await newMachine();
    await switchOn(session);
    await typeIn(session, source);
    const bytes = Number(/\n *(\d+)/.exec(await type(session, "PRINT;TOP-PAGE"))[1]);

    // Listens where every printed character passes, because the screen would break long lines at 40.
    const [low, high] = session.readMemory(WRCHV, 2);
    let printed = "";
    const stopListening = session.onExecute((pc) => {
        if (pc === (high << 8) + low) printed += String.fromCharCode(session.registers().a);
    });
    await type(session, "LIST");
    stopListening();
    session.destroy();

    const lines = printed.replaceAll("\r", "").split("\n").filter((line) => /^ *\d/.test(line));
    const typed = source.split("\n").filter(Boolean).length;
    if (lines.length !== typed) throw new Error(`typed ${typed} lines but the machine lists ${lines.length}`);
    return { listing: lines.join("\n") + "\n", bytes };
}
