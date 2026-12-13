type PathCharacterProps = {
  className?: string;
  locked?: boolean;
};

const UNIT_TWO_COLORED_SRC = "/icons/hum_colored.png";
const UNIT_TWO_GRAYSCALE_SRC = "/icons/hum_grayscale.png";
const UNIT_THREE_COLORED_SRC = "/icons/hum2_colored.png";
const UNIT_THREE_GRAYSCALE_SRC = "/icons/hum2_grayscale.png";

/**
 * Combine caller sizing with object-contain so the PNG mascot fills its box.
 *
 * @param className Caller sizing and placement classes.
 */
function characterClassName(className: string): string {
  return `${className} object-contain`.trim();
}

/**
 * Unit 2 shopper (Lin holding hangers) placed on the left side of the path.
 * Locked units swap in the grayscale PNG instead of a CSS filter.
 */
export function UnitTwoShopper({ className = "", locked = false }: PathCharacterProps) {
  const src = locked ? UNIT_TWO_GRAYSCALE_SRC : UNIT_TWO_COLORED_SRC;
  return (
    // Path mascots are public PNG assets; a plain image tag matches DuoMascot.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Unit 2 path character"
      aria-label="Unit 2 path character"
      className={characterClassName(className)}
      data-locked={locked ? "true" : "false"}
    />
  );
}

/**
 * Unit 3 character (Oscar with bees) placed on the right side of the path.
 * Locked units swap in the grayscale PNG instead of a CSS filter.
 */
export function UnitThreeTraveler({ className = "", locked = false }: PathCharacterProps) {
  const src = locked ? UNIT_THREE_GRAYSCALE_SRC : UNIT_THREE_COLORED_SRC;
  return (
    // Path mascots are public PNG assets; a plain image tag matches DuoMascot.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Unit 3 path character"
      aria-label="Unit 3 path character"
      className={characterClassName(className)}
      data-locked={locked ? "true" : "false"}
    />
  );
}
