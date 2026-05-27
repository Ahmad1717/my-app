export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 animate-pulse">
      <div className="mb-8 h-8 w-48 rounded-md bg-gray-200" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr]">
        <div className="h-80 rounded-lg bg-gray-200" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-md bg-gray-200" />
          ))}
        </div>
      </div>
    </div>
  );
}
