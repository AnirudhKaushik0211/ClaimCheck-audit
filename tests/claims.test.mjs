// Tests for the Schedule I nutrient content claims, Reg 6(2) no added salt, claim phrase detection and the cannot-check claims.
// All products here are SYNTHETIC.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkProduct, isFlag, checkNoAddedSalt, checkProteinSource, detectClaims, claimsFor, NUTRIENT_CLAIMS, CANNOT_CHECK_CLAIMS, CLAIM_CHECKS, RULES
} from '../src/rules.mjs';
import { evalGold } from '../src/evalcore.mjs';
const SOLID = '100 g';
const LIQUID = '200 ml';
// run one claim on a synthetic product; n = nutriments object (keys as on OFF)
const run = (claim, n, extra = {}) => checkProduct({ code: '1234567890123', claims: [claim], nutriments: n, ...extra });
const tiers = (fs) => fs.map((f) => f.tier);
const none = (fs) => assert.deepEqual(fs, []);
const flagged = (fs) => fs.filter(isFlag);
const mismatch = (fs, tier) => { assert.equal(flagged(fs).length, 1, JSON.stringify(fs)); assert.equal(flagged(fs)[0].tier, tier); return flagged(fs)[0]; };
const cannot = (fs) => { assert.equal(fs.length, 1, JSON.stringify(fs)); assert.equal(fs[0].tier, 'cannot-check'); assert.equal(isFlag(fs[0]), false); return fs[0]; };

// ---------- item 1: energy ----------
test('Schedule I item 1 low energy: 40 kcal/100 g solid passes, 41 fails (boundary)', () => {
  none(run('low-energy', { 'energy-kcal_100g': 40 }, { quantity: SOLID }));
  const f = mismatch(run('low-energy', { 'energy-kcal_100g': 41 }, { quantity: SOLID }), 'above-threshold');
  assert.equal(f.clause, 'Schedule I item 1');
  assert.match(f.term, /41 kcal per 100 g \(needs at most 40 kcal\)/);
});
test('Schedule I item 1 low energy: liquid limit is 20 kcal/100 ml', () => {
  none(run('low-energy', { 'energy-kcal_100g': 20 }, { quantity: LIQUID }));
  mismatch(run('low-energy', { 'energy-kcal_100g': 21 }, { quantity: LIQUID }), 'above-threshold');
});
test('Schedule I item 1 low energy: unknown state tries both and flags only when both fail', () => {
  none(run('low-energy', { 'energy-kcal_100g': 30 })); // passes as a solid (40)
  none(run('low-energy', { 'energy-kcal_100g': 40 }));
  const f = mismatch(run('low-energy', { 'energy-kcal_100g': 45 }), 'above-threshold');
  assert.match(f.term, /per 100 g.*per 100 ml/);
  none(run('low-energy', { 'energy-kcal_100g': 18 }));
});
test('Schedule I item 1 low energy: category tags decide liquid when the unit is missing', () => {
  mismatch(run('low-energy', { 'energy-kcal_100g': 30 }, { categories_tags: ['en:beverages'] }), 'above-threshold');
});
test('Schedule I item 1 energy: kJ converts to kcal at 4.2 (Note 2) when kcal is missing', () => {
  none(run('low-energy', { 'energy-kj_100g': 168 }, { quantity: SOLID })); // 40 kcal
  const f = mismatch(run('low-energy', { 'energy-kj_100g': 172 }, { quantity: SOLID }), 'above-threshold');
  assert.match(f.term, /kcal from kJ/);
});
test('Schedule I item 1 energy free: 4 kcal/100 ml passes, 5 fails; liquids only', () => {
  none(run('energy-free', { 'energy-kcal_100g': 4 }, { quantity: LIQUID }));
  mismatch(run('energy-free', { 'energy-kcal_100g': 5 }, { quantity: LIQUID }), 'above-threshold');
  none(run('energy-free', { 'energy-kcal_100g': 4 })); // unknown state: tried as liquid
  mismatch(run('energy-free', { 'energy-kcal_100g': 5 }), 'above-threshold');
});
test('Schedule I item 1 energy free: a solid has no limit, so it is Cannot check, never a mismatch', () => {
  assert.match(cannot(run('energy-free', { 'energy-kcal_100g': 1 }, { quantity: SOLID })).term, /liquids only/);
});
test('Schedule I item 1: missing energy value is Cannot check', () => {
  assert.match(cannot(run('low-energy', {}, { quantity: SOLID })).term, /no energy value/);
  cannot(run('energy-free', undefined));
  cannot(run('low-energy', { 'energy-kcal_100g': '' }));
});

