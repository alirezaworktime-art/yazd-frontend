/* fill defaults on plans that are not confirmed yet */
const DEFAULT_OVERDENTURE_TARIFF = parseNumber(PLAN_SECTION_BY_ID.ovd.def), DEFAULT_UNCOVER_TARIFF = 500000, UNCOVER_CHARGED_SECTIONS = ['imp', 'aox', 'ovd'];
const getTariffOrDefault = (k, d) => { try { return parseNumber(((settings.prices || {})[k] || {}).price) || d } catch (e) { return d } };
const isPlanOpenForEdit = r => !!r && !['confirmed', 'modified'].includes(r.status);
function preparePlanFormDefaults(r) { if (!isPlanOpenForEdit(r)) return; r.pay = r.pay || {};
  if (r.pay.unc === undefined || r.pay.unc === '') r.pay.unc = getTariffOrDefault('arc_unc', DEFAULT_UNCOVER_TARIFF);
  [r.s].concat(r.sx || []).forEach(S => { const o = S && S.ovd; if (o && !parseNumber(o.price)) o.price = fmtInput(getTariffOrDefault('ovd', DEFAULT_OVERDENTURE_TARIFF)); fillExtImplantStartPrice(S) });
  if (currentRole === 'consultant' && r.brand === 'ref' && r.pay.blater === undefined) { r.pay.blater = 1; r.pay.plater = (r.alt && r.alt.mode !== 'none') ? 1 : 0 } }
