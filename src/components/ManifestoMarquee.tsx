"use client";

interface ManifestoMarqueeProps {
  items: string[];
}

export function ManifestoMarquee({ items }: ManifestoMarqueeProps) {
  const track = [...items, ...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-[var(--neu-hairline)] bg-[var(--neu-surface)] py-3.5"
    >
      <div className="animate-marquee flex w-max items-center gap-8">
        {track.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
            <span className="font-mono text-xs font-medium tracking-[0.2em] text-[var(--neu-muted)] uppercase">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--neu-accent)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