// ---------- item 2: fat ----------
test('Schedule I item 2 low fat: 3 g/100 g and 1.5 g/100 ml', () => {
  none(run('low-fat', { fat_100g: 3 }, { quantity: SOLID }));
  mismatch(run('low-fat', { fat_100g: 3.1 }, { quantity: SOLID }), 'above-threshold');
  none(run('low-fat', { fat_100g: 1.5 }, { quantity: LIQUID }));
  mismatch(run('low-fat', { fat_100g: 1.6 }, { quantity: LIQUID }), 'above-threshold');
});
test('Schedule I item 2 low fat: a 2 g/100 g value passes as a solid but fails as a liquid; unknown state passes', () => {
  none(run('low-fat', { fat_100g: 2 }));
  mismatch(run('low-fat', { fat_100g: 2 }, { quantity: LIQUID }), 'above-threshold');
});
test('Schedule I item 2 fat free: 0.5 g passes, 0.6 g fails, same limit for solids and liquids', () => {
  none(run('fat-free', { fat_100g: 0.5 }, { quantity: SOLID }));
  none(run('fat-free', { fat_100g: 0.5 }, { quantity: LIQUID }));
  const f = mismatch(run('fat-free', { fat_100g: 0.6 }), 'above-threshold');
  assert.match(f.term, /per 100 g or 100 ml/); // one message, not two identical ones
  cannot(run('fat-free', {}));
});

// ---------- item 4: saturated fat ----------
test('Schedule I item 4 low saturated fat: 1.5 g/100 g with at most 10% of energy', () => {
  none(run('low-saturated-fat', { 'saturated-fat_100g': 1.5, 'energy-kcal_100g': 400 }, { quantity: SOLID })); // 3.4% of energy
  mismatch(run('low-saturated-fat', { 'saturated-fat_100g': 1.6, 'energy-kcal_100g': 400 }, { quantity: SOLID }), 'above-threshold');
});
test('Schedule I item 4 low saturated fat: passes the gram limit but exceeds 10% of energy', () => {
  const f = mismatch(run('low-saturated-fat', { 'saturated-fat_100g': 1.5, 'energy-kcal_100g': 100 }, { quantity: SOLID }), 'above-threshold');
  assert.match(f.term, /13\.5% of energy/);
  none(run('low-saturated-fat', { 'saturated-fat_100g': 1, 'energy-kcal_100g': 90 }, { quantity: SOLID })); // exactly 10%
});
test('Schedule I item 4 low saturated fat: liquid limit is 0.75 g/100 ml', () => {
  none(run('low-saturated-fat', { 'saturated-fat_100g': 0.75, 'energy-kcal_100g': 100 }, { quantity: LIQUID })); // 6.75%
  mismatch(run('low-saturated-fat', { 'saturated-fat_100g': 0.76, 'energy-kcal_100g': 100 }, { quantity: LIQUID }), 'above-threshold');
});
test('Schedule I item 4 low saturated fat: energy missing is Cannot check, zero saturated fat needs no energy, missing fat is Cannot check', () => {
  assert.match(cannot(run('low-saturated-fat', { 'saturated-fat_100g': 1 }, { quantity: SOLID })).term, /no energy value/);
  none(run('low-saturated-fat', { 'saturated-fat_100g': 0 }, { quantity: SOLID }));
  assert.match(cannot(run('low-saturated-fat', { 'energy-kcal_100g': 300 }, { quantity: SOLID })).term, /no saturated fat value/);
});
test('Schedule I item 4 saturated fat free: 0.1 g passes, 0.11 g fails', () => {
  none(run('saturated-fat-free', { 'saturated-fat_100g': 0.1 }, { quantity: SOLID }));
  none(run('saturated-fat-free', { 'saturated-fat_100g': 0.1 }, { quantity: LIQUID }));
  mismatch(run('saturated-fat-free', { 'saturated-fat_100g': 0.11 }), 'above-threshold');
  cannot(run('saturated-fat-free', { fat_100g: 0 })); // total fat is not saturated fat
});

