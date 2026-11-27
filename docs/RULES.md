# Rules
Source of truth: `src/rules.mjs`. Tests: `tests/rules.test.mjs` (each test names the clause it covers).
## Source and verification
The rules follow the Food Safety and Standards (Advertising and Claims) Regulations, 2018, as printed in the FSSAI compendium **Version IV (14.12.2022)**. The clauses below were read from that PDF. The compendium is not redistributed here; download it from fssai.gov.in. The owner decided that the tool matches the regulation exactly, with no stricter personal standard.
Not from the compendium (documented assumptions): the INS code list for preservatives (class membership comes from the FSS Food Product Standards and Food Additives Regulations, 2011, which this tool does not read) and the protein reference person (below).
## Clauses used
| Claim | Clause | Rule |
|---|---|---|
| Definition | Reg 2(1)(o) | "Sugars" are all monosaccharides and disaccharides (glucose, fructose, maltose, sucrose, lactose). Sweeteners, polyols, maltodextrin and fibres (fructo-oligosaccharides) are not sugars |
| Definition | Reg 2(1)(n) | RDA is the current ICMR-NIN "Nutrient Requirements and RDA for Indians" (2020) |
| No added sugar | Reg 6(1)(a) | Needs ALL of (i) no sugars of any type added, (ii) no ingredient that contains sugars as an ingredient, (iii) no sugar-containing ingredient that substitutes for added sugar, (iv) sugar content not increased by other means |
| No added sugar | Reg 6(1)(b) | May also be claimed where sugars are naturally present, but then the label must say "CONTAINS NATURALLY OCCURRING SUGARS" |
| No preservatives | Reg 6(3) | Non-addition of an additive (including a functional class): (a) not added or removed at manufacture, (b) not contained in an ingredient except where naturally present, (c) allowed in that product, (d) not replaced by another additive giving equivalent characteristics |
| High protein | Schedule I item 11 | "Rich/High" = 20% of RDA per 100 g (solids), OR 10% per 100 ml (liquids), OR 10% per 100 kcal, OR 20% per serving. ("Source" = 10% / 5% / 5% / 10%, see Protein source below) |
| Synonyms | Schedule II | "Free" = zero/no/without; "High" = rich. "Zero added sugar", "0% added sugar", "without added sugar", "rich in protein" are treated as the same claims |
## No added sugar (Reg 6(1))
| Tier | Sub-clause | What matches |
|---|---|---|
| added-sugar | 6(1)(a)(i) | sugar/sucrose, cane/brown/raw/invert/coconut/palm sugar, glucose, dextrose, liquid glucose, fructose, maltose, lactose or milk sugar as an ingredient, honey, molasses, treacle, jaggery/gur/gud, khandsari, mishri, any syrup (corn, rice, glucose, maple, agave, date, golden), malt extract |
| added-sugar | 6(1)(a)(ii) | jam, jelly, marmalade, sweetened chocolate/compound chocolate, "sweetened ..." fruit pieces or coconut, candied fruit, tutti frutti, condensed milk |
| added-sugar | 6(1)(a)(iii) | non-reconstituted fruit juice concentrate, and paste, powder, puree or concentrate of date, fig, raisin, prune, apricot, cranberry, sultana, dried fruit. Reconstituted juice ("from concentrate") is not matched. (Syrups, including date syrup, match 6(1)(a)(i).) |
| sugar-like | 6(1)(a)(iv) | maltodextrin, hydrolysed starch: not sugars under 2(1)(o), a possible concern only |
| debatable | 6(1)(a)(iii) | lemon/lime juice concentrate, and a product whose whole ingredient list is honey (see "Honey" below) |
| none (not a flag) | 6(1)(b) | WHOLE dried fruit pieces (raisins, dates, cranberries, apricots, figs, prunes, sultanas and similar) not in paste, powder, syrup or concentrate form. These are naturally present sugars, not an ingredient used in place of sugar. Since rules version 2 (see BUILD-LOG) they are no longer a flag; the 6(1)(b) note below applies instead |
| info (not a flag) | 2(1)(o), 6(1) | sweeteners and polyols: sucralose, aspartame, acesulfame K, stevia/steviol glycosides, saccharin, cyclamate, neotame, advantame, thaumatin, monk fruit, sorbitol, mannitol, isomalt, maltitol, lactitol, xylitol, erythritol, any INS 950 to 968. Shown as "Contains sucralose (a sweetener, not a sugar; compliant)". Never a mismatch, never counted in precision, recall or the review queue |
| note (not a flag) | 6(1)(b) | the product has naturally sugary ingredients (whole dried fruit, other fruit, milk) and no added sugar, but the OFF text lacks "contains naturally occurring sugars": Label disclaimer "contains naturally occurring sugars" not found in OFF text (may be on pack) |
**Why whole dried fruit is not a flag.** Reg 6(1)(a)(iii) bars sugar-containing ingredients that substitute for added sugars; its examples are non-reconstituted concentrated fruit juice and dried fruit paste. A muesli with whole raisins and dates has not replaced sugar with an ingredient of that kind, and Reg 6(1)(b) lets a claim stand where sugars are naturally present if the label says "CONTAINS NATURALLY OCCURRING SUGARS". So the tool shows no flag, only the note when that wording is missing from the OFF text. Paste, powder, syrup and concentrate of the same fruit stay "possible mismatch" under 6(1)(a)(iii) (or (i) for syrups).
**Honey.** Honey is added sugar under 6(1)(a)(i) in any product that lists it next to other ingredients, so those stay "possible mismatch". A product whose entire ingredient list is honey (pure honey) has nothing added to it, so the tool shows it as "debatable" rather than a mismatch: the regulation does not say whether a single-ingredient natural sugar product may carry the claim, and it is not decided by the tool.
Fructo-oligosaccharide (also "fructose oligo saccharide", FOS, oligofructose, inulin) is fibre and never matches `fructose`. The disclaimer text "contains naturally occurring sugars" is removed during cleaning and is never read as an ingredient.
## No preservatives (Reg 6(3)), by functional class
Only additives declared as, or functioning as, preservatives are flagged:
- INS codes whose primary function is preservative: 200 to 203 (sorbates), 210 to 219 (benzoates, parabens), 220 to 228 (sulphites), 234 (nisin), 235 (natamycin), 239, 242, 249 to 252 (nitrites, nitrates), 280 to 283 (propionates). This is `PRESERVATIVE_INS` in `src/rules.mjs`.
- Named preservatives: sorbates, benzoates, sulphites, propionates, nitrites and nitrates, natamycin, nisin.
- Any additive the label itself lists under "Preservative" or "Class II preservative", for example "Preservative (INS 296)" or "Preservative (citric acid)".
Not flagged: acidity regulators, antioxidants and other classes (260 acetic acid, 270 lactic acid, 296 malic acid, 300 ascorbic acid, 330 citric acid), unless the label lists them under "Preservative". Class membership legally comes from the FSS Food Additives Regulations, 2011; the list above is an offline approximation.
## High protein (Schedule I item 11)
- Bases computed from the OFF record: per 100 g (solids), per 100 ml (liquids), per 100 kcal (protein per 100 g divided by kcal per 100 g), per serving (`proteins_serving`, or protein per 100 g times `serving_quantity`). A claim is compliant if ANY computable basis passes (the conditions are joined by OR).
- Solid or liquid: from the quantity unit (ml, l = liquid; g, kg = solid), then from OFF category tags. If unknown, both are tried and the claim fails only if both fail.
- **RDA assumption (owner may confirm).** The regulation does not name a reference person. ICMR-NIN 2020 gives protein 0.83 g per kg per day: adult man 65 kg about 54 g, adult woman 55 kg about 46 g. The owner decided to use the more lenient 46 g, to give the benefit of the doubt and avoid false accusations. Both values are shown.
| Basis | Needs at 46 g (used for mismatch) | Needs at 54 g (Borderline) |
|---|---|---|
| per 100 g | 9.2 g | 10.8 g |
| per 100 ml | 4.6 g | 5.4 g |
| per 100 kcal | 4.6 g | 5.4 g |
| per serving | 9.2 g | 10.8 g |
- **Possible mismatch** (`below-threshold`): every computable basis fails at 46 g (for solids, below 9.2 g/100 g).
- **Borderline note** (`note`, not a flag): passes at 46 g on some basis but every basis fails at 54 g (for solids, 9.2 to 10.8 g/100 g).
- **Cannot check** (`cannot-check`, not a flag): no protein value on OFF ("Cannot check: no nutrition data"). 8 of the 10 high-protein "Yes" labels in the dev set have no nutrition data, so recall for this claim is limited by the data, not the rule.
## More claim types (Schedule I and Reg 6(2))
All thresholds were read from **Schedule I** of the compendium (Version IV, 14.12.2022) and the synonyms from **Schedule II**. Values are per 100 g for solids and per 100 ml for liquids, as written. Source of the numbers: the compendium PDF.

