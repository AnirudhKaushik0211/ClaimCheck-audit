// Runs the rules engine over data/snapshot.json (offline) and writes data/flags.json.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { makeSummary } from '../src/mix.mjs';
import { checkProduct, isFlag, TIERS, claimsFor } from '../src/rules.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const snap = JSON.parse(await readFile(path.join(ROOT, 'data', 'snapshot.json'), 'utf8'));
const all = [];
// claims = OFF label tags plus claims found in the product name and label text (Schedule II synonyms)
const claimed = snap.products.map((p) => ({ ...p, claims: claimsFor(p) }));
for (const p of claimed) for (const f of checkProduct(p)) all.push({ id: `${f.code}|${f.claim}|${f.tier}|${f.term}`, ...f });
const flags = all.filter(isFlag); // review queue and counts: possible mismatches only; info, note and cannot-check stay in flags.json
const RANK = TIERS;
const NUTRI_KEYS = ['energy-kcal_100g', 'fat_100g', 'saturated-fat_100g', 'trans-fat_100g', 'sugars_100g', 'proteins_100g', 'fiber_100g', 'sodium_100g', 'salt_100g'];
const nutritionSummary = (n) => Object.fromEntries(NUTRI_KEYS.filter((k) => n && n[k] != null && n[k] !== '').map((k) => [k.replace('_100g', ''), n[k]]));
const items = new Map();
for (const f of flags) {
  const key = f.code + '|' + f.claim;
  const p = claimed.find((x) => x.code === f.code);
  const it = items.get(key) || { id: key, code: f.code, claim: f.claim, tier: f.tier, findings: [], product: { name: p.product_name || '', brand: p.brands, quantity: p.quantity || '', ingredients_text: p.ingredients_text || '', images: p.images || {}, proteins_100g: p.nutriments ? p.nutriments.proteins_100g ?? null : null, nutrition: nutritionSummary(p.nutriments) } };
  it.findings.push({ term: f.term, tier: f.tier, clause: f.clause, excerpt: f.excerpt });
  if (RANK.indexOf(f.tier) < RANK.indexOf(it.tier)) it.tier = f.tier;
  items.set(key, it);
}
const by = {};
for (const f of flags) { const k = `${f.claim} / ${f.tier}`; by[k] = (by[k] || 0) + 1; }
const flaggedPairs = new Set(flags.map((f) => f.code + '|' + f.claim));
const pairs = claimed.reduce((n, p) => n + p.claims.length, 0);
await writeFile(path.join(ROOT, 'data', 'flags.json'), JSON.stringify({ snapshot_fetched_at: snap.fetched_at, flags: all }, null, 1));
await writeFile(path.join(ROOT, 'data', 'review-items.json'), JSON.stringify({ snapshot_fetched_at: snap.fetched_at, items: [...items.values()] }, null, 1));
// aggregate-only summary for the public results page (counts and rule texts, no product or brand names)
const rulesHash = createHash('sha256').update(await readFile(path.join(ROOT, 'src', 'rules.mjs'))).digest('hex');
await writeFile(path.join(ROOT, 'data', 'public-summary.json'), JSON.stringify(makeSummary(snap, rulesHash), null, 1));
console.log('product-claim pairs checked:', pairs, '| pairs with >=1 flag:', flaggedPairs.size, '| flag rows:', flags.length, '| info/note/cannot-check rows (not flags):', all.length - flags.length);
console.table(by);
const byTier = {};
for (const it of items.values()) byTier[it.claim + ' / ' + it.tier] = (byTier[it.claim + ' / ' + it.tier] || 0) + 1;
console.log('review items (product x claim) by strongest tier:');
console.table(byTier);