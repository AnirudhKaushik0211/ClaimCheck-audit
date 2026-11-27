import { checkProduct, isFlag } from './rules.mjs';

// Evaluation maths (pure). Compares rule flags with human gold labels.
// label: "yes" (real contradiction), "no", "debatable". Debatable items are excluded from the strict
// numbers and counted separately; lenient numbers count them as contradictions.
export function computeEval(items) {
  const tally = () => ({ tp: 0, fp: 0, fn: 0, tn: 0, debatableFlagged: 0, debatableUnflagged: 0 });
  const all = tally();
  const byClaim = {};
  for (const it of items) {
    const t = (byClaim[it.claim] ||= tally());
    for (const x of [all, t]) {
      if (it.label === 'debatable') it.flagged ? x.debatableFlagged++ : x.debatableUnflagged++;
      else if (it.label === 'yes') it.flagged ? x.tp++ : x.fn++;
      else if (it.label === 'no') it.flagged ? x.fp++ : x.tn++;
    }
  }
  const finish = (x) => {
    const ratio = (a, b) => (a + b === 0 ? null : a / (a + b));
    return {
      ...x, n: x.tp + x.fp + x.fn + x.tn + x.debatableFlagged + x.debatableUnflagged,
      precision: ratio(x.tp, x.fp), recall: ratio(x.tp, x.fn),
      precisionLenient: ratio(x.tp + x.debatableFlagged, x.fp), recallLenient: ratio(x.tp + x.debatableFlagged, x.fn + x.debatableUnflagged)
    };
  };
  return { overall: finish(all), byClaim: Object.fromEntries(Object.entries(byClaim).map(([k, v]) => [k, finish(v)])) };
}

/**
 * Join human labels with the rules' flags. labels: [{code, claim, label}], products: snapshot products.
 * mode "all": flagged = any finding. mode "core": flagged = any finding whose tier is not "debatable".
 */
export function evalGold(labels, products, mode = 'all') {
  const byCode = new Map(products.map((p) => [p.code, p]));
  const items = [];
  const missing = [];
  for (const l of labels) {
    const p = byCode.get(l.code);
    if (!p) { missing.push(l.code); continue; }
    const fs = checkProduct({ ...p, claims: [l.claim] }).filter(isFlag); // info, note and cannot-check findings are not flags
    const flagged = mode === 'core' ? fs.some((f) => f.tier !== 'debatable') : fs.length > 0;
    items.push({ code: l.code, claim: l.claim, label: l.label, flagged });
  }
  return { ...computeEval(items), missing };
}