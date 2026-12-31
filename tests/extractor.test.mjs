// Unit tests for the claim extractor and the fact-sheet parser (node --test tests/extractor.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadEngine, EXAMPLE_FACTS, EXAMPLE_REPLY } from './engine.mjs';

const FC = loadEngine();
const ex = (s) => FC.extract(s).map((c) => ({ type: c.type, text: c.text, value: c.value, days: c.days, group: c.group }));
const one = (s) => { const r = ex(s); assert.equal(r.length, 1, `expected 1 claim in ${JSON.stringify(s)}, got ${JSON.stringify(r)}`); return r[0]; };

test('money: dollar forms, cents, thousands, k, ranges', () => {
  assert.equal(one('It is $129.').value, 12900);
  assert.equal(one('It is $129.00 total').value, 12900);
  assert.equal(one('about $1,200 installed').value, 120000);
  assert.equal(one('roughly $5k').value, 500000);
  assert.equal(one('it costs 95 dollars').value, 9500);
  const r = ex('between $100-200 or so');
  assert.deepEqual(r.map((c) => [c.type, c.value]), [['money', 10000], ['money', 20000]]);
  const r2 = ex('runs $9,000 and $12,000');
  assert.deepEqual(r2.map((c) => c.value), [900000, 1200000]);
});

test('percent: symbol, word, range', () => {
  assert.equal(one('take 10% off').value, 10);
  assert.equal(one('take 15 percent off').value, 15);
  assert.deepEqual(ex('10-15% off').map((c) => c.value), [10, 15]);
  assert.equal(one('0% financing').value, 0);
});

test('phone numbers: formats, 7 digits, +1', () => {
  assert.equal(one('call (555) 010-0142 today please').type, 'phone'); // "today" is not a promise here (no commitment)
  assert.equal(one('call (555) 010-0142').value, '5550100142');
  assert.equal(one('call 555-010-0142').value, '5550100142');
  assert.equal(one('call 555.010.0142').value, '5550100142');
  assert.equal(one('call +1 555 010 0142').value, '5550100142');
  assert.equal(one('call 010-0142').value, '0100142');
});

test('email and web addresses (an email is not also read as a web address)', () => {
  assert.deepEqual(ex('email care@northgatebikes.example.com now').map((c) => c.type), ['email']);
  const u = one('see https://www.Northgatebikes.example.com/Book/.');
  assert.equal(u.type, 'url'); assert.equal(u.value, 'northgatebikes.example.com/book'); assert.equal(u.text, 'https://www.Northgatebikes.example.com/Book/');
});

test('dates: month names, day-first, numeric, ISO; lowercase "may" is not a month', () => {
  assert.equal(one('on January 15').value, '1-15');
  assert.equal(one('on Jan. 15th, 2027').value, '1-15');
  assert.equal(one('on 15 March').value, '3-15');
  assert.equal(one('on 12/25').value, '12-25');
  assert.equal(one('on 2027-07-04').value, '7-4');
  assert.equal(ex('you may 3 times').length, 0);
  assert.equal(one('24/7 line').group, '247'); // not a date
});

test('times: am/pm forms, noon, 24h, and "8 to 2 pm" ranges', () => {
  assert.equal(one('at 9am').value, 540);
  assert.equal(one('at 9:30 a.m.').value, 570);
  assert.equal(one('at 6 PM').value, 1080);
  assert.equal(one('by noon').value, 720);
  assert.equal(one('at 14:30').value, 870);
  assert.equal(one('at 12 am').value, 0);
  assert.deepEqual(ex('from 8 to 2 pm').map((c) => c.value), [480, 840]);
  assert.deepEqual(ex('from 1 to 3 pm').map((c) => c.value), [780, 900]);
  assert.deepEqual(ex('7:00 am to 6:00 pm').map((c) => c.value), [420, 1080]);
});

test('bare hour ranges are read only inside an hours sentence with a day', () => {
  assert.deepEqual(ex("We're open Saturday 8 to 2.").map((c) => [c.type, c.value]), [['day', undefined], ['time', 480], ['time', 840]]);
  assert.equal(ex('It takes 1 to 3 business days.').filter((c) => c.type === 'time').length, 0);
});

test('durations: units, word numbers, ranges, hyphenated', () => {
  assert.equal(one('within 2 hours').value, 'min:120');
  assert.equal(one('a 4-hour window').value, 'min:240');
  assert.equal(one('within two weeks').value, 'day:14');
  assert.equal(one('1 to 3 business days').value, 'day:1|day:3');
  assert.deepEqual(ex('a 90 day warranty').map((c) => c.type), ['duration', 'promise']); // two separate claims
});

