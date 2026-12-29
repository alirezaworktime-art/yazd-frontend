# Changelog

## 2.13.0 — 2026-12-29 — implant brands, sizes and groups in the settings

- «گروه و برند ایمپلنت» in the settings, for the consultant and the manager: a brand with its system, diameters, lengths and healing sizes, in one of the five groups, in «مستقل» or in a group the clinic adds with its own tariff. What is no longer offered stays named and priced where it was used; a group is never deleted.
- Plan form: the added groups with a tariff stand beside the five, and the exact brand of the group can be chosen; both are shown in the plan, its PDF and on the surgery day. The amount follows the group only.
- Surgery day: a fixture of an added group is charged by the tariff of its own group, kept with the session; without a tariff the session is not saved.
- Accounting: every added group has its own surgery service; the doctor's share is 0 with the warning «سهم پزشک تعیین نشده» until the manager writes it.
- An agreed plan and a recorded session keep their amounts when a brand, a group or a tariff is changed later. A settings page left open from before no longer overwrites the list of brands.

## 2.12.0 — 2026-12-29 — discount, instalments and receipts at reception

- Reception's settlement sheet: «اقساط (نقد + چک)» for the surgery part (monthly cheques, one cheque, or 70% in cash), laid out as the consultant's terms, whose exact words stand above it. With 70% in cash the rest of the surgery part and the prosthesis part are named apart.
- A discount of the surgery part given by reception from the clinic's income, the doctors' shares, or both by the same percent. File, invoice, ledger and doctors' reports follow together, over every surgery day; the consultant's general discount can be shared the same way.
- Card-to-card receipts have a note, and accounting has a list with the tick «به حساب نشست»; another amount, method or account takes the tick off.
- The receipts sheet has one «اصلاح» that opens every receipt; the changes are saved together or not at all.
- Accounting: re-cementing and the uncovery of a re-implant cost nothing; «EXPLANT» is shown for the service of taking an implant out, and half-tariff rows are offered only where they were used.
- Repairs: a general discount no longer lowers services outside the plan, the doctors' report shares it as the invoice does, and correcting a session keeps the doctors of the other cards.

## 2.11.1 — 2026-12-29 — earlier invoices hold every uncovery

- No change of the page; the server raises earlier invoices to the uncoveries the file charges.

## 2.11.0 — 2026-12-28 — surgery, stock and accounting agree

- Stock: a surgery session takes only fixtures out of the store; everything else is taken out by the storekeeper («خروج کالا»: several items, an optional patient, a warning above the stock, one «برگشت» for each entry). Sessions recorded before give back once what they took.
- Stock: fixtures of a merged or renamed item return to the item that holds the stock, and its use is counted there; a clinic fixture that replaces a failed loan fixture leaves the stock; a brand typed by hand is recorded without the system of the brand shown before it.
- Accounting: one payee for a doctor whichever way the name is spelled; impacted teeth by tooth at the plan's quadrant tariff; a tooth without a price is billed as the file charges it; back to the consultant's plan after the surgery takes the cash discount out of the file, the invoice and the ledger together.
- Accounting: a doctor share far from the share table is saved only after a yes. Invoices recorded with a wrong share or impacted-tooth tariff are corrected once, at the first opening of accounting; the patient's cost and payments do not change.

## 2.10.5 — 2026-12-28 — «70% cash, the rest on the impression day» at reception

- A third way of payment of the surgery part in the settlement sheet, before and after the surgery: 70% in cash, the rest without a cheque on the day of the impression, no cash discount. A cash discount given before is taken off the plan, the recorded surgery cost, the invoice and the ledger; the prosthesis part keeps the consultant's terms; reception can go back.
- The rest stands under the patient's name on the cards as a debt with its day; it is due at the impression, not at the uncovering.

## 2.10.4 — 2026-12-28 — the surgery day opens empty

- The works of the plan stand on the right side of the surgery day by name, and nothing is marked: the assistants mark what was done. A work not marked is not recorded and not charged. Prices and the agreed type of an All on X still come from the plan.
- The review before every save lists the plan's surgical works still unmarked; it does not stop the save. Drafts and corrections of recorded sessions keep their own marks.

## 2.10.3 — 2026-12-28 — several card readers in one receipt, texts that follow the money really received

- «+ کارتخوان دیگر» in the settlement sheet, its deposit, the joint payment of two files and the surgery difference: every amount has its own card reader (or cash, card-to-card) and is recorded as a payment of its own.
- The rest of the surgery part is said by its amount with what was received (cash, cheques), never as the plan's percent; the note of the settlement sheet follows what is typed. No amount or calculation changed.

## 2.10.2 — 2026-12-28 — without the consultant's cash discount at reception

