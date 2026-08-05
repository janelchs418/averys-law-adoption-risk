import React from "react";

interface Props {
  label: string;
  help?: string;
  citation?: string;
  children: React.ReactNode;
}

export default function Question({ label, help, citation, children }: Props) {
  return (
    <div className="py-4 border-b border-line/70 last:border-b-0">
      <div className="flex items-start justify-between gap-3 mb-2">
        <label className="text-sm font-semibold text-ink leading-snug">{label}</label>
        {citation && (
          <span className="shrink-0 rounded-full bg-pine/10 text-pine text-[11px] font-mono font-medium px-2 py-0.5 whitespace-nowrap">
            {citation}
          </span>
        )}
      </div>
      {help && <p className="text-xs text-inkFaint mb-2 leading-relaxed">{help}</p>}
      {children}
    </div>
  );
}
