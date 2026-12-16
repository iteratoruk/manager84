// Outside the seal. Replaces a program file with the machine's own listing of it: node harness/list.mjs src/match.bas
import { readFileSync, writeFileSync } from "node:fs";
import { listBack } from "./listing.mjs";

const file = process.argv[2];
const { listing, bytes } = await listBack(readFileSync(file, "ascii"));
writeFileSync(file, listing);
console.log(`${file}: ${bytes} bytes`);
