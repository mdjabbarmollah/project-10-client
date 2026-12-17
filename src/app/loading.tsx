export default function Loading() {
  return (
    <div className="min-h-screen bg-canvas px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="h-4 w-32 animate-pulse rounded bg-line" />
        <div className="mt-6 h-10 w-72 animate-pulse rounded bg-line" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-line" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-line/70" />)}
        </div>
      </div>
    </div>
  );
}