// ---------- item 6: trans fat ----------
test('Schedule I item 6 trans fat free: less than 0.2 g (0.2 itself fails)', () => {
  none(run('trans-fat-free', { 'trans-fat_100g': 0.19 }, { quantity: SOLID }));
  mismatch(run('trans-fat-free', { 'trans-fat_100g': 0.2 }, { quantity: SOLID }), 'above-threshold');
  mismatch(run('trans-fat-free', { 'trans-fat_100g': 0.5 }, { quantity: LIQUID }), 'above-threshold');
  mismatch(run('trans-fat-free', { 'trans-fat_100g': 0.5 }), 'above-threshold');
});
test('Schedule I item 6 trans fat free: edible oils and fats use 1 g per 100 g or 100 ml', () => {
  none(run('trans-fat-free', { 'trans-fat_100g': 0.9 }, { product_name: 'Refined Sunflower Oil', quantity: '1 l' }));
  none(run('trans-fat-free', { 'trans-fat_100g': 1 }, { product_name: 'Pure Ghee', quantity: SOLID }));
  mismatch(run('trans-fat-free', { 'trans-fat_100g': 1.1 }, { product_name: 'Vanaspati', quantity: SOLID }), 'above-threshold');
  none(run('trans-fat-free', { 'trans-fat_100g': 0.9 }, { categories_tags: ['en:vegetable-oils'] }));
  mismatch(run('trans-fat-free', { 'trans-fat_100g': 0.9 }, { product_name: 'Cookies' }), 'above-threshold');
});
test('Schedule I item 6 trans fat free: no trans fat value is Cannot check', () => {
  assert.match(cannot(run('trans-fat-free', { fat_100g: 10 })).term, /no trans fat value/);
});

// ---------- item 10: sugars ----------
test('Schedule I item 10 low sugar: 5 g/100 g and 2.5 g/100 ml', () => {
  none(run('low-sugar', { sugars_100g: 5 }, { quantity: SOLID }));
  mismatch(run('low-sugar', { sugars_100g: 5.1 }, { quantity: SOLID }), 'above-threshold');
  none(run('low-sugar', { sugars_100g: 2.5 }, { quantity: LIQUID }));
  mismatch(run('low-sugar', { sugars_100g: 2.6 }, { quantity: LIQUID }), 'above-threshold');
});
test('Schedule I item 10 low sugar: unknown state passes at 4 g (as a solid) and fails at 6 g (both fail)', () => {
  none(run('low-sugar', { sugars_100g: 4 }));
  const f = mismatch(run('low-sugar', { sugars_100g: 6 }), 'above-threshold');
  assert.match(f.term, /per 100 g.*per 100 ml/);
  cannot(run('low-sugar', {}));
});
test('Schedule I item 10 sugar free: 0.5 g passes, 0.6 g fails, liquid or solid', () => {
  none(run('sugar-free', { sugars_100g: 0.5 }, { quantity: LIQUID }));
  none(run('sugar-free', { sugars_100g: 0 }, { quantity: SOLID }));
  mismatch(run('sugar-free', { sugars_100g: 0.6 }, { quantity: SOLID }), 'above-threshold');
  mismatch(run('sugar-free', { sugars_100g: 0.6 }), 'above-threshold');
  cannot(run('sugar-free', { carbohydrates_100g: 10 }));
});
test('sweetener Info note for sugar free: names the sweetener, is never a mismatch, never a flag', () => {
  const fs = run('sugar-free', { sugars_100g: 0 }, { ingredients_text: 'Water, Sucralose, Acesulfame K, Maltitol, Stevia', quantity: LIQUID });
  assert.ok(fs.every((f) => f.tier === 'info'));
  const t = fs.map((f) => f.term);
  assert.ok(t.includes('Contains sucralose (a sweetener, not a sugar; compliant)'), t.join('|'));
  assert.ok(t.some((x) => /acesulfame potassium/.test(x)) && t.some((x) => /maltitol/.test(x)) && t.some((x) => /stevia/.test(x)));
  assert.ok(fs.every((f) => !isFlag(f) && /Schedule I item 10/.test(f.clause)));
});
test('sweetener Info note for low sugar: INS numbers, and it sits beside a real mismatch without being counted', () => {
  const fs = run('low-sugar', { sugars_100g: 9 }, { ingredients_text: 'Flour, sugar, INS 955, erythritol', quantity: SOLID });
  assert.equal(flagged(fs).length, 1);
  assert.equal(flagged(fs)[0].tier, 'above-threshold');
  const info = fs.filter((f) => f.tier === 'info').map((f) => f.term);
  assert.ok(info.includes('Contains sucralose (a sweetener, not a sugar; compliant)') && info.some((x) => /erythritol/.test(x)), info.join('|'));
});
test('sweetener Info note is absent when no sweetener is listed, and appears even when the sugar value is missing', () => {
  none(run('sugar-free', { sugars_100g: 0 }, { ingredients_text: 'Water, salt', quantity: SOLID }));
  const fs = run('sugar-free', {}, { ingredients_text: 'Water, aspartame' });
  assert.deepEqual(tiers(fs).sort(), ['cannot-check', 'info']);
});
test('sweetener Info notes do not change precision or recall (evalGold ignores info)', () => {
  const products = [{ code: '1', claims: ['sugar-free'], nutriments: { sugars_100g: 0 }, ingredients_text: 'Water, sucralose', quantity: '200 ml' }];
  const r = evalGold([{ code: '1', claim: 'sugar-free', label: 'no' }], products, 'all');
  assert.equal(r.overall.fp, 0);
  assert.equal(r.overall.tn, 1);
});

