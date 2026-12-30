import { describe, it, expect } from "vitest";
import { DateTime } from "luxon";
import * as es from "../../src/holidays/countries/es.js";
import { REGIONAL_CALENDARS } from "../../src/holidays/countries/es-calendars.js";
import { listHolidays } from "../../src/holidays/index.js";

// Easter Sunday 2026 is on April 5. Sources: the calendarios laborales published in the
// BOE (BOE-A-2025-21667 for 2026, BOE-A-2026-21254 for 2027). A national holiday falling on
// a Sunday keeps its own date in every set; the Monday observed instead is a regional extra.
const NATIONAL_2026 = [
  { name: "Año Nuevo", month: 1, day: 1 },
  { name: "Epifanía del Señor", month: 1, day: 6 },
  { name: "Viernes Santo", month: 4, day: 3 },
  { name: "Fiesta del Trabajo", month: 5, day: 1 },
  { name: "Asunción de la Virgen", month: 8, day: 15 },
  { name: "Fiesta Nacional de España", month: 10, day: 12 },
  { name: "Todos los Santos", month: 11, day: 1 },
  { name: "Día de la Constitución Española", month: 12, day: 6 },
  { name: "Inmaculada Concepción", month: 12, day: 8 },
  { name: "Navidad", month: 12, day: 25 },
];

const REGIONS = [
  "AN",
  "AR",
  "AS",
  "CB",
  "CE",
  "CL",
  "CM",
  "CN",
  "CT",
  "EX",
  "GA",
  "IB",
  "MC",
  "MD",
  "ML",
  "NC",
  "PV",
  "RI",
  "VC",
];

