export default function HomeLoading() {
  return (
    <div className="hero-wash min-h-screen px-4 py-6 md:px-6">
      <div className="mx-auto flex max-w-6xl animate-pulse flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div className="h-10 w-32 rounded-full bg-white/80" />
          <div className="hidden h-12 w-80 rounded-full bg-deep-charcoal/20 md:block" />
          <div className="h-12 w-28 rounded-full bg-electric-lime/70" />
        </div>
        <div className="h-24 rounded-[28px] bg-white/80" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="h-28 rounded-[24px] bg-white/80" />
          <div className="h-28 rounded-[24px] bg-white/80" />
          <div className="h-28 rounded-[24px] bg-white/80" />
          <div className="h-28 rounded-[24px] bg-white/80" />
        </div>
        <div className="h-72 rounded-[32px] bg-deep-charcoal/20" />
      </div>
    </div>
  );
}
