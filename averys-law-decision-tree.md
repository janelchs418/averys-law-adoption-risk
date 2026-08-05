# Avery's Law Decision Tree — Legal Analysis

Ohio HB 247 ("Avery's Law"), amending ORC Chapter 955, effective March 18, 2026.
Analysis prepared for shelter adoption-risk decision support. **This is a summary
for a decision-support tool, not a substitute for reading the authenticated
Ohio Revised Code or for attorney review.** Confirmed against counsel-reviewed
source material per shelter sign-off (see `README.md`).

This document is the human-readable version of what `src/rules/engine.ts` and
`src/rules/statute.ts` implement. If the two ever disagree, treat that as a bug —
open an issue / flag it, don't silently trust either one.

---

## 1. Definitions (ORC 955.01)

- **Owner / keeper / harborer** — a shelter holding a dog counts as a keeper or
  harborer for purposes of Chapter 955 duties. This is what pulls shelters into
  scope at all under Avery's Law; historically much of the practical liability
  fell on private owners.
- **Dangerous dog** / **vicious dog** / **nuisance dog** — each is a *formal legal
  status*, not a behavioral description. A dog is only legally in one of these
  categories if:
  - a dog warden or other authorized person designates it under the 955.23
    procedure, **or**
  - a court determines, in an adjudication, that the dog previously committed
    the relevant act.
  - **A shelter cannot self-designate a dog.** Calling a dog "dangerous" in an
    intake note does not create the legal status — it only creates *knowledge*
    that may trigger the disclosure duties described below.

## 2. What conduct counts (ORC 955.22(A))

The statute defines specific acts (each generally requires the conduct to be
**"without provocation"** — see §7 below):

| Act | Category |
|---|---|
| Killing or seriously injuring a person | Vicious dog act |
| Biting a person (no serious injury) / menacing a person | Dangerous dog act |
| Killing another dog | Dangerous dog act |
| Seriously injuring another dog, resulting in that dog's euthanasia | Dangerous dog act |
| Menacingly chasing, threatening, harassing, or injuring another dog or livestock off the owner's premises | Nuisance dog act |
| A third or subsequent confinement/restraint violation (ORC 955.21) for the same dog | Nuisance dog act (955.22(A)(3)(e)) |

These definitions are what the engine checks against known bite/incident/
confinement history, independent of whether a formal designation has ever
been made.

## 3. Designation procedure (ORC 955.23)

- A dog warden / authorized person with **probable cause** may designate a dog
  nuisance, dangerous, or vicious.
- The **owner may request a hearing within 10 days** of notice.
- At any hearing, the designating party must prove the act by **clear and
  convincing evidence**.
- **Mandatory custody hold (955.23(F)(2)):** if it's unsafe for the dog to
  remain with its owner, or the underlying act killed or seriously injured a
  person, the warden **must** hold the dog in custody through the pendency of
  any hearing or appeal. The dog is not legally available for release or
  adoption during that window — this is a hard stop in the engine (Red).
- **Mandatory euthanasia (955.23(G)(2)):** a court **must** order humane
  destruction if it determines the dog killed a person, or caused serious
  injury involving substantial risk of death, permanent incapacity, serious
  permanent disfigurement, or acute prolonged pain. Also a hard stop (Red).

A **pending, unresolved designation hearing** is not itself a mandatory bar in
the statute, but the engine treats it as Orange — adoption should not proceed
mid-hearing given the case could still resolve as a mandatory hold.

## 4. Ongoing duties once a dog is designated dangerous/vicious (ORC 955.24)

Whoever owns/keeps a designated dog — including a new adopter — must:

- Confine it per statutory spec: a locked pen/enclosure with a top, **or** a
  leash/tether ≤ 6 ft off-property plus a secondary control measure.
- Carry **at least $100,000 in liability insurance**, with proof available on
  request.
- **Notify the dog warden immediately** if the dog gets loose, bites someone,
  or attacks another animal off-property.
- Give the county auditor and dog warden **10 days' notice** before the dog is
  sold, transferred, or upon its death.
- Disclose the dog's status to any future trainer or veterinarian.

These are **strict liability** duties — failure to comply is an offense
regardless of intent. Because an adopter inherits all of this the moment they
take the dog, the engine's shelter-policy layer treats any formally designated
dog as its highest internal risk tier (see §8).

**Shelter safe harbor (955.24(I)):** a shelter is excused from these
confinement/insurance duties *while it holds the dog* if (a) it did not know
and could not reasonably have ascertained the dog is dangerous/vicious, **and**
(b) it asked the previous owner the four statutory history questions (§5)
before taking the dog in — unless the dog came in as a 959.132 stray impound,
in which case there's typically no previous owner to ask.

## 5. Mandatory transfer disclosure (ORC 955.11(C) and (F))

If the transferor — including a shelter — **has knowledge** the dog *is* a
designated dangerous or vicious dog, then within **10 days of transfer** it
must give:

- the buyer/adopter,
- the buyer's local board of health, and
- the dog warden of the **buyer's** county (not the shelter's county),