// ---------- item 11: protein source ----------
test('Schedule I item 11 protein source: 10% of 46 g = 4.6 g/100 g (boundary)', () => {
  none(run('protein-source', { proteins_100g: 5.5 }, { quantity: SOLID }));
  none(run('protein-source', { proteins_100g: 4.6 }, { quantity: SOLID }).filter((f) => f.tier !== 'note')); // passes at 46 g
  assert.deepEqual(tiers(run('protein-source', { proteins_100g: 4.6 }, { quantity: SOLID })), ['note']); // fails at 54 g: Borderline
  const f = mismatch(run('protein-source', { proteins_100g: 4.5 }, { quantity: SOLID }), 'below-threshold');
  assert.match(f.term, /needs 4\.6 g/);
});
test('Schedule I item 11 protein source: Borderline note between 4.6 and 5.4 g/100 g, not a flag', () => {
  const fs = run('protein-source', { proteins_100g: 5 }, { quantity: SOLID });
  assert.equal(fs.length, 1);
  assert.equal(fs[0].tier, 'note');
  assert.match(fs[0].term, /Borderline/);
  assert.equal(isFlag(fs[0]), false);
  none(run('protein-source', { proteins_100g: 5.4 }, { quantity: SOLID }));
});
test('Schedule I item 11 protein source: liquid needs 5% = 2.3 g/100 ml', () => {
  none(run('protein-source', { proteins_100g: 2.7 }, { quantity: LIQUID }));
  mismatch(run('protein-source', { proteins_100g: 2.2 }, { quantity: LIQUID }), 'below-threshold');
  assert.deepEqual(tiers(run('protein-source', { proteins_100g: 2.3 }, { quantity: LIQUID })), ['note']);
});
test('Schedule I item 11 protein source: any basis passing is enough (per 100 kcal, per serving)', () => {
  // 2.5 g/100 g fails per 100 g (4.6) but at 50 kcal/100 g it is 5 g per 100 kcal (needs 2.3)
  none(run('protein-source', { proteins_100g: 2.5, 'energy-kcal_100g': 50 }, { quantity: SOLID }));
  // per serving: 10% of 46 g = 4.6 g
  none(run('protein-source', { proteins_100g: 2.5, proteins_serving: 6 }, { quantity: SOLID }));
  mismatch(run('protein-source', { proteins_100g: 2.5, proteins_serving: 3 }, { quantity: SOLID }), 'below-threshold');
});
test('Schedule I item 11 protein source: unknown state tries both, missing value is Cannot check', () => {
  none(run('protein-source', { proteins_100g: 3 })); // fails 4.6 per 100 g but passes 2.3 per 100 ml
  mismatch(run('protein-source', { proteins_100g: 2 }), 'below-threshold');
  assert.match(cannot(run('protein-source', {}, { quantity: SOLID })).term, /no nutrition data/);
  assert.equal(checkProteinSource(undefined, SOLID)[0].tier, 'cannot-check');
});

