/* ---------- one request to the server: api(action, payload, opt) ----------
   The request goes through the steps below from top to bottom and is then sent (sendApiRequest). The order matters.
   - a plain step (action, payload) only reads the request or fills its payload; when it throws, nothing is sent;
   - an «around» step (action, payload, opt, next) also sees the answer: next(...) runs the rest of the list and sends, so the first line is
     the last one to see the answer. It may ask the user and call next(...) again, or send a second request that skips the steps above it. */
function apiSteps() { return [
  { around: confirmDuplicateSurgerySession },
  { around: askRepeatedProsthesisSession },
  { around: saveMarketerListWithSettings },
  addLabOrderTeethGroups,
  { around: refreshNoteCountAfterNoteSave },
  addChequeTypeToPayment,
  { around: saveSmsNumberWithSettings },
  { around: askFollowUpResultAndSyncFile },
  { around: openSettlementWhenBrandMissing },
  { around: askConsentBeforeReferral },
  addPaperFileTemporaryProsthesis,
  { around: sendSurgerySessionCorrection },
  { around: sendSurgeryDaySessionEdit },
  { around: addWorkingRole },
  { around: keepSurgerySessionWhenOffline },
  addLabStepAssignee,
  { around: rememberLabStepWaitTimes },
  addDrugTrackingCodeToDischarge,
  addPaperFileImplantGroups,
  { around: forgetSurgeryDraftAfterSave },
  addPaperFileFailedImplants,
  { around: confirmLabOrderDates },
  { around: confirmSecondOpenLabOrder },
  splitPaperAllOnXLinesByTariff,
  splitPaperAllOnXLinesByKind,
  { around: reloadPayeeSettingsAfterSave },
  markDiscrepancyCheque,
  addProsthesisSessionDoctor,
  addPaperFileFailedImplantTariff,
  addPaperFileAllOnXLines,
  { around: offerPaymentGateOverride },
  { around: openPlanChoiceWhenPlanMissing },
  addProsthesisSessionStep,
  tagUploadedImage,
  { around: refreshStageNotesAfterNoteSave },
  addPaperFileProsthesisLines,
  addPaperFileReimplantBrands,
  addNoteAuthorAndRecipients,
  requirePaperFileNoteDateAndAuthor,
  { around: attachSelectedScansToLabOrder },
  addPaperFileNotes,
  addPaperFileGuideAndScans,
  { around: uploadPaperFileRadiographs },
  { around: openBrandSheetWhenBrandMissing },
  { around: askRemainingBalanceOnStop },
  { around: buildDashboardFromCompactStats },
  addReceptionTreatmentScope,
  { around: rememberFetchedPlan },
  addChequeNumberToPayment,
  addPaperFileLineDiscounts,
  splitPaperFileImplantsByBrand,
  { around: confirmUnusualInputs },
  addLabOrderImplantChoices,
  { around: confirmPaymentBackingRefund },
  { around: confirmProsthesisStepResult },
  { around: answerAppointmentQuestions },
  addPaperFilePaymentDay,
  { around: keepLocalCopyOfStalePlan },
  { around: confirmDeliveryWithOpenLabWork },
  addLabOrderSheetFields,
  addSendId,
  { around: addSettlementAmounts },
  addPaidPartsToConfirm,
  { around: askReasonForIncompletePayment },
  addLabAccountToOrder,
  requireLabBoxNumber] }

function runApiSteps(steps, from, action, payload, opt) {
  for (let i = from; i < steps.length; i++) { const step = steps[i];
    if (step.around) return step.around(action, payload, opt, (a, p, o) => runApiSteps(steps, i + 1, a, p, o));
    try { step(action, payload) } catch (e) { return Promise.reject(e) } }
  return sendApiRequest(action, payload, opt) }

function api(action, payload = {}, opt) { return runApiSteps(apiSteps(), 0, action, payload, opt) }

/* the same request without the steps up to and including «step» (a stored surgery session is sent again without its offline step) */
function sendApiRequestAfterStep(step, action, payload, opt) { const steps = apiSteps(); return runApiSteps(steps, steps.findIndex(s => s.around === step) + 1, action, payload, opt) }

/* money writes carry an operation id so a slow network never records them twice */
const SEND_ONCE_ACTIONS=['settleDone','fxArc','refundPay','fx4Refund','fx4RefundCancel','fx4Allow','payAdd','fxNote','fx5SurgCancel'];
function addSendId(action,payload){if(payload&&typeof payload==='object'&&SEND_ONCE_ACTIONS.includes(action)&&!payload.sendId)payload.sendId=uuid()}

/* ---------- speed — (1) a poll that says «unchanged» does not rebuild the screen (at most once a minute, for the waiting-time labels);
   (2) the manager dashboard rebuilds the full data from the compact server answer ---------- */
let lastPollRedrawAt = 0;
function isRepeatedUnchangedPoll(j) { if (j && j.same && !j.items && Date.now() - lastPollRedrawAt < 60000) return true; lastPollRedrawAt = Date.now(); return false }
