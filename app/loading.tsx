export default function HomeLoading() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="h-4 w-32 animate-pulse bg-surface-elevated" />
          <div className="h-14 w-3/4 animate-pulse bg-surface-elevated" />
          <div className="h-14 w-2/3 animate-pulse bg-surface-elevated" />
          <div className="h-4 w-full max-w-md animate-pulse bg-surface-elevated" />
        </div>
        <div className="aspect-[4/5] w-full animate-pulse border border-border-subtle bg-surface sm:aspect-square lg:col-span-6" />
      </div>
    </main>
  );
}
