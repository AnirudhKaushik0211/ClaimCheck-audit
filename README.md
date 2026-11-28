<div align="center">

# ClaimCheck: checking Indian food-label claims against FSSAI rules

**Checks food-label claims on Amazon.in against India's FSSAI rules, on the product page.**

<img src="docs/screenshots/mismatch-no-added-sugar.png" alt="ClaimCheck panel on a synthetic product page: possible mismatch, the label says No Added Sugar and the ingredients list jaggery" width="560">

`FSSAI rules, clause-cited` · `Reads pack photos on-device` · `Nothing leaves your browser`

**[Install the extension](https://github.com/AnirudhKaushik0211/ClaimCheck-extension#install)** · **[See results](https://anirudhkaushik0211.github.io/ClaimCheck-audit/)**

</div>

## The project in two parts
- **Browser extension** (Chrome and Edge): checks the Amazon.in product page you are viewing. Who it helps: shoppers watching sugar, vegans, parents, fitness buyers, and catalogue, compliance and research teams.
- **Data audit** (this repo): runs the same rules over Indian products in Open Food Facts. Headline finding: only about 15% of claim-labelled products carry any nutrition data, so most nutrient claims cannot be checked from public data.

Specified by Anirudh Kaushik (product, rules and evaluation); implemented with AI coding agents. Screenshots use invented products.

## Audit details
Do food claims on Indian packaged foods match their ingredient lists? This project checks claims such as "no added sugar", "no preservatives", "high protein", "vegan", "natural", "pure" and "organic" against the ingredient text and nutrition numbers in [Open Food Facts](https://world.openfoodfacts.org) (OFF), using rules read from the FSS (Advertising and Claims) Regulations, 2018, compendium Version IV (14.12.2022).

**Results page** (counts only, no product or brand names): <https://anirudhkaushik0211.github.io/ClaimCheck-audit/>
**Browser extension** that runs the same rules on Amazon.in product pages: <https://github.com/AnirudhKaushik0211/ClaimCheck-extension>
Rules version c2c05b1 (sha256 of src/rules.mjs). The same rules run in the ClaimCheck browser extension. Extension repo: <https://github.com/AnirudhKaushik0211/ClaimCheck-extension>. Extension changelog: <https://github.com/AnirudhKaushik0211/ClaimCheck-extension/blob/main/CHANGELOG.md>

## Claim families covered
- Nutrient claims (Schedule I).
- Non-addition claims: sugar, salt, preservatives (Reg 6).
- Vegan (FSS Vegan Foods Regulations 2022).
- Natural, pure, fresh and provenance words (Schedule V).
- Organic (FSS Organic Foods Regulations 2017). Always cannot-check from text.
## What you will find
- Only about 15% of claim-labelled Indian products in OFF have any nutrition data, so most nutrient claims cannot be checked from public data. The tool says "cannot check" instead of guessing.
- A verdict mix per claim type, and a small pilot with its limits stated. See the results page.
- The rules, with clause citations: [docs/RULES.md](docs/RULES.md). How verdicts were labelled: [docs/LABELLING-GUIDE.md](docs/LABELLING-GUIDE.md). What was run and changed: [docs/BUILD-LOG.md](docs/BUILD-LOG.md).

## Limits
Crowdsourced data. Claims are checked only where tagged or named. Text only: no pack, no lab result. Not legal advice. Protein claims use an assumed reference person (46 g a day lenient, 54 g strict, with a borderline note). The pilot numbers were measured under an earlier rules version and do not describe the current rules.

## Run it (Node 24, no installs)
```
node --test                      # tests
node scripts/fetch.mjs           # pull the OFF snapshot into data/ (throttled to 6 requests a minute)
node scripts/fetch-extra.mjs     # optional: extend the snapshot
node scripts/check.mjs           # run the rules; writes data/public-summary.json (and local per-product files that stay git-ignored)
node scripts/build-public.mjs --link-prefix ""   # rebuild index.html from data/public-summary.json
```
The snapshot is not shipped here. `scripts/fetch.mjs` rebuilds it from OFF. Per-product output (`data/flags.json`, `data/review-items.json`) names products, so it is git-ignored and must not be published.

## Layout
- `index.html`: the results page (static, no network, strict Content-Security-Policy, text only through `textContent`). Served by GitHub Pages from the repository root.
- `src/rules.mjs`: the rules engine, one dependency-free ES module. `src/mix.mjs`: aggregate counts. `src/ui/public.js`: page code.
- `scripts/`: fetch, check, build-public.
- `tests/`: `node --test`, using synthetic records only.
- `data/public-summary.json`: the aggregate numbers behind the page.

## Licences
Code: MIT (`LICENSE`). Counts and other material derived from Open Food Facts: ODbL 1.0 (`LICENSE-DATA`). Data from Open Food Facts (openfoodfacts.org), ODbL 1.0; images CC BY-SA.

## More projects by Anirudh

- **listing-mismatch**: Catches product listings whose photo contradicts the text. [Site](https://anirudhkaushik0211.github.io/listing-mismatch/) · [GitHub](https://github.com/AnirudhKaushik0211/listing-mismatch)
- **ListingCheck**: Flags product-listing contradictions that lead to returns. [GitHub](https://github.com/AnirudhKaushik0211/ListingCheck-extension)

---

Built by Anirudh Kaushik, Account Consultant at Amazon, working on catalogue quality. [LinkedIn](https://www.linkedin.com/in/anirudh-kaushik0211/)  
<sub>Personal project. Not affiliated with, endorsed by, or using any data from Amazon.</sub>
