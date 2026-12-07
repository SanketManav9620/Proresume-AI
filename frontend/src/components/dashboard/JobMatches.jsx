/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/JobMatches.jsx
 * ============================================================================
 * Live openings matched to the resume, with a "posted within" filter.
 *
 * DATE FILTER
 * "Any time / Past week / Past month" re-queries LinkedIn through GET /jobs
 * rather than filtering the listings already on screen: the analysis only
 * returns a handful, and narrowing a handful by date usually leaves nothing.
 *
 *  - Each range is cached once fetched, so switching back and forth never
 *    re-hits LinkedIn, which rate-limits quick repeated searches.
 *  - Changing range mid-request aborts the request being replaced, so a slow
 *    "month" response can never overwrite a later "week" choice.
 *  - The backend reports `complete: false` when LinkedIn timed out or
 *    rate-limited it. That is worded as "try again", never as "nothing was
 *    posted", because the two mean different things to someone job hunting.
 *  - If the analysis itself came back without listings (the search timed out
 *    during analysis), the panel fetches them on its own instead of hiding.
 *
 * The control is a set of native radio inputs, so arrow-key navigation and
 * screen reader semantics come from the browser rather than being rebuilt.
 * ============================================================================
 */

import { useEffect, useId, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Search, Building2, MapPin, Clock, ArrowUpRight, RotateCw } from "lucide-react";
import { Panel } from "./Panel";
import { searchJobsApi } from "../../services/api";

const RANGES = [
  { value: "any", label: "Any time", phrase: "matched to your profile" },
  { value: "week", label: "Past week", phrase: "posted in the past week" },
  { value: "month", label: "Past month", phrase: "posted in the past month" },
];
const rangeOf = (v) => RANGES.find((r) => r.value === v) || RANGES[0];

// Stable fallbacks. `jobs` is an effect dependency: a `= []` default would be a
// new array on every render, re-running the reset effect, which refetches,
// which re-renders — an endless loop of LinkedIn requests.
const NO_JOBS = [];
const NO_QUERY = {};
const NO_SKILLS = [];

/**
 * LinkedIn marks listings under a day old with a different element, which the
 * scraper does not read, so `agoTime` comes back empty for the very freshest
 * jobs. Fall back to the ISO `date` it does return.
 */
