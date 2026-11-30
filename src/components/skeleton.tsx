// Grey placeholder shapes shown while a list loads, with a gentle shimmer
// (globals.css). Screen readers hear the label instead.
export function SkeletonCards({
  label,
  count = 2,
}: {
  label: string;
  count?: number;
}) {
  return (
    <div className="skeleton-list" role="status">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton-card" aria-hidden="true">
          <div className="skeleton skeleton-photo" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line skeleton-short" />
        </div>
      ))}
    </div>
  );
}

// Without a label the rows are decorative (when a status line nearby already
// says what is loading).
export function SkeletonRows({
  label,
  count = 4,
}: {
  label?: string;
  count?: number;
}) {
  return (
    <div
      className="skeleton-list"
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
    >
      {label && <span className="sr-only">{label}</span>}
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton-row" aria-hidden="true">
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line skeleton-short" />
        </div>
      ))}
    </div>
  );
}