| Claim id | Schedule I item | Condition (compendium) | Basis |
|---|---|---|---|
| `low-energy` | 1 Energy or Calorie, Low | not more than 40 kcal per 100 g (solids) or 20 kcal per 100 ml (liquids) | solid / liquid |
| `energy-free` | 1, Free | not more than 4 kcal per 100 ml, liquids only | liquid. A solid has no limit in the compendium: Cannot check |
| `low-fat` | 2 Fat, Low | not more than 3 g per 100 g or 1.5 g per 100 ml | solid / liquid |
| `fat-free` | 2, Free | not more than 0.5 g per 100 g or 100 ml | either |
| `low-saturated-fat` | 4 Saturated fat, Low | not more than 1.5 g per 100 g or 0.75 g per 100 ml, and in either case not more than 10% of energy from saturated fat | solid / liquid, plus an energy test |
| `saturated-fat-free` | 4, Free | saturated fatty acids do not exceed 0.1 g per 100 g or 100 ml | either |
| `trans-fat-free` | 6 Trans fat, Free | less than 0.2 g per 100 g or 100 ml. Provided that for edible oils/fats: 1 g per 100 g or 100 ml | either |
| `low-sugar` | 10 Sugars, Low | not more than 5 g per 100 g or 2.5 g per 100 ml | solid / liquid |
| `sugar-free` | 10, Free | not more than 0.5 g per 100 g or 100 ml | either |
| `protein-source` | 11 Protein, Source | 10% of RDA per 100 g, or 5% per 100 ml, or 5% per 100 kcal, or 10% per serving | any basis (OR) |
| `low-sodium` | 13 Sodium, Low | not more than 0.12 g per 100 g or 100 ml | either |
| `very-low-sodium` | 13, Very low | not more than 0.04 g per 100 g or 100 ml | either |
| `sodium-free` | 13, Sodium free | not more than 0.005 g per 100 g or 100 ml | either |
| `fibre-source` | 14 Dietary fibre, Source | at least 3 g per 100 g, or 1.5 g per 100 ml, or 1.5 g per 100 kcal | any basis (OR) |
| `high-fibre` | 14, High or Rich | at least 6 g per 100 g, or 3 g per 100 ml, or 3 g per 100 kcal | any basis (OR) |
| `no-added-salt` | Reg 6(2)(a) to (c) | see below | ingredient text |

