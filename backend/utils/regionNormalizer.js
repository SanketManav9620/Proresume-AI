/**
 * ============================================================================
 * FILE: backend/utils/regionNormalizer.js
 * ============================================================================
 * Makes two promises about every analysis, whatever the model returned:
 *
 *  1. `location` is the place written on the resume, or "India" when the
 *     resume does not name one (empty, "N/A", "Not specified", "Remote"...).
 *  2. The salary range is in Indian rupees, as whole annual amounts. Replies in
 *     lakhs (12 meaning 12 LPA) are expanded, and replies in another currency
 *     are converted at the approximate rates in config/constants.js.
 *
 * Hinglish: Location resume se aati hai, na mile toh "India". Salary hamesha
 * INR me, poore saal ke rupees me.
 * ============================================================================
 */

const { DEFAULT_LOCATION, INR_PER_UNIT } = require("../config/constants");

const NO_LOCATION =
  /^(n\/?a|na|none|null|nil|unknown|remote|anywhere|-+|not\s+(specified|mentioned|provided|found|available|stated|given))\.?$/i;

function normalizeLocation(raw) {
  const loc = typeof raw === "string" ? raw.trim() : "";
  if (!loc || NO_LOCATION.test(loc) || /not\s+(specified|mentioned|provided)/i.test(loc)) {
    return DEFAULT_LOCATION;
  }
  return loc;
}

/** "USD", "$", "US Dollars", "INR", "₹", "Rs" ... to an ISO code, or "" if unknown. */
function currencyCode(raw) {
  const c = String(raw || "").trim().toUpperCase();
  if (!c || c.includes("INR") || c.includes("₹") || /^RS\.?$|RUPEE/.test(c)) return "INR";
  if (c.includes("EUR") || c.includes("€")) return "EUR";
  if (c.includes("GBP") || c.includes("£") || c.includes("POUND")) return "GBP";
  if (c.includes("CAD")) return "CAD";
  if (c.includes("AUD")) return "AUD";
  if (c.includes("SGD")) return "SGD";
  if (c.includes("AED") || c.includes("DIRHAM")) return "AED";
  if (c.includes("USD") || c.includes("$") || c.includes("DOLLAR")) return "USD";
  return "";
}

function toNumber(v) {
  if (typeof v === "number") return v;
  const n = Number(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/** Rounds to the nearest ten thousand rupees, which is how ranges are quoted. */
const roundInr = (n) => Math.round(n / 10000) * 10000;

function normalizeSalary(salary) {
  const range = salary?.estimated_salary_range;
  if (!range) return salary;

  let low = toNumber(range.low);
  let high = toNumber(range.high);
  const code = currencyCode(range.currency);

  if (code && code !== "INR" && INR_PER_UNIT[code]) {
    low *= INR_PER_UNIT[code];
    high *= INR_PER_UNIT[code];
  } else if (high > 0 && high < 1000) {
    // Quoted in lakhs per annum: 12 means 12,00,000.
    low *= 100000;
    high *= 100000;
  }

  if (low > high) [low, high] = [high, low];

  return {
    ...salary,
    estimated_salary_range: {
      low: roundInr(low),
      high: roundInr(high),
      currency: "INR",
    },
  };
}

function normalizeRegion(analysis) {
  if (!analysis || typeof analysis !== "object") return analysis;
  analysis.location = normalizeLocation(analysis.location);
  if (analysis.salary_insights) {
    analysis.salary_insights = normalizeSalary(analysis.salary_insights);
  }
  return analysis;
}

module.exports = { normalizeRegion, normalizeLocation, normalizeSalary, currencyCode };
