// Outside the seal. Writes the master tape to a file that jsbeeb can play: node harness/make-tape.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { makeMasterTape } from "./master-tape.mjs";

const folder = new URL("../tmp/", import.meta.url);
const tape = await makeMasterTape();
mkdirSync(folder, { recursive: true });
writeFileSync(new URL("saturday.uef", folder), tape);
console.log(`tmp/saturday.uef: ${tape.length} bytes`);
