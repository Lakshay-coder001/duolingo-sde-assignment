type StatsIconProps = {
  className?: string;
};

/**
 * Layered orange-and-yellow flame used by the streak control.
 */
export function FlameStatIcon({ className = "h-6 w-6" }: StatsIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12.2 2.4c.4 3.2-1.4 4.6-2.8 6.2-1.6 1.8-2.8 3.4-2.8 6 0 3.6 2.6 6.2 5.6 6.2s5.6-2.5 5.6-6.3c0-3.2-1.6-5-3.2-6.6-.4 1.8-1.4 2.8-2.6 3.4.6-3.2-.2-6.2.2-8.9z"
        fill="#ff9600"
      />
      <path
        d="M12.1 10.2c.3 1.6-.4 2.6-1.2 3.5-.8 1-1.4 1.8-1.4 3.1 0 1.8 1.3 3.1 2.8 3.1s2.8-1.3 2.8-3.2c0-1.6-.8-2.6-1.6-3.4-.2.9-.7 1.4-1.3 1.7.3-1.6-.1-3.2-.1-4.8z"
        fill="#ffc800"
      />
      <path
        d="M11.8 16.4c.4.8.3 1.6-.2 2.2 1.4-.2 2.2-1.2 2.2-2.4 0-.8-.3-1.4-.8-1.8-.1.8-.5 1.4-1.2 2z"
        fill="#fff4c2"
      />
    </svg>
  );
}

/**
 * Multi-faceted 3D crystal hexagon used by the gems control.
 */
export function GemStatIcon({ className = "h-6 w-6" }: StatsIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M8.1 3.4h7.8L21.2 9.1 12 21.2 2.8 9.1z" fill="#1899d6" />
      <path d="M8.1 3.4 12 8.8 15.9 3.4z" fill="#84d8ff" />
      <path d="M8.1 3.4 2.8 9.1h5.6z" fill="#49c0f8" />
      <path d="M15.9 3.4 21.2 9.1h-5.6z" fill="#1cb0f6" />
      <path d="M2.8 9.1 8.4 9.1 12 21.2z" fill="#1493d4" />
      <path d="M21.2 9.1 15.6 9.1 12 21.2z" fill="#0f7eae" />
      <path d="M8.4 9.1h7.2L12 21.2z" fill="#1cb0f6" />
      <path d="M8.4 9.1 12 8.8 15.6 9.1 12 12.4z" fill="#b8ecff" />
      <path d="M9.6 4.6h3.2L12 7.4z" fill="#e8f8ff" />
    </svg>
  );
}

/**
 * Glossy filled red heart used by the hearts control.
 */
export function HeartStatIcon({ className = "h-6 w-6" }: StatsIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 20.4S3.6 15.2 3.6 9.6A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8.4 2.2c0 5.6-8.4 10.8-8.4 10.8z"
        fill="#ff4b4b"
      />
      <path
        d="M7.4 8.2c.8-1.4 2.4-1.8 3.4-.8.2.2.2.6 0 .8-1 .8-1.6 1.8-1.6 3.1 0 .3-.3.5-.6.4-1.3-.4-2-1.8-1.2-3.5z"
        fill="#ff8a8a"
      />
    </svg>
  );
}
