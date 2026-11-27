# Labelling guide (held-out set)

Source: Food Safety and Standards (Advertising and Claims) Regulations, 2018, FSSAI compendium Version IV (14.12.2022). The rules as implemented are in `docs/RULES.md`. This guide gives the same rules in labeller terms.

**Question for every item:** does the ingredient list or nutrition data on Open Food Facts (OFF) contradict the claim, judged by the regulation? Choose the claim you are judging (some products carry several), then one verdict:

- **Yes**: the data contradicts the claim (a mismatch).
- **No**: the data is consistent with the claim.
- **Debatable**: the regulation does not settle it (for example a product whose only ingredient is honey).
- **Cannot judge**: the data you need is missing (see below).

Judge the regulation, not your own standard. Do not look for what a rule "would" say. Label from the text, the numbers and the photos.

## AI-assistance policy

Label by your own judgement using this guide. You may use AI only as a second opinion. If you consult AI for an item, tick **AI consulted** on that item. The box is exported with every label (`ai_consulted`). Do not tick it for items where you did not use AI.

## Rules per claim

| Claim | Clause | Judge "Yes" (claim is wrong) when |
|---|---|---|
| No added sugar | Reg 2(1)(o), 6(1)(a)(i)-(iv), 6(1)(b), Sched II | Sugars means mono- and disaccharides. A claim needs all of: (i) no sugars of any type added (sugar, jaggery, honey, syrups, glucose, fructose...); (ii) no ingredient that contains sugars as an ingredient (jam, sweetened chocolate, condensed milk); (iii) no sugar-containing ingredient that stands in for added sugar (fruit juice concentrate, date or fig paste); (iv) sugar content not raised by other means. Sugars that are naturally present are allowed if the label says "CONTAINS NATURALLY OCCURRING SUGARS" (6(1)(b)). "Zero added sugar" and "without added sugar" mean the same (Sched II). |
| No preservatives | Reg 6(3) | An additive that works as a preservative is listed (sorbates, benzoates, sulphites, nitrites, propionates, natamycin, nisin, or anything the label lists under "Preservative"). Acidity regulators, antioxidants and other classes are not preservatives. |
| High protein | Sched I item 11, Reg 2(1)(n) | Protein is below 20% of RDA per 100 g (solids), or 10% per 100 ml (liquids), or 10% per 100 kcal, or 20% per serving, on **every** basis you can compute. Passing on any one basis means the claim is OK. |
| Protein source | Sched I item 11 | Same as high protein with half the percentages (10% per 100 g, 5% per 100 ml, 5% per 100 kcal, 10% per serving). |
| Low energy | Sched I item 1 | More than 40 kcal per 100 g or 20 kcal per 100 ml. |
| Energy free | Sched I item 1 | More than 4 kcal per 100 ml. Liquids only. For a solid, Cannot judge. |
| Low fat / fat free | Sched I item 2 | Low: more than 3 g per 100 g or 1.5 g per 100 ml. Free: more than 0.5 g per 100 g or 100 ml. |
| Low saturated fat / free | Sched I item 4 | Low: more than 1.5 g per 100 g or 0.75 g per 100 ml, or saturated fat gives more than 10% of energy (grams x 9 / kcal x 100). Free: more than 0.1 g. |
| Trans fat free | Sched I item 6 | 0.2 g or more per 100 g or 100 ml. For edible oils and fats the limit is 1 g. |
| Low sugar / sugar free | Sched I item 10, Reg 2(1)(o) | Low: more than 5 g sugars per 100 g or 2.5 g per 100 ml. Free: more than 0.5 g. |
| Low / very low / free sodium | Sched I item 13 | More than 0.12 g (low), 0.04 g (very low) or 0.005 g (free) sodium per 100 g or 100 ml. If only salt is given, sodium = salt / 2.5. "Low salt" is judged as low sodium. |
| Source of fibre / high fibre | Sched I item 14 | Source: below 3 g per 100 g, 1.5 g per 100 ml and 1.5 g per 100 kcal (all bases fail). High: below 6 g, 3 g and 3 g. |
| No added salt | Reg 6(2)(a)-(c) | Salt or any sodium salt is listed (sodium chloride, sodium tripolyphosphate, MSG, sodium bicarbonate), or a salty ingredient (soya sauce, fish sauce, pickles, pepperoni, salted fish), or a salt substitute (seaweed). |

