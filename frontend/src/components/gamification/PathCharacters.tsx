type PathCharacterProps = {
  className?: string;
  locked?: boolean;
};

/**
 * Combine the caller class with grayscale when the unit is locked.
 *
 * @param className Caller sizing and placement classes.
 * @param locked When true, the character is drawn in grayscale.
 */
function characterClassName(className: string, locked: boolean): string {
  return locked ? `${className} grayscale`.trim() : className;
}

/**
 * Original Unit 2 shopper illustration placed on the left side of the path.
 * Body, hair, arms, and bags use Bézier curves. Locked units render grayscale.
 */
export function UnitTwoShopper({ className = "", locked = false }: PathCharacterProps) {
  return (
    <svg
      viewBox="0 0 120 140"
      className={characterClassName(className, locked)}
      role="img"
      aria-label="Unit 2 path character"
      data-locked={locked ? "true" : "false"}
    >
      <ellipse cx="60" cy="130" rx="30" ry="5.5" fill="#d9d9d9" opacity="0.72" />
      <path d="M34 86c-11 8-16 22-12 34 7-3 13-8 18-7-3-9-5-18-6-27z" fill="#6f4a2c" />
      <path d="M86 86c11 8 16 22 12 34-7-3-13-8-18-7 3-9 5-18 6-27z" fill="#6f4a2c" />
      <path
        d="M60 46c-18 0-30 14-30 34 0 22 12 38 30 40 18-2 30-18 30-40 0-20-12-34-30-34z"
        fill="#c9844a"
      />
      <path
        d="M60 72c-10 1-16 10-15 20 1 9 7 15 15 16 8-1 14-7 15-16 1-10-5-19-15-20z"
        fill="#e7b27a"
      />
      <path d="M32 52c4-16 14-26 28-26s24 10 28 26c-8-6-17-9-28-9s-20 3-28 9z" fill="#5b3a24" />
      <path d="M34 56c-8 2-14 8-14 16 6-4 12-6 18-6-2-4-3-7-4-10z" fill="#4a2e1c" />
      <circle cx="48" cy="70" r="7.2" fill="#ffffff" />
      <circle cx="72" cy="70" r="7.2" fill="#ffffff" />
      <circle cx="49.6" cy="71.2" r="3.3" fill="#3c3c3c" />
      <circle cx="73.6" cy="71.2" r="3.3" fill="#3c3c3c" />
      <circle cx="51.2" cy="69.6" r="1.1" fill="#ffffff" />
      <circle cx="75.2" cy="69.6" r="1.1" fill="#ffffff" />
      <path
        d="M53 86c3.2 4.4 10.8 4.4 14 0"
        fill="none"
        stroke="#8a5428"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M28 108c0-6 4-10 10-10h8v22H32c-2 0-4-2-4-4v-8z" fill="#1cb0f6" />
      <path d="M74 98h8c6 0 10 4 10 10v8c0 2-2 4-4 4H74V98z" fill="#ff4b4b" />
      <path
        d="M36 98c0-5 2-8 6-8M84 98c0-5-2-8-6-8"
        fill="none"
        stroke="#777777"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Original Unit 3 traveler illustration placed on the right side of the path.
 * Body, hat, arms, and suitcase use Bézier curves. Locked units render grayscale.
 */
export function UnitThreeTraveler({ className = "", locked = false }: PathCharacterProps) {
  return (
    <svg
      viewBox="0 0 120 140"
      className={characterClassName(className, locked)}
      role="img"
      aria-label="Unit 3 path character"
      data-locked={locked ? "true" : "false"}
    >
      <ellipse cx="60" cy="130" rx="30" ry="5.5" fill="#d9d9d9" opacity="0.72" />
      <path d="M32 88c-12 9-16 23-10 34 7-4 13-8 18-6-4-9-6-18-8-28z" fill="#2f628c" />
      <path d="M88 88c12 9 16 23 10 34-7-4-13-8-18-6 4-9 6-18 8-28z" fill="#2f628c" />
      <path
        d="M60 50c-17 0-29 13-29 32 0 21 12 36 29 38 17-2 29-17 29-38 0-19-12-32-29-32z"
        fill="#4f8fbf"
      />
      <path
        d="M60 74c-9 1-15 9-14 19 1 8 6 14 14 15 8-1 13-7 14-15 1-10-5-18-14-19z"
        fill="#86b8d8"
      />
      <path d="M30 54c6-18 16-28 30-28s24 10 30 28c-8-5-18-8-30-8s-22 3-30 8z" fill="#ffc800" />
      <path d="M28 56c8 4 20 6 32 6s24-2 32-6c-2 5-6 8-12 9H40c-6-1-10-4-12-9z" fill="#e5b400" />
      <circle cx="48" cy="72" r="7.2" fill="#ffffff" />
      <circle cx="72" cy="72" r="7.2" fill="#ffffff" />
      <circle cx="49.6" cy="73.2" r="3.3" fill="#3c3c3c" />
      <circle cx="73.6" cy="73.2" r="3.3" fill="#3c3c3c" />
      <circle cx="51.2" cy="71.6" r="1.1" fill="#ffffff" />
      <circle cx="75.2" cy="71.6" r="1.1" fill="#ffffff" />
      <path
        d="M53 88c3 3.6 11 3.6 14 0"
        fill="none"
        stroke="#2d5f86"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M78 104c0-4 3-7 8-7h12c4 0 7 3 7 7v12c0 3-2 5-5 5H83c-3 0-5-2-5-5v-12z"
        fill="#ce82ff"
      />
      <path
        d="M86 97c0-4 2-6 6-6s6 2 6 6"
        fill="none"
        stroke="#a568d6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