- «تعیین تکلیف مالی»: «بدون تخفیف نقدی» for a plan with the consultant's own cash discount, with the cash and the number of cheques typed at reception.

## 2.10.1 — 2026-12-28 — the five consultation outcomes, the settlement button on every reception card

- «نتیجه‌ی مشاوره» has its five outcomes again, «سایر» (with a text) last. The sixth one, «پذیرفت؛ ارجاع به جراح», is gone; the referral itself stays where it was: reception's cards, the archive, the follow-ups.
- A patient referred to the surgeon keeps a card at reception («صف من» and «نوبت‌دهی» → «نزد جراح») until the session is recorded.
- «تعیین تکلیف مالی» is on every reception card: also the plan and consultation queue, the archive, the search results, the win-back list and the prosthesis lists.
- Before the final confirmation of the plan the settlement sheet records money but shows no cost, cheque or discount: nothing is agreed yet.
- No stored amount and no calculation is changed.

## 2.10.0 — 2026-12-28 — laboratory: starred work order, separated teeth, stage page, cancelling an order

- Work order of a patient with a file: tooth crown and implant crown in one starred box, apart from each other; one of them is required. An implant order also needs its material (monolithic or porcelain).
- Separated teeth: the groups are chosen by tooth number; each group goes to its own department and through its own stages.
- «دریافت و شروع کار» lists the people of the department; where there are several, one must be chosen. The person chosen at the end of a stage gets that next stage only.
- Stage page: the current stage on top, the path as numbered circles, coloured actions; reception and the supervisor can add, delete or make parallel a stage of an order in the making.
- Cancel of an order without or with an invoice, with a reason, by the supervisor or the manager only, and taking it back. Amounts come from the price list and can be changed. A sent order is returned, not cancelled; a row in an issued invoice is never changed.
- Rollback: `rollback-all` only.

## 2.9.0 — 2026-12-27 — reception sees the surgery money only; prosthesis money is a debt from the impression day

- After the consultation reception sees the surgery part in every accounting place (file header, payments, cards, settlement sheets, PDF, cheque alarm). «علی‌الحساب پارت پروتز» opens the prosthesis part and takes money for it. Nothing is changed in what is stored.
- Prosthesis money is owed from the impression day. Until then the reports list it apart from the debt: the manager's debt is the surgery part, the money still to come for prostheses has its own figure and list.
- EXT IMPLANT tooth added on the surgery day to an agreed plan without a price: charged at the manager's starting price (2,000,000 toman per tooth), once per tooth and day; the price is kept with the session (`exa`), the invoice uses it. Recorded sessions keep their amount.
- Treatment stopped with a forgiven amount: the forgiven amount is kept per part; a later correction of the surgery cost never makes it money to pay out.
- Old paper file with a new plan: the unpaid rest of the paper course has its own name, before and after the surgery.
- Rollback: as for 2.8.0, `rollback-all` only.

## 2.8.0 — 2026-12-27 — twelve urgent changes: surgery part alone, cheques, referral, joint payments

- Treatment plan: EXT IMPLANT without the words «کشیدن و کاشت فوری»; the doctor states its price per tooth, starting at 2,000,000 toman. Confirmed plans keep their amount.
- Surgery day: the healing tick is off from the start; work that is clinic income names the clinic instead of the surgeon.
- Referral to surgery asks a reason only when the patient has paid nothing for the surgery; an open debt is asked at discharge.
- Cheques: kind per cheque (صیادی, دیجیتال, سنتی), bank also typed by hand, amounts of 12 digits fully visible.
- Settlement sheet of reception: surgery part only, with a plain account (cost − received − today − cheques = left); the 5% cash discount counts from the surgery part; no «فقط بیعانه»; receipts can be corrected after the referral too.
- Prosthesis part: its own figure until the impression day, in the sheets, the marks and the reports; «علی‌الحساب پارت پروتز» takes money for it. The sum of both parts is unchanged.
- Joint payment of two files: «اصلاح» changes the whole payment or cheque in both files at once, with reason and history.

## 2.7.0 — 2026-12-26 — referral after every outcome, healing and re-implant

- Outcome sheet: «ارجاع به جراح» after every outcome; the consent and the signature open there, with the plan, brand, payment or deposit that is still missing.
- Deposit: the payments tab and «فقط بیعانه» of the collection sheet send the recorded deposit they showed; when somebody recorded one meanwhile, it is told and shown instead of being recorded twice.
- Surgery form: healing as cost or deposit is chosen there, the treatment plan no longer has it; the healing of a surgery not finished yet has its own row in «تعیین تکلیف مالی».
- Surgery form and paper file: the uncovery of a re-implanted base is said to be free and charges nothing.
- Review of the last session: teeth and areas done in a linked former file are not listed as not done; a base that failed there is.


