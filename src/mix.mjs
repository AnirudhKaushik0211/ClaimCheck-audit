// Aggregate-only verdict mix over a snapshot. Pure functions, no I/O. Output holds counts only: no product or brand names.
import { checkProduct, claimsFor, isFlag, RULES, CANNOT_CHECK_CLAIMS, NUTRIENT_CLAIMS } from './rules.mjs';

export const INGREDIENT_CLAIMS = ['no-added-sugar', 'no-preservatives', 'no-added-salt'];
// Claim families read from ingredient and label text (rules version 0.3.0): vegan, natural, pure, fresh, provenance words, organic.
export const FAMILY_CLAIMS = ['vegan', 'natural', 'pure', 'fresh', 'provenance-words', 'organic'];
export const OUTCOMES = ['no issue found', 'possible mismatch', 'debatable', 'cannot check'];

// Pilot held-out result. Measured under the OLD rules (before whole dried fruit stopped being a flag). Do not recompute.
export const PILOT = {
  rulesHash: '71a023a6e5dd1b3fbad8310fc031851963db9a2aebc32c81968732786df5ddc9',
  heldOutProducts: 34, aiAssistedLabels: 29, judgeable: 19,
  consistentProducts: 10, strictFalseAlarms: 0, contradictions: 2, contradictionsCaught: 1,
  precisionInterval: '21-100%'
};

const emptyCounts = () => Object.fromEntries(OUTCOMES.map((o) => [o, 0]));

/** The outcome of one product-claim check: the strongest finding wins. */
export function outcomeOf(findings) {
  findings = findings.filter((f) => f.kind !== 'logo'); // the always-present "vegan logo cannot be checked" line is not a verdict
  if (findings.some((f) => isFlag(f) && f.tier !== 'debatable')) return 'possible mismatch';
  if (findings.some((f) => f.tier === 'debatable')) return 'debatable';
  if (findings.some((f) => f.tier === 'cannot-check')) return 'cannot check';
  return 'no issue found';
}

function hasAnyNutrition(p) {
  const n = p && p.nutriments;
  return !!n && typeof n === 'object' && Object.keys(n).some((k) => n[k] != null && n[k] !== '');
}

/** Tally every product x claim check (claims = OFF label tags plus claims found in the product text, as scripts/check.mjs does). */
export function verdictMix(products) {
  const groups = { ingredient: emptyCounts(), nutrient: emptyCounts(), family: emptyCounts() };
  const perClaim = {};
  let claimLabelled = 0, withNutrition = 0, flaggedProducts = 0;
  const flaggedPairs = new Set();
  for (const p0 of products) {
    if (hasAnyNutrition(p0)) withNutrition++;
    const claims = claimsFor(p0);
    if (!claims.length) continue;
    claimLabelled++;
    const findings = checkProduct({ ...p0, claims });
    let flagged = false;
    for (const c of claims) {
      const fs = findings.filter((f) => f.claim === c);
      const out = outcomeOf(fs);
      const g = INGREDIENT_CLAIMS.includes(c) ? 'ingredient' : FAMILY_CLAIMS.includes(c) ? 'family' : 'nutrient';
      groups[g][out]++;
      perClaim[c] = perClaim[c] || { kind: g === 'ingredient' ? 'ingredient' : g === 'family' ? 'family' : (CANNOT_CHECK_CLAIMS[c] ? 'lab-only' : 'nutrient'), counts: emptyCounts() };
      perClaim[c].counts[out]++;
      if (fs.some(isFlag)) { flagged = true; flaggedPairs.add(p0.code + '|' + c); }
    }
    if (flagged) flaggedProducts++;
  }
  return { products: products.length, claimLabelled, withNutrition, flaggedProducts, reviewQueue: flaggedPairs.size, groups, perClaim };
}

const total = (c) => Object.values(c).reduce((a, b) => a + b, 0);

/** Public summary: counts, rule texts and the pilot. Contains no product-level data. */
export function makeSummary(snap, rulesHash) {
  const m = verdictMix(snap.products);
  const perClaim = Object.entries(m.perClaim).map(([id, v]) => ({
    id, title: (RULES[id] && RULES[id].title) || id, kind: v.kind, counts: v.counts, total: total(v.counts)
  })).sort((a, b) => (a.kind === b.kind ? b.total - a.total : a.kind.localeCompare(b.kind)));
  const rules = Object.keys(m.perClaim).filter((id) => RULES[id]).map((id) => ({
    id, title: RULES[id].title, text: RULES[id].text, citation: RULES[id].citation
  }));
  return {
    snapshotFetchedAt: snap.fetched_at, rulesHash, pilot: PILOT,
    products: m.products, claimLabelled: m.claimLabelled, withNutrition: m.withNutrition,
    flaggedProducts: m.flaggedProducts, reviewQueue: m.reviewQueue,
    groups: { ingredient: { counts: m.groups.ingredient, total: total(m.groups.ingredient) }, nutrient: { counts: m.groups.nutrient, total: total(m.groups.nutrient) }, family: { counts: m.groups.family, total: total(m.groups.family) } },
    perClaim, rules, knownNutrientClaims: Object.keys(NUTRIENT_CLAIMS).length
  };
}
