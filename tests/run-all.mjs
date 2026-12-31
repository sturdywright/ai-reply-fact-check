// One command for every proof:  node tests/run-all.mjs
// 1) unit tests of the claim extractor, 2) the 30-reply fixture score (gating), 3) the held-out score (reported, not gating:
// it was written after the engine was frozen and is never tuned against), 4) the headless-browser network test.
// Writes tests/results/summary.json. Exit code 0 only if 1, 2 and 4 pass.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './engine.mjs';
import { scoreFixtures, printFixtures } from './score-fixtures.mjs';

const resDir = path.join(ROOT, 'tests', 'results');
fs.mkdirSync(resDir, { recursive: true });

function nodeTest(file) {
  const r = spawnSync(process.execPath, ['--test', file], { cwd: ROOT, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  const num = (k) => +((out.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1] || 0);
  return { ok: r.status === 0, pass: num('pass'), fail: num('fail'), out };
}

const unit = nodeTest('tests/extractor.test.mjs');
console.log(`1. Extractor unit tests: ${unit.pass} passed, ${unit.fail} failed`);
if (!unit.ok) console.log(unit.out);

const main = scoreFixtures('replies.json');
fs.writeFileSync(path.join(resDir, 'replies-score.json'), JSON.stringify(main, null, 2) + '\n');
console.log('2. ' + printFixtures(main));

const hold = scoreFixtures('holdout.json');
fs.writeFileSync(path.join(resDir, 'holdout-score.json'), JSON.stringify(hold, null, 2) + '\n');
console.log('3. (reported, not gating) ' + printFixtures(hold).replace(/\n  (PASS|FAIL)$/, ''));

const net = nodeTest('tests/network.test.mjs');
let netReport = null;
try { netReport = JSON.parse(fs.readFileSync(path.join(resDir, 'network.json'), 'utf8')); } catch { /* none */ }
const after = netReport ? netReport.runs.map((r) => `${r.url}: ${r.requestsAfterLoad} after load`).join('; ') : 'no report';
console.log(`4. Network test: ${net.ok ? 'PASS' : 'FAIL'} (${after}; static scan ${net.pass >= 2 ? 'clean' : 'see output'})`);
if (!net.ok) console.log(net.out);

const summary = {
  when: new Date().toISOString(),
  unitTests: { pass: unit.pass, fail: unit.fail },
  fixtures: main.totals, fixturesPass: main.pass,
  holdout: hold.totals, holdoutMisses: hold.misses, holdoutFalseFlags: hold.falseFlagList,
  network: netReport ? netReport.runs.map((r) => ({ url: r.url, requestsAfterLoad: r.requestsAfterLoad, websockets: r.websockets, cspViolations: r.cspViolations.length })) : null,
  networkPass: net.ok,
};
fs.writeFileSync(path.join(resDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
const ok = unit.ok && main.pass && net.ok;
console.log(ok ? '\nALL GATING CHECKS PASS' : '\nA GATING CHECK FAILED');
process.exit(ok ? 0 : 1);
