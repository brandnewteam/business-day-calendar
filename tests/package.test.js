import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";
import { rolldown } from "rolldown";

// These tests load the built package by its own name, so that they go through the
// "exports" of package.json exactly like a consumer does. They need `npm run build`.
const ROOT = resolve(import.meta.dirname, "..");

const countries = readdirSync(join(ROOT, "src/holidays/countries"))
  .map((file) => file.replace(/\.js$/, ""))
  .filter((name) => name !== "es-calendars");

/**
 * Runs a script in a separate Node process and returns the JSON it prints.
 * @param {"module" | "commonjs"} inputType
 * @param {string} code
 */
const runNode = (inputType, code) =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [`--input-type=${inputType}`, "--eval", code],
      { cwd: ROOT, encoding: "utf8" }
    )
  );

// Lists the countries whose own module does not return the matchers of
// `holidays.XX.all`. `getHolidays` of Greece needs an argument to return them all.
const listMismatches = `(holidays, modules) =>
  Object.keys(modules).filter((country) => {
    const expected = holidays[country.toUpperCase()].all;
    const actual = modules[country].getHolidays(...(country === "gr" ? [true] : []));
    return actual.length !== expected.length || actual.some((m, i) => m !== expected[i]);
  })`;

/** Bundles the code of a consumer the way a web app would and returns the chunk. */
const bundle = async (code) => {
  const entry = join(ROOT, "consumer.js");
  const build = await rolldown({
    input: entry,
    external: ["luxon"],
    plugins: [
      {
        name: "virtual-consumer",
        resolveId: (id) => (id === entry ? entry : null),
        load: (id) => (id === entry ? code : null),
      },
    ],
  });
  const { output } = await build.generate({ format: "esm" });
  await build.close();
  return output[0];
};

/** Lists the countries that have any code in a bundled chunk. */
const listBundledCountries = ({ modules }) =>
  Object.keys(modules)
    .filter((id) => dirname(id) === join(ROOT, "dist/holidays/countries"))
    .filter((id) => modules[id].renderedLength > 0)
    .map((id) => basename(id, ".mjs"))
    .sort();

describe("Built package", () => {
  beforeAll(() => {
    if (!existsSync(join(ROOT, "dist/index.mjs"))) {
      throw new Error("dist is missing: run `npm run build` first");
    }
  });

  it("should expose every country to ESM", () => {
    const mismatches = runNode(
      "module",
      `import { holidays } from "business-day-calendar";
      const modules = {};
      for (const country of ${JSON.stringify(countries)}) {
        modules[country] = await import("business-day-calendar/holidays/" + country);
      }
      console.log(JSON.stringify((${listMismatches})(holidays, modules)));`
    );

    expect(mismatches).toEqual([]);
  });

  it("should expose every country to CommonJS", () => {
    const mismatches = runNode(
      "commonjs",
      `const { holidays } = require("business-day-calendar");
      const modules = {};
      for (const country of ${JSON.stringify(countries)}) {
        modules[country] = require("business-day-calendar/holidays/" + country);
      }
      console.log(JSON.stringify((${listMismatches})(holidays, modules)));`
    );

    expect(mismatches).toEqual([]);
  });

  it("should compile in a TypeScript client", () => {
    const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
    const { stdout, status } = spawnSync(
      process.execPath,
      [tsc, "--project", join(ROOT, "tests/types")],
      { cwd: ROOT, encoding: "utf8" }
    );

    expect(stdout).toBe("");
    expect(status).toBe(0);
  }, 30_000);

  it("should keep the data of the Spanish calendars private", () => {
    const errorCode = runNode(
      "module",
      `const errorCode = await import("business-day-calendar/holidays/es-calendars")
        .then(() => null, (error) => error.code);
      console.log(JSON.stringify(errorCode));`
    );

    expect(errorCode).toBe("ERR_PACKAGE_PATH_NOT_EXPORTED");
  });

  it("should bundle only the imported countries", async () => {
    const { code } = await bundle(`
      import { createBusinessCalendar } from "business-day-calendar";
      import { getHolidays } from "business-day-calendar/holidays/it";
      export const calendar = createBusinessCalendar({ holidayMatchers: getHolidays() });
    `);

    expect(code).toContain("San Francesco d'Assisi");
    expect(code).not.toContain("Neujahr");
    expect(code).not.toContain("Thanksgiving Day");
  });

  it("should bundle only the combined countries", async () => {
    const chunk = await bundle(`
      import { createBusinessCalendar, combineHolidays } from "business-day-calendar";
      import { getHolidays as getItalianHolidays } from "business-day-calendar/holidays/it";
      import { getHolidays as getSammarineseHolidays } from "business-day-calendar/holidays/sm";
      export const calendar = createBusinessCalendar({
        holidayMatchers: combineHolidays(getItalianHolidays(), getSammarineseHolidays()),
      });
    `);

    expect(listBundledCountries(chunk)).toEqual(["it", "sm"]);
  });

  it("should bundle every country with the holidays object", async () => {
    const chunk = await bundle(`
      import { holidays } from "business-day-calendar";
      export const matchers = holidays.IT.all;
    `);

    expect(listBundledCountries(chunk)).toEqual(
      [...countries, "es-calendars"].sort()
    );
  });

  // Rolldown drops the unused countries even when this file has more than that, but
  // Turbopack does not: this is the only check that covers it.
  it("should have nothing but re-exports in the main entry point", () => {
    const statements = readFileSync(join(ROOT, "dist/index.mjs"), "utf8")
      .trim()
      .split("\n");

    for (const statement of statements) {
      expect(statement).toMatch(/^export \{ [^{}]+ \} from "\.\/[^"]+";$/);
    }
  });

  it("should not bundle any country with the calendar alone", async () => {
    const { code } = await bundle(`
      import { createBusinessCalendar } from "business-day-calendar";
      export const calendar = createBusinessCalendar();
    `);

    expect(code).toContain("BusinessDateTime");
    expect(code).not.toContain("San Francesco d'Assisi");
    expect(code).not.toContain("Neujahr");
  });
});
