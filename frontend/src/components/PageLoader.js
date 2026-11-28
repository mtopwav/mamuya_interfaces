import React from 'react';
import './PageLoader.css';

function SkeletonBlock({ className }) {
  return <span className={`sk ${className}`} />;
}

function PageSkeleton({ message }) {
  return (
    <div
      className="page-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message || 'Loading'}
    >
      <aside className="page-skeleton__sidebar">
        <div className="page-skeleton__brand">
          <SkeletonBlock className="sk-logo" />
          <SkeletonBlock className="sk-brand" />
        </div>
        {Array.from({ length: 8 }, (_, index) => (
          <SkeletonBlock key={index} className="sk-nav" />
        ))}
      </aside>
      <div className="page-skeleton__main">
        <header className="page-skeleton__header">
          <SkeletonBlock className="sk-title" />
          <div className="page-skeleton__header-actions">
            <SkeletonBlock className="sk-chip" />
            <SkeletonBlock className="sk-chip" />
            <SkeletonBlock className="sk-user" />
          </div>
        </header>
        <div className="page-skeleton__content">
          <div className="page-skeleton__cards">
            {Array.from({ length: 4 }, (_, index) => (
              <SkeletonBlock key={index} className="sk-card" />
            ))}
          </div>
          <div className="page-skeleton__panel">
            <SkeletonBlock className="sk-panel-title" />
            {Array.from({ length: 10 }, (_, index) => (
              <SkeletonBlock key={index} className="sk-row" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function InlineSkeleton({ message, rows = 4 }) {
  return (
    <div
      className="inline-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message || 'Loading'}
    >
      {Array.from({ length: rows }, (_, index) => (
        <SkeletonBlock key={index} className="sk-row" />
      ))}
    </div>
  );
}

/**
 * Layout skeleton shown while a page or a block of data is loading.
 * @param {boolean} fullPage - Full app shell (sidebar, header, content)
 * @param {string} message - Screen-reader status text
 */
function PageLoader({
  message = 'Loading...',
  fullPage = true
}) {
  if (fullPage) return <PageSkeleton message={message} />;
  return <InlineSkeleton message={message} />;
}

/** Table row skeleton while fetching database records */
export function TableDataLoader({ message = 'Loading data...', colSpan = 1 }) {
  return (
    <tr className="mamuya-loader-table-row">
      <td colSpan={colSpan} className="mamuya-loader-table-cell">
        <InlineSkeleton message={message} rows={3} />
      </td>
    </tr>
  );
}

/** Skeleton block inside page content */
export function InlineDataLoader({ message = 'Loading data...' }) {
  return (
    <div className="mamuya-loader-inline-wrap">
      <InlineSkeleton message={message} />
    </div>
  );
}

/** Compact loading label for buttons and tight spaces */
export function MiniLoader({ label }) {
  return (
    <span className="mamuya-mini-loader" role="status" aria-live="polite" aria-label={label || 'Loading'}>
      <span className="sk sk-mini" aria-hidden="true" />
      {label ? <span className="mamuya-mini-loader__label">{label}</span> : null}
    </span>
  );
}

export default PageLoader;
