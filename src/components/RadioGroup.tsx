import React from "react";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  name: string;
  value: T | null;
  onChange: (v: T) => void;
  options: readonly Option<T>[];
  columns?: number;
}

export default function RadioGroup<T extends string>({
  name,
  value,
  onChange,
  options,
  columns = options.length,
}: Props<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={name}
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${Math.min(columns, options.length)}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={[
              "rounded-md border px-3 py-2 text-sm font-medium transition-colors text-left sm:text-center",
              active
                ? "bg-pine text-paper border-pine"
                : "bg-white/60 text-ink border-line hover:border-pine/60 hover:bg-white",
            ].join(" ")}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
