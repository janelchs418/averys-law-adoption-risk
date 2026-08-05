import React, { useMemo, useState } from "react";
import { AveryLawAnswers, emptyAnswers } from "./rules/types";
import { evaluate } from "./rules/engine";
import SectionCard from "./components/SectionCard";
import Question from "./components/Question";
import RadioGroup from "./components/RadioGroup";
import KennelCard from "./components/KennelCard";
import RationaleList from "./components/RationaleList";
import DisclosureRequirements from "./components/DisclosureRequirements";
import ReportView from "./components/ReportView";

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

const YES_NO_UNKNOWN = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unknown", label: "Unknown" },
] as const;

const YES_NO_UNSURE = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Unsure" },
] as const;

function todayStr() {
  return new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function App() {
  const [answers, setAnswers] = useState<AveryLawAnswers>(emptyAnswers());
  const [dogName, setDogName] = useState("");
  const [caseId, setCaseId] = useState("");
  const [staffName, setStaffName] = useState("");
  const [view, setView] = useState<"form" | "report">("form");

  const result = useMemo(() => evaluate(answers), [answers]);

  function set<K extends keyof AveryLawAnswers>(key: K, value: AveryLawAnswers[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  const previousOwnerKnown =
    answers.previousOwnerKnown ??
    (answers.intakeType === "stray_impound_959_132" || answers.intakeType === "other_unknown_owner"
      ? "no"
      : answers.intakeType
      ? "yes"
      : null);

  const showFourQuestionsBlock = previousOwnerKnown === "yes";
  const showDesignationFollowups =
    answers.designationStatus === "dangerous" || answers.designationStatus === "vicious";

  if (view === "report") {
    return (
      <div className="min-h-screen bg-paper py-8 px-4">
        <div className="max-w-[820px] mx-auto mb-4 no-print flex gap-3">
          <button
            onClick={() => setView("form")}
            className="rounded-md border border-line px-4 py-2 text-sm font-medium bg-white hover:bg-paperDim"
          >
            ← Back to assessment
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-md bg-pine text-paper px-4 py-2 text-sm font-medium hover:bg-pineDeep"
          >
            Print / Save as PDF
          </button>
        </div>
        <ReportView
          answers={answers}
          result={result}
          caseInfo={{ dogName, caseId, staffName, assessmentDate: todayStr() }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Letterhead */}
      <header className="border-b border-line bg-pineDeep text-paper">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/70">
            Ohio Animal Shelter · Decision Support
          </div>
          <h1 className="text-xl sm:text-2xl font-bold mt-1 tracking-tight">
            Avery&rsquo;s Law Adoption Risk Assessment
          </h1>
          <p className="text-sm text-paper/80 mt-1 max-w-2xl leading-relaxed">
            Walks through ORC Chapter 955 ("Avery's Law," eff. 3/20/2026) factor by factor and
            assigns a risk level. This tool supports — it does not replace — supervisor and
            attorney judgment.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="space-y-5">
          {/* Case info */}
          <SectionCard index="00" title="Case information">
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-sm">
                <span className="block text-xs font-medium text-inkFaint mb-1">Dog's name / ID</span>
                <input
                  value={dogName}
                  onChange={(e) => setDogName(e.target.value)}
                  className="w-full rounded-md border border-line px-3 py-2 bg-white text-sm"
                  placeholder="e.g. Biscuit, #A-2214"
                />
              </label>
              <label className="text-sm">
                <span className="block text-xs font-medium text-inkFaint mb-1">Case ID</span>
                <input
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                  className="w-full rounded-md border border-line px-3 py-2 bg-white text-sm"
                  placeholder="Internal reference"
                />
              </label>
              <label className="text-sm">
                <span className="block text-xs font-medium text-inkFaint mb-1">Assessed by</span>
                <input
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full rounded-md border border-line px-3 py-2 bg-white text-sm"
                  placeholder="Staff name"
                />
              </label>
            </div>
          </SectionCard>

          {/* Section A */}
          <SectionCard
            index="A"
            title="Intake & designation status"
            subtitle="Formal legal status drives the strongest outcomes."
          >
            <Question label="How did this dog come into the shelter's custody?">
              <RadioGroup
                name="intakeType"
                value={answers.intakeType}
                onChange={(v) => set("intakeType", v)}
                columns={2}
                options={[
                  { value: "owner_surrender", label: "Owner surrender (previous owner known)" },
                  { value: "stray_impound_959_132", label: "Stray impound — ORC 959.132 (owner unknown)" },
                  { value: "transfer_from_shelter_or_rescue", label: "Transfer from another shelter/rescue" },
                  { value: "other_unknown_owner", label: "Other / owner unknown" },
                ]}
              />
            </Question>

            <Question
              label="Has this dog been formally designated by a dog warden, authorized person, or court?"
              citation="ORC 955.23"
              help="Only a warden/authorized person or a court can create a legal 'dangerous dog' or 'vicious dog' status — the shelter cannot self-designate."
            >
              <RadioGroup
                name="designationStatus"
                value={answers.designationStatus}
                onChange={(v) => set("designationStatus", v)}
                columns={3}
                options={[
                  { value: "none", label: "No designation" },
                  { value: "nuisance", label: "Designated nuisance" },
                  { value: "dangerous", label: "Designated dangerous" },
                  { value: "vicious", label: "Designated vicious" },
                  { value: "unsure", label: "Unsure" },
                ]}
              />
            </Question>

            {showDesignationFollowups && (
              <>
                <Question
                  label="Has a court ordered mandatory euthanasia for this dog?"
                  citation="955.22(F) / 955.23(G)(2)"
                >
                  <RadioGroup
                    name="courtOrderedEuthanasia"
                    value={answers.courtOrderedEuthanasia}
                    onChange={(v) => set("courtOrderedEuthanasia", v)}
                    options={YES_NO_UNSURE}
                  />
                </Question>
                <Question
                  label="Is the dog currently held in mandatory dog-warden custody pending a hearing or appeal?"
                  citation="955.23(F)(2)"
                  help="Applies when it was deemed unsafe for the dog to remain with its owner, or the act killed/seriously injured a person."
                >
                  <RadioGroup
                    name="mandatoryCustodyHold"
                    value={answers.mandatoryCustodyHold}
                    onChange={(v) => set("mandatoryCustodyHold", v)}
                    options={YES_NO}
                  />
                </Question>
              </>
            )}

            <Question
              label="Is there a designation hearing pending and unresolved right now?"
              citation="955.23(B)-(C)"
            >
              <RadioGroup
                name="designationHearingPending"
                value={answers.designationHearingPending}
                onChange={(v) => set("designationHearingPending", v)}
                options={YES_NO}
              />
            </Question>

            <Question
              label="Have you checked county dog warden records for an existing designation on this dog?"
              help="Not statutorily required, but recommended due diligence. Answering 'Unsure' will hold this case at Yellow or higher."
            >
              <RadioGroup
                name="wardenRecordsChecked"
                value={answers.wardenRecordsChecked}
                onChange={(v) => set("wardenRecordsChecked", v)}
                options={YES_NO_UNSURE}
              />
            </Question>
          </SectionCard>

          {/* Section B */}
          <SectionCard
            index="B"
            title="Bite & incident history"
            subtitle="The four statutory history questions, plus what the shelter independently knows."
          >
            {answers.intakeType && (
              <Question label="Is the dog's previous owner/keeper/harborer known to the shelter?">
                <RadioGroup
                  name="previousOwnerKnown"
                  value={previousOwnerKnown}
                  onChange={(v) => set("previousOwnerKnown", v)}
                  options={YES_NO}
                />
              </Question>
            )}

            {showFourQuestionsBlock && (
              <Question
                label="Did the shelter ask the previous owner the four statutory history questions before/at intake?"
                citation="ORC 955.11(F) / 955.24(I)"
                help="Asking these questions of a known previous owner is what preserves the shelter's safe harbor under 955.11(F) and 955.24(I)."
              >
                <RadioGroup
                  name="fourQuestionsAsked"
                  value={answers.fourQuestionsAsked}
                  onChange={(v) => set("fourQuestionsAsked", v)}
                  options={YES_NO}
                />
              </Question>
            )}

            <Question label="Has the dog ever chased or attempted to attack or bite a person?">
              <RadioGroup
                name="everChasedOrAttemptedBite"
                value={answers.everChasedOrAttemptedBite}
                onChange={(v) => set("everChasedOrAttemptedBite", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>

            <Question label="Has the dog ever bitten a person?">
              <RadioGroup
                name="everBitPerson"
                value={answers.everBitPerson}
                onChange={(v) => set("everBitPerson", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>

            <Question label="Has the dog ever seriously injured or killed a person?">
              <RadioGroup
                name="everSeriouslyInjuredOrKilledPerson"
                value={answers.everSeriouslyInjuredOrKilledPerson}
                onChange={(v) => set("everSeriouslyInjuredOrKilledPerson", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>

            {answers.everSeriouslyInjuredOrKilledPerson === "yes" && (
              <Question
                label="Was that incident provoked (dog teased/tormented/abused, or defending someone from a crime)?"
                help="Avery's Law only counts acts committed 'without provocation.' A provoked incident does not meet the statutory act definition."
              >
                <RadioGroup
                  name="seriousIncidentProvocation"
                  value={answers.seriousIncidentProvocation}
                  onChange={(v) => set("seriousIncidentProvocation", v)}
                  columns={3}
                  options={[
                    { value: "unprovoked", label: "No provocation" },
                    { value: "provoked", label: "Provocation present" },
                    { value: "unsure", label: "Unsure" },
                  ]}
                />
              </Question>
            )}

            <Question
              label="Does the shelter have its own independent records of a qualifying incident, regardless of what the previous owner disclosed?"
              help="E.g. an intake bite report, a prior shelter's file, or an animal control report."
            >
              <RadioGroup
                name="shelterHasIndependentKnowledge"
                value={answers.shelterHasIndependentKnowledge}
                onChange={(v) => set("shelterHasIndependentKnowledge", v)}
                options={YES_NO}
              />
            </Question>

            {answers.shelterHasIndependentKnowledge === "yes" && (
              <Question label="What is the most severe incident reflected in those records?">
                <RadioGroup
                  name="independentKnowledgeSeverity"
                  value={answers.independentKnowledgeSeverity}
                  onChange={(v) => set("independentKnowledgeSeverity", v)}
                  columns={3}
                  options={[
                    { value: "chase_or_attempt", label: "Chase / attempt only" },
                    { value: "bite", label: "Bite" },
                    { value: "serious_injury_or_death", label: "Serious injury / death" },
                  ]}
                />
              </Question>
            )}
          </SectionCard>

          {/* Section C */}
          <SectionCard
            index="C"
            title="Dog-on-dog, livestock & confinement history"
          >
            <Question label="Has the dog killed another dog, without provocation?">
              <RadioGroup
                name="killedAnotherDog"
                value={answers.killedAnotherDog}
                onChange={(v) => set("killedAnotherDog", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>
            <Question label="Has the dog seriously injured another dog, resulting in that dog's euthanasia, without provocation?">
              <RadioGroup
                name="seriouslyInjuredAnotherDogLeadingToEuthanasia"
                value={answers.seriouslyInjuredAnotherDogLeadingToEuthanasia}
                onChange={(v) => set("seriouslyInjuredAnotherDogLeadingToEuthanasia", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>
            <Question label="Has the dog menacingly chased, threatened, harassed, or injured another dog or livestock while off its owner's premises?">
              <RadioGroup
                name="menacingTowardAnotherDogOrLivestock"
                value={answers.menacingTowardAnotherDogOrLivestock}
                onChange={(v) => set("menacingTowardAnotherDogOrLivestock", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>
            <Question
              label="Has this dog had three or more confinement/restraint violations on record?"
              citation="ORC 955.21"
              help="A 3rd or subsequent violation is itself defined as a nuisance dog act."
            >
              <RadioGroup
                name="threeOrMoreConfinementViolations"
                value={answers.threeOrMoreConfinementViolations}
                onChange={(v) => set("threeOrMoreConfinementViolations", v)}
                options={YES_NO_UNKNOWN}
              />
            </Question>
          </SectionCard>

          {/* Section D */}
          <SectionCard
            index="D"
            title="Behavioral observations"
            subtitle="Non-statutory — informs caution but is never cited as a legal requirement."
          >
            <div className="flex flex-wrap gap-2">
              {[
                { key: "growlingOrSnapping", label: "Growling / snapping without contact" },
                { key: "resourceGuarding", label: "Resource guarding" },
                { key: "fearReactivity", label: "Fear-based reactivity / handling difficulty" },
              ].map((f) => {
                const active = (answers.behaviorFlags as any)[f.key];
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() =>
                      set("behaviorFlags", {
                        ...answers.behaviorFlags,
                        [f.key]: !active,
                      } as AveryLawAnswers["behaviorFlags"])
                    }
                    className={[
                      "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-pine text-paper border-pine"
                        : "bg-white/60 text-ink border-line hover:bg-white",
                    ].join(" ")}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </SectionCard>

          {/* Notes */}
          <SectionCard index="E" title="Staff notes">
            <textarea
              value={answers.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={4}
              placeholder="Anything else worth recording in this dog's file — never affects the score, always appears on the printed report."
              className="w-full rounded-md border border-line px-3 py-2 bg-white text-sm"
            />
          </SectionCard>

          <div className="flex justify-end pb-8">
            <button
              onClick={() => setView("report")}
              className="rounded-md bg-pine text-paper px-5 py-2.5 text-sm font-semibold hover:bg-pineDeep transition-colors"
            >
              View printable report →
            </button>
          </div>
        </div>

        {/* Live sidebar */}
        <aside className="lg:sticky lg:top-6 space-y-4">
          <KennelCard result={result} dogName={dogName} caseId={caseId} />
          <div className="bg-paperDim/60 border border-line rounded-lg p-4">
            <div className="font-mono text-xs uppercase tracking-widest text-inkFaint mb-2">
              Live rationale
            </div>
            <RationaleList hits={result.hits} />
          </div>
          <div className="bg-paperDim/60 border border-line rounded-lg p-4">
            <div className="font-mono text-xs uppercase tracking-widest text-inkFaint mb-2">
              Required disclosures
            </div>
            <DisclosureRequirements result={result} />
          </div>
        </aside>
      </main>

      <footer className="border-t border-line py-4 text-center text-xs text-inkFaint">
        Decision support only — not legal advice. Verify citations against the current
        authenticated Ohio Revised Code and consult counsel for final decisions.
      </footer>
    </div>
  );
}
