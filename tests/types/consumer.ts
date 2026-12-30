// Code of a TypeScript client. It is not run: tests/package.test.js checks that it
// compiles with the types of the built package.
import {
  combineHolidays,
  createBusinessCalendar,
  holidays,
} from "business-day-calendar";
import { getHolidays as getItalianHolidays } from "business-day-calendar/holidays/it";
import { getHolidays as getSammarineseHolidays } from "business-day-calendar/holidays/sm";

createBusinessCalendar({
  holidayMatchers: combineHolidays(holidays.IT.all, holidays.SM.all),
});

createBusinessCalendar({
  holidayMatchers: combineHolidays(
    getItalianHolidays(),
    getSammarineseHolidays(),
    [(date) => date.month === 9 && date.day === 15]
  ),
});

createBusinessCalendar({ holidayMatchers: holidays.DE.regions.BY });
createBusinessCalendar({ holidayMatchers: holidays.PT.regions["30"] });

// @ts-expect-error The code of Bavaria is "BY"
createBusinessCalendar({ holidayMatchers: holidays.DE.regions.BAY });

// @ts-expect-error The matchers must be in arrays
combineHolidays(...holidays.IT.all);
