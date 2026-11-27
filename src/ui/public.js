// Public results page. Aggregate counts only: no product or brand names. All text goes in through createTextNode (never innerHTML).
// Inlined by scripts/build-public.mjs; the summary object is read from <script type="application/json" id="data">.
(function () {
  const S = JSON.parse(document.getElementById('data').textContent);
  const L = JSON.parse(document.getElementById('links').textContent);
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
    for (const k of kids.flat()) { if (k == null) continue; e.append(k.nodeType ? k : document.createTextNode(String(k))); }
    return e;
  }
  const a = (href, text) => h('a', { href, rel: 'noopener noreferrer' }, text);
  const DATE = String(S.snapshotFetchedAt).slice(0, 10);
  const pct = (n, d) => (d ? Math.round((n / d) * 100) + '%' : 'n/a');
  const OUT = ['no issue found', 'possible mismatch', 'debatable', 'cannot check'];
  const KIND = { ingredient: 'ingredient claim', nutrient: 'nutrient claim (needs nutrition data)', 'lab-only': 'lab-only claim (always cannot check)', family: 'claim family (ingredient and label text)' };
  const root = document.getElementById('app');
  const section = (title, ...kids) => h('section', null, h('h2', null, title), ...kids);
  const mixTable = (rows) => h('table', null,
    h('thead', null, h('tr', null, h('th', null, 'Claim'), h('th', null, 'Type'), h('th', null, 'Checks'), OUT.map((o) => h('th', null, o)))),
    h('tbody', null, rows.map((r) => h('tr', null, h('td', null, r.title), h('td', null, r.kind), h('td', null, r.total), OUT.map((o) => h('td', null, r.counts[o]))))));
  const groupRow = (title, g) => ({ title, kind: 'all', total: g.total, counts: g.counts });

  root.append(
    h('h1', null, 'Do food claims match the ingredient list? An audit of Indian products in Open Food Facts'),
    h('p', { class: 'muted' }, `Snapshot of Open Food Facts taken ${DATE}. This page shows counts only. It names no product and no brand.`),
    section('Limits, read these first', h('ul', null,
      h('li', null, 'The data is crowdsourced. Open Food Facts records can be wrong, incomplete or out of date.'),
      h('li', null, 'Only products where a contributor tagged a claim, or where the claim appears in the product name, are checked. This is not a sample of all Indian foods.'),
      h('li', null, 'The tool reads text only: the ingredient list and any nutrition numbers on Open Food Facts. It does not see the pack, a laboratory result or the product itself.'),
      h('li', null, 'A "possible mismatch" means the record looks inconsistent with the claim. It is a prompt to look at the pack, not a finding that anyone broke the law. This is not legal advice.'),
      h('li', null, 'Protein claims need a reference person for the daily requirement. The regulation names none. The tool uses 46 g a day (adult woman, ICMR-NIN 2020) and flags only when the claim fails at that lenient figure. A product that passes at 46 g but would fail at 54 g (adult man) gets a "borderline" note, never a flag.'))),
    section('Headline: most nutrient claims cannot be checked from public data',
      h('p', { class: 'headline' }, `Of ${S.claimLabelled} claim-labelled Indian products in Open Food Facts (snapshot ${DATE}), only ${S.withNutrition} (${pct(S.withNutrition, S.claimLabelled)}) have any nutrition data. Without it, a claim such as "high protein" or "low sugar" cannot be checked, and the tool says so instead of guessing.`),
      h('p', null, `Of ${S.groups.nutrient.total} nutrient and lab-only claim checks, ${S.groups.nutrient.counts['cannot check']} (${pct(S.groups.nutrient.counts['cannot check'], S.groups.nutrient.total)}) are "cannot check".`)),
    section('Verdict mix by claim type',
      h('p', { class: 'muted' }, 'Each row counts product-claim checks. A product with two claims is counted twice. "Cannot check" means the data needed is missing or needs a laboratory test.'),
      mixTable([groupRow('All ingredient claims', S.groups.ingredient), groupRow('All nutrient and lab-only claims', S.groups.nutrient), groupRow('Claim families: vegan, natural, pure, fresh, organic', S.groups.family)]),
      h('p', { class: 'muted' }, 'For vegan, natural, pure and fresh claims a "possible mismatch" is an apparent inconsistency between the claim words and the ingredient list, for example a vegan claim next to whey. Organic claims, and the words traditional, original, authentic, genuine and real, always read "cannot check": they depend on certification or a label explanation, not on the ingredient list.'),
      h('h3', null, 'Per claim'), mixTable(S.perClaim.map((r) => ({ ...r, kind: KIND[r.kind] || r.kind }))),
      h('p', null, `${S.flaggedProducts} products have at least one flag; the review queue is ${S.reviewQueue} product-claim items.`),
      h('p', { class: 'muted' }, 'Whole dried fruit (raisins, dates and similar) is not flagged under "no added sugar", because Reg 6(1)(b) allows naturally present sugars. Paste, powder, syrup and concentrate still are.')),
    section('Pilot result',
      h('p', { class: 'headline' }, `In a pilot of ${S.pilot.heldOutProducts} held-out products labelled with AI assistance (${S.pilot.aiAssistedLabels} of ${S.pilot.heldOutProducts} labels; ${S.pilot.judgeable} judgeable), the strict flags raised no false alarms on ${S.pilot.consistentProducts} products judged consistent and caught ${S.pilot.contradictionsCaught} of ${S.pilot.contradictions} contradictions; the sample is too small for an accuracy rate (95% interval for precision ${S.pilot.precisionInterval}). Measured under rules version ${S.pilot.rulesHash}.`),
      h('p', null, 'These numbers measure agreement with AI-assisted labels made by one person. They do not measure agreement with the regulator or with the real products.'),
      h('p', null, 'The rules have changed since the pilot (whole dried fruit stopped being a flag). Current rules version: ', h('code', null, S.rulesHash), '. The pilot figures do not describe the current rules, and no accuracy figure exists for them yet. One needs a fresh held-out set.')),
    section('What the tool does',
      h('p', null, 'For each product it takes the claim and checks it against the Open Food Facts ingredient list or nutrition numbers, using rules read from the FSS (Advertising and Claims) Regulations, 2018, compendium Version IV (14.12.2022). Each result is one of: no issue found, possible mismatch, debatable, or cannot check. Notes (for example a missing "contains naturally occurring sugars" statement) and information lines (for example that a sweetener is not a sugar) are never mismatches.'),
      h('p', null, 'The same rules run in the ClaimCheck browser extension on Amazon.in product pages. Install guide: ', a(L.extension, 'ClaimCheck extension on GitHub'), '.')),
    section('Rules and clauses', h('p', { class: 'muted' }, 'Rules for the claims that appear in this snapshot. Full detail: ', a(L.rules, 'docs/RULES.md'), '.'),
      S.rules.map((r) => h('details', null, h('summary', null, r.title), h('p', null, r.text), h('p', { class: 'muted' }, r.citation)))),
    section('Data and licence',
      h('p', null, 'Data from Open Food Facts (', a('https://world.openfoodfacts.org', 'openfoodfacts.org'), '), made available under the ', a('https://opendatacommons.org/licenses/odbl/1-0/', 'Open Database Licence (ODbL) 1.0'), '. Product images, where used, are CC BY-SA. This page is a produced work from that data and is shared under the same ODbL terms. Code is MIT.'),
      h('p', null, a(L.repo, 'Source code and rules'), ' · ', a(L.extension, 'ClaimCheck extension')))
  );
})();
