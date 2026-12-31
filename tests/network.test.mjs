// Privacy proof: open index.html in headless Chromium, use every button, and record every network request.
// Passes only if nothing is requested after the page itself (file:// and http://127.0.0.1 both tested).
// Uses an already-installed playwright-core and Chromium/Edge; installs nothing.
//   PLAYWRIGHT_CORE=<path to playwright-core>  BROWSER_PATH=<chrome.exe or msedge.exe>  override the defaults.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { HTML_PATH, ROOT } from './engine.mjs';

const require = createRequire(import.meta.url);
const HOME = os.homedir();

function findPlaywright() {
  const tries = [process.env.PLAYWRIGHT_CORE, path.join(HOME, '.claude/skills/teardown/node_modules/playwright-core'),
    path.join(ROOT, 'node_modules/playwright-core')].filter(Boolean);
  for (const p of tries) if (fs.existsSync(path.join(p, 'package.json'))) return { pw: require(p), from: p };
  try { return { pw: require('playwright-core'), from: 'playwright-core' }; } catch { /* below */ }
  throw new Error('playwright-core not found; set PLAYWRIGHT_CORE');
}
function findBrowser() {
  const local = path.join(HOME, 'AppData/Local/ms-playwright');
  const tries = [process.env.BROWSER_PATH];
  if (fs.existsSync(local)) {
    for (const d of fs.readdirSync(local).filter((x) => /^chromium-\d+$/.test(x)).sort().reverse()) tries.push(path.join(local, d, 'chrome-win64/chrome.exe'));
  }
  tries.push('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  for (const p of tries.filter(Boolean)) if (fs.existsSync(p)) return p;
  throw new Error('no Chromium/Edge found; set BROWSER_PATH');
}

function serve() { // serves only index.html, like the deployed page would be
  const html = fs.readFileSync(HTML_PATH);
  const hits = [];
  const server = http.createServer((req, res) => {
    hits.push(req.url);
    if (req.url === '/' || req.url === '/index.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); }
    else { res.writeHead(404); res.end(); }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, hits, url: `http://127.0.0.1:${server.address().port}/` })));
}

async function exercise(browser, url) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const requests = [], sockets = [], consoleErrors = [];
  context.on('request', (r) => requests.push({ url: r.url(), type: r.resourceType(), at: Date.now() }));
  page.on('websocket', (w) => sockets.push(w.url()));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push(String(e)));
  const cdp = await context.newCDPSession(page); // second, lower-level record of the same thing
  const cdpRequests = [];
  await cdp.send('Network.enable');
  cdp.on('Network.requestWillBeSent', (e) => cdpRequests.push(e.request.url));
  await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.blockedURI)); });

  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const afterLoad = requests.length;

  await page.click('#example');
  await page.waitForSelector('#results:not([hidden])');
  const summary = await page.textContent('#summary');
  const redMarks = await page.locator('#marked mark.red').count();
  const greenMarks = await page.locator('#marked mark.green').count();
  await page.click('#afterhours');
  await page.fill('#reply', 'Hi, a tune-up is $129 and we can come Sunday at 9 am. Call (555) 010-0142 or see northgatebikes.example.com/book. https://example.com/x.png');
  await page.click('#check');
  await page.click('#copy');
  await page.click('#clear');
  await page.fill('#facts', 'Full tune-up: $129\nClosed Sunday');
  await page.fill('#reply', 'We are open Sunday. It is $199.');
  await page.click('#check');
  const second = await page.textContent('#summary');
  await page.waitForTimeout(1500);
  const csp = await page.evaluate(() => window.__csp);
  const docs = requests.slice(0, afterLoad);
  const extra = requests.slice(afterLoad);
  await context.close();
  return { url, documentRequests: docs, requestsAfterLoad: extra, cdpRequests, sockets, consoleErrors, csp, summary, second, redMarks, greenMarks };
}

test('index.html makes zero network requests after load (file:// and http://)', async () => {
  const { pw, from } = findPlaywright();
  const exe = findBrowser();
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-first-run', '--disable-background-networking', '--disable-component-update'] });
  const srv = await serve();
  const runs = [];
  try {
    runs.push(await exercise(browser, pathToFileURL(HTML_PATH).href));
    runs.push(await exercise(browser, srv.url));
  } finally {
    await browser.close();
    srv.server.close();
  }
  const report = {
    // home folder shortened to ~ so the committed report carries no user name
    when: new Date().toISOString(), playwright: from.split(HOME).join('~'), browser: exe.split(HOME).join('~'),
    runs: runs.map((r) => ({ url: r.url.startsWith('file:') ? 'file://.../index.html' : r.url.replace(/:\d+\//, ':<port>/'),
      documentRequests: r.documentRequests.map((x) => x.type), requestsAfterLoad: r.requestsAfterLoad.length,
      requestsAfterLoadList: r.requestsAfterLoad, cdpRequestUrls: r.cdpRequests.map((u) => u.startsWith('file:') ? 'file://.../index.html' : u.startsWith('data:') ? 'data:image/png;base64,... (the inline logo; not a network request)' : u.replace(/:\d+\//, ':<port>/')),
      websockets: r.sockets.length, consoleErrors: r.consoleErrors, cspViolations: r.csp, exampleSummary: r.summary.trim(), redMarks: r.redMarks, greenMarks: r.greenMarks })),
    serverHits: srv.hits,
  };
  fs.mkdirSync(path.join(ROOT, 'tests', 'results'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'tests', 'results', 'network.json'), JSON.stringify(report, null, 2) + '\n');

  for (const r of runs) {
    assert.equal(r.documentRequests.length, 1, `${r.url}: expected only the page itself on load, got ${JSON.stringify(r.documentRequests)}`);
    assert.equal(r.documentRequests[0].type, 'document');
    assert.deepEqual(r.requestsAfterLoad, [], `${r.url}: requests after load`);
    assert.deepEqual(r.sockets, []);
    assert.equal(r.cdpRequests.filter((u) => !u.startsWith('data:')).length, 1, `CDP saw: ${r.cdpRequests.join(', ')}`);
    assert.deepEqual(r.consoleErrors, []);
    assert.deepEqual(r.csp, []);
    assert.match(r.summary, /6 not in your facts/);
    assert.equal(r.redMarks, 6);
    assert.equal(r.greenMarks, 5);
    assert.match(r.second, /2 not in your facts/);
  }
  assert.deepEqual(srv.hits, ['/'], 'the local server should only ever be asked for the page');
});

test('static scan: no external loads or network APIs anywhere in index.html', () => {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'none';[^"]*connect-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+rel="?stylesheet/i);
  assert.doesNotMatch(html, /<(?:img|iframe|video|audio|source|embed|object)[^>]+src="?(?:https?:)?\/\//i);
  assert.doesNotMatch(html, /url\(\s*['"]?(?:https?:)?\/\//i);
  assert.doesNotMatch(html, /@import/i);
  const scripts = [...html.matchAll(/<script(?![^>]*text\/plain)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  for (const api of ['fetch(', 'XMLHttpRequest', 'WebSocket', 'sendBeacon', 'EventSource', 'import(', 'new Image', 'navigator.serviceWorker', 'localStorage', 'document.cookie', 'postMessage', 'window.open']) {
    assert.ok(!scripts.includes(api), `script uses ${api}`);
  }
  // the only absolute links are plain <a href> links the visitor can choose to click
  const hrefs = [...html.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(hrefs)].sort(), ['https://sturdywright.com/', 'https://sturdywright.gumroad.com/l/brain-setup', 'https://sturdywright.gumroad.com/l/business-brain-kit']);
});
