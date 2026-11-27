import test from 'node:test';
import assert from 'node:assert/strict';
import { CANNOT_CHECK_CLAIMS, NUTRIENT_CLAIMS, CLAIM_CHECKS, checkProduct, claimsFor, isFlag } from '../src/rules.mjs';

const verdict = (p, claim) => {
  const fs = checkProduct({ ...p, claims: [claim] });
  if (fs.some((f) => isFlag(f))) return 'flag';
  if (fs.some((f) => f.tier === 'cannot-check')) return 'cannot-check';
  return 'no-issue';
};

test('lab-only claims are always "cannot check", even when the product has a full nutrition panel', () => {
  const rich = { code: '1', ingredients_text: 'Rice flour, salt', nutriments: { proteins_100g: 20, fat_100g: 1, sugars_100g: 0, fiber_100g: 9, sodium_100g: 0.01, 'energy-kcal_100g': 300 } };
  for (const id of Object.keys(CANNOT_CHECK_CLAIMS)) {
    assert.equal(verdict(rich, id), 'cannot-check', id);
    assert.equal(verdict({ code: '2' }, id), 'cannot-check', id);
  }
});

test('every nutrient claim with no nutrition value is "cannot check", never a silent pass', () => {
  const bare = { code: '3', ingredients_text: 'Oats', nutriments: {}, quantity: '200 g' };
  for (const id of [...Object.keys(NUTRIENT_CLAIMS), 'high-protein', 'protein-source']) {
    assert.equal(verdict(bare, id), 'cannot-check', id);
    assert.equal(verdict({ code: '4' }, id), 'cannot-check', id);
  }
});

test('every detectable claim has a registered check (none can fall through unchecked)', () => {
  for (const name of ['Gluten free biscuits', 'Lactose free milk', 'High protein bar', 'Low GI rice', 'Omega-3 oil', 'Zero cholesterol oil']) {
    for (const c of claimsFor({ product_name: name })) assert.ok(CLAIM_CHECKS[c], `${name}: ${c}`);
  }
});