## 2.6.0 — 2026-12-26 — search, surgery form, receipts at discharge

- Search boxes find by file number, name, national id and mobile; reception inside a section sees that section first, then the archive.
- Surgery form: the plan stays on top; work of former sessions and of a linked former file is marked as done and not counted.
- GBR of the surgery day: the doctor from a menu, then the counts of GBR and starred GBR for that doctor, «+ پزشک دیگر» for another; totals by themselves, with a note when they differ from the plan.
- Discharge card: «حساب جراحی تسویه است» opens the receipts of the surgery part (cash, card, cheques; by whom and when), with correction and void there.
- Joint payment and credit transfer: the second file by its number, with the reason when it cannot be chosen; the total row stands under its columns.
- Accounting tables and the printed invoice show the file number given after the invoice.
- Boxes that stayed white in dark mode follow the theme.


## 2.5.0 — 2026-12-25 — cards, surgery day, settlement

- A «بیشتر» menu with one entry is shown as that entry.
- Cost before the discount, cash discount and payable have the same names and the same rows for the consultant, in «تعیین تکلیف مالی» and in the patient file; after the surgery they follow the work done. The invoice forms show the cash discount as a part of the clinic discount, not as a second one.
- «تعیین تکلیف مالی»: before the surgery day's end the amount due is proposed as today's cash; after the surgery it opens on the surgery part with the work done, the part of each cheque can be chosen, and there is no false mismatch. Readable in the dark theme.
- The rest of the surgery part of a 70% cash plan has a button on the first uncovering or impression visit.
- Surgery day: uncovery and healing in two separate boxes; «موارد خاص» is no longer on this form and stays in the plan, and a tooth planned with such an implant opens with it.
- Uncovery day: a table of the teeth to choose which got a healing, «هیچ‌کدام» included, with a correction afterwards in the patient file. When every healing was recorded before in the file, the visit or its work ends without choosing a tooth and the treatment goes on.
- Patient file: the uncovery and healing counts stand with the works of their surgery session, for every role.

## 2.4.0 — 2026-12-25 — closed periods, corrections, reports

- The message after a correction, a removal, a stop or the cash discount on the surgery part is titled «حسابداری را بررسی کنید», because the server may now have posted the difference today; the change of a re-implant tariff shows it too.
- Accounting settings: «ساعت کار موظف ماهانه» opens the number keypad with a decimal sign (176.5).
- «طرح درمان آنلاین» of an appointment says what it means: the treatment plan was written without the patient present (appointment sheet and card).
- Reception's booking tasks say when the patient missed the previous appointment («سر نوبت قبلی نیامد»).
- Reports: the notes of the receipts reports say that a cleared cheque counts on its clearing day.
- Archive: the mark «مغایرت» shows at once, also after a search.
- Laboratory: the warning about the amount after an order is edited is a message that waits to be read. Phone: the mark «مغایرت» has its own line under the name.
- Reports: a short note under planned / used and the doctors' table says how paper files are counted.
- The dialog after a correction that concerns the accounting is titled «حسابداری را بررسی کنید».
- The accountant's invoice list marks the difference of a session corrected in a closed period; it is not edited or voided by hand.
- Restoring a deleted file tells the manager what happened to its credit transfers.
- Amounts forgiven in a settlement have their own ledger account; the ledger and the profit report name them.
- Return of a healing whose cost was forgiven: the card and the question before saving say that no money (or only the part charged) goes back; the settlement asks how much of the forgiven amount is the healing when it cannot be told from the numbers.
- Settlement with both parts, and the payment form of the file: an amount above the cost shows a short notice; the cost stays and the surplus is the patient's credit. It is the only statement about that amount (no «مغایرت» for a surplus), and the sheet, the file and the credit list say when a part waits for cheques to be cashed.
- A prosthesis stopped by one failed implant while another tooth was implanted: the doctor chooses to go on or to stay stopped, with a reason; reception and the manager see that it waits for the decision. An error of the form goes away once it is answered.
- Removing the last session after an earlier one was corrected also sends the prosthesis share, of the sessions left and of all of them, so the server records both figures exactly. A page opened before this version is asked to refresh for such a file.
- A changed uncovery / healing count or re-implant tariff also sends the prosthesis share of the recorded sessions, so a share that was cut to the surgery amount grows with it again.
- Payment option 3 (70% cash) has no typed cash amount: a file whose brand or plan was chosen later is not taken for 100% cash with the cash discount, and no such amount is stored any more.

## 2.3.1 — 2026-12-24 — amounts to the toman

