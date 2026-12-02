export default function ProductDetailLoading() {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
      <div className="aspect-[4/5] w-full animate-pulse border border-border-subtle bg-surface sm:aspect-square lg:col-span-7" />
      <div className="space-y-4 lg:col-span-5">
        <div className="h-4 w-32 animate-pulse bg-surface-elevated" />
        <div className="h-12 w-3/4 animate-pulse bg-surface-elevated" />
        <div className="h-6 w-28 animate-pulse bg-surface-elevated" />
        <div className="h-24 w-full animate-pulse bg-surface-elevated" />
        <div className="h-12 w-full animate-pulse bg-surface-elevated" />
      </div>
    </main>
  );
}
