type ComingSoonCardProps = {
  title: string;
  description: string;
};

/**
 * Explicit Stage 7 placeholder card. These surfaces announce deferred features
 * and never enable the locked bonus systems.
 */
export function ComingSoonCard({ title, description }: ComingSoonCardProps) {
  return (
    <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-4">
      <h2 className="text-lg font-extrabold text-duo-text">{title}</h2>
      <p className="mt-1 text-sm font-semibold text-duo-muted">{description}</p>
    </section>
  );
}
