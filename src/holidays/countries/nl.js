import {
  defineHoliday,
  isFixedDate,
  isEasterOffset,
  isNthWeekdayOfMonth,
} from "../utils.js";

/** @typedef {import("luxon").DateTime} DateTime */

/**
 * A predicate that returns true when the given date is a holiday.
 * @callback HolidayMatcher
 * @param {DateTime} date
 * @returns {boolean}
 */

/**
 * Checks if the date is New Year's Day (January 1)
 */
export const isNewYearsDay = defineHoliday("Nieuwjaarsdag", isFixedDate(1, 1));

/**
 * Checks if the date is Good Friday (Friday before Easter Sunday).
 * Listed by the government as an official holiday, but it is a day off only for the
 * public sector, banks and some collective agreements, so it is part of `getOfficialHolidays`
 * but NOT of `getHolidays`. It is a statutory holiday in the Caribbean Netherlands.
 */
export const isGoodFriday = defineHoliday("Goede Vrijdag", isEasterOffset(-2));

/**
 * Checks if the date is Easter Sunday
 */
export const isEasterSunday = defineHoliday(
  "Eerste Paasdag",
  isEasterOffset(0)
);

/**
 * Checks if the date is Easter Monday (day after Easter Sunday)
 */
export const isEasterMonday = defineHoliday(
  "Tweede Paasdag",
  isEasterOffset(1)
);

/**
 * Checks if the date is King's Day (April 27, or Saturday April 26 when the 27th is a Sunday),
 * celebrated since 2014.
 */
export const isKingsDay = defineHoliday("Koningsdag", (date) => {
  if (date.year < 2014 || date.month !== 4) return false;
  const kingsDay = date.set({ day: 27 });
  return kingsDay.weekday === 7 ? date.day === 26 : date.day === 27;
});

/**
 * Checks if the date is Queen's Day (April 30, or Saturday April 29 when the 30th is a Sunday)
 * as celebrated under Queen Beatrix, 1980 to 2013. Earlier years are not modelled.
 */
export const isQueensDay = defineHoliday("Koninginnedag", (date) => {
  if (date.year < 1980 || date.year > 2013 || date.month !== 4) return false;
  const queensDay = date.set({ day: 30 });
  return queensDay.weekday === 7 ? date.day === 29 : date.day === 30;
});

/**
 * Checks if the date is Liberation Day (May 5).
 * Official national holiday, but NOT a statutory day off: most collective agreements grant
 * it only every five years (lustrum years, e.g. 2025, 2030), so it is part of
 * `getOfficialHolidays` but NOT of `getHolidays`.
 */
export const isLiberationDay = defineHoliday(
  "Bevrijdingsdag",
  isFixedDate(5, 5)
);

/**
 * Checks if the date is Ascension Day (39 days after Easter Sunday)
 */
export const isAscensionDay = defineHoliday(
  "Hemelvaartsdag",
  isEasterOffset(39)
);

/**
 * Checks if the date is Whit Sunday (49 days after Easter Sunday)
 */
export const isWhitSunday = defineHoliday(
  "Eerste Pinksterdag",
  isEasterOffset(49)
);

/**
 * Checks if the date is Whit Monday (50 days after Easter Sunday)
 */
export const isWhitMonday = defineHoliday(
  "Tweede Pinksterdag",
  isEasterOffset(50)
);

/**
 * Checks if the date is Christmas Day (December 25)
 */
export const isChristmasDay = defineHoliday(
  "Eerste Kerstdag",
  isFixedDate(12, 25)
);

/**
 * Checks if the date is St. Stephen's Day / Boxing Day (December 26)
 */
export const isStStephensDay = defineHoliday(
  "Tweede Kerstdag",
  isFixedDate(12, 26)
);

/**
 * Checks if the date is Rincon Day (April 30, Bonaire only)
 */
export const isRinconDay = defineHoliday("Dia di Rincon", isFixedDate(4, 30));

