---
name: refactorer
description: Refactor the impyar frontend (yazd-frontend/src) without changing behaviour — split or move code to the file its name promises, remove dead or duplicate code, keep the folder-per-feature layout and one definition per name — proven against a golden build with screenshots, request traces, caught exceptions and the regression tests. Use for any cleanup or restructuring work in the frontend.
---

# Refactorer — frontend (impyar)

Goal of the owner: readable code, one definition per name, **no change in behaviour** (same DOM and text, same requests, same order of side
effects, same error handling). Money amounts must never change. Any doubt about money → keep the old code.

## How the page is built (know this first)
- `src/app/page.json` = ordered parts (raw text, files, images). Classic scripts, one global scope, every global name defined once.
- Folders: `src/app/scripts|styles/<feature>/` and `src/app/markup/`; the list in run order is `docs/STRUCTURE.md`.
- `core/page-startup.js` (head) makes the load queue. Then ONE big `<script>`: `core/number-and-text-format.js` to
  `lab/lab-order-required-fields.js`. Then small `<script>`s of one or a few files; an error in one does not stop the others.
  Second to last `core/start-app.js` (first render, home page, polling); last `core/run-load-queue.js`.
- Load-time work after the big script (listeners, first render) goes in `__onReady(() => { … })`; run-load-queue runs it in script order.
- Function declarations hoist only inside their own `<script>`; a later script's functions and `const/let` do not exist yet. What runs
  while the page loads must be defined in the same or an earlier `<script>`.
- `node tools/build.mjs` builds the root pages; `--check` must say `same` before every commit (CI «Pages match src»); then
  `node tools/structure.mjs`.
- `node tools/layers.mjs [<name>|--feature f|--json]` lists the definitions of a name in run order (more than one = a mistake).

## Traps (check every move or merge for them)
- **Local helpers**: a helper inside a function or `(function(){…})()` is not global. Moving code that calls it to another file →
  ReferenceError swallowed by try/catch → silently empty UI.
- **Listener order**: listeners of the same element, target and phase run in registration order, and an earlier
  `stopImmediatePropagation` stops the later ones. Move a listener only when no other one can match the same element.
- **`const` / `let` moved later** in a script: code that runs before that line throws. Move them earlier or keep the place.
- **Early returns**: when two functions are merged, a part that also ran after an early return must still run.
- **Money** (calcCashAndCheques, cashTot, buildPaymentTermsText, listSuggestedPayments, calcPlanTotals, surgActual, discounts, shares):
  same steps, same order, same rounding.

## Proof for a pure move (no behaviour change)
Same top-level statements in every `<script>` with comments ignored, same order of listener registrations, same page globals after loading.

## Safety net (yazd-backend `scripts/fe-safety/`)
1. Golden = build of the commit before the refactor:
   `node scripts/build-bundle.mjs ../yazd-frontend ../yazd-tablet <fe-safety>/golden.mjs`;
   seed once: `WORKER=<golden.mjs> node scripts/fe-safety/snap.mjs seed <fe-safety>/seed.db`.
2. `node scripts/fe-safety/snap.mjs shoot <bundle> <seed.db> <dir>` → 152 screens (8 roles × desktop/phone, every tile, patient
   file + every tab), page→server requests, page errors and **caught exceptions** (CDP), fixed clock.
3. `node scripts/fe-safety/snap.mjs cmp <golden-dir> <new-dir> <report.html>` → side-by-side report; screens must be identical,
   0 request differences, no new caught exceptions (the guarded load-window kind must be checked by hand and stated).
4. Regression with request traces: `API_TRACE_DIR=<dir> node scripts/reg-all.mjs <bundle> <tag>` for golden AND new **on the same
   day** (dates are in requests); `node scripts/fe-safety/tracecmp.mjs <golden> <new>` → saving requests identical (amounts never masked).
   Known failing on Windows: e2e10-m36, t-m22, t-m41b, t-m44bui; t-m27ui and t-m53a are flaky.
5. A difference that also appears between two golden runs is a race in the tool, not a bug — prove it by re-running both.

## Method
- Work on a branch (e.g. `fe3`); nothing reaches main/staging until the owner says so.
- Phase per scope: work inside one feature first (agents in parallel, each only its feature's files), then across features
  (one group at a time, ported onto the branch — no blind textual merges; or one git worktree per group, then merge one by one and
  resolve conflicts by applying BOTH groups' moves).
- Every step: one author agent + 3 independent skeptics (line-by-line; load order/scope; MONEY only) → a fixer that applies or
  reverts (money: always revert on doubt) → `node --check` every changed file → commit.
- Then full safety net, fix every difference (bisect with a worktree: `git bisect run`), re-run, report to the owner (send a
  compressed copy of the report if it is over 30 MB), docs (SPEC, docs-line, CLAUDE.md, backup).
- Release only with the `deployer` skill.
