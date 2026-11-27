// Headless-browser check of the public results page (Edge or Chrome). Uses a SYNTHETIC snapshot with hostile product text:
// the page must show counts only, no product or brand name, no console error, and keep its strict CSP.
// Skipped when no Chromium browser is found.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { makeSummary, PILOT } from '../src/mix.mjs';
import { buildPublicPage } from '../scripts/build-public.mjs';

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'
];
const browser = BROWSERS.find(existsSync);
const skip = browser ? false : 'no Edge/Chrome found';
const XSS = '<img src=x onerror=alert(1)>';
const BRAND = 'Zzyzxbrand';
const work = path.join(tmpdir(), 'off-claims-public-' + process.pid);
mkdirSync(work, { recursive: true });

const product = (code, extra = {}) => ({ code, claims: ['no-added-sugar'], product_name: XSS + ' ' + BRAND, brands: [BRAND], quantity: '100 g', ingredients_text: `Oats, ${XSS}, honey`, ...extra });
const snap = { fetched_at: '2026-01-01T00:00:00Z', products: [product('1'), product('2', { ingredients_text: 'Oats' }), product('3', { claims: ['high-protein'], nutriments: { proteins_100g: 3 } })] };
const summary = makeSummary(snap, 'abc123');
const file = path.join(work, 'index.html');
writeFileSync(file, await buildPublicPage(summary, ''));

function dump(url) {
  return new Promise((resolve, reject) => {
    const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-sandbox', '--enable-logging=stderr', '--v=0', '--virtual-time-budget=3000', '--user-data-dir=' + path.join(work, 'profile'), '--dump-dom', url], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '', done = false;
    const finish = (e) => {
      if (done) return; done = true; clearTimeout(timer);
      try { execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* already exited */ }
      e ? reject(e) : resolve({ out, err });
    };
    const timer = setTimeout(() => finish(out.includes('</html>') ? null : new Error('browser timeout')), 30000);
    child.stdout.on('data', (d) => { out += d; if (out.includes('</html>')) setTimeout(() => finish(null), 300); });
    child.stderr.on('data', (d) => { err += d; });
    child.on('exit', () => finish(out ? null : new Error('browser exited without output')));
  });
}

test('public page source: strict CSP, no product text, no network', () => {
  const html = readFileSync(file, 'utf8');
  assert.ok(/Content-Security-Policy" content="default-src 'none'; style-src 'sha256-[^']+'; script-src 'sha256-[^']+'; img-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'"/.test(html));
  assert.ok(!html.includes(BRAND) && !html.includes('onerror') && !html.includes('alert(') && !html.includes('Oats'), 'no product or brand text in the page source');
  assert.ok(!/\.innerHTML|insertAdjacentHTML|document\.write|fetch\(|XMLHttpRequest|WebSocket/.test(html), 'no HTML injection or network API');
  const hosts = new Set([...html.matchAll(/https?:\/\/[^\s"'\\<)]+/g)].map((m) => new URL(m[0]).hostname));
  for (const h of hosts) assert.ok(['github.com', 'world.openfoodfacts.org', 'opendatacommons.org', 'anirudhkaushik0211.github.io'].includes(h), 'unexpected host ' + h);
});

test('public page renders in a browser: headline, mix, pilot, limits, attribution; no product or brand name; no console error', { skip }, async () => {
  const { out, err } = await dump(pathToFileURL(file).href);
  const app = out.slice(out.indexOf('<div id="app">'), out.indexOf('<script type="application/json"'));
  assert.ok(app.includes('Limits, read these first'));
  assert.ok(/Of 3 claim-labelled Indian products in Open Food Facts \(snapshot 2026-01-01\), only 1 \(33%\) have any nutrition data/.test(app));
  assert.ok(app.includes('Verdict mix by claim type') && app.includes('possible mismatch') && app.includes('cannot check'));
  assert.ok(app.includes(`In a pilot of 34 held-out products labelled with AI assistance (29 of 34 labels; 19 judgeable), the strict flags raised no false alarms on 10 products judged consistent and caught 1 of 2 contradictions; the sample is too small for an accuracy rate (95% interval for precision 21-100%). Measured under rules version ${PILOT.rulesHash}.`));
  assert.ok(app.includes('agreement with AI-assisted labels'));
  assert.ok(app.includes('Reg 6(1)(a)(i)') && app.includes('Schedule I item 11'), 'rules cited with clauses');
  assert.ok(app.includes('46 g') && app.includes('54 g') && app.includes('borderline'));
  assert.ok(app.includes('ODbL') && app.includes('CC BY-SA'));
  assert.ok(app.includes('https://github.com/AnirudhKaushik0211/ClaimCheck-extension#install'));
  assert.ok(!app.includes(BRAND) && !app.includes('Oats') && !app.includes('alert') && !/<img|<svg|<script/i.test(app), 'no product or brand text');
  const consoleLines = err.split(/\r?\n/).filter((l) => /CONSOLE|Content[- ]Security[- ]Policy|Refused to/i.test(l) && !/chrome-extension:\/\//.test(l)); // browser-internal extension chatter is not the page
  assert.deepEqual(consoleLines, [], 'no console message or CSP violation');
});

test.after(() => { try { rmSync(work, { recursive: true, force: true }); } catch { /* ignore */ } });