- Cash discount, down payment by percent and the agreed cash of option 3 are exact, to the toman, for plans agreed from now on: 5% of 51,500,000 is 2,575,000 (it was 3,000,000). One rounding for the whole page (`roundPlanAmount`), by the mark `pay.exact` in the plan's terms, set while the plan was never agreed.
- A plan agreed before keeps exactly its amounts, also when it is confirmed or printed again and on later surgery days.
- The first plan made here for a paper file is a new plan.
- When the server refuses a plan of a page opened before this version, the draft is kept on the device and offered after the refresh.
- Unchanged: monthly cheques (multiples of 100,000, the remainder on the first cheque).

## 2.3.0 — 2026-12-24 — healing for every implant patient, counts of uncovery and healing

- Plan: healing is counted for every plan with implants, by the number of implant units, and is part of the plan's total. It is a cost, or a deposit that is given back (the default for implants-only plans and plans with overdenture bases). Agreed plans keep their amounts.
- Surgery day: a card with the number of uncoveries and healings; the automatic number can be replaced by a typed one. Uncovery visits and the doctor's share follow the bases really uncovered.
- Patient file: reception, the surgery assistant and the manager can change both numbers of a recorded session; cost, invoice and balance follow.
- One healing price per file, fixed with its first surgery session; returns, corrections and invoices use it. The first healings may also come with a correction: the settings tariff is charged.
- Re-implant: healing, uncovery and crown of the re-implanted teeth are counted the same way on the page and in the invoice; sessions recorded before keep their amounts.
- A surgery session that waited on the device is counted again when an earlier session changed meanwhile.
- Removing the last session after an earlier one was corrected sends the amount of the sessions left, so the cash discount is rounded once over it.

## 2.2.1 — 2026-12-24 — treatment-plan sheet

- The clinic's support and complaints numbers are printed under the header of the plan sheet, and the text for starting the treatment is new. The numbers come from the private file of each server.

## 2.2.0 — 2026-12-23 — one definition each, readable names, one subject per file (no behaviour change)

- No patch layers left: every function and table of the server and of the page is defined once, in the file of its subject (page: the last 338 re-definitions and the late edits of shared tables merged; nothing left "on purpose"). `tools/redef.mjs <repo> --max 0` checks it.
- Readable English names for functions, constants and tables: 1158 on the server, 1860 on the page. Request names, database fields, stored keys and element ids are unchanged.
- One subject per file: server 159 → 221 files, page scripts 264 → 427 files; new server folder `history/`. Two server files stay large because each is one single function (automatic invoice, saving an invoice).
- Page: after a browser refresh the first screen is drawn complete at once (before, some badges and tiles were missing until the next change), because no part waits for a later layer.
- Gates: every top-level statement compared token by token; screens of all roles, money totals, and all requests of the test suite replayed on the old and the new server.

## 2.1.0 — 2026-12-19 — folders and file names (no behaviour change)

- Every source file renamed to a readable kebab-case name that says what it does (no ticket ids, no run numbers); a few files moved to the feature folder that uses them; the run order stays only in the order list.
- Large files split at top-level section boundaries into files of the same feature (e.g. accounting, win-back, attendance out of the prosthesis file; lab pickers, centers, labels out of the lab cartable).
- Frontend: 501 functions with ticket-style names (l2Open, pr2Flag, fx2DpOpen …) renamed to readable names in every place they are used (code, handler strings, comments, backend tests); proven token-for-token, no old name left.
- Backend tests: folders and files named by what they test (`tests/<feature>/<what>/<name>.test.mjs`, `.ui.test.mjs`); shims and helpers under `tests/harness/`.
- Empty marker style files removed; old patch history, the first source tree and one-time tools moved to `trash/` (unused; delete after a clean production run).
- Gates: built bundle token-identical to 2.0.0 apart from removed comments; quick tests ALL OK.

## 2.0.0 — 2026-12-18 — patch removal (no behaviour change)

- Patch layers (re-defined / wrapped functions) folded into single definitions; comment-only files removed (their text is in docs/PATCH-HISTORY.md).
- Backend: 122 → 0 re-definitions. Frontend: 448 → 338; the 67 chains left on purpose are listed with their reasons and files in docs/PATCH-REMOVAL-REPORT.md (owner decision: a separate, smaller round).
- Frontend: load-time side effects of the scripts after the first one run after the last script, in the same order (`__onReady`, core/ready.js); the first script and boot are unchanged.
- Gates: golden (all roles, desktop/phone, reload) identical in both directions apart from measured tool noise; money check SAME; full backend replay with no response or DB difference beyond reference-vs-reference noise.
- Versions before this entry were released by commit (prod-<hash>); this is the first numbered version.
