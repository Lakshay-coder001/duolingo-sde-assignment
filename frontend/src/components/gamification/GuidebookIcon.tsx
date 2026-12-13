type GuidebookIconProps = {
  className?: string;
};

const GUIDEBOOK_SRC = "/icons/guidebook.png";

/**
 * White guidebook PNG for the unit banner.
 * Page lines and binder holes are transparent, so the colored banner shows through.
 */
export function GuidebookIcon({ className = "h-4 w-4" }: GuidebookIconProps) {
  return (
    // The guidebook mark is a public PNG; a plain image tag matches the nav icons.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={GUIDEBOOK_SRC} alt="" aria-hidden="true" className={`${className} object-contain`} />
  );
}
