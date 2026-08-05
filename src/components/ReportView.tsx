import React from "react";
import { AveryLawAnswers, AssessmentResult } from "../rules/types";
import KennelCard from "./KennelCard";
import RationaleList from "./RationaleList";
import DisclosureRequirements from "./DisclosureRequirements";

interface CaseInfo {
  dogName: string;
  caseId: string;
  staffName: string;
  assessmentDate: string;
}

interface Props {
  answers: AveryLawAnswers;
  result: AssessmentResult;
  caseInfo: CaseInfo;
}

const YN: Record<string, string> = {
  yes: "Yes",
  no: "No",
  unknown: "Unknown / not disclosed",
  unsure: "Unsure",
  unprovoked: "Yes, unprovoked",
  provoked: "There was provocation",
};

function fmt(v: string | null | undefined): string {
  if (!v) return "Not answered";
  return YN[v] ?? v;
}

const INTAKE_LABEL: Record<string, string> = {
  owner_surrender: "Owner surrender (previous owner known)",
  stray_impound_959_132: "Stray impound under ORC 959.132 (previous owner unknown)",
  transfer_from_shelter_or_rescue: "Transfer from another shelter/rescue",
  other_unknown_owner: "Other / owner unknown",
};

export default function ReportView({ answers, result, caseInfo }: Props) {
  const behaviorFlags = Object.entries(answers.behaviorFlags)
    .filter(([k, v]) => v && k !== "none")
    .map(([k]) => k);

  const flagLabels: Record<string, string> = {
    growlingOrSnapping: "Growling/snapping without contact",
    resourceGuarding: "Resource guarding",
    fearReactivity: "Fear-based reactivity / handling difficulty",
  };

  return (
    <div className="print-area bg-white text-ink max-w-[820px] mx-auto p-8 sm:p-10 font-sans">
      <header className="border-b-2 border-ink pb-4 mb-6">
        <div className="font-mono text-xs uppercase tracking-widest text-inkFaint">
          Avery's Law Adoption Risk Assessment — Decision Support Report
        </div>
        <h1 className="text-2xl font-bold mt-1">{caseInfo.dogName || "Unnamed dog"}</h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-sm">
          <div>
            <div className="text-inkFaint text-xs uppercase tracking-wide">Case ID</div>
            <div className="font-medium">{caseInfo.caseId || "—"}</div>
          </div>
          <div>
            <div className="text-inkFaint text-xs uppercase tracking-wide">Assessed by</div>
            <div className="font-medium">{caseInfo.staffName || "—"}</div>
          </div>
          <div>
            <div className="text-inkFaint text-xs uppercase tracking-wide">Date</div>
            <div className="font-medium">{caseInfo.assessmentDate}</div>
          </div>
          <div>
            <div className="text-inkFaint text-xs uppercase tracking-wide">Intake type</div>
            <div className="font-medium">
              {answers.intakeType ? INTAKE_LABEL[answers.intakeType] : "—"}
            </div>
          </div>
        </div>
      </header>

      <section className="mb-6">
        <KennelCard result={result} dogName={caseInfo.dogName} caseId={caseInfo.caseId} />
      </section>

      <section className="mb-6">
        <h2 className="font-mono text-sm font-semibold uppercase tracking-widest text-pineDeep border-b border-line pb-1 mb-3">
          Rationale — provisions applied
        </h2>
        <RationaleList hits={result.hits} />
      </section>

      <section className="mb-6">
        <h2 className="font-mono text-sm font-semibold uppercase tracking-widest text-pineDeep border-b border-line pb-1 mb-3">
          Required disclosures
        </h2>
        <DisclosureRequirements result={result} />
      </section>

      <section className="mb-6">
        <h2 className="font-mono text-sm font-semibold uppercase tracking-widest text-pineDeep border-b border-line pb-1 mb-3">
          Answers on record
        </h2>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <Row label="Formal designation status" value={answers.designationStatus ?? "Not answered"} />
          <Row label="Court-ordered euthanasia" value={fmt(answers.courtOrderedEuthanasia)} />
          <Row label="Designation hearing pending" value={fmt(answers.designationHearingPending)} />
          <Row label="Mandatory custody hold" value={fmt(answers.mandatoryCustodyHold)} />
          <Row label="Warden records checked" value={fmt(answers.wardenRecordsChecked)} />
          <Row label="Previous owner known" value={fmt(answers.previousOwnerKnown)} />
          <Row label="Four statutory questions asked" value={fmt(answers.fourQuestionsAsked)} />
          <Row label="Ever chased/attempted bite" value={fmt(answers.everChasedOrAttemptedBite)} />
          <Row label="Ever bit a person" value={fmt(answers.everBitPerson)} />
          <Row
            label="Ever seriously injured/killed a person"
            value={fmt(answers.everSeriouslyInjuredOrKilledPerson)}
          />
          {answers.everSeriouslyInjuredOrKilledPerson === "yes" && (
            <Row label="Provocation present" value={fmt(answers.seriousIncidentProvocation)} />
          )}
          <Row label="Shelter has independent knowledge" value={fmt(answers.shelterHasIndependentKnowledge)} />
          <Row label="Killed another dog" value={fmt(answers.killedAnotherDog)} />
          <Row
            label="Seriously injured another dog (→ euthanasia)"
            value={fmt(answers.seriouslyInjuredAnotherDogLeadingToEuthanasia)}
          />
          <Row
            label="Menacing toward dog/livestock"
            value={fmt(answers.menacingTowardAnotherDogOrLivestock)}
          />
          <Row
            label="3+ confinement violations"
            value={fmt(answers.threeOrMoreConfinementViolations)}
          />
          <Row
            label="Non-statutory behavior flags"
            value={behaviorFlags.length ? behaviorFlags.map((f) => flagLabels[f]).join("; ") : "None noted"}
          />
        </div>
        {answers.notes.trim() && (
          <div className="mt-3">
            <div className="text-inkFaint text-xs uppercase tracking-wide mb-1">Staff notes</div>
            <p className="text-sm whitespace-pre-wrap border border-line rounded p-2 bg-paperDim/40">
              {answers.notes}
            </p>
          </div>
        )}
      </section>

      <section className="mb-6">
        <h2 className="font-mono text-sm font-semibold uppercase tracking-widest text-pineDeep border-b border-line pb-1 mb-3">
          Recommended next steps
        </h2>
        <ul className="list-disc list-inside text-sm space-y-1">
          {result.level === "red" && (
            <>
              <li>Do not proceed with a standard adoption for this dog.</li>
              <li>Route this case file to shelter leadership and legal counsel before any further action.</li>
            </>
          )}
          {result.level === "orange" && (
            <>
              <li>Pause the adoption pending supervisor and/or legal counsel review.</li>
              <li>Resolve every "Legal requirement" item listed above before proceeding.</li>
            </>
          )}
          {result.level === "yellow" && (
            <>
              <li>Resolve the flagged items above and document the resolution in this file.</li>
              <li>Re-run this assessment after new information is obtained.</li>
            </>
          )}
          {result.level === "green" && (
            <li>Proceed with standard adoption paperwork and record-keeping.</li>
          )}
          <li>Retain this report with the dog's permanent case file.</li>
        </ul>
      </section>

      <footer className="border-t border-line pt-4 mt-8 text-xs text-inkFaint leading-relaxed">
        This report is a decision-support tool built from ORC Chapter 955 ("Avery's Law") as in
        effect March 20, 2026, plus this shelter's own internal risk policies as noted above. It
        is not legal advice and does not replace review by a licensed Ohio attorney. Statutory
        citations should be verified against the current authenticated Ohio Revised Code before
        relying on this report for a final decision.
      </footer>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line/40 py-1">
      <span className="text-inkFaint">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
