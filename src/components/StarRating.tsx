import { Star } from "lucide-react";
import { useState } from "react";

export function StarRating({ value, size = 16 }: { value: number; size?: number }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.floor(rounded);
        const half = !filled && i - 0.5 === rounded;
        return (
          <Star
            key={i}
            size={size}
            className={filled ? "fill-brand text-brand" : half ? "fill-brand/50 text-brand" : "text-muted-foreground/40"}
          />
        );
      })}
    </div>
  );
}

export function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
          className="transition-transform hover:scale-110"
          aria-label={`${i} stars`}
        >
          <Star
            size={28}
            className={i <= display ? "fill-brand text-brand" : "text-muted-foreground/40"}
          />
        </button>
      ))}
    </div>
  );
}
