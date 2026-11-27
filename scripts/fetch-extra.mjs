// Extends data/snapshot.json with India products carrying more claim labels (held-out pool). Local only; reads OFF, never writes to it.
// Usage: node scripts/fetch-extra.mjs [--max-pages N]   (default 3 pages of 100 per label tag)
// Same conventions as fetch.mjs: search-a-licious API, 6 requests/minute or less, 20 s timeout, 2 retries, descriptive User-Agent.
// Step 1 counts every candidate tag (page_size 1) to verify the exact tag names; step 2 fetches pages for tags that have products.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'off-claims-audit/0.1 (personal portfolio project; contact via github.com/AnirudhKaushik0211)';
const BASE = 'https://search.openfoodfacts.org/search';
const FIELDS = 'code,product_name,generic_name,brands,ingredients_text,ingredients_tags,additives_tags,labels,nutriments,quantity,serving_quantity,categories_tags,images,states,last_modified_t';
// candidate OFF label tag -> claim id (see docs/RULES.md). Candidates that return 0 products are reported and skipped.
export const TAGS = {
  'en:low-fat': 'low-fat', 'en:fat-free': 'fat-free', 'en:no-fat': 'fat-free',
  'en:low-sugar': 'low-sugar', 'en:low-sugars': 'low-sugar', 'en:sugar-free': 'sugar-free', 'en:no-sugar': 'sugar-free', 'en:no-sugars': 'sugar-free',
  'en:high-fibres': 'high-fibre', 'en:high-fiber': 'high-fibre', 'en:source-of-fibre': 'fibre-source', 'en:source-of-fiber': 'fibre-source',
  'en:low-salt': 'low-sodium', 'en:low-sodium': 'low-sodium', 'en:no-added-salt': 'no-added-salt', 'en:salt-free': 'sodium-free',
  'en:source-of-proteins': 'protein-source', 'en:source-of-protein': 'protein-source',
  'en:no-trans-fat': 'trans-fat-free', 'en:low-saturated-fat': 'low-saturated-fat', 'en:low-calorie': 'low-energy', 'en:low-energy': 'low-energy',
  'en:high-proteins': 'high-protein', 'en:high-protein': 'high-protein', 'en:no-added-sugar': 'no-added-sugar', 'en:no-preservatives': 'no-preservatives'
};
const GAP_MS = 10500; // under 6 requests per minute
let last = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(url) {
  let err;
  for (let attempt = 0; attempt < 3; attempt++) {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    if (attempt > 0) await sleep(5000 * attempt * attempt);
    last = Date.now();
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) { err = e; console.error(`attempt ${attempt + 1} failed: ${e.message}`); }
  }
  throw new Error('giving up on ' + url + ': ' + err.message);
}
const q = (tag) => `countries:"en:india" AND labels:"${tag}"`;
async function main() {
  const mp = process.argv.indexOf('--max-pages');
  const maxPages = mp > 0 ? Number(process.argv[mp + 1]) : 3;
  const file = path.join(ROOT, 'data', 'snapshot.json');
  const snap = JSON.parse(await readFile(file, 'utf8'));
  const byCode = new Map(snap.products.map((p) => [p.code, p]));
  const tagCounts = {};
  for (const tag of Object.keys(TAGS)) {
    const j = await getJson(`${BASE}?q=${encodeURIComponent(q(tag))}&page_size=1&fields=code`);
    tagCounts[tag] = j.count || 0;
    console.log(`count ${tag}: ${tagCounts[tag]}`);
  }
  for (const [tag, claim] of Object.entries(TAGS)) {
    if (!tagCounts[tag]) continue;
    for (let page = 1; page <= maxPages; page++) {
      const j = await getJson(`${BASE}?q=${encodeURIComponent(q(tag))}&page_size=100&page=${page}&fields=${FIELDS}`);
      const hits = j.hits || [];
      for (const h of hits) {
        if (!h.code) continue;
        const have = byCode.get(h.code);
        if (have) {
          for (const k of ['generic_name', 'serving_quantity', 'categories_tags']) if (have[k] === undefined && h[k] !== undefined) have[k] = h[k];
          if (!have.nutriments && h.nutriments) have.nutriments = h.nutriments;
          if (!have.claims.includes(claim)) have.claims.push(claim);
        } else {
          const p = { ...h, claims: [claim] };
          byCode.set(h.code, p);
          snap.products.push(p);
        }
      }
      console.log(`${tag} page ${page}: ${hits.length} hits (total ${j.count})`);
      if (page >= (j.page_count || 1) || hits.length === 0) break;
    }
  }
  const counts = {};
  for (const p of snap.products) for (const c of p.claims) counts[c] = (counts[c] || 0) + 1;
  snap.extra_pull = { fetched_at: new Date().toISOString(), max_pages_per_tag: maxPages, tag_counts: tagCounts, tags: TAGS, query: 'countries:"en:india" AND labels:"<tag>"' };
  snap.counts_per_claim_all = counts;
  await writeFile(file, JSON.stringify(snap, null, 1));
  console.log('claims in pool:', counts, 'unique products:', snap.products.length);
}
main().catch((e) => { console.error('FETCH FAILED:', e.message); process.exit(1); });