describe("Spanish Holidays", () => {
  it("should list the 2026 nationwide holidays", () => {
    expect(listHolidays(es.getHolidays(), 2026)).toEqual(NATIONAL_2026);
  });

  it("should list the 2026 holidays of Cataluña", () => {
    expect(listHolidays(es.getRegionalHolidays().CT, 2026)).toEqual([
      { name: "Año Nuevo", month: 1, day: 1 },
      { name: "Epifanía del Señor", month: 1, day: 6 },
      { name: "Viernes Santo", month: 4, day: 3 },
      { name: "Lunes de Pascua", month: 4, day: 6 },
      { name: "Fiesta del Trabajo", month: 5, day: 1 },
      { name: "San Juan", month: 6, day: 24 },
      { name: "Asunción de la Virgen", month: 8, day: 15 },
      { name: "Fiesta Nacional de Cataluña", month: 9, day: 11 },
      { name: "Fiesta Nacional de España", month: 10, day: 12 },
      { name: "Todos los Santos", month: 11, day: 1 },
      { name: "Día de la Constitución Española", month: 12, day: 6 },
      { name: "Inmaculada Concepción", month: 12, day: 8 },
      { name: "Navidad", month: 12, day: 25 },
      { name: "San Esteban", month: 12, day: 26 },
    ]);
  });

  it("should list the 2026 holidays of Galicia", () => {
    expect(listHolidays(es.getRegionalHolidays().GA, 2026)).toEqual([
      { name: "Año Nuevo", month: 1, day: 1 },
      { name: "Epifanía del Señor", month: 1, day: 6 },
      { name: "San José", month: 3, day: 19 },
      { name: "Jueves Santo", month: 4, day: 2 },
      { name: "Viernes Santo", month: 4, day: 3 },
      { name: "Fiesta del Trabajo", month: 5, day: 1 },
      { name: "San Juan", month: 6, day: 24 },
      { name: "Día Nacional de Galicia", month: 7, day: 25 },
      { name: "Asunción de la Virgen", month: 8, day: 15 },
      { name: "Fiesta Nacional de España", month: 10, day: 12 },
      { name: "Todos los Santos", month: 11, day: 1 },
      { name: "Día de la Constitución Española", month: 12, day: 6 },
      { name: "Inmaculada Concepción", month: 12, day: 8 },
      { name: "Navidad", month: 12, day: 25 },
    ]);
  });

  it("should expose every autonomous community and autonomous city", () => {
    expect(Object.keys(es.getRegionalHolidays()).sort()).toEqual(REGIONS);
  });

  it("should include the nationwide holidays in every regional set", () => {
    const regional = es.getRegionalHolidays();
    for (const region of REGIONS) {
      expect(listHolidays(regional[region], 2026)).toEqual(
        expect.arrayContaining(NATIONAL_2026)
      );
    }
  });

  /** Regional holidays of every territory, as "month-day name" */
  const extras = (year) => {
    const regional = es.getRegionalHolidays();
    const format = (h) => `${h.month}-${h.day} ${h.name}`;
    const national = listHolidays(es.getHolidays(), year).map(format);
    return Object.fromEntries(
      REGIONS.map((region) => [
        region,
        listHolidays(regional[region], year)
          .map(format)
          .filter((h) => !national.includes(h)),
      ])
    );
  };

  it("should follow the BOE calendar of 2027 in every territory", () => {
    const HOLY_THURSDAY = "3-25 Jueves Santo";
    const EASTER_MONDAY = "3-29 Lunes de Pascua";
    const SAINT_JOSEPH = "3-19 San José";
    // August 15, 2027 is a Sunday
    const ASSUMPTION = "8-16 Asunción de la Virgen";
    expect(extras(2027)).toEqual({
      // February 28, 2027 is a Sunday
      AN: ["3-1 Día de Andalucía", HOLY_THURSDAY, ASSUMPTION],
      AR: [HOLY_THURSDAY, "4-23 San Jorge / Día de Aragón", ASSUMPTION],
      AS: [HOLY_THURSDAY, ASSUMPTION, "9-8 Día de Asturias"],
      CB: [
        HOLY_THURSDAY,
        "7-28 Día de las Instituciones de Cantabria",
        "9-15 La Bien Aparecida",
      ],
      CE: [
        HOLY_THURSDAY,
        "5-17 Fiesta del Sacrificio (Eid al-Adha)",
        "8-5 Nuestra Señora de África",
      ],
      CL: [HOLY_THURSDAY, "4-23 Fiesta de Castilla y León", ASSUMPTION],
      CM: [
        HOLY_THURSDAY,
        "5-27 Corpus Christi",
        "5-31 Día de Castilla-La Mancha",
      ],
      CN: [HOLY_THURSDAY, ASSUMPTION],
      CT: [EASTER_MONDAY, "6-24 San Juan", "9-11 Fiesta Nacional de Cataluña"],
      EX: [
        HOLY_THURSDAY,
        "9-8 Día de Extremadura",
        "10-11 Asunción de la Virgen",
      ],
      GA: [SAINT_JOSEPH, HOLY_THURSDAY, "5-17 Día de las Letras Gallegas"],
      IB: ["3-1 Día de les Illes Balears", HOLY_THURSDAY, EASTER_MONDAY],
      MC: [SAINT_JOSEPH, HOLY_THURSDAY, "6-9 Día de la Región de Murcia"],
      MD: [SAINT_JOSEPH, HOLY_THURSDAY, ASSUMPTION],
      ML: [
        "3-10 Fiesta del Eid al-Fitr",
        HOLY_THURSDAY,
        "5-17 Fiesta del Sacrificio (Eid al-Adha)",
      ],
      NC: [SAINT_JOSEPH, HOLY_THURSDAY, EASTER_MONDAY],
      PV: [
        HOLY_THURSDAY,
        EASTER_MONDAY,
        "10-7 Aniversario del Primer Gobierno Vasco",
      ],
      RI: [HOLY_THURSDAY, EASTER_MONDAY, "6-9 Día de La Rioja"],
      VC: [SAINT_JOSEPH, EASTER_MONDAY, "10-9 Día de la Comunitat Valenciana"],
    });
  });

  it("should observe on Monday the national holidays moved from a Sunday", () => {
    // November 1 and December 6, 2026 are Sundays
    const { MD, CT } = extras(2026);
    expect(MD).toContain("11-2 Todos los Santos");
    expect(MD).toContain("12-7 Día de la Constitución Española");
    expect(CT).not.toContain("11-2 Todos los Santos");
    expect(CT).not.toContain("12-7 Día de la Constitución Española");
  });

  it("should fall back to the stable rules when no BOE calendar is available", () => {
    // Easter Sunday 2035 is on March 25
    const { AN, CE, MC, VC } = extras(2035);
    expect(AN).toEqual(["2-28 Día de Andalucía", "3-22 Jueves Santo"]);
    expect(CE).toEqual(["3-22 Jueves Santo", "8-5 Nuestra Señora de África"]);
    expect(MC).toEqual([
      "3-19 San José",
      "3-22 Jueves Santo",
      "6-9 Día de la Región de Murcia",
    ]);
    expect(VC).toEqual([
      "3-19 San José",
      "3-26 Lunes de Pascua",
      "10-9 Día de la Comunitat Valenciana",
    ]);
  });

  it("should only contain valid dates and region codes in the BOE calendars", () => {
    for (const [year, entries] of Object.entries(REGIONAL_CALENDARS)) {
      for (const [name, month, day, regions] of entries) {
        const date = DateTime.utc(Number(year), month, day);
        expect(date.isValid, `${year} ${name}`).toBe(true);
        expect(date.weekday, `${year} ${name}`).not.toBe(7);
        for (const region of regions.split(" ")) {
          expect(REGIONS, `${year} ${name}`).toContain(region);
        }
      }
    }
  });

  it("should compute the Easter-based holidays from Easter Sunday", () => {
    // Easter Sunday 2025 is on April 20
    expect(es.isHolyThursday(DateTime.fromISO("2025-04-17"))).toBe(true);
    expect(es.isGoodFriday(DateTime.fromISO("2025-04-18"))).toBe(true);
    expect(es.isEasterMonday(DateTime.fromISO("2025-04-21"))).toBe(true);
    expect(es.isCorpusChristi(DateTime.fromISO("2025-06-19"))).toBe(true);
    expect(es.isHolyThursday(DateTime.fromISO("2025-04-18"))).toBe(false);
  });
});
