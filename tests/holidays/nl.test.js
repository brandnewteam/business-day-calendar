import { describe, it, expect } from "vitest";
import * as nl from "../../src/holidays/countries/nl.js";
import { holidays, listHolidays } from "../../src/holidays/index.js";

describe("Dutch Holidays", () => {
  it("should list the 2026 national holidays", () => {
    expect(listHolidays(nl.getHolidays(), 2026)).toEqual([
      { name: "Nieuwjaarsdag", month: 1, day: 1 },
      { name: "Eerste Paasdag", month: 4, day: 5 },
      { name: "Tweede Paasdag", month: 4, day: 6 },
      { name: "Koningsdag", month: 4, day: 27 },
      { name: "Hemelvaartsdag", month: 5, day: 14 },
      { name: "Eerste Pinksterdag", month: 5, day: 24 },
      { name: "Tweede Pinksterdag", month: 5, day: 25 },
      { name: "Eerste Kerstdag", month: 12, day: 25 },
      { name: "Tweede Kerstdag", month: 12, day: 26 },
    ]);
  });

  it("should not include Goede Vrijdag or Bevrijdingsdag in the default set", () => {
    const names = listHolidays(nl.getHolidays(), 2026).map((h) => h.name);
    expect(names).not.toContain("Goede Vrijdag");
    expect(names).not.toContain("Bevrijdingsdag");
  });

  it("should add Goede Vrijdag and Bevrijdingsdag in the official set", () => {
    const all = listHolidays(holidays.NL.all, 2026);
    const official = listHolidays(holidays.NL.official, 2026);
    expect(official).toEqual(expect.arrayContaining(all));
    expect(official).toHaveLength(all.length + 2);
    expect(official).toContainEqual({
      name: "Goede Vrijdag",
      month: 4,
      day: 3,
    });
    expect(official).toContainEqual({
      name: "Bevrijdingsdag",
      month: 5,
      day: 5,
    });
  });

  describe("Caribbean Netherlands", () => {
    // Source: Rijksdienst Caribisch Nederland, officiële feestdagen 2027
    const COMMON_2027 = [
      "1-1 Nieuwjaarsdag",
      "3-26 Goede Vrijdag",
      "3-28 Eerste Paasdag",
      "3-29 Tweede Paasdag",
      "4-27 Koningsdag",
      "5-1 Dag van de Arbeid",
      "5-6 Hemelvaartsdag",
      "5-16 Eerste Pinksterdag",
      "12-25 Eerste Kerstdag",
      "12-26 Tweede Kerstdag",
    ];
    const list = (region, year) =>
      listHolidays(holidays.NL.regions[region], year).map(
        (h) => `${h.month}-${h.day} ${h.name}`
      );

    it.each([
      ["BQ1", ["4-30 Dia di Rincon", "9-6 Dia di Boneiru"]],
      ["BQ2", ["8-2 Carnavalsmaandag", "12-3 Saba Day"]],
      ["BQ3", ["7-1 Emancipatiedag", "11-16 Statia Day"]],
    ])("should list the 2027 holidays of %s", (region, own) => {
      expect(list(region, 2027).sort()).toEqual(
        [...COMMON_2027, ...own].sort()
      );
    });

    it("should move Labour Day to Monday when May 1 is a Sunday", () => {
      // May 1, 2033 is a Sunday
      expect(list("BQ1", 2033)).toContain("5-2 Dag van de Arbeid");
      expect(list("BQ1", 2033)).not.toContain("5-1 Dag van de Arbeid");
    });

    it("should only know the published dates of the Saba Carnival Monday", () => {
      expect(list("BQ2", 2026)).toContain("8-3 Carnavalsmaandag");
      expect(list("BQ2", 2028).join()).not.toContain("Carnavalsmaandag");
    });
  });

  it("should move Koningsdag to Saturday April 26 when April 27 is a Sunday", () => {
    const kingsDay = (year) =>
      listHolidays(nl.getHolidays(), year).find((h) => h.name === "Koningsdag");
    expect(kingsDay(2025)).toEqual({ name: "Koningsdag", month: 4, day: 26 });
    expect(kingsDay(2014)).toEqual({ name: "Koningsdag", month: 4, day: 26 });
    expect(kingsDay(2024)).toEqual({ name: "Koningsdag", month: 4, day: 27 });
  });

  it("should use Koninginnedag (April 30) before 2014", () => {
    const names2013 = listHolidays(nl.getHolidays(), 2013).map((h) => h.name);
    expect(names2013).not.toContain("Koningsdag");
    expect(listHolidays(nl.getHolidays(), 2013)).toContainEqual({
      name: "Koninginnedag",
      month: 4,
      day: 30,
    });
    expect(
      listHolidays(nl.getHolidays(), 2014).map((h) => h.name)
    ).not.toContain("Koninginnedag");
  });

  it("should move Koninginnedag to Saturday April 29 when April 30 is a Sunday", () => {
    for (const year of [1989, 1995, 2000, 2006]) {
      expect(listHolidays(nl.getHolidays(), year)).toContainEqual({
        name: "Koninginnedag",
        month: 4,
        day: 29,
      });
    }
  });
});
