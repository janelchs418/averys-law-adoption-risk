// ---------------------------------------------------------------------------
// Statutory text and metadata for Avery's Law (Ohio HB 247), codified at
// ORC Chapter 955, effective March 20, 2026.
//
// This file is deliberately just data. If the General Assembly amends the
// statute, or a shelter's counsel wants different citation language, this is
// the only file that should need to change to update what the app *tells
// people about the law*. Changing what the app *decides* is engine.ts.
//
// Sourced from codes.ohio.gov, current as of the version effective
// 3/20/2026. This is a summary/paraphrase for a decision-support tool, not
// a substitute for reading the authenticated statute.
// ---------------------------------------------------------------------------

export interface Citation {
  code: string; // e.g. "955.22(B)(2)"
  title: string;
  summary: string;
}

export const CITATIONS: Record<string, Citation> = {
  "955.01": {
    code: "ORC 955.01",
    title: "Definitions",
    summary:
      "A dog is only legally a \"dangerous dog\" or \"vicious dog\" if it has been formally designated as such by a dog warden/authorized person under 955.23, or a court has determined the dog previously engaged in the relevant act. A shelter cannot self-designate a dog.",
  },
  "955.22.acts": {
    code: "ORC 955.22(A)",
    title: "Vicious / dangerous / nuisance dog act definitions",
    summary:
      "Defines the specific conduct (without provocation) that legally counts as a vicious, dangerous, or nuisance dog act — e.g., killing or seriously injuring a person, biting/menacing without serious injury, killing or seriously injuring another dog, or menacing conduct toward a person, dog, or livestock.",
  },
  "955.22.B2": {
    code: "ORC 955.22(B)(2)",
    title: "Vicious dog act causing human injury or death",
    summary:
      "An owner, keeper, or harborer — including a shelter — who negligently fails to prevent a dangerous or vicious dog from committing a vicious dog act that injures or kills a person commits a third-degree felony.",
  },
  "955.22.F": {
    code: "ORC 955.22(F)",
    title: "Mandatory euthanasia",
    summary:
      "A court MUST order humane destruction if, as a result of the offense, the dog killed a person or caused serious injury involving substantial risk of death, permanent incapacity, serious permanent disfigurement, or acute prolonged pain.",
  },
  "955.23.designation": {
    code: "ORC 955.23(B)-(C)",
    title: "Designation procedure",
    summary:
      "A dog warden/authorized person with probable cause may designate a dog nuisance/dangerous/vicious; the owner may request a hearing within 10 days; the designating party must prove the act by clear and convincing evidence at any hearing.",
  },
  "955.23.F2": {
    code: "ORC 955.23(F)(2)",
    title: "Mandatory custody hold pending hearing",
    summary:
      "If it is unsafe for the dog to remain with its owner, or the act killed or seriously injured a person, the dog warden must hold the dog in custody during the pendency of any hearing or appeal — it is not available for release or adoption during that period.",
  },
  "955.23.G2": {
    code: "ORC 955.23(G)(2)",
    title: "Mandatory euthanasia on designation",
    summary:
      "A court MUST order humane destruction of a designated dog if it determines the dog killed a person or caused serious injury involving substantial risk of death, permanent incapacity, serious permanent disfigurement, or acute prolonged pain.",
  },
  "955.24.duties": {
    code: "ORC 955.24(A)-(B)",
    title: "Ongoing duties for designated dangerous/vicious dogs",
    summary:
      "An owner of a designated dangerous or vicious dog must meet strict confinement specifications, carry at least $100,000 in liability insurance, and comply with notification duties. These are strict liability offenses if not met — and they bind whoever adopts the dog next.",
  },
  "955.24.I": {
    code: "ORC 955.24(I)",
    title: "Shelter safe harbor — confinement/insurance duties",
    summary:
      "A shelter is excused from the 955.24(A)-(B) confinement/insurance duties while it holds a dog if it did not know and could not reasonably have ascertained the dog is dangerous/vicious, AND it asked the previous owner the four statutory history questions before taking the dog in (if that owner was known and the dog wasn't a 959.132 stray impound).",
  },
  "955.11.C": {
    code: "ORC 955.11(C)",
    title: "Mandatory transfer disclosure",
    summary:
      "If the transferor (including a shelter) has knowledge the dog IS a designated dangerous or vicious dog, it must, within 10 days of transfer, give the buyer, the buyer's local board of health, and the buyer's county dog warden a completed disclosure form answering four statutory questions, and obtain the buyer's signed acknowledgment. This is a strict liability offense if not done.",
  },
  "955.11.F": {
    code: "ORC 955.11(F)",
    title: "Shelter safe harbor — transfer disclosure",
    summary:
      "The 955.11(C) mandatory disclosure duty does not apply to a shelter if it did not know and could not reasonably have ascertained the dog is dangerous/vicious, AND it asked the previous owner the four statutory questions before transferring the dog out (if known and not a 959.132 stray impound).",
  },
  "955.21": {
    code: "ORC 955.21",
    title: "Duty to confine or restrain",
    summary:
      "Every owner/keeper/harborer must keep a dog physically confined/restrained or under reasonable control. A third or subsequent violation involving the same dog is itself defined as a nuisance dog act under 955.22(A)(3)(e).",
  },
  "959.132": {
    code: "ORC 959.132",
    title: "Impoundment of dogs",
    summary:
      "Governs impoundment of stray/at-large dogs. Dogs impounded under this section are exempt from the requirement that a shelter ask the previous owner the four statutory history questions, since there typically is no known previous owner to ask.",
  },
  policy_designated_red: {
    code: "Shelter policy",
    title: "Internal risk policy — designated dogs",
    summary:
      "This shelter has chosen to treat any formally designated dangerous or vicious dog as its highest internal risk tier, given the combined burden of mandatory disclosure, the adopter's ongoing 955.24 duties, and strict-liability exposure — even though the statute does not flatly prohibit adopting out a designated dog.",
  },
  policy_known_history_disclosure: {
    code: "Shelter policy",
    title: "Internal policy — disclosure on known history",
    summary:
      "This shelter has chosen to treat known, credible bite or serious-injury history as triggering the same disclosure obligations as a formal 955.11(C) designation, even in cases where the dog has not been formally designated dangerous or vicious by a warden or court — a more protective standard than the statute's literal text requires.",
  },
  policy_behavior_flag: {
    code: "Shelter policy",
    title: "Non-statutory behavioral caution",
    summary:
      "Growling, resource guarding, or fear-based reactivity without a bite, injury, or menacing act does not meet any Avery's Law statutory definition. It is flagged here purely as an operational best-practice caution, not a legal requirement.",
  },
};

export const RISK_LEVEL_META: Record<
  "green" | "yellow" | "orange" | "red",
  { label: string; description: string }
> = {
  green: {
    label: "Low legal risk",
    description:
      "No known statutory triggers under Avery's Law. Standard adoption process and record-keeping apply.",
  },
  yellow: {
    label: "Additional review recommended",
    description:
      "No hard statutory bar, but there are gaps, unknowns, or minor/non-statutory flags worth resolving before proceeding.",
  },
  orange: {
    label: "High legal risk — supervisor / legal review required",
    description:
      "Known conduct or an unresolved status matches an Avery's Law statutory trigger. Do not proceed without supervisor and/or legal sign-off.",
  },
  red: {
    label: "Adoption not available / significant legal risk",
    description:
      "Either the law currently prohibits release of this dog, or shelter policy treats this dog as ineligible for standard adoption pending legal review.",
  },
};
