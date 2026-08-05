// ---------------------------------------------------------------------------
// Shared types for the Avery's Law rules engine.
// This file has NO React/UI dependencies on purpose — the engine and the
// interface can change independently. If the statute is amended, only
// statute.ts and engine.ts should need to change.
// ---------------------------------------------------------------------------

export type YesNo = "yes" | "no";
export type YesNoUnknown = "yes" | "no" | "unknown";
export type YesNoUnsure = "yes" | "no" | "unsure";

export type IntakeType =
  | "owner_surrender" // previous owner known
  | "stray_impound_959_132" // previous owner unknown / not applicable
  | "transfer_from_shelter_or_rescue" // previous "owner" is another org, may be known
  | "other_unknown_owner";

export type DesignationStatus =
  | "none"
  | "nuisance"
  | "dangerous"
  | "vicious"
  | "unsure";

export type ProvocationAnswer = "unprovoked" | "provoked" | "unsure";

export interface AveryLawAnswers {
  // --- Section A: intake & designation status ---
  intakeType: IntakeType | null;
  designationStatus: DesignationStatus | null;
  courtOrderedEuthanasia: YesNoUnsure | null; // 955.22(F) / 955.23(G)(2)
  designationHearingPending: YesNo | null; // 955.23(B)-(C)
  mandatoryCustodyHold: YesNo | null; // 955.23(F)(2)
  wardenRecordsChecked: YesNoUnsure | null; // not a statutory requirement, but a diligence step

  // --- Section B: history known to / disclosed to the shelter (955.11(C)/(F)) ---
  previousOwnerKnown: YesNo | null; // derived-default from intakeType, editable
  fourQuestionsAsked: YesNo | null; // did shelter ask the 4 statutory questions
  everChasedOrAttemptedBite: YesNoUnknown | null;
  everBitPerson: YesNoUnknown | null;
  everSeriouslyInjuredOrKilledPerson: YesNoUnknown | null;
  seriousIncidentProvocation: ProvocationAnswer | null; // only asked if the above is "yes"
  shelterHasIndependentKnowledge: YesNo | null; // shelter's own records show a qualifying incident
  independentKnowledgeSeverity: "chase_or_attempt" | "bite" | "serious_injury_or_death" | null;

  // --- Section C: dog-on-dog / livestock / confinement history ---
  killedAnotherDog: YesNoUnknown | null;
  seriouslyInjuredAnotherDogLeadingToEuthanasia: YesNoUnknown | null;
  menacingTowardAnotherDogOrLivestock: YesNoUnknown | null;
  threeOrMoreConfinementViolations: YesNoUnknown | null; // 955.21 -> feeds 955.22(A)(3)(e)

  // --- Section D: non-statutory behavioral flags (best practice, not legal triggers) ---
  behaviorFlags: {
    growlingOrSnapping: boolean;
    resourceGuarding: boolean;
    fearReactivity: boolean;
    none: boolean;
  };

  // --- Section E: disclosure logistics ---
  adopterCountyKnown: YesNo | null;

  // --- Free-text notes staff can attach; never drives logic ---
  notes: string;
}

export const emptyAnswers = (): AveryLawAnswers => ({
  intakeType: null,
  designationStatus: null,
  courtOrderedEuthanasia: null,
  designationHearingPending: null,
  mandatoryCustodyHold: null,
  wardenRecordsChecked: null,
  previousOwnerKnown: null,
  fourQuestionsAsked: null,
  everChasedOrAttemptedBite: null,
  everBitPerson: null,
  everSeriouslyInjuredOrKilledPerson: null,
  seriousIncidentProvocation: null,
  shelterHasIndependentKnowledge: null,
  independentKnowledgeSeverity: null,
  killedAnotherDog: null,
  seriouslyInjuredAnotherDogLeadingToEuthanasia: null,
  menacingTowardAnotherDogOrLivestock: null,
  threeOrMoreConfinementViolations: null,
  behaviorFlags: {
    growlingOrSnapping: false,
    resourceGuarding: false,
    fearReactivity: false,
    none: false,
  },
  adopterCountyKnown: null,
  notes: "",
});

export type RiskLevel = "green" | "yellow" | "orange" | "red";

export interface RuleHit {
  /** Citation key, matches an entry in statute.ts CITATIONS */
  citation: string;
  /** Plain-language reason this rule fired */
  reason: string;
  /** Whether this is a hard statutory/policy requirement vs. a recommendation */
  kind: "mandatory" | "best_practice" | "policy";
}

export interface AssessmentResult {
  level: RiskLevel;
  levelLabel: string;
  headline: string;
  hits: RuleHit[];
  mandatoryDisclosureRequired: boolean;
  disclosureBasis: RuleHit[];
  safeHarborGap: boolean; // 4 questions not asked despite known previous owner
  adopterDutiesApply: boolean; // 955.24 confinement/insurance duties would bind the adopter
  stopReason: string | null; // set when adoption is not available at all (RED hard-stop)
}
