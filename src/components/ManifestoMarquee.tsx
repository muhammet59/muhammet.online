"use client";

interface ManifestoMarqueeProps {
  items: string[];
}

export function ManifestoMarquee({ items }: ManifestoMarqueeProps) {
  const loopItems = [...items, ...items];

  return (
    <section
      aria-label="Engineering principles"
      className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]/55 py-4 backdrop-blur-md"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[var(--background)] to-transparent sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[var(--background)] to-transparent sm:w-28" />

      <div className="animate-marquee flex w-max items-center gap-3 whitespace-nowrap">
        {loopItems.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--muted-foreground)] uppercase">
              {item}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--neu-accent)]/70"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