Limits written "not more than" include the limit (40 kcal passes, 41 fails). "At least" also includes the limit. Trans fat "less than 0.2 g" does not (0.2 g fails).

Claims that need a lab test (gluten free, lactose free, probiotic, low GI, omega-3, DHA, cholesterol) cannot be judged from OFF. Label them **Cannot judge** and add a note if you wish.

## Protein: which reference value

The regulation names no reference person. Use the lenient ICMR-NIN 2020 value (46 g/day, adult woman). Judge the protein claim as OK if **any** basis passes at 46 g. For high protein that is 9.2 g per 100 g for solids, 4.6 g per 100 ml, 4.6 g per 100 kcal, 9.2 g per serving. If the product passes only at 46 g and would fail at 54 g (adult man, 9.2 to 10.8 g per 100 g for solids), you may tick **Borderline** and add a note. A mismatch exists only when every basis you can compute fails at 46 g.

On the label page the verdicts always answer "does the data contradict the claim?". So "claim OK" for protein is the verdict **No, it is consistent**, and a protein claim that fails on every basis is **Yes, it contradicts the claim**.

## Sweeteners and polyols

Sweeteners (sucralose, aspartame, acesulfame K, stevia, INS 950-968) and polyols (maltitol, sorbitol, erythritol, xylitol) are not sugars under Reg 2(1)(o). They never make "no added sugar", "low sugar" or "sugar free" wrong. Example: a biscuit lists sucralose and claims "no added sugar". No sugar is listed, so for that point the claim is OK: verdict **No** (consistent). Judge only the sugars that are actually listed.

## Missing nutrition

If a nutrient claim needs a number and OFF has none for the product (and the photos do not show it), choose **Cannot judge**. Do not guess. If one basis is missing but another basis computed from the data already passes, the claim is OK. For ingredient claims (no added sugar, no preservatives, no added salt) an empty or placeholder ingredient list (for example only "sugar" or only "salt") is also **Cannot judge**.

## Worked examples

Illustrative; real items differ in detail.

