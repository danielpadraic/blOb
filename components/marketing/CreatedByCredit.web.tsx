export function CreatedByCredit() {
  return (
    <a
      className="created-by"
      href="https://rw-d.dev"
      target="_blank"
      rel="noopener"
      aria-label="Created by RW Dev"
    >
      <span>Created by</span>
      <svg width="18" height="18" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="13" fill="#f5f5f2" />
        <g fill="none" stroke="#111214" strokeWidth="4.8" strokeLinecap="square" strokeLinejoin="round">
          <path d="M12 46V18h11c7 0 11 4 11 10s-4 10-11 10H12m12 0 10 8" />
          <path d="m35 18 5 28 7-18 7 18 5-28" />
        </g>
      </svg>
    </a>
  );
}
