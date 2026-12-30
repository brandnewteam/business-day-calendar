import { describe, it, expect } from "vitest";
import { DateTime } from "luxon";
import {
  createBusinessCalendar,
  BusinessDateTime,
  holidays,
} from "../src/index.js";
import util from "node:util";

/**
 * A predicate that returns true when the given date is a holiday.
 * @callback HolidayMatcher
 * @param {DateTime} date
 * @returns {boolean}
 */

describe("BusinessDateTime", () => {
  describe("createBusinessCalendar", () => {
    it("should create a calendar with default options", () => {
      const businessCalendar = createBusinessCalendar();
      const bcNow = businessCalendar();

      expect(bcNow).toBeInstanceOf(BusinessDateTime);
      expect(bcNow.isValid).toBe(true);
      expect(bcNow.toISODate()).toBe(bcNow.toISODate());
    });

    it("should create a calendar by passing a DateTime", () => {
      const businessCalendar = createBusinessCalendar();
      const dtMonday = DateTime.fromISO("2024-01-01");
      const bcMonday = businessCalendar(dtMonday);

      expect(bcMonday).toBeInstanceOf(BusinessDateTime);
      expect(bcMonday.isValid).toBe(true);
      expect(bcMonday.toISO()).toBe(dtMonday.toISO());
    });

    it("should create a calendar by passing a JavaScript Date object", () => {
      const businessCalendar = createBusinessCalendar();
      const monday = new Date(2024, 0, 1); // January 1, 2024
      const bcMonday = businessCalendar(monday);
      const now = new Date();
      const bcNow = businessCalendar(now);

      expect(bcMonday).toBeInstanceOf(BusinessDateTime);
      expect(bcMonday.isValid).toBe(true);
      expect(bcMonday.toJSDate().toISOString()).toBe(monday.toISOString());
      expect(bcNow).toBeInstanceOf(BusinessDateTime);
      expect(bcNow.isValid).toBe(true);
      expect(bcNow.toJSDate().toISOString()).toBe(now.toISOString());
    });

    it("should create a calendar with custom weekends day", () => {
      const options = {
        weekendDays: [5, 6], // Override locale's weekend setting, now only Friday and Saturday are weekend days
      };

      const businessCalendar = createBusinessCalendar(options);

      const bcMonday = businessCalendar(DateTime.fromISO("2024-01-01"));
      const bcTuesday = businessCalendar(DateTime.fromISO("2024-01-02"));
      const bcWednesday = businessCalendar(DateTime.fromISO("2024-01-03"));
      const bcThursday = businessCalendar(DateTime.fromISO("2024-01-04"));
      const bcFriday = businessCalendar(DateTime.fromISO("2024-01-05"));
      const bcSaturday = businessCalendar(DateTime.fromISO("2024-01-06"));
      const bcSunday = businessCalendar(DateTime.fromISO("2024-01-07"));

      expect(bcMonday.isBusinessDay()).toBe(true);
      expect(bcTuesday.isBusinessDay()).toBe(true);
      expect(bcWednesday.isBusinessDay()).toBe(true);
      expect(bcThursday.isBusinessDay()).toBe(true);
      expect(bcFriday.isBusinessDay()).toBe(false);
      expect(bcSaturday.isBusinessDay()).toBe(false);
      expect(bcSunday.isBusinessDay()).toBe(true);
    });

    it("should create a calendar with holiday matchers", () => {
      /** @type {HolidayMatcher} */
      const isNewYearsDay = (date) => date.month === 1 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isNewYearsDay],
      });
      const monday = businessCalendar(DateTime.fromISO("2024-01-01")); // A holiday on Monday

      expect(monday.isHoliday()).toBe(true);
      expect(monday.isBusinessDay()).toBe(false);
    });

    it("should reject holiday matchers that are not an array", () => {
      // The code of Bavaria is "BY"
      expect(
        createBusinessCalendar({ holidayMatchers: holidays.DE.regions.BAY })
      ).toThrow("Invalid holidayMatchers option");

      expect(createBusinessCalendar({ holidayMatchers: null })).toThrow(
        "Invalid holidayMatchers option"
      );

      expect(createBusinessCalendar({ holidayMatchers: [] })).not.toThrow();
      expect(createBusinessCalendar({})).not.toThrow();
    });

    it("should respect the locale business days", () => {
      const businessCalendar = createBusinessCalendar();
      const monday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 1 }, { locale: "he" })
      );
      const tuesday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 2 }, { locale: "he" })
      );
      const wednesday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 3 }, { locale: "he" })
      );
      const thursday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 4 }, { locale: "he" })
      );
      const friday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 5 }, { locale: "he" })
      );
      const saturday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 6 }, { locale: "he" })
      );
      const sunday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 7 }, { locale: "he" })
      );

      expect(monday.isBusinessDay()).toBe(true);
      expect(tuesday.isBusinessDay()).toBe(true);
      expect(wednesday.isBusinessDay()).toBe(true);
      expect(thursday.isBusinessDay()).toBe(true);
      expect(friday.isBusinessDay()).toBe(false);
      expect(saturday.isBusinessDay()).toBe(false);
      expect(sunday.isBusinessDay()).toBe(true);
    });

    it("should override business day despite the locale", () => {
      const businessCalendar = createBusinessCalendar({
        weekendDays: [1, 2, 3, 4],
      });
      const monday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 1 }, { locale: "he" })
      );
      const tuesday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 2 }, { locale: "he" })
      );
      const wednesday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 3 }, { locale: "he" })
      );
      const thursday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 4 }, { locale: "he" })
      );
      const friday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 5 }, { locale: "he" })
      );
      const saturday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 6 }, { locale: "he" })
      );
      const sunday = businessCalendar(
        DateTime.fromObject({ year: 2024, month: 1, day: 7 }, { locale: "he" })
      );

      expect(monday.isBusinessDay()).toBe(false);
      expect(tuesday.isBusinessDay()).toBe(false);
      expect(wednesday.isBusinessDay()).toBe(false);
      expect(thursday.isBusinessDay()).toBe(false);
      expect(friday.isBusinessDay()).toBe(true);
      expect(saturday.isBusinessDay()).toBe(true);
      expect(sunday.isBusinessDay()).toBe(true);
    });

    it("should implement valueOf like DateTime", () => {
      const businessCalendar = createBusinessCalendar();

      const monday = DateTime.fromISO("2024-01-01");
      const businessMonday = businessCalendar(monday);

      const tuesday = DateTime.fromISO("2024-01-02");
      const businessTuesday = businessCalendar(tuesday);

      expect(businessMonday.valueOf()).toBe(monday.valueOf());
      expect(businessTuesday.valueOf()).toBe(tuesday.valueOf());
      expect(businessTuesday > businessMonday).toBe(true);
    });

    it("should implement toString like DateTime", () => {
      const businessCalendar = createBusinessCalendar();
      const monday = DateTime.fromISO("2024-01-01", { zone: "utc" });
      const businessMonday = businessCalendar(monday);

      expect(businessMonday.toString()).toBe(monday.toString());
      expect(businessMonday.toString()).toBe("2024-01-01T00:00:00.000Z");
    });

    it("should implement toLocaleString like DateTime", () => {
      const businessCalendar = createBusinessCalendar();
      const dtMonday = DateTime.fromISO("2024-01-01", { zone: "utc" });
      const bcMonday = businessCalendar(dtMonday);

      expect(bcMonday.toLocaleString()).toBe(dtMonday.toLocaleString());
    });

    it("should handle problematic weekend days array", () => {
      // There can be no business days if all days are weekends, plus/minus methods would cause infinite loops
      expect(
        createBusinessCalendar({ weekendDays: [1, 2, 3, 4, 5, 6, 7] })
      ).toThrow();

      // Outside of range
      expect(createBusinessCalendar({ weekendDays: [7, 8] })).toThrow();

      expect(
        createBusinessCalendar({ weekendDays: [0, 1, 2, 3, 4, 5, 6, 7, 8] })
      ).toThrow();

      const onlyBusinessCalendar = createBusinessCalendar({
        weekendDays: [],
      });

      const onlyBusiness = onlyBusinessCalendar(DateTime.fromISO("2024-01-01"));

      expect(onlyBusiness.isBusinessDay()).toBe(true);

      // Test adding business days with no weekend days
      expect(onlyBusiness.plusBusiness({ days: 5 }).toISODate()).toBe(
        "2024-01-06"
      );
      expect(onlyBusiness.plusBusiness({ days: 14 }).toISODate()).toBe(
        "2024-01-15"
      );
    });
  });

  describe("isBusinessDay", () => {
    it("should return true for business days", () => {
      const businessCalendar = createBusinessCalendar();
      const mon = businessCalendar(DateTime.fromISO("2024-01-01"));
      const tue = businessCalendar(DateTime.fromISO("2024-01-02"));
      const wed = businessCalendar(DateTime.fromISO("2024-01-03"));
      const thu = businessCalendar(DateTime.fromISO("2024-01-04"));
      const fri = businessCalendar(DateTime.fromISO("2024-01-05"));

      expect(mon.isBusinessDay()).toBe(true);
      expect(tue.isBusinessDay()).toBe(true);
      expect(wed.isBusinessDay()).toBe(true);
      expect(thu.isBusinessDay()).toBe(true);
      expect(fri.isBusinessDay()).toBe(true);
    });

    it("should return false for weekends", () => {
      const businessCalendar = createBusinessCalendar();
      const sat = businessCalendar(DateTime.fromISO("2024-01-27"));
      const sun = businessCalendar(DateTime.fromISO("2024-01-28"));

      expect(sat.isBusinessDay()).toBe(false);
      expect(sun.isBusinessDay()).toBe(false);
    });

    it("should return false for holidays on weekdays", () => {
      /** @type {HolidayMatcher} */
      const isWorkersDay = (date) => date.month === 5 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isWorkersDay],
      });

      const wed = businessCalendar(DateTime.fromISO("2024-05-01"));

      expect(wed.isBusinessDay()).toBe(false);
    });
  });

  describe("isHoliday", () => {
    it("should return true for dates matching holiday matchers", () => {
      /** @type {HolidayMatcher} */
      const isChristmas = (date) => date.month === 12 && date.day === 25;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isChristmas],
      });

      const wed = businessCalendar(
        DateTime.fromISO("2024-12-25") // Christmas on a Wednesday
      );

      expect(wed.isHoliday()).toBe(true);
    });

    it("should return false for dates not matching holiday matchers", () => {
      /** @type {HolidayMatcher} */
      const isChristmas = (date) => date.month === 12 && date.day === 25;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isChristmas],
      });

      const wed = businessCalendar(
        DateTime.fromISO("2024-12-18") // A week before Christmas
      );

      expect(wed.isHoliday()).toBe(false);
    });

    it("should work with multiple holiday matchers", () => {
      /** @type {HolidayMatcher} */
      const isChristmas = (date) => date.month === 12 && date.day === 25;
      /** @type {HolidayMatcher} */
      const isNewYears = (date) => date.month === 1 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isChristmas, isNewYears],
      });

      const jan1 = businessCalendar(DateTime.fromISO("2024-01-01"));
      const blueMonday = businessCalendar(DateTime.fromISO("2024-01-15"));
      const christmas = businessCalendar(DateTime.fromISO("2024-12-25"));

      expect(jan1.isHoliday()).toBe(true);
      expect(blueMonday.isHoliday()).toBe(false);
      expect(christmas.isHoliday()).toBe(true);
    });
  });

  describe("diffBusinessDays", () => {
    it("should work like DateTime.diff when no business days are involved", () => {
      const businessCalendar = createBusinessCalendar();
      const dtStart = DateTime.fromISO("2024-01-01"); // Monday
      const dtEnd = DateTime.fromISO("2024-01-05"); // Friday
      const bcStart = businessCalendar(dtStart);
      const bcEnd = businessCalendar(dtEnd);

      const dtDiff = dtStart.diff(dtEnd, "days");
      const bcDiff = bcStart.diffBusinessDays(bcEnd);

      const dtDiffInverted = dtEnd.diff(dtStart, "days");
      const bcDiffInverted = bcEnd.diffBusinessDays(bcStart);

      expect(bcDiff.as("days")).toBe(dtDiff.as("days")); // -4 days
      expect(bcDiffInverted.as("days")).toBe(dtDiffInverted.as("days")); // 4 days
    });

    it("should keep the same time when diffing business days", () => {
      const businessCalendar = createBusinessCalendar();

      const mon = businessCalendar(DateTime.fromISO("2024-01-01T10:05:25.000")); // Monday
      const fri = businessCalendar(DateTime.fromISO("2024-01-05T09:55:42.000")); // Friday

      const bcForwardDiff = mon.diffBusinessDays(fri);
      const dtForwardDiff = mon.diff(fri);
      expect(bcForwardDiff.rescale().toObject()).toStrictEqual(
        dtForwardDiff.rescale().toObject()
      );

      const bcBackwardDiff = fri.diffBusinessDays(mon);
      const dtBackwardDiff = fri.diff(mon);
      expect(bcBackwardDiff.rescale().toObject()).toStrictEqual(
        dtBackwardDiff.rescale().toObject()
      );
    });

    it("should not lose a day when the later date has a later time", () => {
      const businessCalendar = createBusinessCalendar();

      const fri = businessCalendar(DateTime.fromISO("2024-01-05T09:00")); // Friday
      const mon = businessCalendar(DateTime.fromISO("2024-01-08T18:00")); // Monday
      const tue = businessCalendar(DateTime.fromISO("2024-01-09T18:30")); // Tuesday

      expect(fri.diffBusinessDays(mon).toObject()).toStrictEqual({
        days: -1,
        hours: -9,
      });
      expect(mon.diffBusinessDays(fri).toObject()).toStrictEqual({
        days: 1,
        hours: 9,
      });
      expect(mon.diffBusinessDays(tue).toObject()).toStrictEqual({
        days: -1,
        minutes: -30,
      });
    });

    it("should subtract the missing hours when the later date has an earlier time", () => {
      const businessCalendar = createBusinessCalendar();

      const fri = businessCalendar(DateTime.fromISO("2024-01-05T18:00")); // Friday
      const mon = businessCalendar(DateTime.fromISO("2024-01-08T09:00")); // Monday

      expect(fri.diffBusinessDays(mon).toObject()).toStrictEqual({
        hours: -15,
      });
      expect(mon.diffBusinessDays(fri).toObject()).toStrictEqual({ hours: 15 });
    });

    it("should count whole days across daylight saving time changes", () => {
      const businessCalendar = createBusinessCalendar({ weekendDays: [6, 7] });
      const at = (date) =>
        businessCalendar(DateTime.fromISO(date, { zone: "Europe/Rome" }));

      // Clocks go forward on Sunday, March 29 and back on Sunday, October 25
      for (const [friday, sunday, monday] of [
        ["2026-03-27T09:00", "2026-03-29T09:00", "2026-03-30T09:00"],
        ["2026-10-23T09:00", "2026-10-25T09:00", "2026-10-26T09:00"],
      ]) {
        for (const end of [sunday, monday]) {
          expect(
            at(friday).diffBusinessDays(at(end)).toObject()
          ).toStrictEqual({ days: -1 });
        }
        expect(
          at(monday).diffBusinessDays(at(friday)).toObject()
        ).toStrictEqual({ days: 1 });
      }
    });

    it("should compare dates of different zones in the zone of the first one", () => {
      const businessCalendar = createBusinessCalendar({ weekendDays: [6, 7] });
      const rome = businessCalendar(
        DateTime.fromISO("2026-09-21T00:30", { zone: "Europe/Rome" }) // Monday
      );
      const newYork = DateTime.fromISO("2026-09-22T00:30", {
        zone: "America/New_York", // 06:30 in Rome
      });

      expect(rome.diffBusinessDays(newYork).toObject()).toStrictEqual({
        days: -1,
        hours: -6,
      });
    });

    it("should work with either another BusinessDateTime or a plain DateTime", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(
        DateTime.fromISO("2024-01-01") // Monday
      );

      const dtEnd = DateTime.fromISO("2024-01-08"); // Monday
      const calEnd = businessCalendar(DateTime.fromISO("2024-01-08")); // Monday

      expect(start.diffBusinessDays(dtEnd).days).toBe(-5); // 5 business days (Mon, Tue, Wed, Thu, Fri)
      expect(start.diffBusinessDays(calEnd).days).toBe(-5); // 5 business days (Mon, Tue, Wed, Thu, Fri)
      expect(start.diffBusinessDays(dtEnd).as("days")).toBe(-5); // 5 business days (Mon, Tue, Wed, Thu, Fri)
      expect(start.diffBusinessDays(calEnd).as("days")).toBe(-5); // 5 business days (Mon, Tue, Wed, Thu, Fri)
    });

    it("should count business days between two dates with weekend in between", () => {
      const businessCalendar = createBusinessCalendar();
      const mon = businessCalendar(DateTime.fromISO("2024-01-08")); // Monday
      const nextFri = DateTime.fromISO("2024-01-12"); // Next Friday
      const nextMon = DateTime.fromISO("2024-01-15"); // Next Monday

      const diffFri = mon.diffBusinessDays(nextFri);
      const diffMon = mon.diffBusinessDays(nextMon);

      expect(diffFri.as("days")).toBe(-4); // 4 business days (Mon, Tue, Wed, Thu)
      expect(diffMon.as("days")).toBe(-5); // 5 business days (Mon, Tue, Wed, Thu, Fri)
    });

    it("should handle backwards date differences", () => {
      const businessCalendar = createBusinessCalendar();
      const laterMonday = businessCalendar(DateTime.fromISO("2024-01-15")); // Monday
      const earlierMonday = DateTime.fromISO("2024-01-08"); // Previous Monday

      const diff = laterMonday.diffBusinessDays(earlierMonday);
      const diffInverted =
        businessCalendar(earlierMonday).diffBusinessDays(laterMonday);

      expect(diff.as("days")).toBe(5); // -5 business days (Fri, Thu, Wed, Tue, Mon)
      expect(diffInverted.as("days")).toBe(-5); // 5 business days (Mon, Tue, Wed, Thu, Fri)
    });

    it("should handle two equal dates", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-15")); // Monday
      const diff = start.diffBusinessDays(DateTime.fromISO("2024-01-15"));

      expect(diff.as("days")).toBe(0);
    });

    it("should exclude starting day with selected option", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-08")); // Monday
      const end = DateTime.fromISO("2024-01-15"); // Next Monday

      const diff = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(-4); // 4 business days (Tue-Fri)
    });

    it("should not count the end day when excluding the starting day", () => {
      const businessCalendar = createBusinessCalendar();
      const mon = businessCalendar(DateTime.fromISO("2024-01-08T09:00")); // Monday
      const tue = businessCalendar(DateTime.fromISO("2024-01-09T09:00")); // Tuesday
      const wed = businessCalendar(DateTime.fromISO("2024-01-10T18:00")); // Wednesday
      const options = { excludeStartingDay: true };

      // There are no days between Monday and Tuesday
      expect(mon.diffBusinessDays(tue, options).as("days")).toBe(0);
      expect(tue.diffBusinessDays(mon, options).as("days")).toBe(0);

      // Only the difference between the two times is left
      expect(tue.diffBusinessDays(wed, options).toObject()).toStrictEqual({
        hours: -9,
      });

      // Only Tuesday is between Monday and Wednesday
      expect(mon.diffBusinessDays(wed, options).toObject()).toStrictEqual({
        days: -1,
        hours: -9,
      });
    });

    it("should exclude starting day also when going backwards", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-15")); // Monday
      const end = businessCalendar(DateTime.fromISO("2024-01-08")); // Previous Monday

      const diff = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(4); // 4 business days (Fri, Thu, Wed, Tue)
    });

    it("should handle holidays between two dates", () => {
      /** @type {HolidayMatcher} */
      const isWorkersDay = (date) => date.month === 5 && date.day === 1; // Workers' Day

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isWorkersDay],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-04-30") // Tuesday
      );

      const end = DateTime.fromISO("2024-05-03"); // Friday

      const diff = start.diffBusinessDays(end);
      const diffWithoutStart = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(-2); // 2 business days (Tue, Thu) - Wed is a holiday
      expect(diffWithoutStart.as("days")).toBe(-1); // 1 business days (Thu) - Wed is a holiday
    });

    it("should handle weekend start date", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-06")); // Saturday
      const end = DateTime.fromISO("2024-01-12"); // Next Saturday

      const diff = start.diffBusinessDays(end);
      const diffWithoutStart = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(-4); // 4 business days (Mon-Thu)
      expect(diffWithoutStart.as("days")).toBe(-4); // 4 business days (Mon-Thu)
    });

    it("should handle weekend end date", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday
      const end = DateTime.fromISO("2024-01-07"); // Sunday

      const diff = start.diffBusinessDays(end);
      const diffWithoutStart = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(-5); // 5 business days (Mon-Fri)
      expect(diffWithoutStart.as("days")).toBe(-4); // 4 business days (Tue-Fri)
    });

    it("should handle weekend start and end dates", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-06")); // Saturday
      const end = DateTime.fromISO("2024-01-14"); // Next Sunday

      const diff = start.diffBusinessDays(end);
      const diffWithoutStart = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(-5); // 5 business days (Mon-Fri)
      expect(diffWithoutStart.as("days")).toBe(-5); // 5 business days (Mon-Fri)
    });

    it("should handle holiday start date", () => {
      const isNewYearsDay = (date) => date.month === 1 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isNewYearsDay],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-01-01") // Monday, January 1st (holiday)
      );
      const end = DateTime.fromISO("2024-01-06"); // Saturday

      const diff = start.diffBusinessDays(end);
      const diffWithoutStart = start.diffBusinessDays(end, {
        excludeStartingDay: true,
      });

      expect(diff.as("days")).toBe(-4); // 4 business days (Tue-Fri)
      expect(diffWithoutStart.as("days")).toBe(-4); // 4 business days (Tue-Fri)
    });

    it("should handle holiday end date", () => {
      const isWorkersDay = (date) => date.month === 5 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isWorkersDay],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-04-29") // Monday
      );

      const end = DateTime.fromISO("2024-05-01"); // Wednesday (Workers' Day)
      const diff = start.diffBusinessDays(end);

      expect(diff.as("days")).toBe(-2); // 1 business days (Mon, Tue)
    });

    it("should reject invalid DateTime objects", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday
      const invalidStart = businessCalendar(DateTime.fromISO("2024-01-32")); // Invalid date

      const end = DateTime.fromISO("2024-01-08");
      const invalidEnd = DateTime.fromISO("2024-13-08"); // Invalid date

      const diffStart = start.diffBusinessDays(invalidEnd);
      const diffInvalidStart = invalidStart.diffBusinessDays(end);

      expect(diffStart.isValid).toBe(false);
      expect(diffStart.as("days")).toBe(NaN);
      expect(diffInvalidStart.isValid).toBe(false);
      expect(diffInvalidStart.as("days")).toBe(NaN);
    });
  });

  describe("plusBusiness", () => {
    it("should add business days correctly", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(
        DateTime.fromISO("2024-01-01") // Monday
      );

      const result = start.plusBusiness({ days: 3 });

      expect(result.toISODate()).toBe("2024-01-04"); // Thursday
    });

    it("should keep the same time when adding business days", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-01T10:00:00")); // Monday
      const result = start.plusBusiness({ days: 3 });

      expect(result.toISO({ includeOffset: false })).toBe(
        "2024-01-04T10:00:00.000"
      );
    });

    it("should skip weekends when adding business days", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday
      const result = start.plusBusiness({ days: 6 });

      expect(result.toISODate()).toBe("2024-01-09"); // Tuesday (skips weekend)
    });

    it("should skip holidays when adding business days", () => {
      const isWorkersDay = (date) => date.month === 5 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isWorkersDay],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-04-29") // Monday
      );

      const result = start.plusBusiness({ days: 2 });

      expect(result.toISODate()).toBe("2024-05-02"); // Thursday (skips Wednesday holiday and counts Monday and Tuesday)
    });

    it("should handle week units", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday
      const result = start.plusBusiness({ weeks: 1 });

      expect(result.toISODate()).toBe("2024-01-10"); // Next Wednesday (7 business days)
      expect(result.diffBusinessDays(start).as("days")).toBe(7); // 7 business days
      expect(result.diff(start).as("days")).toBe(9); // 9 natural days
    });

    it("should handle month units", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-02-01")); // Monday
      const result = start.plusBusiness({ months: 1 });

      expect(result.toISODate()).toBe("2024-03-14"); // 30 business days, no matter which month
      expect(result.diffBusinessDays(start).as("days")).toBe(30); // 30 business days
      expect(result.diff(start).as("days")).toBe(42); // 42 natural days
    });

    it("should correctly add business days starting from a weekend", () => {
      const businessCalendar = createBusinessCalendar();

      const withStartingDay = businessCalendar(
        DateTime.fromISO("2024-01-07") // Sunday
      );
      const withoutStartingDay = businessCalendar(
        DateTime.fromISO("2024-01-07"), // Sunday
        { excludeStartingDay: true }
      );

      const resultWithStartingDay = withStartingDay.plusBusiness({ days: 1 });
      const resultWithoutStartingDay = withoutStartingDay.plusBusiness({
        days: 1,
      });

      expect(resultWithStartingDay.toISODate()).toBe("2024-01-08"); // Monday
      expect(resultWithoutStartingDay.toISODate()).toBe("2024-01-08"); // Monday
    });

    it("should correctly add business days starting from a holiday", () => {
      const isNewYears = (date) => date.month === 1 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isNewYears],
      });

      const withStartingDay = businessCalendar(
        DateTime.fromISO("2024-01-01") // Monday (holiday)
      );
      const withoutStartingDay = businessCalendar(
        DateTime.fromISO("2024-01-01"), // Monday (holiday)
        { excludeStartingDay: true }
      );

      const resultWithStartingDay = withStartingDay.plusBusiness({ days: 1 });
      const resultWithoutStartingDay = withoutStartingDay.plusBusiness({
        days: 1,
      });

      expect(resultWithStartingDay.toISODate()).toBe("2024-01-02"); // Tuesday
      expect(resultWithoutStartingDay.toISODate()).toBe("2024-01-02"); // Tuesday
    });

    it("should handle multiple holidays and weekends when adding business days", () => {
      const isChristmas = (date) => date.month === 12 && date.day === 25;
      const isBoxingDay = (date) => date.month === 12 && date.day === 26;
      const isNewYears = (date) => date.month === 1 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isChristmas, isBoxingDay, isNewYears],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-12-23") // Monday
      );
      const result = start.plusBusiness({ days: 5 });

      expect(result.toISODate()).toBe("2025-01-02"); // Should be Thursday of the following week, skipping holidays and weekend
    });

    it("should correctly handle adding zero business days", () => {
      const businessCalendar = createBusinessCalendar();
      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday

      expect(start.plusBusiness({ days: 0 }).toISODate()).toBe("2024-01-01"); // Should remain the same
      expect(start.plusBusiness().toISODate()).toBe("2024-01-01"); // Should remain the same
    });

    it("should handle adding a large number of business days", () => {
      /** @type {HolidayMatcher} */
      const isChristmas = (date) => date.month === 12 && date.day === 25;
      /** @type {HolidayMatcher} */
      const isBoxingDay = (date) => date.month === 12 && date.day === 26;
      /** @type {HolidayMatcher} */
      const isNewYears = (date) => date.month === 1 && date.day === 1;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isChristmas, isBoxingDay, isNewYears],
      });

      const start = businessCalendar(DateTime.fromISO("2024-01-01"));
      const result = start.plusBusiness({ years: 65 });

      // Calculate the expected date (this would be ~14.000+ calendar days ahead)
      expect(result.isBusinessDay()).toBe(true);
    });

    it("should round up fractional business day values", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday
      const result1 = start.plusBusiness({ days: 1.7 });
      const result2 = start.plusBusiness({ days: 1.2 });

      expect(result1.toISODate()).toBe("2024-01-03"); // Should be same as adding 2
      expect(result2.toISODate()).toBe("2024-01-03"); // Should be same as adding 2
    });
  });

  describe("minusBusiness", () => {
    it("should subtract business days correctly", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-04")); // Thursday
      const result = start.minusBusiness({ days: 3 });

      expect(result.toISODate()).toBe("2024-01-01"); // Monday
    });

    it("should skip weekends when subtracting business days", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-08")); // Monday
      const result = start.minusBusiness({ days: 1 });

      expect(result.toISODate()).toBe("2024-01-05"); // Friday (skips weekend)
    });

    it("should skip holidays when subtracting business days", () => {
      const isWorkersDay = (date) => date.month === 5 && date.day === 1; // Wednesday

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isWorkersDay],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-05-02") // Thursday
      );
      const result = start.minusBusiness({ days: 2 });

      expect(result.toISODate()).toBe("2024-04-29"); // Monday (skips Wednesday holiday and counts Tuesday)
    });

    it("should correctly subtract business days ending on a weekend", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-08")); // Monday
      const result = start.minusBusiness({ days: 1 });

      expect(result.toISODate()).toBe("2024-01-05"); // Previous Friday (skips weekend)
    });

    it("should correctly subtract business days ending on a holiday", () => {
      const isNewYears = (date) => date.month === 1 && date.day === 1;
      const isChristmas = (date) => date.month === 12 && date.day === 25;

      const calendarWithNewYear = createBusinessCalendar({
        holidayMatchers: [isNewYears],
      });
      const calendarWithChristmas = createBusinessCalendar({
        holidayMatchers: [isChristmas],
      });

      const tuesdayAfterNewYears = calendarWithNewYear(
        DateTime.fromISO("2024-01-02") // Tuesday
      );
      const beforeTuesday = tuesdayAfterNewYears.minusBusiness({ days: 1 });

      const thursdayAfterChristmas = calendarWithChristmas(
        DateTime.fromISO("2024-12-26") // Thursday
      );
      const beforeThursday = thursdayAfterChristmas.minusBusiness({ days: 1 });

      expect(beforeTuesday.toISODate()).toBe("2023-12-29"); // Friday, skipping Monday holiday and weekend
      expect(beforeThursday.toISODate()).toBe("2024-12-24"); // Tuesday, skipping Christmas holiday
    });

    it("should handle multiple holidays and weekends when subtracting business days", () => {
      const isChristmas = (date) => date.month === 12 && date.day === 25;
      const isBoxingDay = (date) => date.month === 12 && date.day === 26;

      const businessCalendar = createBusinessCalendar({
        holidayMatchers: [isChristmas, isBoxingDay],
      });

      const start = businessCalendar(
        DateTime.fromISO("2024-12-27") // Friday
      );
      const result = start.minusBusiness({ days: 3 });

      expect(result.toISODate()).toBe("2024-12-20"); // Friday, skipping Thu and Wed, counting Tue and Mon.
    });

    it("should round up fractional business day values like plusBusiness", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-05")); // Friday

      // Should be same as subtracting 2
      for (const days of [1.2, 1.7]) {
        expect(start.minusBusiness({ days }).toISODate()).toBe("2024-01-03");
        expect(start.plusBusiness({ days: -days }).toISODate()).toBe(
          "2024-01-03"
        );
      }

      // Should be same as subtracting 1
      expect(start.minusBusiness({ hours: 2 }).toISODate()).toBe("2024-01-04");
    });

    it("should correctly handle subtracting zero business days", () => {
      const businessCalendar = createBusinessCalendar();

      const start = businessCalendar(DateTime.fromISO("2024-01-01")); // Monday

      expect(start.minusBusiness({ days: 0 }).toISODate()).toBe("2024-01-01"); // Should remain the same
      expect(start.minusBusiness().toISODate()).toBe("2024-01-01"); // Should remain the same
    });
  });

  describe("nodejs.util.inspect.custom", () => {
    it("should return the custom inspect string for a valid BusinessDateTime", () => {
      const businessCalendar = createBusinessCalendar();

      const dt = DateTime.fromISO("2024-01-01", {
        zone: "utc",
        locale: "en-GB",
      });
      const bdt = businessCalendar(dt);

      const direct = bdt[Symbol.for("nodejs.util.inspect.custom")]();
      const expected = `DateTime { ts: ${dt.toISO()}, zone: ${
        dt.zone.name
      }, locale: ${dt.locale} }`;

      expect(direct).toBe(expected);

      const originalInspect = util.inspect(dt);
      const viaInspect = util.inspect(bdt);
      expect(originalInspect).toBe(direct);
      expect(viaInspect).toBe(direct);
    });

    it("should return the custom inspect string for an invalid BusinessDateTime", () => {
      const businessCalendar = createBusinessCalendar();

      const invalidDt = DateTime.fromISO("2024-13-37"); // invalid
      const invalidBdt = businessCalendar(invalidDt);

      const direct = invalidBdt[Symbol.for("nodejs.util.inspect.custom")]();

      expect(direct).toContain("DateTime { Invalid, reason:");
      const viaInspect = util.inspect(invalidBdt);

      expect(viaInspect).toBe(direct);
      expect(viaInspect).toContain("Invalid");
      expect(viaInspect).toContain("reason");
    });
  });

  describe("Luxon methods passthrough", () => {
    it("should allow access to Luxon DateTime methods", () => {
      const businessCalendar = createBusinessCalendar();

      const calendar = businessCalendar(DateTime.fromISO("2024-01-28"));

      expect(calendar.year).toBe(2024);
      expect(calendar.month).toBe(1);
      expect(calendar.day).toBe(28);
      expect(calendar.weekday).toBe(7); // Sunday
      expect(calendar.toISODate()).toBe("2024-01-28");
    });

    it("should return BusinessDateTime from Luxon methods that return DateTime", () => {
      const businessCalendar = createBusinessCalendar();

      const calendar = businessCalendar(DateTime.fromISO("2024-01-27"));
      const tomorrow = calendar.plus({ days: 1 });

      expect(tomorrow).toBeInstanceOf(BusinessDateTime);
      expect(tomorrow.toISODate()).toBe("2024-01-28");
      expect(tomorrow.isBusinessDay).toBeDefined();
      expect(tomorrow.isHoliday).toBeDefined();
      expect(tomorrow.plusBusiness).toBeDefined();
      expect(tomorrow.minusBusiness).toBeDefined();
    });
  });
});