a completed disclosure form, and obtain the buyer's **signed acknowledgment**.
The form must answer the four statutory history questions and record the
dog's age, sex, color, breed, and registration number. **This is a strict
liability offense if not done** when the transferor has the requisite
knowledge.

**The four statutory questions:**
1. Has the dog ever chased or attempted to attack or bite a person?
2. Has the dog ever bitten a person?
3. Has the dog ever seriously injured or killed a person?
4. Has the dog previously been designated nuisance, dangerous, or vicious
   (designation, date, jurisdiction)?

**Shelter safe harbor (955.11(F)):** mirrors 955.24(I) — the mandatory
disclosure duty doesn't apply to a shelter if it didn't know and couldn't
reasonably have known the dog is dangerous/vicious, **and** it asked the
previous owner these four questions before transferring the dog out (subject
to the same known-previous-owner / stray-impound carve-out).

**Practical effect:** the safe harbor is only available if the shelter *asked*.
Not asking doesn't create liability by itself, but it forfeits the shelter's
ability to claim it acted reasonably if something goes wrong later — which is
why "were the four questions asked?" is tracked as its own field (`fourQuestionsAsked`)
independent of what the answers turned out to be, and a gap here raises the
case to at least Yellow.

## 6. Confinement/restraint duty for all owners (ORC 955.21)

Every owner/keeper/harborer — not just those with a designated dog — must
keep a dog physically confined or restrained, or under reasonable control. A
third or subsequent violation involving the same dog is *itself* a statutory
nuisance dog act (955.22(A)(3)(e)), independent of any bite history.

## 7. Provocation

Nearly every act definition in §2 requires the conduct to be **"without
provocation."** A provoked incident (the dog was teased, tormented, abused,
or was defending a person from a criminal act) does not meet the statutory
act definition at all. The engine asks about provocation specifically for
serious-injury/death history and treats a "provoked" answer as taking that
incident out of the mandatory-trigger path entirely — though it's still worth
recording in staff notes.

## 8. Where shelter policy goes beyond the literal statute

The statute itself does not (a) require disclosure-equivalent treatment for
undesignated-but-known bite history, or (b) flatly forbid adopting out a
formally designated dog. Two policy choices — confirmed by shelter leadership
— are layered on top of the strict legal minimum:

1. **Known bite/serious-injury history triggers mandatory-style disclosure**
   even without a formal warden/court designation. Rationale: waiting for a
   formal designation before treating known history seriously creates exactly
   the kind of gap Avery's Law was passed to close, and a shelter that knows
   about a bite and says nothing is not somewhere any of us want to be if that
   dog bites again.
2. **Any formally designated dangerous or vicious dog scores Red** (adoption
   blocked pending case-specific legal review) rather than Orange, given the
   combined weight of the adopter's ongoing 955.24 duties, the mandatory
   disclosure chain, and strict-liability exposure on both the shelter and
   whoever adopts.

Both are labeled `"policy"` (not `"mandatory"`) in every place the app shows
rationale, precisely so staff and adopters never mistake shelter judgment for
statutory command.

## 9. Non-statutory behavioral flags

Growling, snapping without contact, resource guarding, and fear-based
reactivity do not meet any Avery's Law act definition on their own. The tool
surfaces them purely as an operational caution (never above Yellow, never
labeled as a legal requirement) because they're useful context for staff even
though the statute doesn't touch them.

## 10. Explicit non-scope

- **ORC 955.28(B)** (Ohio's general strict civil liability statute for dog
  bites — a separate, older provision from Avery's Law) is intentionally out
  of scope for this tool, which covers Chapter 955 as amended by Avery's Law.
  Civil liability exposure should be assessed separately with counsel.
  If your shelter wants this folded in later, it's a new rule block in
  `engine.ts` plus a new citation in `statute.ts` — see `README.md`.

---

## Decision flow summary

```
1. Court-ordered euthanasia reported?           → RED (hard stop)
2. Mandatory warden custody hold in effect?      → RED (hard stop)
3. Formally designated dangerous/vicious?        → RED (policy)
   Formally designated nuisance?                 → YELLOW
   Designation status unsure?                    → YELLOW
   Designation hearing pending/unresolved?        → raise to ORANGE
4. Known unprovoked serious injury/death to person? → ORANGE, mandatory-style disclosure
5. Known bite to a person?                        → ORANGE, mandatory-style disclosure
6. Known chase/attempted bite only (no bite)?      → YELLOW
7. Shelter's own independent records show a
   qualifying incident?                            → severity-scaled (YELLOW/ORANGE),
                                                       mandatory-style disclosure if bite+
8. Killed another dog / injured another dog
   leading to euthanasia (unprovoked)?              → ORANGE
   Menacing toward dog/livestock (unprovoked)?       → YELLOW
9. 3+ confinement violations on record?             → YELLOW
10. Previous owner known but 4 questions not asked? → YELLOW (safe-harbor gap)
11. Warden records check status "unsure"?           → YELLOW
12. Non-statutory behavior flags only, nothing else? → YELLOW (never higher)

Highest level reached wins. Every rule that matched stays visible in the
rationale, not just the deciding one.
```
