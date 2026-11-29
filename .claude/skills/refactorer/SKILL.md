---
name: refactorer
description: Refactor the impyar frontend (impyar-frontend/src) without changing behaviour — merge the old patch layers (functions re-assigned to wrap earlier ones), remove dead or duplicate code, keep the folder-per-feature layout — proven against a golden build with screenshots, request traces, caught exceptions and the 90 regression tests. Use for any cleanup, restructuring or "remove patches" work in the frontend.
---

# Refactorer — frontend (impyar)

Goal of the owner: readable code, no patch layers, **no change in behaviour** (same DOM and text, same requests, same order of side
effects, same error handling). Money amounts must never change. Any doubt about money → keep the old code.

## How the page is built (know this first)
- `src/app/page.json` = ordered parts (raw text, files). Classic scripts, one global scope; later code re-assigns earlier functions.
- Parts with index < 274 are ONE `<script>`; from 274 on every file is its own `<script>` (errors isolated; function declarations hoist
  only inside their own script; a later script's `const/let` does not exist yet). `core/boot.js` (#273) runs renderForm/applyRole/
  home/startPoll before any later script loads.
- `node tools/build.mjs` builds the root pages; `--check` must say `same` before every commit (CI «Pages match src»).
- `node tools/layers.mjs [<name>|--feature f|--json]` lists every definition of a name in run order.

## Traps found in phase 2 (check every merge for them)
- **Closure-local helpers**: many files are one IIFE; their helpers (e.g. `cmList`, `hasPlan`) are NOT global. Moving code that calls
  them into another file → ReferenceError swallowed by try/catch → silently empty UI. Keep such wrappers in their file.
- **Early returns**: a wrapper's added part often also runs when the base returns early — keep that.
- **Load window**: a merged function may call helpers of a later script; if it is called before that script loads (boot), the old
  code ran without the layer. Guard with try/catch → base result, exactly as before (e.g. `pl10O3` in chqFor/cashFor/payText).
- **Same file, two declarations** in one script: the later one wins at hoisting; the first is dead.
- Money chains (chqFor, cashFor, payText, paySugs, rowTotals, discounts, shares): reproduce every layer in the old order.

## Safety net (impyar-backend `scripts/fe-safety/`)
1. Golden = build of the commit before the refactor:
   `node scripts/build-bundle.mjs ../impyar-frontend ../impyar-tablet <fe-safety>/golden.mjs`;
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
- Phase per scope: chains inside one feature first (agents in parallel, each only its feature's files), then cross-feature chains
  (one group at a time, ported onto the branch — no blind textual merges; or one git worktree per group, then merge one by one and
  resolve conflicts by applying BOTH groups' moves).
- Every step: one author agent + 3 independent skeptics (line-by-line; load order/scope; MONEY only) → a fixer that applies or
  reverts (money: always revert on doubt) → `node --check` every changed file → commit.
- Then full safety net, fix every difference (bisect with a worktree: `git bisect run`), re-run, report to the owner (send a
  compressed copy of the report if it is over 30 MB), docs (SPEC, docs-line, CLAUDE.md, backup).
- Release only with the `deployer` skill.