// ---------- item 13: sodium ----------
test('Schedule I item 13 low sodium: 0.12 g per 100 g or 100 ml (boundary)', () => {
  none(run('low-sodium', { sodium_100g: 0.12 }, { quantity: SOLID }));
  none(run('low-sodium', { sodium_100g: 0.12 }, { quantity: LIQUID }));
  mismatch(run('low-sodium', { sodium_100g: 0.13 }, { quantity: SOLID }), 'above-threshold');
  mismatch(run('low-sodium', { sodium_100g: 0.13 }, { quantity: LIQUID }), 'above-threshold');
  mismatch(run('low-sodium', { sodium_100g: 0.13 }), 'above-threshold');
});
test('Schedule I item 13 very low sodium: 0.04 g', () => {
  none(run('very-low-sodium', { sodium_100g: 0.04 }, { quantity: SOLID }));
  mismatch(run('very-low-sodium', { sodium_100g: 0.041 }, { quantity: SOLID }), 'above-threshold');
  none(run('very-low-sodium', { sodium_100g: 0.039 }, { quantity: LIQUID }));
});
test('Schedule I item 13 sodium free: 0.005 g', () => {
  none(run('sodium-free', { sodium_100g: 0.005 }, { quantity: SOLID }));
  none(run('sodium-free', { sodium_100g: 0 }));
  mismatch(run('sodium-free', { sodium_100g: 0.006 }, { quantity: LIQUID }), 'above-threshold');
});
test('Schedule I item 13: salt converts to sodium (salt / 2.5) when only salt is given', () => {
  none(run('low-sodium', { salt_100g: 0.3 }, { quantity: SOLID })); // 0.12 g sodium
  const f = mismatch(run('low-sodium', { salt_100g: 0.4 }, { quantity: SOLID }), 'above-threshold'); // 0.16 g sodium
  assert.match(f.term, /0\.16 g/);
  assert.match(f.term, /sodium from salt \/ 2\.5/);
  none(run('sodium-free', { salt_100g: 0.0125 }, { quantity: SOLID })); // 0.005 g
  mismatch(run('very-low-sodium', { salt_100g: 0.11 }, { quantity: SOLID }), 'above-threshold'); // 0.044 g
});
test('Schedule I item 13: a stated sodium value wins over salt; no sodium or salt is Cannot check', () => {
  none(run('low-sodium', { sodium_100g: 0.1, salt_100g: 5 }, { quantity: SOLID }));
  assert.match(cannot(run('low-sodium', {}, { quantity: SOLID })).term, /no sodium value/);
  cannot(run('sodium-free', { sugars_100g: 1 }));
});

// ---------- item 14: dietary fibre ----------
test('Schedule I item 14 fibre source: 3 g/100 g, 1.5 g/100 ml, 1.5 g/100 kcal', () => {
  none(run('fibre-source', { fiber_100g: 3 }, { quantity: SOLID }));
  const f = mismatch(run('fibre-source', { fiber_100g: 2.9 }, { quantity: SOLID }), 'below-threshold');
  assert.match(f.term, /needs at least 3 g/);
  none(run('fibre-source', { fiber_100g: 1.5 }, { quantity: LIQUID }));
  mismatch(run('fibre-source', { fiber_100g: 1.4 }, { quantity: LIQUID }), 'below-threshold');
});
test('Schedule I item 14 fibre source: the per 100 kcal basis can pass when per 100 g fails', () => {
  none(run('fibre-source', { fiber_100g: 2, 'energy-kcal_100g': 100 }, { quantity: SOLID })); // 2 g per 100 kcal >= 1.5
  mismatch(run('fibre-source', { fiber_100g: 2, 'energy-kcal_100g': 200 }, { quantity: SOLID }), 'below-threshold'); // 1 g per 100 kcal
});
test('Schedule I item 14 fibre: unknown state passes at 1.5 g (as a liquid) and fails at 1.4 g (both fail)', () => {
  none(run('fibre-source', { fiber_100g: 1.5 }));
  mismatch(run('fibre-source', { fiber_100g: 1.4 }), 'below-threshold');
  assert.match(cannot(run('fibre-source', {})).term, /no fibre value/);
});
test('Schedule I item 14 high / rich fibre: 6 g/100 g, 3 g/100 ml, 3 g/100 kcal', () => {
  none(run('high-fibre', { fiber_100g: 6 }, { quantity: SOLID }));
  mismatch(run('high-fibre', { fiber_100g: 5.9 }, { quantity: SOLID }), 'below-threshold');
  none(run('high-fibre', { fiber_100g: 3 }, { quantity: LIQUID }));
  mismatch(run('high-fibre', { fiber_100g: 2.9 }, { quantity: LIQUID }), 'below-threshold');
  none(run('high-fibre', { fiber_100g: 4, 'energy-kcal_100g': 100 }, { quantity: SOLID })); // 4 g per 100 kcal
  mismatch(run('high-fibre', { fiber_100g: 4, 'energy-kcal_100g': 150 }, { quantity: SOLID }), 'below-threshold'); // 2.67 per 100 kcal
});

