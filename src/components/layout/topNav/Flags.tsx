// Inline SVG flags for the language toggle. Emoji flags are not used because Windows shows
// them as plain letters ("GB", "NO").

export function UkFlag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 30" aria-hidden="true" focusable="false">
      <clipPath id="flag-uk-quarters">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path
        d="M0,0 L60,30 M60,0 L0,30"
        clipPath="url(#flag-uk-quarters)"
        stroke="#c8102e"
        strokeWidth="4"
      />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
    </svg>
  );
}

export function JapanFlag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 30 20" aria-hidden="true" focusable="false">
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </svg>
  );
}

export function NorwayFlag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 16" aria-hidden="true" focusable="false">
      <rect width="22" height="16" fill="#ba0c2f" />
      <path d="M6,0 h4 v16 h-4 z M0,6 h22 v4 h-22 z" fill="#fff" />
      <path d="M7,0 h2 v16 h-2 z M0,7 h22 v2 h-22 z" fill="#00205b" />
    </svg>
  );
}
