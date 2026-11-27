# Build log

Date of run: snapshot fetched 2026-11-26 (see `data/snapshot.json` `fetched_at`). Node v24.19.0, Windows, no npm dependencies.

## Fetch (real, throttled, `node scripts/fetch.mjs`)
Source: search-a-licious. Query per claim: `countries:"en:india" AND labels:"<tag>" AND states:"en:ingredients-completed"`. Field names `labels` and `states` work; `labels_tags` returned HTTP 400. 10.5 s gap between calls, 20 s timeout, 2 retries. No errors. 6 requests in total.

| Claim | Fetched (unique products) | Expected |
|---|---|---|
| no-added-sugar | 178 | 178 |
| no-preservatives | 276 (API reports 277, one duplicate code across pages) | 277 |
| high-protein | 22 | 22 |

Unique products across the three claims: 436 (476 product-claim pairs). The brief's "about 474" counted pairs, not products. 398 of the 436 have a selected photo on OFF.

## Checker on the snapshot (`node scripts/check.mjs`)
476 product-claim pairs checked, 118 with at least one flag (these are the 118 review items), 194 flag rows.

| Claim / tier | Flag rows | Review items (strongest tier) |
|---|---|---|
| no-added-sugar / added-sugar | 26 | 20 |
| no-added-sugar / sweetener | 107 | 52 |
| no-added-sugar / debatable | 49 | 35 |
| no-preservatives / preservative | 3 | 2 |
| no-preservatives / debatable | 7 | 7 |
| high-protein / below-threshold | 2 | 2 |

## Gold sample (`node scripts/make-gold-sample.mjs`, seed 20240601)
60 items. Strata (picked of available): high-protein flagged 2/2, unflagged 13/20; no-added-sugar flagged 12/107, unflagged 12/71; no-preservatives flagged 9/9, unflagged 12/267. No labels were created. `data/gold-labels.json` does not exist; the owner creates it.

## Tests (`node --test`): 19 pass, 0 fail
- `tests/rules.test.mjs` (12): cleaning, word boundaries, alias tiers, INS bracket parsing, protein threshold (solid and liquid), nine known OFF-style examples (seven flagged, a vinegar label and a bare "sugar" entry not flagged; since 2026-11-27 these are synthetic records, the original real records were removed for the public release), URL safety, photo links, eval maths on a SYNTHETIC fixture (`tests/fixtures/synthetic-gold.json`, not gold labels).
- `tests/dom.test.mjs` (7), headless Edge, `--dump-dom`: label, review and results pages render with synthetic hostile data (`<img src=x onerror=alert(1)>`, `"><svg onload=alert(3)>`, `<script>alert(2)</script>`, hostile image-language key). Result: hostile text appears as escaped text, no injected `img`, `svg` or `script` elements, no unsafe links. Results page full state shows the headline and per-brand table; placeholder state shows when review or labels are missing. `rules.mjs` runs inline as an ES module in the browser and returns the expected findings. The pages built from the real snapshot render 60 gold cards and 118 review cards.
- Each page has a Content-Security-Policy (script allowed by hash only, no images, no network).

## Not done / limits
- FSSAI compendium could not be fetched (DNS failure for fssai.gov.in, Node fetch failed, web fetch timed out). Clauses and the protein RDA (60 g) are marked unverified in the rules and in the UI. See `docs/RULES.md`.
- Precision and recall are not known yet. They need the owner's 60 labels (`node scripts/eval.mjs`).
- No server was built; pages open from file://. Nothing was pushed or published. Nothing was written to OFF.

## Rules fix (FSSAI Version IV, 14.12.2022)
- Rules now follow the regulation exactly (Reg 6(1), 6(3), Schedule I item 11). The earlier 'unverified' notes are replaced by citations; see docs/RULES.md. Eval on the owner's 60 labels is a dev set only (not a fair test). Review queue went from 118 to 65 items.

## Held-out set and frozen rules (2026-11-26)
- Extra throttled pull (scripts/fetch-extra.mjs, 6 req/min or less, 20 s timeout, search-a-licious): snapshot 436 -> 713 products. India label-tag counts and verified tag names are in the pool counts file (.agents/tasks/off-claims-rules-fix/claim-counts.txt). Claims with fewer than 10 unseen products (fat-free, low-fat, sodium-free, low-sugar, no-added-salt, low-sodium) are dropped from stratification; their rules and tests stay.
- Held-out sample (
ode scripts/make-heldout-sample.mjs, seed 7710419, new): 50 products, none of the 60 gold items. Strata: no-preservatives 11, no-added-sugar 11, high-protein 11, fibre-source 4, high-fibre 4, trans-fat-free 3, protein-source 3, sugar-free 3. Page: site/label-heldout.html (built by 
ode scripts/build-pages.mjs), no rule output shown; labeller picks the claim where several apply; each exported label carries i_consulted (and orderline). Gold page site/label.html also carries i_consulted.
- Guide: docs/LABELLING-GUIDE.md.
- **RULES FROZEN.** sha256 of src/rules.mjs = `71a023a6e5dd1b3fbad8310fc031851963db9a2aebc32c81968732786df5ddc9` recorded 2026-11-26, before the owner labels the held-out set. ules.mjs was not changed in this step. Any later change must re-record the hash here.