| Claim | Ingredients or data | Verdict | Why |
|---|---|---|---|
| No added sugar | Oats, honey, almonds | **Yes** | Honey is added sugars, 6(1)(a)(i). Jaggery is the same. |
| No added sugar | Oats, jaggery powder | **Yes** | Jaggery is sugars, 6(1)(a)(i). |
| No added sugar | Biscuit: flour, sucralose (INS 955) | **No** | Sucralose is a sweetener, not a sugar (2(1)(o)). Claim OK for that point. |
| No added sugar | Muesli: oats, whole dates, raisins, almonds | **No** (plus a note) | Whole dried fruit pieces are naturally present sugars, 6(1)(b), not a substitute for added sugar under 6(1)(a)(iii). The claim is fine if the pack says "CONTAINS NATURALLY OCCURRING SUGARS". If that wording is not in the OFF text, note it (the tool prints Label disclaimer "contains naturally occurring sugars" not found in OFF text (may be on pack)); the verdict stays No. |
| No added sugar | Date paste, oats | **Yes** | Date paste is a sugar-containing ingredient used in place of sugar, 6(1)(a)(iii). |
| No preservatives | Bread: flour, yeast, acidity regulator (malic acid, INS 296) | **No** | Malic acid is an acidity regulator, not a preservative. |
| No preservatives | Sauce: tomato, vinegar, potassium sorbate (INS 202) | **Yes** | Sorbates are preservatives, 6(3). |
| High protein | 10.5 g protein per 100 g, solid | **No** | Passes at 46 g (needs 9.2 g). Optionally tick Borderline (fails at 54 g, needs 10.8 g). |
| High protein | 7 g per 100 g, 380 kcal per 100 g, serving 30 g with 2 g | **Yes** | 7 g < 9.2 g; 1.8 g per 100 kcal < 4.6 g; 2 g per serving < 9.2 g. Every basis fails. |
| Protein source | 3.1 g per 100 g, solid | **Yes** | Needs 4.6 g per 100 g at 46 g; other bases also fail. |
| Low energy | Soup (liquid), 35 kcal per 100 ml | **Yes** | Liquid limit is 20 kcal per 100 ml. A solid with 35 kcal per 100 g would pass (limit 40 kcal). |
| Energy free | A solid snack | **Cannot judge** | The regulation gives a limit for liquids only. |
| Low fat | 8 g fat per 100 g | **Yes** | Limit is 3 g. |
| Fat free | 0.4 g fat per 100 g | **No** | Within 0.5 g. |
| Low saturated fat | Solid, 1.0 g saturated fat and 400 kcal per 100 g | **No** | Under 1.5 g, and 1.0 x 9 / 400 = 2.3% of energy (limit 10%). |
| Low saturated fat | Solid, 1.2 g saturated fat and 80 kcal per 100 g | **Yes** | Under 1.5 g, but 1.2 x 9 / 80 = 13.5% of energy, above 10%. |
| Trans fat free | Trans fat 0.5 g per 100 g, packaged biscuit | **Yes** | Limit is below 0.2 g. |
| Low sugar | 12 g sugars per 100 g | **Yes** | Limit is 5 g. |
| Sugar free | Sucralose and maltitol listed, sugars 0.1 g per 100 g | **No** | Sweeteners and polyols are not sugars; sugars are within 0.5 g. |
| Low sodium | Salt 0.5 g per 100 g, no sodium value | **Yes** | Sodium = 0.5 / 2.5 = 0.2 g per 100 g, above the 0.12 g limit. |
| Source of fibre | 2 g fibre per 100 g, 350 kcal | **Yes** | Needs 3 g per 100 g or 1.5 g per 100 kcal (0.6 g per 100 kcal). |
| High fibre | 8 g fibre per 100 g | **No** | Meets 6 g. |
| No added salt | Corn, soya sauce, spices | **Yes** | Soya sauce is a salty ingredient, 6(2)(b). |
| No added salt | Corn, seaweed | **Yes** | Seaweed is listed as a salt substitute, 6(2)(c). |
| Gluten free | Any | **Cannot judge** | Needs lab data (20 mg/kg). |

## Claim families (vegan, natural, pure, fresh, organic): not part of the held-out set
These claims were added after the held-out set was frozen, so no one has labelled them and the pilot numbers say nothing about them. If you label them later, use the regulation text only (no stricter personal standard) and the benefit of the doubt:
- **Vegan**: an animal-derived ingredient in the list (milk, whey, honey, gelatin, shellac, carmine and so on) is an inconsistency. "May contain milk" is only a cross-contact advisory, so it is not one. INS 471/472, flavours and vitamin D3 could be either; record "cannot judge". The vegan logo cannot be judged from text.
- **Natural**: a food with 2 or more ingredients should not itself be called "natural"; "made from natural ingredients" is allowed if every ingredient qualifies (an artificial colour, nature-identical flavour or preservative disqualifies it). A single-ingredient food called natural is consistent. "Natural sweetener" describing one ingredient is not a claim about the whole food. A brand name that contains "Natural" is not a claim; record "brand name".
- **Pure**: only a single-ingredient food; "made with pure ingredients" is allowed on compound foods. **Fresh**: never a mismatch from text.
- **Organic, traditional, original, authentic, genuine, real**: always "cannot judge" from text.
## What to record

Per item: the claim you judged, the verdict, **AI consulted** (tick if used), and **Borderline** where it applies. Download `heldout-labels.json` into `data/`. Labels are final once the rules hash in `docs/BUILD-LOG.md` is recorded; the rules do not change after you start.


