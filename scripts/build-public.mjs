// Builds the public, aggregate-only results page (index.html). No product or brand names, no network calls, strict CSP.
// Usage: node scripts/build-public.mjs [--summary data/public-summary.json] [--out site/index.html] [--link-prefix ../]
// --link-prefix is put before docs/ links: '../' for site/index.html, '' when the page sits at the repository root (GitHub Pages).
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/AnirudhKaushik0211/ClaimCheck-audit';
const EXT = 'https://github.com/AnirudhKaushik0211/ClaimCheck-extension';
const CSS = `body{font:16px/1.5 system-ui,sans-serif;max-width:60rem;margin:1rem auto;padding:0 1rem;color:#1b1b1b}
.muted{color:#555}.headline{font-size:1.15rem;background:#f6f6f0;padding:.75rem;border-radius:6px}
table{border-collapse:collapse;width:100%;margin:.5rem 0}td,th{border:1px solid #ccc;padding:.3rem .5rem;text-align:left}code{overflow-wrap:anywhere}
details{margin:.4rem 0}summary{cursor:pointer;font-weight:600}h2{margin-top:2rem}`;
const sha = (s) => createHash('sha256').update(s).digest('base64');
const esc = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export async function buildPublicPage(summary, linkPrefix = '') {
  const script = (await readFile(path.join(ROOT, 'src/ui/public.js'), 'utf8')).replace(/\r\n/g, '\n');
  const links = { repo: REPO, extension: EXT + '#install', rules: linkPrefix + 'docs/RULES.md' };
  const csp = `default-src 'none'; style-src 'sha256-${sha(CSS)}'; script-src 'sha256-${sha(script)}'; img-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'`;
  return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Food claims vs ingredient lists: Indian products in Open Food Facts</title><style>${CSS}</style></head><body><div id="app"></div><script type="application/json" id="data">${esc(summary)}</script><script type="application/json" id="links">${esc(links)}</script><script>${script}</script></body></html>\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
  const summary = JSON.parse(await readFile(path.resolve(arg('--summary', path.join(ROOT, 'data', 'public-summary.json'))), 'utf8'));
  const out = path.resolve(arg('--out', path.join(ROOT, 'site', 'index.html')));
  await writeFile(out, await buildPublicPage(summary, arg('--link-prefix', '../')));
  console.log('wrote', out);
}
