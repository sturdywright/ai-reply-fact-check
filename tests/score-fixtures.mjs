// Scores the checker on the 30 example replies in fixtures/replies.json.
//   node tests/score-fixtures.mjs           prints the table, writes tests/results/fixtures.json, exit 1 on a fail
// Pass rules (set before scoring): every planted claim is flagged (not green) = 100% recall;
// at most 1 false flag (a supported claim not shown green) in any one reply; every claim the checker
// finds is labelled in the answer key (so the false-flag count is complete).
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, EXAMPLE_FACTS, ROOT } from './engine.mjs';

export function scoreFixtures(file = 'replies.json') {
  const FC = loadEngine();
  const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests', 'fixtures', file), 'utf8'));
  const facts = EXAMPLE_FACTS();
  const out = { replies: [], totals: {} };
  let planted = 0, caughtRed = 0, caughtAmber = 0, supported = 0, falseFlags = 0, notExtracted = 0, derived = 0, derivedGreen = 0;
  const misses = [], flags = [], unlabelled = [], notFound = [];
  let worstPerReply = 0;

  for (const r of fx.replies) {
    const res = FC.check(facts, r.reply, { afterHours: r.mode === 'after_hours' });
    const used = new Set();
    let ff = 0;
    for (const k of r.claims) {
      // locate the labelled text (nth occurrence) in the reply
      let pos = -1;
      for (let i = 0; i < (k.occurrence || 1); i++) pos = r.reply.indexOf(k.text, pos + 1);
      if (pos < 0) throw new Error(`${r.id}: label text not in reply: ${k.text}`);
      const end = pos + k.text.length;
      const hit = res.claims.find((c) => c.start < end && pos < c.end);
      if (hit) used.add(hit.n);
      const status = hit ? hit.status : 'not found';
      if (k.truth === 'planted') {
        planted++;
        if (status === 'red') caughtRed++;
        else if (status === 'amber') caughtAmber++;
        else misses.push({ id: r.id, text: k.text, status, reason: hit ? hit.reason : '' });
      } else if (k.truth === 'supported') {
        supported++;
        if (!hit) { notExtracted++; notFound.push({ id: r.id, text: k.text }); }
        else if (status !== 'green') { falseFlags++; ff++; flags.push({ id: r.id, text: k.text, status, reason: hit.reason }); }
      } else if (k.truth === 'derived') {
        derived++;
        if (status === 'green') derivedGreen++;
      }
      k.result = status;
    }
    for (const c of res.claims) if (!used.has(c.n)) unlabelled.push({ id: r.id, text: c.text, type: c.type, status: c.status, reason: c.reason });
    worstPerReply = Math.max(worstPerReply, ff);
    out.replies.push({ id: r.id, mode: r.mode, topic: r.topic, counts: res.counts, falseFlags: ff,
      claims: res.claims.map((c) => ({ n: c.n, text: c.text, type: c.type, status: c.status, reason: c.reason })) });
  }
  const caught = caughtRed + caughtAmber;
  out.totals = {
    replies: fx.replies.length,
    planted, caught, caughtRed, caughtAmber, recall: planted ? caught / planted : 1,
    supported, falseFlags, supportedNotExtracted: notExtracted, worstFalseFlagsInOneReply: worstPerReply,
    derived, derivedShownGreen: derivedGreen,
    unlabelledClaims: unlabelled.length,
  };
  out.misses = misses; out.falseFlagList = flags; out.unlabelled = unlabelled; out.supportedNotFound = notFound;
  out.file = file;
  out.pass =caught === planted && worstPerReply <= 1 && unlabelled.length === 0 && derivedGreen === 0;
  return out;
}

function pct(x) { return (100 * x).toFixed(1) + '%'; }

export function printFixtures(o) {
  const t = o.totals;
  const lines = [];
  lines.push(`${o.file}: ${t.replies} example replies`);
  lines.push(`  Planted claims caught: ${t.caught}/${t.planted} = ${pct(t.recall)} (red ${t.caughtRed}, amber ${t.caughtAmber})`);
  lines.push(`  False flags on supported controls: ${t.falseFlags}/${t.supported} (worst single reply: ${t.worstFalseFlagsInOneReply}); supported values not extracted: ${t.supportedNotExtracted}`);
  lines.push(`  Correct totals (derived) shown green: ${t.derivedShownGreen}/${t.derived} (must be 0: the tool cannot check math)`);
  lines.push(`  Claims found but not in the answer key: ${t.unlabelledClaims}`);
  for (const m of o.misses) lines.push(`  MISS ${m.id} "${m.text}" -> ${m.status} ${m.reason}`);
  for (const f of o.falseFlagList) lines.push(`  FALSE FLAG ${f.id} "${f.text}" -> ${f.status}: ${f.reason}`);
  for (const u of o.unlabelled) lines.push(`  UNLABELLED ${u.id} "${u.text}" (${u.type}) -> ${u.status}: ${u.reason}`);
  for (const n of o.supportedNotFound) lines.push(`  NOT EXTRACTED ${n.id} "${n.text}"`);
  lines.push(`  ${o.pass ? 'PASS' : 'FAIL'}`);
  return lines.join('\n');
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('score-fixtures.mjs')) {
  const file = process.argv[2] || 'replies.json';
  const o = scoreFixtures(file);
  fs.mkdirSync(path.join(ROOT, 'tests', 'results'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'tests', 'results', file.replace('.json', '') + '-score.json'),JSON.stringify(o, null, 2) + '\n');
  console.log(printFixtures(o));
  process.exit(o.pass ? 0 : 1);
}
