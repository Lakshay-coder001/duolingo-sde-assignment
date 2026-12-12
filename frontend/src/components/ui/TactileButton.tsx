import type { ButtonHTMLAttributes, ReactNode } from "react";

type TactileTone = "green" | "blue" | "gray" | "gold" | "red";

type TactileButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: TactileTone;
  children: ReactNode;
};

const TONE_CLASS: Record<TactileTone, string> = {
  green:
    "border-duo-green-shadow bg-duo-green text-white hover:brightness-105 disabled:border-duo-border disabled:bg-duo-muted",
  blue: "border-duo-blue-shadow bg-duo-blue text-white hover:brightness-105 disabled:border-duo-border disabled:bg-duo-muted",
  gray: "border-duo-border bg-duo-surface text-duo-muted hover:bg-duo-hover disabled:bg-duo-locked",
  gold: "border-duo-gold-shadow bg-duo-gold text-duo-text hover:brightness-105 disabled:border-duo-border disabled:bg-duo-muted",
  red: "border-duo-red-shadow bg-duo-red text-white hover:brightness-105 disabled:border-duo-border disabled:bg-duo-muted",
};

/**
 * Shared 3D tactile control with Duolingo-style `border-b-4` press feedback.
 */
export function TactileButton({
  tone = "green",
  className = "",
  children,
  type = "button",
  ...props
}: TactileButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center rounded-2xl border-b-4 px-4 text-sm font-extrabold uppercase tracking-wide transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-0.5 active:border-b-0 disabled:cursor-not-allowed ${TONE_CLASS[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
