import { AveryLawAnswers, AssessmentResult, RuleHit, RiskLevel } from "./types";
import { RISK_LEVEL_META } from "./statute";

// ---------------------------------------------------------------------------
// evaluate() is the single entry point. It is a pure function: same answers
// in, same result out, no side effects. Keep it that way — the UI calls this
// on every answer change to keep the result live.
//
// Priority model: rules are checked in descending severity order. The first
// hard stop wins for `level`, but we still collect every rule that matched
// so the report can show the full rationale, not just the deciding factor.
// ---------------------------------------------------------------------------

const RANK: Record<RiskLevel, number> = { green: 0, yellow: 1, orange: 2, red: 3 };

function raise(current: RiskLevel, candidate: RiskLevel): RiskLevel {
  return RANK[candidate] > RANK[current] ? candidate : current;
}

export function evaluate(a: AveryLawAnswers): AssessmentResult {
  const hits: RuleHit[] = [];
  const disclosureBasis: RuleHit[] = [];
  let level: RiskLevel = "green";
  let stopReason: string | null = null;
  let mandatoryDisclosureRequired = false;
  let adopterDutiesApply = false;

  const previousOwnerKnown =
    a.previousOwnerKnown ??
    (a.intakeType === "stray_impound_959_132" || a.intakeType === "other_unknown_owner"
      ? "no"
      : a.intakeType
      ? "yes"
      : null);

  const questionRequirementWaived =
    a.intakeType === "stray_impound_959_132" || previousOwnerKnown === "no";

  // --- 1. Hard stops: mandatory euthanasia / mandatory custody hold -------
  if (a.courtOrderedEuthanasia === "yes") {
    level = "red";
    stopReason =
      "A court has ordered this dog humanely destroyed. The dog is not legally available for adoption.";
    hits.push({
      citation: "955.22.F",
      reason: "Court-ordered mandatory euthanasia reported.",
      kind: "mandatory",
    });
    hits.push({
      citation: "955.23.G2",
      reason: "Mandatory destruction also applies on formal designation in these circumstances.",
      kind: "mandatory",
    });
  }

  if (a.mandatoryCustodyHold === "yes") {
    level = raise(level, "red");
    stopReason =
      stopReason ??
      "This dog is in mandatory dog-warden custody pending a hearing or appeal and is not available for release or adoption during that period.";
    hits.push({
      citation: "955.23.F2",
      reason:
        "Dog is subject to mandatory warden custody pending resolution (unsafe to remain with owner, or the act killed/seriously injured a person).",
      kind: "mandatory",
    });
  }

  // --- 2. Formal designation status --------------------------------------
  if (!stopReason) {
    if (a.designationStatus === "dangerous" || a.designationStatus === "vicious") {
      level = raise(level, "red");
      hits.push({
        citation: "955.01",
        reason: `Dog carries a formal ${a.designationStatus} designation.`,
        kind: "mandatory",
      });
      hits.push({
        citation: "policy_designated_red",
        reason:
          "Shelter policy treats any formally designated dangerous/vicious dog as its highest risk tier, given ongoing 955.24 duties and mandatory disclosure exposure.",
        kind: "policy",
      });
      mandatoryDisclosureRequired = true;
      adopterDutiesApply = true;
      disclosureBasis.push({
        citation: "955.11.C",
        reason: "Dog is a designated dangerous/vicious dog — mandatory disclosure chain applies.",
        kind: "mandatory",
      });
      hits.push({
        citation: "955.24.duties",
        reason: "An adopter of this dog would inherit strict confinement, insurance, and notification duties.",
        kind: "mandatory",
      });
    } else if (a.designationStatus === "nuisance") {
      level = raise(level, "yellow");
      hits.push({
        citation: "955.01",
        reason: "Dog carries a formal nuisance designation.",
        kind: "mandatory",
      });
    } else if (a.designationStatus === "unsure") {
      level = raise(level, "yellow");
      hits.push({
        citation: "955.23.designation",
        reason: "Designation status is unresolved/unsure — cannot confirm the dog is undesignated.",
        kind: "best_practice",
      });
    }

    if (a.designationHearingPending === "yes") {
      level = raise(level, "orange");
      hits.push({
        citation: "955.23.designation",
        reason: "A designation hearing is pending and unresolved. Hold adoption until final determination.",
        kind: "mandatory",
      });
    }
  }

  // --- 3. Known history: serious injury / death to a person --------------
  const seriousUnprovoked =
    a.everSeriouslyInjuredOrKilledPerson === "yes" &&
    a.seriousIncidentProvocation !== "provoked";

  if (seriousUnprovoked) {
    level = raise(level, "orange");
    hits.push({
      citation: "955.22.acts",
      reason:
        "Reported history of the dog seriously injuring or killing a person without provocation matches the statutory definition of a vicious dog act, even though no formal designation has been made.",
      kind: "mandatory",
    });
    mandatoryDisclosureRequired = true;
    disclosureBasis.push({
      citation: "policy_known_history_disclosure",
      reason: "Known serious-injury/death history to a person — disclosure treated as mandatory under shelter policy.",
      kind: "policy",
    });
  }

  // --- 4. Known history: bite --------------------------------------------
  if (a.everBitPerson === "yes") {
    level = raise(level, "orange");
    hits.push({
      citation: "955.22.acts",
      reason: "Reported history of the dog biting a person matches conduct within the statutory dangerous dog act definition.",
      kind: "mandatory",
    });
    mandatoryDisclosureRequired = true;
    disclosureBasis.push({
      citation: "policy_known_history_disclosure",
      reason: "Known bite history — disclosure treated as mandatory under shelter policy.",
      kind: "policy",
    });
  }

  // --- 5. Known history: chase / attempted bite (no contact) -------------
  if (a.everChasedOrAttemptedBite === "yes" && a.everBitPerson !== "yes") {
    level = raise(level, "yellow");
    hits.push({
      citation: "955.22.acts",
      reason: "Reported chase/attempted-bite history may match the statutory nuisance dog act definition.",
      kind: "best_practice",
    });
  }

  // --- 6. Independent shelter knowledge (regardless of what owner said) --
  if (a.shelterHasIndependentKnowledge === "yes") {
    if (a.independentKnowledgeSeverity === "serious_injury_or_death") {
      level = raise(level, "orange");
      mandatoryDisclosureRequired = true;
    } else if (a.independentKnowledgeSeverity === "bite") {
      level = raise(level, "orange");
      mandatoryDisclosureRequired = true;
    } else {
      level = raise(level, "yellow");
    }
    hits.push({
      citation: "policy_known_history_disclosure",
      reason: "Shelter holds independent records of a qualifying incident regardless of prior-owner disclosure.",
      kind: "policy",
    });
  }

  // --- 7. Dog-on-dog / livestock acts -------------------------------------
  if (a.killedAnotherDog === "yes") {
    level = raise(level, "orange");
    hits.push({
      citation: "955.22.acts",
      reason: "Dog killing another dog without provocation matches the statutory dangerous dog act definition.",
      kind: "mandatory",
    });
  }
  if (a.seriouslyInjuredAnotherDogLeadingToEuthanasia === "yes") {
    level = raise(level, "orange");
    hits.push({
      citation: "955.22.acts",
      reason:
        "Causing another dog serious injury resulting in euthanasia matches the statutory dangerous dog act definition.",
      kind: "mandatory",
    });
  }
  if (a.menacingTowardAnotherDogOrLivestock === "yes") {
    level = raise(level, "yellow");
    hits.push({
      citation: "955.22.acts",
      reason: "Menacing conduct toward another dog or livestock matches the statutory nuisance dog act definition.",
      kind: "mandatory",
    });
  }

  // --- 8. Confinement violation history -----------------------------------
  if (a.threeOrMoreConfinementViolations === "yes") {
    level = raise(level, "yellow");
    hits.push({
      citation: "955.21",
      reason: "Three or more confinement/restraint violations for this dog independently qualify as a nuisance dog act.",
      kind: "mandatory",
    });
  }

  // --- 9. Safe-harbor gap: previous owner known but not asked -------------
  let safeHarborGap = false;
  if (previousOwnerKnown === "yes" && a.fourQuestionsAsked === "no") {
    safeHarborGap = true;
    level = raise(level, "yellow");
    hits.push({
      citation: "955.11.F",
      reason:
        "Previous owner was known but the four statutory history questions were not asked — the shelter cannot currently claim the 955.11(F)/955.24(I) safe harbor for this dog.",
      kind: "best_practice",
    });
  }

  // --- 10. Warden records check -------------------------------------------
  if (a.wardenRecordsChecked === "unsure") {
    level = raise(level, "yellow");
    hits.push({
      citation: "955.23.designation",
      reason: "County dog warden designation records have not been confirmed either way.",
      kind: "best_practice",
    });
  }

  // --- 11. Non-statutory behavior flags ------------------------------------
  const anyBehaviorFlag =
    a.behaviorFlags.growlingOrSnapping ||
    a.behaviorFlags.resourceGuarding ||
    a.behaviorFlags.fearReactivity;

  if (anyBehaviorFlag && level === "green") {
    level = raise(level, "yellow");
    hits.push({
      citation: "policy_behavior_flag",
      reason: "Non-statutory behavioral flags noted. Does not meet any Avery's Law act definition, but recorded as an operational caution.",
      kind: "best_practice",
    });
  } else if (anyBehaviorFlag) {
    hits.push({
      citation: "policy_behavior_flag",
      reason: "Non-statutory behavioral flags noted alongside other findings above.",
      kind: "best_practice",
    });
  }

  const meta = RISK_LEVEL_META[level];

  const headline =
    stopReason ??
    (level === "red"
      ? "This dog is scored ineligible for standard adoption under current shelter policy."
      : level === "orange"
      ? "This dog requires supervisor and/or legal review before proceeding."
      : level === "yellow"
      ? "This dog can likely proceed after the flagged items below are resolved or documented."
      : "No Avery's Law triggers identified. Standard adoption process applies.");

  return {
    level,
    levelLabel: meta.label,
    headline,
    hits,
    mandatoryDisclosureRequired,
    disclosureBasis,
    safeHarborGap,
    adopterDutiesApply,
    stopReason,
  };
}
