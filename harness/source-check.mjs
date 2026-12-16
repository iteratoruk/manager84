// Outside the seal. Everything in src/ is what the machine's own LIST prints.
import { readdirSync, readFileSync } from "node:fs";
import { check, finish } from "./bench.mjs";
import { listBack } from "./listing.mjs";

const src = new URL("../src/", import.meta.url);
for (const name of readdirSync(src).filter((file) => file.endsWith(".bas"))) {
    const source = readFileSync(new URL(name, src), "ascii");
    const { listing, bytes } = await listBack(source);
    check(`${name} is the machine's listing`, listing === source, `${bytes} bytes`);
}
finish();
