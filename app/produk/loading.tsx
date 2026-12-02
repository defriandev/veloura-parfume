export default function CatalogLoading() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-14 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-border-subtle pb-6">
        <div className="h-3 w-28 animate-pulse bg-surface-elevated" />
        <div className="h-10 w-64 animate-pulse bg-surface-elevated" />
      </div>
      <div className="h-14 w-full animate-pulse border border-border-subtle bg-surface" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[4/5] animate-pulse border border-border-subtle bg-surface"
          />
        ))}
      </div>
    </main>
  );
}
