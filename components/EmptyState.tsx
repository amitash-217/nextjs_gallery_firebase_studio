import Link from "next/link";

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
      <div className="text-6xl mb-6 animate-float">{icon}</div>
      <h2 className="text-2xl font-bold text-slate-700 mb-2">{title}</h2>
      <p className="text-slate-500 max-w-sm mb-8">{description}</p>
      {actionLabel && (
        <>
          {actionHref ? (
            <Link
              href={actionHref}
              className="px-6 py-3 rounded-2xl bg-gradient-purple-pink text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              onClick={onAction}
              className="px-6 py-3 rounded-2xl bg-gradient-purple-pink text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              {actionLabel}
            </button>
          )}
        </>
      )}

      {/* Decorative dots */}
      <div className="flex gap-2 mt-12">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full animate-bounce-slow"
            style={{
              animationDelay: `${i * 0.15}s`,
              background: ["#7C3AED","#EC4899","#F97316","#06B6D4","#FBBF24"][i],
            }}
          />
        ))}
      </div>
    </div>
  );
}
