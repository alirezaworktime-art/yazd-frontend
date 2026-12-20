# Patch history (frontend)

Files that held only comments after the patch layers were folded (refactor-patches, 2026-12-18). Their parts (and the empty <script> they produced) were removed from src/app/page.json and the files from the tree; the text is kept here unchanged.

## app/scripts/lab/lab3-one-click-uses-existing.js

```js
/* ---------- lab3: one-click «انجام شد» uses the existing data-l2step handler ---------- */
```

## app/scripts/surgery/msg2.js

```js
/* ---------- msg2: توضیح پرونده‌ی جا مانده برای «جراح» هم (درخواست مالک ۱۸ آبان) — در روز جراحی و پرونده نشان داده می‌شود. ---------- */
```

## app/scripts/finance/gd2.js

```js
/* ---------- gd2: کادر «تخفیف کلی سهم کلینیک» زیر جدول هزینه‌ها (درخواست مالک ۱۸ آبان)؛ مبلغ آن با هر تغییر درمان‌ها تازه می‌شود. ---------- */
```

## app/scripts/plan/pk5-phone-layout-css-only.js

```js

/* ---------- pk5: phone layout (CSS only; see css.css) ---------- */
```

## app/scripts/plan/pk7-css-only.js

```js

/* ---------- pk7 (CSS only) ---------- */
```

## app/scripts/core/q1-marker-only-layout-change.js

```js
/* ---------- q1: (marker only — layout change is in the HTML/CSS: quadrant order, sinus chip order, side labels) ---------- */
```

## app/scripts/prosthesis/q3-all-x-classic-prosthesis.js

```js
/* ---------- q3: All on X classic — prosthesis = number of bases per jaw × per-base price (was per jaw) ---------- */
```

## app/scripts/inventory/a17-server-only-paper-file.js

```js
/* ---------- a17: (server-only) paper-file implants consume stock */
```

## app/scripts/archive/a18-path-bar-paper-files.js

```js
/* ---------- a18: path bar of paper files — stages before the chosen «مرحله‌ی فعلی» and the paper lines (آنکاوری) count as done; the «مرحله‌ی بعدی» marker follows the chosen stage ---------- */
/* (the a18 path-bar layer is merged into pathBar in reception/patch-ux.js) */
```

## app/scripts/archive/m13-every-leave-without-saving.js

```js
/* ---------- m13: every «leave without saving?» dialog is just «تغییرات ذخیره شوند؟» بله / نه — بله saves, نه drops the changes and the record stays as it was (owner, 2026-11-11) ---------- */
/* (askUnsavedDataAction: this dialog replaced the m4 one; merged into surgery/what-unsaved-screen-now-who.js) */
```

## app/scripts/ui/m30-test-published-version-lab.js

```js

/* ---------- m30 (owner, 2026-11-14, test of the published version): (1) the lab «بررسی وضعیت» answer is information, not an error — shown as a normal toast; (2) the patient file of a
   paper file says which sub-stage («معاینه» / «پیگیری») the patient is waiting for and when, and the months of «کاشت مجدد» ---------- */
/* (1) alertMsg: the «#…» information toast is now part of the single definition in pdf/confirm-flow.js */
```

## app/scripts/finance/m41b-paper-file-earlier-payments.js

```js
/* ---------- m41b (owner, 2026-11-17): paper file — earlier payments above the cost after discount show the patient in credit (as the server now stores),
   unless the file says «حساب تسویه است» or gives a remaining debt. ---------- */
```

## app/scripts/archive/m42c-floating-save-bar-no.js

```js
/* ---------- m42c (2026-11-17): the floating save bar no longer flickers off when the save row is followed by a short block (paper file on phones): its own padding is not counted and the row may sit up to 400px above the last screen. ---------- */
```

## app/scripts/surgery/m42e-server-only-surgery-session.js

```js
/* ---------- m42e (2026-11-17): server only — a surgery session with a tablet time in the future or older than 7 days is dated by the server clock. ---------- */
```

## app/scripts/core/m43e-doctor-shares-entered-per.js

```js
/* ---------- m43e (owner, 2026-11-17): doctor shares are entered per doctor first ---------- */
```

## app/scripts/surgery/m45b-patient-can-discharged-any.js

```js
/* ---------- m45b (owner, 2026-11-17): a patient can be discharged at any time after the last surgery session — the 60-day limit is removed (reception
   list, the discharge itself and its checks). Prosthesis work still starts by itself after day 60 if the patient was never discharged. ---------- */
```

## app/scripts/plan/m46b-reception-sheet-which-plan.js

```js
/* ---------- m46b (owner, 2026-11-17): reception — the «طرح درمان بیمار» sheet (which plan did the patient choose?) now shows what every plan
   contains: its treatments with the tooth chart, the same summary the surgeon sees, under each plan's name. Before, only the cost stood there. ---------- */
/* merged into alternativePlansPrintSheet (plan/q7-when-consultant-picks-one.js) */
```

## app/scripts/reception/m53b-server-only-reception-tasks.js

```js
/* ---------- m53b (owner, 2026-11-18): server only (the reception tasks of m53a are tidied up) ---------- */
```

## app/scripts/consultant/m54b-settlement-surgery-cost-difference.js

```js
/* ---------- m54b (owner, 2026-11-18): the settlement of a surgery cost difference is in reception's cartable only; the consultant's cartable no longer
   lists these patients (server) and its counter is gone (page anchor). The consultant can still open the settlement from the archive or the
   patient file («رایگان» stays there). ---------- */
```
