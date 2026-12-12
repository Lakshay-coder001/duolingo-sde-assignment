type GuidebookIconProps = {
  className?: string;
};

/**
 * Original solid white guidebook mark: three left binder tabs and page lines.
 */
export function GuidebookIcon({ className = "h-4 w-4" }: GuidebookIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="6.2" y="3.2" width="14.2" height="17.6" rx="2.2" fill="#ffffff" />
      <rect x="3.2" y="6.1" width="4.4" height="2.3" rx="1.15" fill="#ffffff" />
      <rect x="3.2" y="10.85" width="4.4" height="2.3" rx="1.15" fill="#ffffff" />
      <rect x="3.2" y="15.6" width="4.4" height="2.3" rx="1.15" fill="#ffffff" />
      <path
        d="M10.2 8.2h7.2M10.2 12h7.2M10.2 15.8h5.4"
        fill="none"
        stroke="#8ee000"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
