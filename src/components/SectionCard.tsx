import React from "react";

interface Props {
  index: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function SectionCard({ index, title, subtitle, children }: Props) {
  return (
    <section className="bg-paperDim/60 border border-line rounded-lg p-5 sm:p-6">
      <div className="flex items-baseline gap-3 mb-1">
        <span className="font-mono text-xs text-pine/80 tracking-widest">{index}</span>
        <h2 className="font-mono text-base sm:text-lg font-semibold text-pineDeep tracking-tight">
          {title}
        </h2>
      </div>
      {subtitle && <p className="text-sm text-inkFaint mb-3 ml-8">{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}