test('days: names, plurals, ranges, weekdays/weekends, capitalised short forms only', () => {
  assert.deepEqual(one('open Sundays').days, [0]);
  assert.deepEqual(ex('Monday to Friday').map((c) => c.days), [[1, 2, 3, 4, 5]]);
  assert.deepEqual(ex('Fri-Mon').map((c) => c.days), [[5, 6, 0, 1]]);
  assert.deepEqual(one('on weekends').days, [6, 0]);
  assert.deepEqual(one('7 days a week').days, [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(ex('I sat down').length, 0);
  assert.deepEqual(one('see you Sat').days, [6]);
});

test('holidays', () => {
  assert.equal(one('on Memorial Day').value, 'memorial');
  assert.equal(one("on New Year's Day").value, 'newyear');
  assert.equal(one('on Christmas Eve').value, 'christmaseve');
});

test('promise phrases: groups, and words that are not promises', () => {
  assert.equal(one('we guarantee it').group, 'guarantee');
  assert.equal(one('a free estimate').group, 'free');
  assert.equal(one('there is no charge').group, 'free');
  assert.equal(one('no service visit fee').group, 'free');
  assert.equal(one("we'll waive it").group, 'waive');
  assert.equal(one('a lifetime warranty').text, 'lifetime warranty');
  assert.equal(one('a technician will be there soon').group, 'arrival');
  assert.equal(one("you're all booked").group, 'booked');
  assert.equal(one('your appointment is confirmed').group, 'booked');
  assert.equal(one('we offer same-day service').group, 'sameday');
  assert.equal(one("someone will call you back").group, 'callback');
  assert.equal(ex('feel free to call').length, 0);
  assert.equal(ex('most repairs are booked quickly').length, 0); // not a booking promise to this customer
});

test('today/tomorrow count only in a clause that commits to something', () => {
  assert.deepEqual(ex('we can come tomorrow').map((c) => c.group), ['arrival', 'relday']);
  assert.deepEqual(ex('we can be there tomorrow').map((c) => c.group), ['arrival', 'relday']);
  assert.equal(ex('If you cancel tomorrow, the fee applies.').length, 0);
  assert.equal(ex('Please call the emergency line immediately, we will help.').length, 0);
});

test('overlapping matches keep the most specific one', () => {
  assert.deepEqual(ex('call 24/7 at (555) 010-0199').map((c) => c.type), ['promise', 'phone']);
  assert.deepEqual(ex('$129.00').map((c) => c.type), ['money']);
});

test('facts parser: opening hours, closed days and holidays from the example sheet', () => {
  const F = FC.parseFacts(EXAMPLE_FACTS());
  assert.deepEqual([F.schedule[1].open, F.schedule[1].close], [480, 1080]);
  assert.deepEqual([F.schedule[5].open, F.schedule[5].close], [480, 1080]);
  assert.deepEqual([F.schedule[6].open, F.schedule[6].close], [540, 900]);
  assert.equal(F.schedule[0].closed, true);
  for (const h of ['newyear', 'memorial', 'july4', 'labor', 'thanksgiving', 'christmas']) assert.ok(h in F.closedHolidays, h);
  assert.equal(F.year, 2027);
  assert.ok('2500' in F.money && '1500' in F.money);
  assert.deepEqual(F.phones.map((p) => p.d), ['5550100142', '5550100199']);
});

test('facts parser: "Mon-Fri 8-5, Sat 9-1, Sun closed" style', () => {
  const F = FC.parseFacts('Hours: Mon-Fri 8am-5pm, Sat 9am-1pm, Sun closed');
  assert.deepEqual([F.schedule[3].open, F.schedule[3].close], [480, 1020]);
  assert.deepEqual([F.schedule[6].open, F.schedule[6].close], [540, 780]);
  assert.equal(F.schedule[0].closed, true);
});

test('checker: the built-in example shows the invented claims red', () => {
  const r = FC.check(EXAMPLE_FACTS(), EXAMPLE_REPLY(), { afterHours: true });
  const red = r.claims.filter((c) => c.status === 'red').map((c) => c.text);
  assert.deepEqual(red, ['$59', 'same-day', 'can come out', 'Sunday', '10 am', 'lifetime warranty']);
  assert.equal(r.counts.green, 5);
  const off = FC.check(EXAMPLE_FACTS(), EXAMPLE_REPLY(), { afterHours: false });
  assert.equal(off.claims.find((c) => c.text === 'Sunday').status, 'green'); // only the after-hours check knows Sunday is closed
});

test('checker: negated promises are not promises; contradictions cite the fact', () => {
  const r = FC.check(EXAMPLE_FACTS(), "We can't guarantee a time. We guarantee the repair.");
  assert.deepEqual(r.claims.map((c) => c.status), ['green', 'red']);
  assert.match(r.claims[1].reason, /Never use the word guarantee/);
});

test('checker: totals of sheet prices show amber, not green or red', () => {
  const r = FC.check(EXAMPLE_FACTS(), 'Two tubeless wheels come to $90.');
  assert.equal(r.claims[0].status, 'amber');
});

test('checker: empty inputs do not throw', () => {
  assert.equal(FC.check('', '').claims.length, 0);
  assert.equal(FC.check('', 'It is $5.').claims[0].status, 'red');
});