### Evaluation rules (all nutrient claims)
- **Mismatch only when the value exists and the condition fails.** For a condition with several bases (protein, fibre), every computable basis must fail. A missing value is **Cannot check** (`cannot-check`, not a flag).
- **Solid or liquid** comes from the quantity unit (g, kg = solid; ml, l = liquid), then from OFF category tags. If unknown, both the per 100 g and the per 100 ml limits are tried and the claim is flagged only if both fail. Where the solid and liquid limit are equal (fat free, sugar free, saturated fat free, trans fat, all sodium claims) the finding is shown once as "per 100 g or 100 ml".
- Maximum limits are inclusive ("not more than"): 40 kcal passes, 41 fails. Fibre minimums are inclusive ("at least"). Trans fat "less than 0.2 g" is strict: 0.2 g fails.
- **Energy** uses `energy-kcal_100g`; if only kJ exists it is converted at 1 kcal = 4.2 kJ (Schedule I Note 2) and the finding says so.
- **Saturated fat, low**: also needs saturated fat to give at most 10% of energy: grams x 9 kcal per g / kcal x 100. The compendium gives no factor; 9 kcal per g is the standard Atwater factor (assumption). If energy is missing and the gram limit passes: Cannot check. Zero saturated fat passes without energy.
- **Trans fat, edible oils and fats**: detected from the product name (oil, ghee, vanaspati, margarine, shortening) or OFF category tags. The compendium says "1 g per 100 g or 100 ml of edible oils or fats" without "less than"; the tool reads it as inclusive (at most 1 g), the lenient reading. Trans fat is rarely on OFF, so most products are Cannot check.
- **Sodium** uses `sodium_100g` (g). If only `salt_100g` exists, sodium = salt / 2.5 and the finding says "sodium from salt / 2.5". A stated sodium value wins over salt.
- **Protein source** uses the same shared bases, RDA 46 g, and Borderline logic as high protein: passes at 46 g on some basis but fails every basis at 54 g gives a Borderline note (for solids 4.6 to 5.4 g per 100 g). Mismatch only below 4.6 g per 100 g (2.3 g per 100 ml, 2.3 g per 100 kcal, 4.6 g per serving) when no basis passes.
- **Sugars (low, free)** share the sweetener helper with no added sugar: for a product with sucralose, aspartame, acesulfame K, stevia, INS 950 to 968, maltitol, sorbitol, erythritol and similar, an Info note "Contains sucralose (a sweetener, not a sugar; compliant)" is added. It is never a mismatch and never counted in precision, recall or the review queue, whether or not the sugar value passes. Sweeteners and polyols are not sugars by Reg 2(1)(o).

