import Link from "next/link";

import { CompactOwlMark } from "@/components/layout/NavIcons";

type BrandLogoProps = {
  compact?: boolean;
};

const WORDMARK_SRC = "/duolingo-logo.png";

/**
 * Duolingo wordmark. Desktop shows the saved green logo image; the collapsed
 * tablet rail uses the compact owl mark. A visually hidden `duolingo` label
 * keeps the existing wordmark assertion while the image carries `alt="duolingo"`.
 */
export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Link
      href="/learn"
      className="inline-flex items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
      aria-label="MTSDuolingo home"
    >
      {compact ? (
        <CompactOwlMark className="h-9 w-9" />
      ) : (
        <>
          {/* Public wordmark is a static asset; a plain image tag matches the requested markup. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={WORDMARK_SRC} alt="duolingo" className="h-7 w-auto" />
          <span className="sr-only">duolingo</span>
        </>
      )}
    </Link>
  );
}