const ageOf = (job) => {
  if (job.agoTime) return job.agoTime;
  if (!job.date) return "";
  const posted = new Date(`${job.date}T00:00:00`);
  if (Number.isNaN(posted.getTime())) return "";
  const days = Math.floor((Date.now() - posted.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
};

export const JobMatches = ({ jobs = NO_JOBS, query = NO_QUERY }) => {
  const groupName = useId();
  const [range, setRange] = useState("any");
  const [searchTerm, setSearchTerm] = useState("");
  // { [range]: { jobs, complete } } — what each range returned, once fetched
  const [cache, setCache] = useState({});
  const [loadingRange, setLoadingRange] = useState(null);
  const [error, setError] = useState(null);
  const inflight = useRef(null);

  const skills = query.skills || NO_SKILLS;
  const skillsKey = skills.join(",");
  const { location = "", experienceLevel = "" } = query;
  const canQuery = Boolean(skillsKey && location);

  /** Fetches one range, replacing any request already in flight. */
  const load = async (r) => {
    if (!canQuery) return;
    inflight.current?.abort();
    const controller = new AbortController();
    inflight.current = controller;

    setLoadingRange(r);
    setError(null);
    try {
      const result = await searchJobsApi({
        skills,
        location,
        experienceLevel,
        range: r,
        signal: controller.signal,
      });
      setCache((c) => ({ ...c, [r]: { jobs: result.jobs, complete: result.complete } }));
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(
        e instanceof TypeError
          ? "Couldn't reach the job search. Check your connection and try again."
          : e.message
      );
    } finally {
      if (inflight.current === controller) {
        inflight.current = null;
        setLoadingRange(null);
      }
    }
  };

  // A new analysis resets the panel. Listings that came with it seed "any";
  // if there were none (the search timed out during analysis), fetch them.
  useEffect(() => {
    inflight.current?.abort();
    setRange("any");
    setSearchTerm("");
    setError(null);
    setLoadingRange(null);
    if (jobs.length) {
      setCache({ any: { jobs, complete: true } });
    } else {
      setCache({});
      if (canQuery) load("any");
    }
    return () => inflight.current?.abort();
    // `load` reads the same primitives listed here; it is intentionally not a dep.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, skillsKey, location, experienceLevel]);

  const selectRange = (r) => {
    setRange(r);
    setError(null);
    if (cache[r]) {
      // Already have it: cancel whatever was loading and show it instantly.
      inflight.current?.abort();
      inflight.current = null;
      setLoadingRange(null);
    } else {
      load(r);
    }
  };

  const entry = cache[range];
  // With a date window the panel says "newest first", and LinkedIn's guest
  // endpoint ignores its own sort parameter, so order by the listing date here
  // to make that true. Listings without a date keep their place at the end.
  const list = useMemo(() => {
    const raw = entry?.jobs ?? NO_JOBS;
    if (range === "any") return raw;
    const t = (j) => (j.date ? Date.parse(j.date) || 0 : 0);
    return [...raw].sort((a, b) => t(b) - t(a));
  }, [entry, range]);
  const isLoading = loadingRange === range;

  const filteredJobs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter((j) =>
      [j.position, j.company, j.location]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q))
    );
  }, [list, searchTerm]);

  if (!jobs.length && !canQuery) return null;

  const { phrase } = rangeOf(range);
  const description = isLoading && !entry
    ? `Searching for listings ${phrase}…`
    : searchTerm
    ? `${filteredJobs.length} of ${list.length} listings ${phrase} match "${searchTerm}".`
    : `${list.length} ${list.length === 1 ? "listing" : "listings"} ${phrase}${
        range === "any" ? "" : ", newest first"
      }.`;

  return (
    <Panel title="Open roles right now" description={description}>
      {/* ---- toolbar ------------------------------------------------- */}
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <fieldset disabled={!canQuery}>
          <legend className="sr-only">Show listings posted</legend>
          <div className="inline-flex rounded-xl border border-hairline bg-ink-panel p-1">
            {RANGES.map(({ value, label }) => {
              const selected = range === value;
              return (
                <label
                  key={value}
                  className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet ${
                    selected
                      ? "bg-violet/15 font-medium text-paper ring-1 ring-inset ring-violet/45"
                      : "text-muted hover:text-paper"
                  }`}
                >
                  <input
                    type="radio"
                    name={groupName}
                    value={value}
                    checked={selected}
                    onChange={() => selectRange(value)}
                    className="sr-only"
                  />
                  {label}
                  {loadingRange === value && (
                    <RotateCw
                      className="h-3 w-3 animate-spin text-violet"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="relative w-full sm:w-64">
          <label htmlFor="job-filter" className="sr-only">
            Filter listings by title, company or location
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dim"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            id="job-filter"
            type="search"
            placeholder="Filter listings"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-hairline bg-ink-panel py-2.5 pl-9 pr-3 text-sm text-paper placeholder:text-dim focus:border-violet/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Announces result changes for screen readers */}
      <p className="sr-only" aria-live="polite">
        {isLoading ? "Loading listings." : description}
      </p>

      {/* ---- body ---------------------------------------------------- */}
      <div className={`transition-opacity ${isLoading && entry ? "opacity-50" : ""}`}>
        {error ? (
          <Notice
            message={error}
            actionLabel="Try again"
            onAction={() => load(range)}
          />
        ) : isLoading && !entry ? (
          <Skeleton />
        ) : entry && !entry.complete && list.length === 0 ? (
          <Notice
            message="LinkedIn didn't answer in time. It limits searches made in quick succession, so give it a few seconds."
            actionLabel="Try again"
            onAction={() => load(range)}
          />
        ) : list.length === 0 ? (
          <Notice
            message={`Nothing matching your profile was ${phrase.replace("matched to your profile", "found")}.`}
            actionLabel={range === "week" ? "Widen to the past month" : range === "month" ? "Show any time" : null}
            onAction={() => selectRange(range === "week" ? "month" : "any")}
          />
        ) : filteredJobs.length === 0 ? (
          <Notice
            message={`No listings match \u201c${searchTerm}\u201d.`}
            actionLabel="Clear the filter"
            onAction={() => setSearchTerm("")}
          />
        ) : (
          <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job, idx) => (
              <JobCard key={job.jobUrl || idx} job={job} />
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
};

JobMatches.propTypes = {
  jobs: PropTypes.array,
  query: PropTypes.shape({
    skills: PropTypes.array,
    location: PropTypes.string,
    experienceLevel: PropTypes.string,
  }),
};

/* ---- pieces ------------------------------------------------------- */

const JobCard = ({ job }) => {
  const age = ageOf(job);
  return (
    <article className="flex flex-col border-t border-hairline py-5">
      <div className="flex items-start gap-3">
        {job.companyLogo && (
          <img
            src={job.companyLogo}
            alt=""
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-1 ring-1 ring-hairline"
          />
        )}
        <h3 className="t-card-title line-clamp-2 text-paper">{job.position}</h3>
      </div>

      <dl className="mt-3 space-y-1.5 text-sm text-muted">
        <div className="flex items-center gap-2">
          <dt className="sr-only">Company</dt>
          <Building2 className="h-3.5 w-3.5 shrink-0 text-dim" strokeWidth={1.8} aria-hidden="true" />
          <dd className="truncate">{job.company}</dd>
        </div>
        {job.location && (
          <div className="flex items-center gap-2">
            <dt className="sr-only">Location</dt>
            <MapPin className="h-3.5 w-3.5 shrink-0 text-dim" strokeWidth={1.8} aria-hidden="true" />
            <dd className="truncate">{job.location}</dd>
          </div>
        )}
        {age && (
          <div className="flex items-center gap-2">
            <dt className="sr-only">Posted</dt>
            <Clock className="h-3.5 w-3.5 shrink-0 text-dim" strokeWidth={1.8} aria-hidden="true" />
            <dd className="truncate">{age}</dd>
          </div>
        )}
      </dl>

      {job.jobUrl && (
        <a
          href={job.jobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-fit items-center gap-1.5 rounded text-sm font-semibold text-violet transition-colors hover:text-paper"
        >
          View listing
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">
            for {job.position} at {job.company}, opens in a new tab
          </span>
        </a>
      )}
    </article>
  );
};

JobCard.propTypes = { job: PropTypes.object.isRequired };

/** Empty, error and rate-limit states: say what happened, offer the way out. */
const Notice = ({ message, actionLabel, onAction }) => (
  <div className="border-t border-hairline py-12 text-center">
    <p className="mx-auto max-w-md text-sm text-muted">{message}</p>
    {actionLabel && (
      <button
        type="button"
        onClick={onAction}
        className="mt-3 rounded text-sm font-semibold text-violet underline decoration-violet/35 underline-offset-[5px] transition-colors hover:text-paper"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

Notice.propTypes = {
  message: PropTypes.string.isRequired,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
};

/** Placeholder rows in the shape of the real cards, so nothing jumps on load. */
const Skeleton = () => (
  <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <div key={i} className="border-t border-hairline py-5">
        <div className="h-4 w-4/5 animate-pulse rounded bg-ink-panel" />
        <div className="mt-4 h-3 w-1/2 animate-pulse rounded bg-ink-panel" />
        <div className="mt-2.5 h-3 w-2/5 animate-pulse rounded bg-ink-panel" />
        <div className="mt-2.5 h-3 w-1/3 animate-pulse rounded bg-ink-panel" />
      </div>
    ))}
  </div>
);
