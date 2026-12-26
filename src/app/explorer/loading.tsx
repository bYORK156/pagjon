export default function ExplorerLoading() {
  return (
    <div className="min-h-screen bg-surface-canvas px-4 py-6 md:px-6">
      <div className="mx-auto flex max-w-6xl animate-pulse flex-col gap-5">
        <div className="h-12 w-full rounded-full bg-white/80" />
        <div className="flex gap-2">
          <div className="h-12 w-24 rounded-full bg-white/80" />
          <div className="h-12 w-32 rounded-full bg-sun-gold/60" />
          <div className="h-12 w-28 rounded-full bg-white/80" />
        </div>
        <div className="h-96 rounded-[28px] bg-white/80" />
      </div>
    </div>
  );
}