// ---------- Reg 6(2): no added salt ----------
const salt = (s) => checkNoAddedSalt(s).map((f) => `${f.tier}:${f.term}`);
test('Reg 6(2)(a): added salt, sodium chloride, sodium tripolyphosphate and other sodium salts are flagged', () => {
  assert.deepEqual(salt('Oats, water, salt'), ['added-salt:salt']);
  assert.deepEqual(salt('Rice, Iodised Salt'), ['added-salt:iodised salt']);
  assert.deepEqual(salt('Rice, rock salt'), ['added-salt:rock salt']);
  assert.deepEqual(salt('Chicken, sodium chloride'), ['added-salt:sodium chloride']);
  assert.deepEqual(salt('Chicken, Sodium Tripolyphosphate'), ['added-salt:sodium tripolyphosphate']);
  assert.deepEqual(salt('Flour, sodium bicarbonate'), ['added-salt:sodium bicarbonate']);
  assert.deepEqual(salt('Noodles, monosodium glutamate'), ['added-salt:monosodium glutamate']);
  assert.ok(checkNoAddedSalt('Oats, salt').every((f) => f.clause === 'Reg 6(2)(a)' && isFlag(f)));
});
test('Reg 6(2)(b): salty ingredients (sauces, pickles, pepperoni, soya sauce, salted fish, fish sauce) are flagged', () => {
  assert.deepEqual(salt('Noodles, soya sauce'), ['salty-ingredient:soya sauce']);
  assert.deepEqual(salt('Rice, fish sauce'), ['salty-ingredient:fish sauce']);
  assert.deepEqual(salt('Bread, pickled cucumber'), ['salty-ingredient:pickled']);
  assert.deepEqual(salt('Pizza base, pepperoni'), ['salty-ingredient:pepperoni']);
  assert.deepEqual(salt('Rice, salted fish'), ['salty-ingredient:salted fish']);
  assert.deepEqual(salt('Bun, tomato sauce'), ['salty-ingredient:tomato sauce']);
  assert.ok(checkNoAddedSalt('Rice, soya sauce').every((f) => f.clause === 'Reg 6(2)(b)'));
});
test('Reg 6(2)(c): salt substitutes such as seaweed are flagged', () => {
  assert.deepEqual(salt('Rice, seaweed'), ['salt-substitute:seaweed']);
  assert.deepEqual(salt('Soup, kelp extract'), ['salt-substitute:kelp']);
  assert.ok(checkNoAddedSalt('Rice, nori').every((f) => f.clause === 'Reg 6(2)(c)'));
});
test('Reg 6(2): clean lists, unsalted foods, apple sauce and the claim text itself are not flagged', () => {
  assert.deepEqual(salt('Oats, water, milk'), []);
  assert.deepEqual(salt('Unsalted butter, cream'), []);
  assert.deepEqual(salt('Apple, apple sauce'), []);
  assert.deepEqual(salt('Peanuts. No added salt'), []);
  assert.deepEqual(salt('Peanuts, no salt added, salt free, without added salt'), []);
  assert.deepEqual(salt('Potassium chloride, rice'), []);
});
test('Reg 6(2): empty text and a one-word "salt" list are Cannot check, not a mismatch', () => {
  assert.equal(cannot(checkNoAddedSalt('')).clause, 'Reg 6(2)');
  cannot(checkNoAddedSalt(undefined));
  cannot(checkNoAddedSalt('Salt'));
});
test('Reg 6(2): findings go through checkProduct with the rule citation', () => {
  const fs = checkProduct({ code: '1234567890123', claims: ['no-added-salt'], ingredients_text: 'Peanuts, salt, soya sauce' });
  assert.deepEqual(fs.map((f) => f.tier).sort(), ['added-salt', 'salty-ingredient']);
  assert.ok(fs.every((f) => f.rule.id === 'R-SALT' && /Reg 6\(2\)/.test(f.rule.citation)));
});