## Rules change 2026-11-27: whole dried fruit is no longer a flag. THIS BREAKS THE HELD-OUT FREEZE
- Change (owner-approved): for "no added sugar", WHOLE dried fruit pieces (raisins, dates, cranberries, apricots, figs, prunes, sultanas) are no longer in the debatable tier. Reg 6(1)(a)(iii) bars sugar-containing ingredients that substitute for added sugars (examples: non-reconstituted concentrated fruit juice, dried fruit paste); Reg 6(1)(b) allows the claim where sugars are naturally present, with "CONTAINS NATURALLY OCCURRING SUGARS" on the label. Whole fruit now gets the existing 6(1)(b) note when that wording is missing from the OFF text. Paste, powder, syrup and concentrate of fruit stay "possible mismatch". Pure honey keeps its debatable treatment (see RULES.md).
- Hash: `src/rules.mjs` sha256 `71a023a6e5dd1b3fbad8310fc031851963db9a2aebc32c81968732786df5ddc9` (frozen 2026-11-26) -> `2c4057825219c3d623c461e8371b15069eea1b1866471dbc73ae2b61c974a929` (2026-11-27).
- Consequence: the held-out pilot numbers (34 labelled, 19 judgeable; strict flags: no false alarms on 10 "No" products, 1 of 2 contradictions caught) were measured under the OLD hash and must be labelled that way wherever they appear. They are not a measurement of the current rules. Any future accuracy figure needs a fresh held-out set drawn and labelled under the new hash.
- Effect on the snapshot (713 products): review queue 70 -> 31 product-claim items. Ingredient claims: 653 no issue, 21 possible mismatch, 3 debatable (was 614 / 21 / 42).
- Verdict-mix check (nutrient claims): the earlier tally script passed products without the claims detected from text, so 130 of 272 nutrient checks showed "no issue" by omission. Corrected (claims = OFF tags plus text-detected, as scripts/check.mjs does): 259 cannot check, 7 possible mismatch, 6 no issue (all six have a real nutrition value). Lab-only claims (gluten free, lactose free, probiotic, low GI, omega-3, DHA, cholesterol) are always "cannot check". No change to rules.mjs was needed; regression tests were added (tests/verdicts.test.mjs).
- Tests: node --test 99 pass, 0 fail.
- Public release prep (2026-11-27): the results page (`index.html`) is rebuilt as an aggregate-only page (`scripts/build-public.mjs`, `src/mix.mjs`, `src/ui/public.js`): no product or brand names, no network calls, CSP with script and style hashes. `tests/public-page.test.mjs` renders it in headless Edge/Chrome and checks for names, console errors and CSP violations. The known-products test fixture is now synthetic (invented names and barcodes). The labelling and review pages, label files and per-product lists are not part of the public copy. Final test run: node --test 99 pass, 0 fail.
## Rules change 2026-11-27: claim families vegan, natural / pure / fresh and organic (rules version c2c05b103f714fbc5087ffb41587c733335f0fb845e43849c9bb71c93cdc5931)
- Change (owner-requested): `src/rules.mjs` gains six claims (`vegan`, `natural`, `pure`, `fresh`, `provenance-words`, `organic`), five flag tiers (`animal-derived`, `composite-natural`, `synthetic-ingredient`, `barred-phrase`, `compound-pure`), detection phrases and checks. Rule text and clause numbers were read from the Advertising and Claims compendium (Version IV), the Vegan Foods compendium (Version I) and the Organic Foods compendium (Version II); all six rules are `verified: true`. Details: `docs/RULES.md`.
- Hash: `src/rules.mjs` sha256 `2c4057825219c3d623c461e8371b15069eea1b1866471dbc73ae2b61c974a929` (2026-11-27, whole dried fruit change) -> `c2c05b103f714fbc5087ffb41587c733335f0fb845e43849c9bb71c93cdc5931`. The extension vendors the same bytes (same sha256).
- **The earlier pilot numbers stay labelled with their old hash** (`71a023a6e5dd1b3fbad8310fc031851963db9a2aebc32c81968732786df5ddc9`, measured before the whole-fruit change). They describe neither the whole-fruit rules nor these families. No accuracy figure exists for the new families; they need a fresh held-out set.
- Snapshot (713 products, fixed; no new fetch): 89 products carry at least one family claim. OFF label tags: `en:vegan` 46, `en:organic` 2, `en:natural` 0 (13 products have some tag containing "natural", for example `en:100-natural`). Product-claim checks (claims = OFF tags plus text-detected, as `scripts/check.mjs` does): vegan 46 (28 no issue, 0 possible mismatch, 18 cannot check because OFF has no ingredient text); natural 23 (16 no issue, 4 possible mismatch, 3 cannot check); pure 3 (all cannot check, no ingredient text); fresh 9 (8 no issue, 1 cannot check); traditional/original/authentic/genuine/real 5 (cannot check); organic 9 (cannot check). The 4 natural flags are composite foods called natural (for example "100% natural" on a multi-grain mix). Review queue 31 -> 35 items (the 4 natural flags). The nutrient and ingredient group counts are unchanged (ingredient 653 / 21 / 3; nutrient 6 / 7 / 0 / 259 cannot check).
- Public page: `src/mix.mjs` has a new group `family`; the vegan logo line is not counted as a verdict; `src/ui/public.js` adds the family row and a sentence that explains "possible mismatch" for these claims and "cannot check" for organic and the provenance words.
- Tests: `node --test` 132 pass, 0 fail (`tests/family.test.mjs` is new; one old assertion changed because `en:organic` is now a claim). `node scripts/check.mjs` and `node scripts/build-pages.mjs` re-run: 713 claim-labelled products, 35 review items.