### No added salt, Reg 6(2)
| Tier | Sub-clause | What matches |
|---|---|---|
| `added-salt` | 6(2)(a) | salt (also iodised, sea, rock, black, pink, Himalayan, table, kala, sendha salt, namak), sodium chloride, sodium tripolyphosphate, any other named sodium salt (sodium bicarbonate, monosodium glutamate, disodium inosinate, sodium benzoate and so on: the regulation says "including but not limited to"), MSG, baking soda |
| `salty-ingredient` | 6(2)(b) | any sauce (soya sauce, fish sauce, tomato sauce, chilli sauce; apple sauce excluded), pickles and pickled items, pepperoni, salted ... (salted fish and other salted items), brine |
| `salt-substitute` | 6(2)(c) | seaweed, kelp, nori, wakame, kombu, dulse, laver, sea vegetables |

The claim text itself ("no added salt", "no salt added", "without added salt", "salt free") is removed before matching. "Unsalted" is not matched. Potassium chloride is not a sodium salt and is not matched. Empty text, or a one-word list of "salt", is Cannot check. These are all flags in the review queue; the owner confirms or rejects each.

### Cannot check from label text (needs lab data, never a mismatch)
| Claim id | Schedule I item | Why |
|---|---|---|
| `gluten-free` | 19 | gluten must not exceed 20 mg/kg |
| `lactose-free` | 18 | lactose must not exceed 0.1 per cent. |
| `probiotic` | 15 | needs a CFU count per recommended daily serving |
| `low-gi` | 16 | GI below 55, measured in people |
| `omega-3` | 9 | needs ALA, EPA and DHA content |
| `dha` | 17 | at least 40 mg DHA per 100 g or per 100 kcal |
| `cholesterol` | 3 | 20 mg per 100 g (low), 5 mg (free): a lab value; the owner chose Cannot check |

