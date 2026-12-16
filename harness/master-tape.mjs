// Outside the seal. Martin makes the master tape, from typing the programs in to the last save.
import { newMachine, switchOn, type } from "./bench.mjs";
import { fillDataBlock, typeLoader, typeProgram } from "./scoreboard.mjs";
import { recordTape } from "./tape-recorder.mjs";

// He types the save, presses RECORD and RETURN, and waits for the prompt
async function save(session, command) {
    await type(session, command);
    await type(session, "");
}

export async function makeMasterTape() {
    const session = await newMachine();
    await switchOn(session);
    const cassette = recordTape(session);
    await typeLoader(session);
    await save(session, 'SAVE "LOADER"');
    await type(session, "NEW");
    await fillDataBlock(session);
    await save(session, "*SAVE CLUBS 5C00 +134");
    await typeProgram(session);
    await save(session, 'SAVE "SATURDAY"');
    session.destroy();
    return cassette.uef();
}
