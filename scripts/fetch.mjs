// Fetches the India claim products from the OFF search-a-licious API into data/snapshot.json.
// Usage: node scripts/fetch.mjs [--limit-pages N]
// Throttled to 6 requests/minute, 20 s timeout, max 2 retries, fails cleanly.
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'off-claims-audit/0.1 (personal portfolio project; contact via github.com/AnirudhKaushik0211)';
const BASE = 'https://search.openfoodfacts.org/search';
const FIELDS = 'code,product_name,brands,ingredients_text,ingredients_tags,additives_tags,labels,nutriments,quantity,images,states,last_modified_t';
export const CLAIMS = {
  'no-added-sugar': { tag: 'en:no-added-sugar', expected: 178 },
  'no-preservatives': { tag: 'en:no-preservatives', expected: 277 },
  'high-protein': { tag: 'en:high-proteins', expected: 22 }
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

async function main() {
  const maxPages = Number(process.argv[process.argv.indexOf('--limit-pages') + 1]) || 20;
  const products = new Map();
  const counts = {};
  const queries = {};
  for (const [name, c] of Object.entries(CLAIMS)) {
    const q = `countries:"en:india" AND labels:"${c.tag}" AND states:"en:ingredients-completed"`;
    queries[name] = q;
    counts[name] = 0;
    for (let page = 1; page <= maxPages; page++) {
      const url = `${BASE}?q=${encodeURIComponent(q)}&page_size=100&page=${page}&fields=${FIELDS}`;
      const j = await getJson(url);
      const hits = j.hits || [];
      for (const h of hits) {
        if (!h.code) continue;
        const p = products.get(h.code) || { ...h, claims: [] };
        if (!p.claims.includes(name)) { p.claims.push(name); counts[name]++; }
        products.set(h.code, p);
      }
      console.log(`${name} page ${page}: ${hits.length} hits (total ${j.count})`);
      if (page >= (j.page_count || 1) || hits.length === 0) break;
    }
  }
  const snapshot = {
    fetched_at: new Date().toISOString(),
    source: 'Open Food Facts search-a-licious API',
    queries,
    counts_per_claim: counts,
    expected_counts: Object.fromEntries(Object.entries(CLAIMS).map(([k, v]) => [k, v.expected])),
    attribution: 'Data from Open Food Facts (openfoodfacts.org), ODbL 1.0; images CC BY-SA. https://world.openfoodfacts.org/data',
    products: [...products.values()]
  };
  await mkdir(path.join(ROOT, 'data'), { recursive: true });
  await writeFile(path.join(ROOT, 'data', 'snapshot.json'), JSON.stringify(snapshot, null, 1));
  console.log('claims:', counts, 'unique products:', products.size);
}
main().catch((e) => { console.error('FETCH FAILED:', e.message); process.exit(1); });

