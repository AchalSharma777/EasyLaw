import { Scale } from 'lucide-react';

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="grid place-items-center rounded-xl bg-olive-600 text-white shadow-soft"
        style={{ width: size, height: size }}
      >
        <Scale size={size * 0.55} strokeWidth={2} />
      </div>
      <div className="leading-none">
        <span className="font-serif text-xl font-semibold tracking-tight text-olive-700 dark:text-olive-200">
          Easy<span className="text-neutral-800 dark:text-neutral-100">Law</span>
        </span>
      </div>
    </div>
  );
}
