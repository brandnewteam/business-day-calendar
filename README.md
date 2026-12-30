# Business Day Calendar

[![Build and Test in Node.js](https://github.com/brandnewteam/business-day-calendar/actions/workflows/built-and-test.yml/badge.svg)](https://github.com/brandnewteam/business-day-calendar/actions/workflows/built-and-test.yml)

## Description

A JavaScript library that provides functionality for handling business days using Luxon. It serves as a wrapper around Luxon to simplify the management of business days, including calculations and date manipulations.

## Installation

To install the package using npm:

```
npm install business-day-calendar luxon
```

**NB:** Luxon is a peer dependency, so you need to have it installed as well, in version 3.7.0 or later.

## Usage

CommonJS:

```javascript
const { createBusinessCalendar } = require("business-day-calendar");
```

ESM:

```javascript
import { createBusinessCalendar } from "business-day-calendar";
import { DateTime } from "luxon";

const businessCalendar = createBusinessCalendar({
  holidayMatchers: [
    (date) => date.month === 1 && date.day === 1,
    (date) => date.month === 12 && date.day === 25,
  ],
});

const today = businessCalendar(DateTime.now()); // BusinessDateTime & DateTime
```

A Business Calendar allows you to create `BusinessDateTime` objects that inherit the weekend and holidays set in that calendar. These objects are Luxon `DateTime` objects with additional methods to perform operations related to business days.

## Setting the Locale

You can set the locale globally for all Luxon DateTime objects:

```javascript
import { Settings } from "luxon";
Settings.defaultLocale = "it"; // Set default locale to Italian
```

Or set the locale on an individual DateTime object:

```javascript
import { DateTime } from "luxon";
const dt = DateTime.now().setLocale("fr"); // Set locale to French for this DateTime only
```

The **locale** defines which days are considered part of the **weekend**, and will be used to determine business days unless overridden at Calendar creation.

## API

### `createBusinessCalendar(options?: CreationOptions): (DateTime) => BusinessDateTime`

Creates a new Business Calendar instance with the given options:

- `options` (optional):
  - `holidayMatchers` (function[]): An array of functions `(date: DateTime) => boolean` to mark holidays. See the [Holiday Matchers](#holiday-matchers) section for predefined holiday matchers. If present, it must be an array: anything else, such as the `undefined` of a region that does not exist, throws an error when a date is created.
  - `weekendDays` (number[]): ISO weekday numbers (1=Monday ... 7=Sunday). By default, weekend days are inferred from the current locale (either the Luxon global default locale or the locale set on the DateTime you pass in). Use this option **only** to override the weekend days derived from the locale. If not specified, the locale's weekend days are used.

Returns: a `BusinessDateTime` factory function, a Business Calendar.

---

### `BusinessDateTime#isBusinessDay(): boolean`

Returns true if this DateTime is on a business day.

---

### `BusinessDateTime#isHoliday(): boolean`

Returns true if this DateTime is on a holiday, i.e. at least one of the `holidayMatchers` returns `true`.

---

### `BusinessDateTime#diffBusinessDays(otherDateTime: DateTime, options?: { excludeStartingDay?: boolean }): Duration`

Counts the number of business days between the current instance and another `DateTime`. Normally, the starting day is counted, but the end day is not. This way, there is one business day between today and tomorrow. Optionally, the starting day can be excluded from the count, resulting in an excluding range between two `DateTime`.

The difference between the two times of day is added to the business days: from Friday at 9:00 to Monday at 18:00 there are 1 business day and 9 hours. Between two times of the same day the result is always 0. As with Luxon's `diff`, the result is negative when `otherDateTime` is later.

- `otherDateTime`: A Luxon `DateTime` object to compare to.
- `options` (optional):
  - `excludeStartingDay` (boolean): If `true`, excludes the starting day even if it is a business day. Defaults to `false`.

Returns: Luxon `Duration` object representing the difference in business days. **Note:** the `Duration` is normalized to days, but can converted for example to weeks with `.as('weeks')`.

---

### `BusinessDateTime#plusBusiness(Duration): BusinessDateTime`

Add a period of time to this `DateTime` and return the resulting `BusinessDateTime`. Any weekend days and holidays are skipped. The period is converted to days and rounded up to whole business days.

---

### `BusinessDateTime#minusBusiness(Duration): BusinessDateTime`

Subtract a period of time to this `DateTime` and return the resulting `BusinessDateTime`. Any weekend days and holidays are skipped. `Duration` should be positive, and it is rounded up like in `plusBusiness`.

## Holiday Matchers

The library comes with predefined holiday matchers for different countries and regions. These can be used to easily mark holidays in your business calendar.

### Available Holiday Groups

Statutory public holidays for all 27 EU countries, San Marino and the United States, keyed by ISO country code (`holidays.DE.all`, `holidays.FR.all`, …), with regional sets where regions have their own legal holidays (`holidays.DE.regions.BY`, `holidays.ES.regions.CT`, `holidays.PT.regions["30"]`, …). Names are in the official language of each country. For the full list and the modelling notes per country, see the [Holiday Documentation](src/holidays/README.md).

### Example Usage

```javascript
import { DateTime } from "luxon";
import {
  createBusinessCalendar,
  holidays,
  combineHolidays,
  getWeekendAdjustedHolidays,
} from "business-day-calendar";

// Create a calendar with US federal holidays
const usCalendar = createBusinessCalendar({
  holidayMatchers: holidays.US.federal,
});

// Use weekend-adjusted holidays (if a holiday falls on weekend, it's observed on Friday or Monday)
import { getWeekendAdjustedHolidays } from "business-day-calendar";
const adjustedCalendar = createBusinessCalendar({
  holidayMatchers: getWeekendAdjustedHolidays(holidays.US.federal),
});

// Create a calendar with both Italian and Sammarinese holidays
const combinedCalendar = createBusinessCalendar({
  holidayMatchers: combineHolidays(holidays.IT.all, holidays.SM.all),
});
```

### Importing Only the Countries You Need

The `holidays` object contains every country, so importing it adds all of them to a client-side bundle. If the size matters, import the countries one by one from `business-day-calendar/holidays/<country>`, where `<country>` is the lowercase ISO code:

```javascript
import { createBusinessCalendar, combineHolidays } from "business-day-calendar";
import { getHolidays as getItalianHolidays } from "business-day-calendar/holidays/it";
import { getHolidays as getSammarineseHolidays } from "business-day-calendar/holidays/sm";

const calendar = createBusinessCalendar({
  holidayMatchers: combineHolidays(
    getItalianHolidays(),
    getSammarineseHolidays()
  ),
});
```

| `holidays` object        | Country module                                   |
| ------------------------ | ------------------------------------------------ |
| `holidays.XX.all`        | `getHolidays()` (`getHolidays(true)` for Greece) |
| `holidays.XX.regions.YY` | `getRegionalHolidays().YY`                       |
| `holidays.GR.statutory`  | `getHolidays()`                                  |
| `holidays.NL.official`   | `getOfficialHolidays()`                          |
| `holidays.US.federal`    | `getHolidays(true)`                              |

Every module also exports its single matchers, such as `isEpiphany` in `business-day-calendar/holidays/it`.

Only `holidays` contains the countries: the other exports of `business-day-calendar`, such as `combineHolidays` and `listHolidays`, do not add any of them to the bundle.

### Listing Holidays

`listHolidays(holidayMatchers, year)` returns the holidays of a given year as `{ name, month, day }` objects, sorted by date. It works with any set of matchers: a predefined group, a combination of groups, or your own.

```javascript
import { holidays, listHolidays } from "business-day-calendar";

listHolidays(holidays.IT.all, 2026);
// [
//   { name: "Capodanno", month: 1, day: 1 },
//   { name: "Epifania", month: 1, day: 6 },
//   { name: "Pasqua", month: 4, day: 5 },
//   ...
//   { name: "Santo Stefano", month: 12, day: 26 },
// ]
```

Predefined matchers are named in the official language of their country (Italian for IT and SM, English for US). To name your own matchers, wrap them with `defineHoliday(name, matcher)`; unnamed matchers fall back to the function's name.

```javascript
import { defineHoliday, listHolidays } from "business-day-calendar";

const isFoundersDay = defineHoliday(
  "Founders' Day",
  (date) => date.month === 9 && date.day === 15
);

listHolidays([isFoundersDay], 2026);
// [{ name: "Founders' Day", month: 9, day: 15 }]
```

## Contributing

Contributions are welcome! Please open an [issue](https://github.com/brandnewteam/business-day-calendar/issues) or submit a [pull request](https://github.com/brandnewteam/business-day-calendar/pulls).

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
