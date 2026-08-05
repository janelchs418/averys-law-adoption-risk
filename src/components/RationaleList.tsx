import React from "react";
import { RuleHit } from "../rules/types";
import { CITATIONS } from "../rules/statute";

const KIND_LABEL: Record<RuleHit["kind"], string> = {
  mandatory: "Legal requirement",
  best_practice: "Best practice",
  policy: "Shelter policy",
};

const KIND_STYLE: Record<RuleHit["kind"], string> = {
  mandatory: "bg-risk-redBg text-risk-red",
  best_practice: "bg-risk-yellowBg text-risk-yellow",
  policy: "bg-pine/10 text-pine",
};

export default function RationaleList({ hits }: { hits: RuleHit[] }) {
  if (hits.length === 0) {
    return (
      <p className="text-sm text-inkFaint italic">
        No Avery's Law provisions were triggered by the answers given so far.
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {hits.map((hit, i) => {
        const citation = CITATIONS[hit.citation];
        return (
          <li key={i} className="border border-line/70 rounded-md p-3 bg-white/50">
            <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
              <span className="font-mono text-xs font-semibold text-pineDeep">
                {citation?.code ?? hit.citation}
                {citation?.title ? ` — ${citation.title}` : ""}
              </span>
              <span className={["text-[10px] font-mono font-semibold uppercase tracking-wide px-2 py-0.5 rounded", KIND_STYLE[hit.kind]].join(" ")}>
                {KIND_LABEL[hit.kind]}
              </span>
            </div>
            <p className="text-sm text-ink leading-snug">{hit.reason}</p>
            {citation?.summary && (
              <p className="text-xs text-inkFaint mt-1 leading-snug">{citation.summary}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