// ---------- claims that need lab data ----------
test('gluten free, lactose free, probiotics, low GI, omega-3, DHA and cholesterol are Cannot check, never a mismatch', () => {
  const lab = { proteins_100g: 0, sugars_100g: 99, fat_100g: 99, cholesterol_100g: 500 };
  for (const id of Object.keys(CANNOT_CHECK_CLAIMS)) {
    const f = cannot(run(id, lab, { ingredients_text: 'Wheat flour, milk, sugar' }));
    assert.match(f.term, /^Cannot check from label text: /, id);
    assert.match(f.clause, /^Schedule I item \d+$/, id);
  }
  assert.deepEqual(Object.keys(CANNOT_CHECK_CLAIMS).sort(), ['cholesterol', 'dha', 'gluten-free', 'lactose-free', 'low-gi', 'omega-3', 'probiotic']);
  assert.equal(CANNOT_CHECK_CLAIMS['gluten-free'].item, 19);
  assert.match(CANNOT_CHECK_CLAIMS['gluten-free'].why, /20 mg\/kg/);
  assert.match(CANNOT_CHECK_CLAIMS['lactose-free'].why, /0\.1 per cent/);
});

// ---------- claim phrase detection (Schedule II synonyms) ----------
const has = (text, id) => assert.ok(detectClaims(text).includes(id), `${id} not found in "${text}": ${detectClaims(text)}`);
const hasNot = (text, id) => assert.ok(!detectClaims(text).includes(id), `${id} wrongly found in "${text}"`);
test('detectClaims: Free synonyms (zero, no, without, negligible, free from)', () => {
  for (const s of ['Sugar Free Biscuits', 'Zero sugar cola', 'No sugars', 'Without sugar', 'free from sugar', 'sugar-free']) has(s, 'sugar-free');
  for (const s of ['Fat free milk', 'Zero fat', 'no fat', 'Negligible fat']) has(s, 'fat-free');
  has('Zero calories', 'energy-free'); has('calorie free', 'energy-free'); has('Energy free', 'energy-free');
  has('Saturated fat free', 'saturated-fat-free'); has('zero saturated fat', 'saturated-fat-free');
  has('0g trans fat', 'trans-fat-free'); has('Trans fat free', 'trans-fat-free'); has('no trans fat', 'trans-fat-free');
  has('Sodium free', 'sodium-free'); has('zero sodium', 'sodium-free'); has('Salt free', 'sodium-free'); has('no salt', 'sodium-free');
});
test('detectClaims: Low synonyms (low, little, few, lite, light, contains a small amount of, low source of)', () => {
  for (const s of ['Low sugar', 'low in sugar', 'Light sugar', 'Lite sugars', 'little sugar', 'contains a small amount of sugar', 'low source of sugar']) has(s, 'low-sugar');
  has('Low fat yoghurt', 'low-fat'); has('Low calorie', 'low-energy'); has('few calories', 'low-energy'); has('Low energy', 'low-energy');
  has('Low saturated fat', 'low-saturated-fat'); has('low sat fat', 'low-saturated-fat');
  has('Low sodium', 'low-sodium'); has('Low salt', 'low-sodium'); has('very low sodium', 'very-low-sodium');
});
test('detectClaims: High / rich and Source synonyms (source of, provides, contains)', () => {
  has('High fibre', 'high-fibre'); has('Rich in dietary fibre', 'high-fibre'); has('high in fiber', 'high-fibre'); has('fibre rich', 'high-fibre');
  has('Source of fibre', 'fibre-source'); has('Good source of dietary fibre', 'fibre-source'); has('provides fibre', 'fibre-source'); has('Contains fibre', 'fibre-source');
  has('Source of protein', 'protein-source'); has('provides protein', 'protein-source'); has('contains proteins', 'protein-source');
});
test('detectClaims: no added salt and the claims that need lab data', () => {
  for (const s of ['No added salt', 'no salt added', 'Without added salt', 'zero added salt', 'No added sodium salts', 'non-addition of sodium salts']) has(s, 'no-added-salt');
  has('Gluten free', 'gluten-free'); has('no gluten', 'gluten-free'); has('Lactose free', 'lactose-free'); has('With probiotics', 'probiotic');
  has('Low GI', 'low-gi'); has('low glycaemic index', 'low-gi'); has('Omega-3', 'omega-3'); has('Omega 3 enriched', 'omega-3'); has('DHA', 'dha');
  has('Cholesterol free', 'cholesterol'); has('zero cholesterol', 'cholesterol'); has('Low cholesterol', 'cholesterol');
});
test('detectClaims: look-alikes are not claims', () => {
  hasNot('No added sugar', 'sugar-free'); hasNot('en:no-added-sugar', 'sugar-free'); hasNot('no sugar added', 'sugar-free');
  hasNot('Very low sodium', 'low-sodium'); has('Low sodium and very low sodium', 'low-sodium');
  hasNot('Saturated fat free', 'fat-free'); hasNot('Trans fat free', 'fat-free'); hasNot('Low saturated fat', 'low-fat'); hasNot('unsaturated fat free', 'fat-free');
  hasNot('Unsalted butter', 'sodium-free'); hasNot('Salted caramel', 'low-sodium'); hasNot('Light and crispy biscuits', 'low-fat');
  hasNot('Sugar-coated peanuts', 'sugar-free'); hasNot('No added salt', 'sodium-free'); hasNot('no salt added', 'sodium-free');
  hasNot('Fibre biscuits', 'fibre-source'); hasNot('Whey protein isolate', 'protein-source');
  assert.deepEqual(detectClaims(''), []);
  assert.deepEqual(detectClaims(null), []);
});
test('claimsFor merges OFF label tags with claims found in the name and labels', () => {
  const p = { product_name: 'Oat Bites Sugar Free, High Fibre', labels: ['en:vegetarian', 'en:low-fat', 'en:no-added-sugar'], claims: ['no-added-sugar'] };
  assert.deepEqual(claimsFor(p).sort(), ['high-fibre', 'low-fat', 'no-added-sugar', 'sugar-free']);
  assert.deepEqual(claimsFor({ product_name: 'Plain', labels: 'en:organic', claims: ['high-protein'] }), ['high-protein', 'organic']); // organic is a claim family since 0.3.0
  assert.deepEqual(claimsFor({}), []);
});

