// Tests for the claim families: vegan, natural / pure / fresh / provenance words, organic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RULES, TIERS, isFlag, checkProduct, claimsFor, detectClaims, countIngredients, cleanIngredients, naturalKind, brandOnlyUse,
  allergenAdvisories, veganAnimalTerms, VEGAN_PLANT_EXCLUSIONS, CLAIM_CHECKS
} from '../src/rules.mjs';

const run = (claim, ingredients, extra = {}) => checkProduct({ code: '1', claims: [claim], ingredients_text: ingredients, ...extra });
const tiers = (fs) => fs.map((f) => f.tier);
const flags = (fs) => fs.filter(isFlag);

// ---------- vegan ----------
test('vegan with whey is an apparent inconsistency (animal-derived)', () => {
  const f = flags(run('vegan', 'Rice flour, whey powder, salt'));
  assert.deepEqual(f.map((x) => x.term), ['whey']);
  assert.equal(f[0].tier, 'animal-derived');
});
test('vegan with milk powder, honey, gelatine, shellac (INS 904), carmine (INS 120) are all found', () => {
  assert.deepEqual(flags(run('vegan', 'Sugar, skimmed milk powder')).map((x) => x.term), ['milk']);
  assert.deepEqual(flags(run('vegan', 'Oats, honey')).map((x) => x.term), ['honey']);
  assert.deepEqual(flags(run('vegan', 'Sugar, gelatine')).map((x) => x.term), ['gelatin']);
  assert.deepEqual(flags(run('vegan', 'Sugar, glazing agent (INS 904)')).map((x) => x.term), ['shellac']);
  assert.deepEqual(flags(run('vegan', 'Sugar, colour (INS 120)')).map((x) => x.term), ['carmine (cochineal)']);
  assert.deepEqual(flags(run('vegan', 'Sugar, INS 441')).map((x) => x.term), ['gelatin']);
});
test('every plant exclusion example gives no animal-derived finding', () => {
  for (const { example } of VEGAN_PLANT_EXCLUSIONS) {
    assert.deepEqual(flags(run('vegan', 'Water, ' + example)), [], example);
  }
  assert.deepEqual(veganAnimalTerms('Cocoa butter, coconut milk, eggplant, vegetable ghee'), []);
});
test('plain butter and cream of a non-plant kind are still found', () => {
  assert.deepEqual(veganAnimalTerms('Wheat flour, butter, cream'), ['butter', 'cream']);
});
test('vegan with INS 471 is a note, not an inconsistency', () => {
  const f = run('vegan', 'Wheat flour, emulsifier (INS 471), salt');
  assert.deepEqual(flags(f), []);
  assert.ok(f.some((x) => x.tier === 'note' && /INS 471/.test(x.term) && /check with the brand/.test(x.term)));
});
test('vegan with "may contain milk" is a note (cross-contact, Reg 3(4)), never a flag', () => {
  const f = run('vegan', 'Rice flour, salt. May contain traces of milk');
  assert.deepEqual(flags(f), []);
  assert.ok(f.some((x) => x.kind === 'advisory' && /Reg 3\(4\)/.test(x.term)));
  assert.deepEqual(allergenAdvisories('Salt. May contain milk, nuts'), ['may contain milk, nuts']);
  assert.deepEqual(allergenAdvisories('Salt'), []);
});
test('an allergen declaration "contains milk" is read as an animal ingredient', () => {
  assert.deepEqual(flags(run('vegan', 'Rice flour, salt. Allergen information: contains milk')).map((x) => x.term), ['milk (allergen declaration)']);
});
test('vitamin D3 is a note unless vegan or lichen is stated', () => {
  assert.ok(run('vegan', 'Oats, vitamin D3').some((x) => x.tier === 'note' && /vitamin D3/.test(x.term)));
  assert.ok(!run('vegan', 'Oats, vitamin D3 (vegan, from lichen)').some((x) => /vitamin D3/.test(x.term)));
});
test('palm sugar only: vegan has no flag and no note; the logo line is cannot-check', () => {
  const f = run('vegan', 'Palm Sugar');
  assert.deepEqual(tiers(f), ['cannot-check']);
  assert.equal(f[0].kind, 'logo');
  assert.match(f[0].term, /vegan logo/);
});
test('vegan with no ingredient text: cannot-check no-ingredients plus the logo line', () => {
  assert.deepEqual(run('vegan', '').map((x) => x.kind), ['no-ingredients', 'logo']);
  assert.deepEqual(run('vegan', undefined).map((x) => x.tier), ['cannot-check', 'cannot-check']);
});
// ---------- natural ----------
test('countIngredients: top level items, brackets stay together', () => {
  assert.equal(countIngredients('palm sugar'), 1);
  assert.equal(countIngredients('ingredients: oats, wheat, sugar, raisins, salt.'), 5);
  assert.equal(countIngredients('flour (wheat, malt), salt'), 2);
  assert.equal(countIngredients('chocolate (cocoa, sugar)'), 2);
  assert.equal(countIngredients(''), 0);
});
test('composite food called natural is an apparent inconsistency', () => {
  const f = run('natural', 'Oats, wheat flakes, raisins, almonds, honey', { claim_phrase: 'natural muesli' });
  assert.deepEqual(tiers(f), ['composite-natural']);
});
test('single-ingredient food called natural is consistent; a listed preservative makes it composite', () => {
  assert.deepEqual(run('natural', 'Palm Sugar', { claim_phrase: 'natural palm sugar' }), []);
  assert.deepEqual(tiers(run('natural', 'Palm sugar, preservative (INS 223)', { claim_phrase: 'natural' })), ['composite-natural']);
});
test('"natural sweetener" on a single-ingredient food is consistent, on a composite it is a note', () => {
  assert.deepEqual(run('natural', 'Palm Sugar', { claim_phrase: 'natural sweetener' }), []);
  const f = run('natural', 'Jaggery powder, cardamom, ginger', { claim_phrase: 'natural sweetener' });
  assert.deepEqual(tiers(f), ['note']);
  assert.deepEqual(flags(f), []);
});
test('"made from natural ingredients" with a nature identical flavour is an apparent inconsistency', () => {
  const f = flags(run('natural', 'Oats, sugar, nature identical flavour (vanilla)', { claim_phrase: 'made from natural ingredients' }));
  assert.equal(f[0].tier, 'synthetic-ingredient');
  assert.match(f[0].term, /nature identical flavour/);
});
test('"made from natural ingredients" with a preservative or artificial colour is flagged; plain ingredients are consistent', () => {
  assert.ok(flags(run('natural', 'Flour, sugar, preservative (INS 211)', { claim_phrase: 'made from natural ingredients' })).length > 0);
  assert.ok(flags(run('natural', 'Flour, sugar, colour (INS 102)', { claim_phrase: 'made with natural ingredients' })).some((x) => /INS 102/.test(x.term)));
  assert.deepEqual(run('natural', 'Oats, jaggery, almonds', { claim_phrase: 'made from natural ingredients' }), []);
});
test('"made from natural ingredients" with a generic flavour is a note only', () => {
  const f = run('natural', 'Oats, sugar, flavour', { claim_phrase: 'made from natural ingredients' });
  assert.deepEqual(flags(f), []);
  assert.ok(f.some((x) => x.tier === 'note'));
});
test('barred phrases are an apparent inconsistency even on a single food', () => {
  for (const p of ['natural goodness', 'naturally better', "nature's way"]) {
    assert.equal(naturalKind(p), 'barred');
    assert.deepEqual(tiers(run('natural', 'Palm sugar', { claim_phrase: p })), ['barred-phrase'], p);
  }
});
test('"naturally low in fat" is not a natural claim (Reg 9(1) conditional claim)', () => {
  assert.equal(naturalKind('naturally low in fat'), 'conditional');
  assert.deepEqual(run('natural', 'Oats, wheat', { claim_phrase: 'naturally low in fat' }), []);
});
test('brand-name use of Natural is a note (Reg 4(7)), not an inconsistency', () => {
  const f = run('natural', 'Oats, wheat, sugar', { brand: 'Natural Foods Co', texts: ['Natural Foods Co Muesli 500g'], claim_phrase: 'Natural' });
  assert.deepEqual(tiers(f), ['note']);
  assert.match(f[0].term, /Brand-name use: a front-of-pack disclaimer is required/);
  assert.equal(brandOnlyUse(/\bnatural\b/, 'Natural Foods Co', ['Natural Foods Co Muesli with natural fruit']), false);
  assert.equal(brandOnlyUse(/\bnatural\b/, '', ['Natural Muesli']), false);
});
test('natural claims on OFF-style data take the phrase from name and labels', () => {
  const f = checkProduct({ code: '1', claims: ['natural'], product_name: 'Natural Muesli', labels: ['en:natural'], ingredients_text: 'Oats, raisins, almonds' });
  assert.deepEqual(tiers(f), ['composite-natural']);
});
test('natural with no ingredient text is cannot-check', () => {
  assert.deepEqual(tiers(run('natural', '', { claim_phrase: 'natural' })), ['cannot-check']);
});
// ---------- pure, fresh, provenance ----------
test('pure on a compound food is an apparent inconsistency; "made with pure ingredients" is a note; single is fine; "pure veg" is not a claim', () => {
  assert.deepEqual(tiers(run('pure', 'Wheat flour, sugar, ghee', { claim_phrase: 'pure' })), ['compound-pure']);
  assert.deepEqual(tiers(run('pure', 'Wheat flour, sugar', { claim_phrase: 'made with pure ingredients' })), ['note']);
  assert.deepEqual(run('pure', 'Cow ghee', { claim_phrase: 'pure cow ghee' }), []);
  assert.deepEqual(run('pure', 'Wheat flour, sugar', { claim_phrase: 'pure veg' }), []);
  assert.deepEqual(detectClaims('pure veg snack'), []);
});
test('"pure" naming one ingredient inside a longer title is a note, not an inconsistency', () => {
  const f = run('pure', 'Dates, honey, cashews, ghee', { claim_phrase: 'and Pure Ghee' });
  assert.deepEqual(tiers(f), ['note']);
  assert.match(f[0].term, /one ingredient/);
  assert.deepEqual(run('pure', 'Ghee', { claim_phrase: 'with pure ghee' }), []);
});
test('fresh is a note at most; plain single fruit is consistent', () => {
  assert.deepEqual(tiers(run('fresh', 'Mango pulp, sugar, acidity regulator', { claim_phrase: 'fresh' })), ['note']);
  assert.deepEqual(tiers(run('fresh', 'Frozen peas', { claim_phrase: 'fresh' })), ['note']);
  assert.deepEqual(run('fresh', 'Apple', { claim_phrase: 'fresh' }), []);
  assert.deepEqual(flags(run('fresh', 'Mango pulp, sugar, acidity regulator', { claim_phrase: 'fresh' })), []);
});
test('traditional, original, authentic, genuine, real are cannot-check', () => {
  for (const w of ['traditional', 'original', 'authentic', 'genuine', 'real']) {
    const f = run('provenance-words', 'Flour, sugar', { claim_phrase: w + ' recipe' });
    assert.deepEqual(tiers(f), ['cannot-check'], w);
    assert.match(f[0].term, new RegExp(`"${w}"`));
  }
  assert.match(run('provenance-words', 'x', { claim_phrase: 'authentic' })[0].clause, /item 4/);
  assert.match(run('provenance-words', 'x', { claim_phrase: 'traditional' })[0].clause, /item 5/);
  assert.match(run('provenance-words', 'x', { claim_phrase: 'original' })[0].clause, /item 6/);
});
// ---------- organic ----------
test('organic is always cannot-check and never a flag, with or without a mark', () => {
  for (const extra of [{}, { ocr_text: 'Jaivik Bharat FSSAI' }, { ocr_text: 'India Organic' }, { ocr_text: 'PGS green' }, { ocr_text: 'nothing' }, { ingredients_text: 'Sugar, whey' }]) {
    const f = checkProduct({ code: '1', claims: ['organic'], ingredients_text: 'Palm sugar', ...extra });
    assert.equal(f.length, 1);
    assert.equal(f[0].tier, 'cannot-check');
    assert.equal(isFlag(f[0]), false);
    assert.match(f[0].term, /NPOP or PGS-India/);
  }
  assert.equal(checkProduct({ code: '1', claims: ['organic'], ocr_text: 'Jaivik Bharat' })[0].mark, 'Jaivik Bharat');
  assert.equal(checkProduct({ code: '1', claims: ['organic'], ocr_text: 'nothing' })[0].mark, undefined);
});
// ---------- detection ----------
test('detection: labels and names find the new claims; negations, inorganic and vegetarian do not', () => {
  assert.ok(claimsFor({ product_name: 'Oats', labels: ['en:vegan', 'en:organic'] }).includes('vegan'));
  assert.ok(claimsFor({ product_name: 'Oats', labels: ['en:vegan', 'en:organic'] }).includes('organic'));
  assert.ok(claimsFor({ product_name: 'Oats', labels: ['en:eu-organic'] }).includes('organic'));
  assert.deepEqual(detectClaims('inorganic fertiliser'), []);
  assert.deepEqual(detectClaims('en:vegetarian'), []);
  assert.deepEqual(detectClaims('en:non-vegan'), []);
  assert.deepEqual(detectClaims('not organic'), []);
  assert.deepEqual(detectClaims('Palm Sugar Natural Sweetener'), ['natural']);
  assert.deepEqual(detectClaims('Original Fresh Pure').sort(), ['fresh', 'provenance-words', 'pure']);
});
// ---------- registry and citations ----------
test('each family has a rule, a registered check, and flag tiers are in TIERS', () => {
  for (const id of ['vegan', 'natural', 'pure', 'fresh', 'provenance-words', 'organic']) {
    assert.ok(RULES[id] && RULES[id].verified === true, id);
    assert.equal(CLAIM_CHECKS[id].rule, RULES[id]);
  }
  for (const t of ['animal-derived', 'composite-natural', 'synthetic-ingredient', 'barred-phrase', 'compound-pure']) assert.ok(TIERS.includes(t), t);
});
test('citations only name clauses that were read in the regulation text', () => {
  const allowed = {
    vegan: ['Reg 2(1)(a)', 'Reg 3(2)', 'Reg 3(4)', 'Reg 4(2)'],
    natural: ['Schedule V item 1(a), (b), (c)', 'Reg 9(2)', 'Reg 4(7)'],
    pure: ['Schedule V item 3(a) and (b)', 'Reg 9(2)'],
    fresh: ['Schedule V item 2(a) and (b)', 'Reg 9(2)'],
    'provenance-words': ['Schedule V items 4, 5 and 6', 'Reg 9(2)'],
    organic: ['Reg 4(1)', 'Reg 4(2)', 'Reg 5(1)']
  };
  for (const [id, ok] of Object.entries(allowed)) {
    let c = RULES[id].citation;
    c = c.replace(/FSS \([A-Za-z ]+\) Regulations, \d{4}, compendium Version [IV]+ \([^)]*\)/, '');
    for (const a of ok) c = c.split(a).join('');
    assert.doesNotMatch(c, /\b(?:Reg|Schedule V item)s?\s*\d/, `${id}: unexpected clause in ${RULES[id].citation}`);
  }
});
test('family findings never name an accusation word', () => {
  const all = [
    ...run('vegan', 'Whey, honey, may contain milk'), ...run('natural', 'Oats, wheat', { claim_phrase: 'natural' }),
    ...run('pure', 'Oats, wheat', { claim_phrase: 'pure' }), ...run('organic', 'Oats')
  ];
  for (const f of all) assert.doesNotMatch(f.term + f.rule.text, /\b(?:lying|fraud|false claim|deceiv|illegal)\w*/i);
});
test('cleanIngredients still hides the advisory from the ingredient text', () => {
  assert.doesNotMatch(cleanIngredients('Salt. May contain milk'), /milk/);
});

import { verdictMix, outcomeOf } from '../src/mix.mjs';
test('verdict mix puts the families in their own group; the vegan logo line is not a verdict; organic is always cannot check', () => {
  const m = verdictMix([
    { code: '1', product_name: 'Palm Sugar', labels: ['en:vegan', 'en:organic'], ingredients_text: 'Palm sugar' },
    { code: '2', product_name: 'Cheesy Puffs', labels: ['en:vegan'], ingredients_text: 'Corn, cheese powder' }
  ]);
  assert.equal(m.perClaim.vegan.kind, 'family');
  assert.deepEqual([m.perClaim.vegan.counts['no issue found'], m.perClaim.vegan.counts['possible mismatch']], [1, 1]);
  assert.deepEqual([m.perClaim.organic.counts['cannot check'], m.perClaim.organic.counts['possible mismatch']], [1, 0]);
  assert.equal(m.groups.family['possible mismatch'], 1);
  assert.equal(outcomeOf([{ tier: 'cannot-check', kind: 'logo', term: 'x' }]), 'no issue found');
});
