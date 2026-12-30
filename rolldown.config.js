import { readdirSync } from "node:fs";
import { defineConfig } from "rolldown";

const COUNTRIES = "src/holidays/countries";

// Every country is an entry point, so that its file keeps all of its exports and
// can be imported on its own as "business-day-calendar/holidays/<country>".
const input = [
  "src/index.js",
  ...readdirSync(COUNTRIES)
    .filter((file) => file.endsWith(".js"))
    .map((file) => `${COUNTRIES}/${file}`),
];

// One output file per source module: together with "sideEffects": false in
// package.json, it lets bundlers drop the countries that are not imported. In a
// single file they would all be kept, because `holidays` is built at load time.
const output = {
  dir: "dist",
  preserveModules: true,
  preserveModulesRoot: "src",
};

export default defineConfig([
  {
    input,
    output: { ...output, format: "esm", entryFileNames: "[name].mjs" },
    external: ["luxon"],
  },
  {
    input,
    output: { ...output, format: "cjs", entryFileNames: "[name].cjs" },
    external: ["luxon"],
  },
]);
