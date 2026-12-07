/**
 * ============================================================================
 * FILE: frontend/src/utils/region.js
 * ============================================================================
 * Location and money, shown the Indian way.
 *
 * The backend (utils/regionNormalizer.js) already guarantees an INR salary and
 * a location that falls back to India. These helpers repeat that guarantee on
 * the client, so the report stays right even against an older backend.
 * ============================================================================
 */

export const DEFAULT_LOCATION = "India";

const NO_LOCATION =
  /^(n\/?a|na|none|null|nil|unknown|remote|anywhere|-+|not\s+(specified|mentioned|provided|found|available|stated|given))\.?$/i;

/** The resume's location, or India when it names none. */
export function locationOf(raw) {
  const loc = typeof raw === "string" ? raw.trim() : "";
  return !loc || NO_LOCATION.test(loc) ? DEFAULT_LOCATION : loc;
}

// Approximate, mirrors INR_PER_UNIT in backend/config/constants.js.
const INR_PER_UNIT = { USD: 88, EUR: 102, GBP: 117, CAD: 63, AUD: 58, SGD: 68, AED: 24 };

function codeOf(raw) {
  const c = String(raw || "").toUpperCase();
  if (!c || c.includes("INR") || c.includes("₹")) return "INR";
  if (c.includes("EUR") || c.includes("€")) return "EUR";
  if (c.includes("GBP") || c.includes("£")) return "GBP";
  for (const k of ["CAD", "AUD", "SGD", "AED"]) if (c.includes(k)) return k;
  return "USD";
}

/** The salary range in whole rupees, or null if there is none. */
export function inrRange(range) {
  if (!range) return null;
  const rate = INR_PER_UNIT[codeOf(range.currency)] || 1;
  let low = (Number(range.low) || 0) * rate;
  let high = (Number(range.high) || 0) * rate;
  if (rate === 1 && high > 0 && high < 1000) {
    // Quoted in lakhs per annum
    low *= 100000;
    high *= 100000;
  }
  return { low: Math.round(low), high: Math.round(high) };
}

const inrFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 1800000 -> "₹18,00,000" (Indian digit grouping) */
export const formatInr = (n) => `₹${inrFormat.format(n || 0)}`;

/** 1800000 -> "18", 1250000 -> "12.5": lakhs per annum */
export const toLakhs = (n) => {
  const l = (n || 0) / 100000;
  return Number.isInteger(l) ? String(l) : l.toFixed(1).replace(/\.0$/, "");
};