// ---------- registry ----------
test('every new claim has a rule with a Schedule I or Reg 6(2) citation and a registered check', () => {
  const ids = [...Object.keys(NUTRIENT_CLAIMS), ...Object.keys(CANNOT_CHECK_CLAIMS), 'protein-source', 'no-added-salt'];
  assert.equal(ids.length, 23);
  for (const id of ids) {
    assert.ok(CLAIM_CHECKS[id], id);
    assert.equal(CLAIM_CHECKS[id].rule, RULES[id]);
    assert.ok(RULES[id].id && RULES[id].title && RULES[id].text, id);
    assert.match(RULES[id].citation, /Schedule I item \d+|Reg 6\(2\)/, id);
  }
  assert.equal(RULES['low-saturated-fat'].citation.includes('item 4'), true);
  assert.equal(RULES['fibre-source'].citation.includes('item 14'), true);
  assert.equal(RULES['sodium-free'].citation.includes('item 13'), true);
  assert.equal(RULES['sugar-free'].citation.includes('item 10'), true);
  assert.equal(RULES['trans-fat-free'].citation.includes('item 6'), true);
});
test('findings from new claims carry the claim, a tier, a clause and the rule', () => {
  const f = run('low-fat', { fat_100g: 30 }, { quantity: SOLID })[0];
  assert.equal(f.claim, 'low-fat');
  assert.equal(f.code, '1234567890123');
  assert.equal(f.rule.id, 'R-LOW-FAT');
  assert.equal(f.clause, 'Schedule I item 2');
  assert.equal(isFlag(f), true);
});
