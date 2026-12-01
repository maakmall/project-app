export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full flex-col items-center justify-center gap-4"
    >
      <span className="size-10 rounded-full border-4 border-gray-200 border-t-gray-900 animate-spin" />
      <p className="font-mono text-gray-600 tracking-wide">Please wait...</p>
    </div>
  );
}
