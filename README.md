# Avery's Law Adoption Risk Assessment

A decision-support tool for Ohio animal shelter staff evaluating the legal risk of adopting out a
dog under Avery's Law (Ohio HB 247, ORC Chapter 955, effective March 20, 2026).

**This tool does not make legal decisions or replace attorney advice.** It walks staff through the
statutory factors, distinguishes mandatory legal requirements from best-practice recommendations,
assigns a risk level (Green / Yellow / Orange / Red), and generates a printable report.

## Running it

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

To build a static production bundle:

```bash
npm run build
npm run preview
```

The `dist/` output is a static site — it can be hosted anywhere (S3, Netlify, an internal server)
with no backend required. No data leaves the browser; nothing is sent to a server.

## How the code is organized

```
src/
  rules/
    types.ts     — shared data shapes (answers, results). No UI code here.
    statute.ts   — statutory text and citation metadata, as plain data.
    engine.ts    — evaluate(answers) -> result. Pure function, no React.
  components/    — presentation only. Reads from rules/, never hard-codes legal logic.
  App.tsx        — question flow + state, wires components to the engine.
```

**This split is intentional.** If Avery's Law is amended, or your shelter's counsel wants
different thresholds:

- Citation text/summaries change in `src/rules/statute.ts` only.
- Risk-level logic (what triggers Green/Yellow/Orange/Red) changes in `src/rules/engine.ts` only,
  in the `evaluate()` function. Each rule is a self-contained block that pushes a `RuleHit` and
  optionally raises the risk level — you can add, remove, or reorder these without touching any UI
  component.
- Adding a new question means: add a field to `AveryLawAnswers` in `types.ts`, add a rule that
  reads it in `engine.ts` if it should affect the outcome, and add the question's UI in the
  relevant section of `App.tsx`.

None of the UI components (`KennelCard`, `RationaleList`, `DisclosureRequirements`, `ReportView`)
contain statutory logic themselves — they only render whatever `evaluate()` returns, plus citation
text pulled from `statute.ts` by key. That's what keeps a future legal update from turning into a
UI rewrite.

## Current shelter policy choices baked into the engine

These go beyond what the statute strictly requires, per this shelter's explicit decisions (see
`averys-law-decision-tree.md` for the full legal analysis and reasoning):

1. Known bite/serious-injury history is treated as triggering mandatory ORC 955.11(C)-style
   disclosure even without a formal warden/court designation (statute's literal text only
   requires this for formally designated dogs).
2. Any formally designated dangerous or vicious dog is scored **Red** (shelter policy — the
   statute itself does not flatly prohibit adopting out a designated dog).
3. A confirmed "Unsure" answer on whether county warden records were checked holds the case at
   Yellow or higher; a plain "No" does not independently do so.
4. Non-statutory behavioral flags (growling, resource guarding, fear reactivity) can nudge an
   otherwise-Green result to Yellow, but are never the basis for Orange or Red and are always
   labeled as non-statutory in the rationale.
5. ORC 955.28(B) (Ohio's separate strict civil liability statute) is intentionally out of scope —
   this tool covers Chapter 955 / Avery's Law only.

If any of these policy choices change, they live in clearly-marked blocks in `engine.ts` and
`statute.ts` (search for `policy_`).

## Legal accuracy note

Statutory text was sourced from codes.ohio.gov as in effect March 20, 2026. Verify against the
current authenticated Ohio Revised Code before relying on this tool, and have counsel review the
rule set (`engine.ts` + `statute.ts`) before deploying it for real adoption decisions.
