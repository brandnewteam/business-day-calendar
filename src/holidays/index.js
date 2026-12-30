// Re-export all utility functions
export * from "./utils.js";
export * from "./matchers.js";

// Import all holiday functions for easy access to groups
import { getHolidays as getUS } from "./countries/us.js";
import { getHolidays as getSM } from "./countries/sm.js";
import { getHolidays as getGR } from "./countries/gr.js";
import {
  getHolidays as getDE,
  getRegionalHolidays as getDERegions,
} from "./countries/de.js";
import {
  getHolidays as getES,
  getRegionalHolidays as getESRegions,
} from "./countries/es.js";
import {
  getHolidays as getFR,
  getRegionalHolidays as getFRRegions,
} from "./countries/fr.js";
import {
  getHolidays as getIT,
  getRegionalHolidays as getITRegions,
} from "./countries/it.js";
import {
  getHolidays as getPT,
  getRegionalHolidays as getPTRegions,
} from "./countries/pt.js";
import { getHolidays as getAT } from "./countries/at.js";
import { getHolidays as getBE } from "./countries/be.js";
import { getHolidays as getBG } from "./countries/bg.js";
import { getHolidays as getCY } from "./countries/cy.js";
import { getHolidays as getCZ } from "./countries/cz.js";
import { getHolidays as getDK } from "./countries/dk.js";
import { getHolidays as getEE } from "./countries/ee.js";
import { getHolidays as getFI } from "./countries/fi.js";
import { getHolidays as getHR } from "./countries/hr.js";
import { getHolidays as getHU } from "./countries/hu.js";
import { getHolidays as getIE } from "./countries/ie.js";
import { getHolidays as getLT } from "./countries/lt.js";
import { getHolidays as getLU } from "./countries/lu.js";
import { getHolidays as getLV } from "./countries/lv.js";
import { getHolidays as getMT } from "./countries/mt.js";
import {
  getHolidays as getNL,
  getOfficialHolidays as getNLOfficial,
  getRegionalHolidays as getNLRegions,
} from "./countries/nl.js";
import { getHolidays as getPL } from "./countries/pl.js";
import { getHolidays as getRO } from "./countries/ro.js";
import { getHolidays as getSE } from "./countries/se.js";
import { getHolidays as getSI } from "./countries/si.js";
import { getHolidays as getSK } from "./countries/sk.js";

/**
 * Predefined holiday groups, keyed by ISO 3166-1 alpha-2 country code.
 *
 * - `all`: the statutory nationwide public holidays of the country
 * - `regions`: for countries with regional public holidays, the holidays of each
 *   region (nationwide + regional ones) keyed by ISO 3166-2 code without the country prefix.
 *   `NL.regions` are the Caribbean Netherlands, which have their own complete list
 * - `NL.official`: `NL.all` plus Goede Vrijdag and Bevrijdingsdag, official holidays that
 *   are days off only where the employer or the collective agreement grants them
 * - `US.federal`: US federal holidays only; `US.all` adds common non-federal ones
 * - `GR.statutory`: the nine holidays mandatory for the whole Greek workforce; `GR.all`
 *   adds the customary Clean Monday, Good Friday and Whit Monday
 */
export const holidays = {
  AT: {
    all: getAT(),
  },
  BE: {
    all: getBE(),
  },
  BG: {
    all: getBG(),
  },
  CY: {
    all: getCY(),
  },
  CZ: {
    all: getCZ(),
  },
  DE: {
    all: getDE(),
    regions: getDERegions(),
  },
  DK: {
    all: getDK(),
  },
  EE: {
    all: getEE(),
  },
  ES: {
    all: getES(),
    regions: getESRegions(),
  },
  FI: {
    all: getFI(),
  },
  FR: {
    all: getFR(),
    regions: getFRRegions(),
  },
  HR: {
    all: getHR(),
  },
  HU: {
    all: getHU(),
  },
  IE: {
    all: getIE(),
  },
  IT: {
    all: getIT(),
    regions: getITRegions(),
  },
  LT: {
    all: getLT(),
  },
  LU: {
    all: getLU(),
  },
  LV: {
    all: getLV(),
  },
  MT: {
    all: getMT(),
  },
  NL: {
    all: getNL(),
    official: getNLOfficial(),
    regions: getNLRegions(),
  },
  PL: {
    all: getPL(),
  },
  PT: {
    all: getPT(),
    regions: getPTRegions(),
  },
  RO: {
    all: getRO(),
  },
  SE: {
    all: getSE(),
  },
  SI: {
    all: getSI(),
  },
  SK: {
    all: getSK(),
  },
  GR: {
    statutory: getGR(),
    all: getGR(true),
  },
  SM: {
    all: getSM(),
  },
  US: {
    federal: getUS(true),
    all: getUS(),
  },
};
