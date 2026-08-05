import React from "react";
import { AssessmentResult, RiskLevel } from "../rules/types";

const RING: Record<RiskLevel, string> = {
  green: "border-risk-green text-risk-green",
  yellow: "border-risk-yellow text-risk-yellow",
  orange: "border-risk-orange text-risk-orange",
  red: "border-risk-red text-risk-red",
};

const BG: Record<RiskLevel, string> = {
  green: "bg-risk-greenBg",
  yellow: "bg-risk-yellowBg",
  orange: "bg-risk-orangeBg",
  red: "bg-risk-redBg",
};

const WORD: Record<RiskLevel, string> = {
  green: "GREEN",
  yellow: "YELLOW",
  orange: "ORANGE",
  red: "RED",
};

interface Props {
  result: AssessmentResult;
  dogName?: string;
  caseId?: string;
  compact?: boolean;
}

export default function KennelCard({ result, dogName, caseId, compact }: Props) {
  return (
    <div
      className={[
        "relative border-2 rounded-sm shadow-sm",
        BG[result.level],
        "border-ink/15",
        compact ? "p-4" : "p-6",
      ].join(" ")}
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(31,43,36,0.045) 28px)",
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] tracking-widest text-inkFaint uppercase">
            Case File{caseId ? ` — ${caseId}` : ""}
          </div>
          <div className="font-mono text-sm text-ink mt-0.5">{dogName || "Unnamed dog"}</div>
        </div>
        <div
          className={[
            "shrink-0 rotate-3 border-[3px] rounded px-3 py-1 font-mono font-bold tracking-widest select-none",
            RING[result.level],
            compact ? "text-lg" : "text-2xl",
          ].join(" ")}
          style={{ opacity: 0.92 }}
        >
          {WORD[result.level]}
        </div>
      </div>

      <div className="mt-4">
        <div className="font-mono text-[11px] uppercase tracking-widest text-inkFaint mb-1">
          Assessment
        </div>
        <div className="font-semibold text-ink leading-snug">{result.headline}</div>
      </div>

      {(result.mandatoryDisclosureRequired || result.safeHarborGap || result.adopterDutiesApply) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {result.mandatoryDisclosureRequired && (
            <span className="font-mono text-[11px] px-2 py-1 rounded bg-ink text-paper">
              955.11(C) disclosure required
            </span>
          )}
          {result.safeHarborGap && (
            <span className="font-mono text-[11px] px-2 py-1 rounded bg-ink/80 text-paper">
              Safe-harbor gap
            </span>
          )}
          {result.adopterDutiesApply && (
            <span className="font-mono text-[11px] px-2 py-1 rounded bg-ink/80 text-paper">
              955.24 adopter duties apply
            </span>
          )}
        </div>
      )}
    </div>
  );
}
