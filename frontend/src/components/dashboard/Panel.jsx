/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/Panel.jsx
 * ============================================================================
 * The shared shell for every report section.
 *
 * Each of the nine sections previously repeated the same container string —
 * `bg-[#0e0722]/85 backdrop-blur-md rounded-3xl border border-purple-500/30
 * shadow-lg` — which meant nine places to edit and nine chances to drift. It
 * now lives here, on the same tokens as the landing page.
 *
 * The heavy purple glow is gone. Identical rounded cards with the same soft
 * shadow under each is the stock dashboard kit; hierarchy comes from the
 * hairline rules and spacing instead, matching the ledger language used in
 * "What the report covers".
 * ============================================================================
 */

import PropTypes from "prop-types";

export const Panel = ({ title, description, action, children, className = "" }) => (
  <section
    className={`rounded-2xl border border-violet/30 bg-ink-raised/70 p-6 backdrop-blur-xl sm:p-8 ${className}`}
  >
    {(title || action) && (
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {title && <h2 className="t-card-title text-[1.1875rem] text-paper">{title}</h2>}
          {description && (
            <p className="mt-1.5 max-w-xl text-sm text-dim">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
    )}
    {children}
  </section>
);

Panel.propTypes = {
  title: PropTypes.node,
  description: PropTypes.node,
  action: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
};

/**
 * A hairline-separated row. Used wherever the old design reached for another
 * nested card, which is what made the report read as boxes inside boxes.
 */
export const Row = ({ children, className = "" }) => (
  <div className={`flex gap-3 border-t border-hairline py-3.5 ${className}`}>
    {children}
  </div>
);

Row.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};
