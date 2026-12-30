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

/**
 * Writes the ESM main entry point with `export { … } from "…"` statements only.
 * Rolldown splits each of them into an `import` and an `export`, and then Turbopack
 * keeps the whole file, together with the holidays of every country.
 * @returns {import("rolldown").Plugin}
 */
const pureReexports = () => ({
  name: "pure-reexports",
  renderChunk(code, chunk) {
    if (chunk.fileName !== "index.mjs") return null;

    const { body } = this.parse(code);
    const imports = body.filter((node) => node.type === "ImportDeclaration");
    const others = body.filter((node) => node.type !== "ImportDeclaration");

    const onlyReexports = others.every(
      (node) =>
        node.type === "ExportNamedDeclaration" &&
        !node.declaration &&
        node.specifiers.every((s) => s.local.name === s.exported.name)
    );
    if (!onlyReexports) {
      this.error("src/index.js must only contain re-exports");
    }

    return imports
      .map(({ start, end }) =>
        code.slice(start, end).replace(/^import/, "export")
      )
      .join("\n");
  },
});

export default defineConfig([
  {
    input,
    output: { ...output, format: "esm", entryFileNames: "[name].mjs" },
    external: ["luxon"],
    plugins: [pureReexports()],
  },
  {
    input,
    output: { ...output, format: "cjs", entryFileNames: "[name].cjs" },
    external: ["luxon"],
  },
]);
