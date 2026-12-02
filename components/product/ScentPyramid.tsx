import type { ScentNotes } from "@/lib/types/product";

interface ScentPyramidProps {
  notes: ScentNotes;
  accentColor: string;
}

export function ScentPyramid({ notes, accentColor }: ScentPyramidProps) {
  const tiers = [
    { label: "Top Notes", subtitle: "Kesan pertama (0–15 menit)", items: notes.top },
    {
      label: "Middle Notes",
      subtitle: "Jantung aroma (15 menit – 3 jam)",
      items: notes.middle,
    },
    {
      label: "Base Notes",
      subtitle: "Jejak akhir (3+ jam)",
      items: notes.base,
    },
  ] as const;

  return (
    <div className="space-y-4 border-t border-border-subtle pt-6">
      <h2 className="font-serif text-2xl tracking-[-0.02em] text-foreground">Piramida Aroma</h2>

      <div className="divide-y divide-border-subtle border border-border-subtle bg-surface">
        {tiers.map((tier) => (
          <div
            key={tier.label}
            className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-12 sm:items-center"
          >
            <div className="sm:col-span-5">
              <p className="font-mono text-xs" style={{ color: accentColor }}>
                {tier.label}
              </p>
              <p className="font-mono text-[11px] text-muted">{tier.subtitle}</p>
            </div>
            <p className="text-sm text-foreground sm:col-span-7">{tier.items.join(" · ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