### Claim phrase detection (Schedule II synonyms)
`detectClaims(text)` reads the product name and OFF label tags. Schedule II: **Free** = zero, no, without, negligible (also "free from/of" and "X free"); **Low** = little, few (for calories), contains a small amount of, low source of, lite, light; **High** = rich; **Source** = source, provides, contains. "Lite" and "light" count only directly in front of a nutrient ("light sugar"), not alone. "Low salt" and "salt free" are read as sodium claims. "No added sugar" and "no salt added" are not read as "sugar free" or "sodium free" (they are the Reg 6 claims). "Very low sodium" is not also "low sodium". `claimsFor(product)` merges the detected claims with the OFF label claims; `scripts/check.mjs` uses it. The eval (`evalGold`) is unaffected: it only checks the labelled claim.

### Discrepancies between the owner's list and the compendium
Every number in the owner's list matched Schedule I (checked item by item). Differences in wording, not in numbers:
- **Energy free (item 1)** is defined only for liquids (4 kcal per 100 ml). The compendium gives no solid limit, so a solid is Cannot check.
- **Trans fat (item 6)**: the compendium says less than 0.2 g; for edible oils/fats "1 g" with no "less than" or "not more than". Implemented as at most 1 g for oils.
- **Saturated fat low (item 4)** and **sodium** match. The compendium sodium rows read "per 100 g for solids or 100 ml for liquids" (same limit for both).
- **Cholesterol (item 3)** also carries saturated fat conditions in the compendium; the owner chose to show cholesterol claims as Cannot check, so no part is evaluated.
- **Reg 6(2)** (the owner wrote "no added salt") lists sodium chloride, sodium tripolyphosphate, "sauces, pickles, pepperoni, soya sauce, salted fish and fish sauce" and seaweed, as "including but not limited to". The tool also treats any named sodium salt as an added sodium salt under 6(2)(a).
## Finding kinds
Flags (counted in eval and the review queue): `added-sugar`, `sugar-like`, `preservative`, `added-salt`, `salty-ingredient`, `salt-substitute`, `above-threshold` (a nutrient is above a maximum), `below-threshold` (below a minimum), `debatable`. Non-flags (listed in `data/flags.json` only): `info`, `note`, `cannot-check`. `isFlag()` in `src/rules.mjs` is the one test for this.
## Cleaning (before any matching)
Lower-cases and removes: URLs and emails, prices, PIN codes, phone numbers, claim phrases ("no added sugar", "zero added sugar", "no added sucrose", "sugar free", "without added sugar", "contains naturally occurring sugars"), and allergen advisories ("may contain / may contains traces of nuts, sulphite", "allergen information: contains milk"). The allergen advisory is stripped as a phrase only, so ingredients after it are kept. Then it cuts at the first marker such as "manufactured", "marketed by", "mfd", "best before", "store in", "customer care", "FSSAI". A one-word list of just "sugar" or "salt" is treated as an unreliable placeholder.
## Adding a claim type
A Schedule I nutrient claim is one entry in `NUTRIENT_CLAIMS`; it gets its rule and check automatically. Otherwise add an entry to `RULES` and to `CLAIM_CHECKS` in `src/rules.mjs`, and a pattern to `DETECT`. Use `nutritionBases(product, nutrient)` for per 100 g / 100 ml / 100 kcal / serving values and `sweetenerInfoNotes()` for sweetener notes.
## Known limits
- Matching is on text only. A listed "sugar" inside a compound ingredient is still reported; the review step decides.
- The 60 owner labels were made with a stricter personal bar and chatbot verdicts, so they do not match the regulation. They are a development set only (not a fair test).
- Reg 6(1)(b) and Reg 6(3)(b) to (d) cannot be fully checked from an ingredient list (the pack may carry the disclaimer; "allowed in that product" needs the product standard).