/**
 * Checks if the date is Labour Day in the Caribbean Netherlands: May 1, or the following
 * Monday when May 1 is a Sunday (art. 23(2) Arbeidswet 2000 BES)
 */
export const isLabourDay = defineHoliday(
  "Dag van de Arbeid",
  (date) =>
    date.month === 5 &&
    ((date.day === 1 && date.weekday !== 7) ||
      (date.day === 2 && date.weekday === 1))
);

/**
 * Checks if the date is Emancipation Day (July 1, Sint Eustatius only)
 */
export const isEmancipationDay = defineHoliday(
  "Emancipatiedag",
  isFixedDate(7, 1)
);

/**
 * Checks if the date is Carnival Monday (Saba only), the day after the carnival parade.
 * The date of the parade is set every year, so only the officially published dates are
 * known: August 3, 2026 and August 2, 2027. Other years are not modelled.
 */
export const isSabaCarnivalMonday = defineHoliday(
  "Carnavalsmaandag",
  (date) =>
    date.month === 8 &&
    ((date.year === 2026 && date.day === 3) ||
      (date.year === 2027 && date.day === 2))
);

/**
 * Checks if the date is Bonaire Day (September 6, Bonaire only)
 */
export const isBonaireDay = defineHoliday("Dia di Boneiru", isFixedDate(9, 6));

/**
 * Checks if the date is Statia Day (November 16, Sint Eustatius only)
 */
export const isStatiaDay = defineHoliday("Statia Day", isFixedDate(11, 16));

/**
 * Checks if the date is Saba Day (first Friday of December, Saba only)
 */
export const isSabaDay = defineHoliday(
  "Saba Day",
  isNthWeekdayOfMonth(12, 5, 1)
);

/**
 * Returns the Dutch public holiday matchers that are generally non-working days.
 * Goede Vrijdag and Bevrijdingsdag are not included: see `getOfficialHolidays`.
 * @returns {HolidayMatcher[]}
 */
export const getHolidays = () => [
  isNewYearsDay,
  isEasterSunday,
  isEasterMonday,
  isKingsDay,
  isQueensDay,
  isAscensionDay,
  isWhitSunday,
  isWhitMonday,
  isChristmasDay,
  isStStephensDay,
];

/**
 * Returns the matchers of all the official holidays listed by the Dutch government: the
 * generally non-working days of `getHolidays` plus Goede Vrijdag and Bevrijdingsdag, which
 * are days off only where the employer or the collective agreement grants them.
 * @returns {HolidayMatcher[]}
 */
export const getOfficialHolidays = () => [
  ...getHolidays(),
  isGoodFriday,
  isLiberationDay,
];

/**
 * Returns the public holiday matchers of the Caribbean Netherlands, keyed by ISO 3166-2
 * code without the "NL-" prefix: "BQ1" (Bonaire), "BQ2" (Saba), "BQ3" (Sint Eustatius).
 * The provinces of the European Netherlands have no holidays of their own.
 *
 * The islands have their own statutory list (art. 23 Arbeidswet 2000 BES), so unlike the
 * regions of other countries these sets do NOT contain every holiday of `getHolidays`:
 * Whit Monday is a working day, while Good Friday and Labour Day are holidays. The rules
 * are those currently in force; earlier versions of the law are not modelled, nor are the
 * different dates that an island council may set for its own days (art. 23(3)).
 * @returns {Record<"BQ1" | "BQ2" | "BQ3", HolidayMatcher[]>}
 */
export const getRegionalHolidays = () => {
  const common = [
    isNewYearsDay,
    isGoodFriday,
    isEasterSunday,
    isEasterMonday,
    isKingsDay,
    isLabourDay,
    isAscensionDay,
    isWhitSunday,
    isChristmasDay,
    isStStephensDay,
  ];
  return {
    BQ1: [...common, isRinconDay, isBonaireDay],
    BQ2: [...common, isSabaCarnivalMonday, isSabaDay],
    BQ3: [...common, isEmancipationDay, isStatiaDay],
  };
};
