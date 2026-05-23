export default function PhotoSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="aspect-square rounded-2xl shimmer"
          style={{ animationDelay: `${(i % 5) * 0.1}s` }}
        />
      ))}
    </div>
  );
}
