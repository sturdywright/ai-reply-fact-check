# AI Reply Fact Check

A free, single-file tool from Sturdywright. You paste your business fact sheet and a reply an AI wrote to a customer. The tool marks every price, percentage, date, day, time, time span, phone number, email, web address, opening-hours claim and promise word in the reply:

- **green**: your fact sheet backs it up (the matching fact line is shown),
- **red**: it is not in your fact sheet, or your sheet says the opposite (the sheet line is quoted),
- **amber**: a price that isn't in your sheet but equals a total of sheet prices (for example 2 x $45). Check the math yourself.

**After-hours check** (a checkbox) also tests every day, date and time the reply offers against the opening hours it reads from your sheet. That catches "a driver can come Sunday at 10 am" when you're closed on Sundays, and dates that fall on a closed day or holiday.

It is a pattern checker, not AI. It runs in your browser in one HTML file, with inline JavaScript and CSS, no CDN, no fetch, no analytics, no cookies, no storage and no API keys. A Content-Security-Policy in the page blocks every network connection. Nothing you paste leaves the page.

## Use it

Open `index.html` in any browser, online or off. Click **Load example** to see it on the made-up Northgate Bike Works data (a bike shop).

Writing a fact sheet that it reads well:
- one fact per line;
- prices with a `$` (`Full tune-up: $129`);
- hours with am/pm or hh:mm (`Monday to Friday, 8:00 am to 6:00 pm`, `Saturday, 9:00 am to 3:00 pm`, `Closed Sunday`);
- closed holidays on a line with the word "closed";
- the promises you do make, in plain words (`free in-shop consultation`, `10% off repairs`), and the ones you never make (`Never offer a discount ...`), so that a reply that breaks them gets the line quoted back.

## What it can't do (read before trusting it)

- **It checks values, not meaning.** If a value is in your sheet but the AI uses it for the wrong thing, it shows green. Examples from the held-out test: "10% off for new customers" (10% is real, but only for a plan), and "a driver can come December 26 at 9:00 am" (9:00 am is real, but only as the Saturday opening time).
- **Invented appointments on open days pass** ("our earliest pickup slot is Saturday at 1:30 pm"). The time shows red because 1:30 pm isn't in the sheet, but the day shows green. It has no calendar.
- **Made-up claims in plain words are missed**: "we service all bike brands", "your insurance should cover this", "we'll sort it out". Only numbers, days and a fixed list of promise words are checked: guarantee, free / no charge / no fee, waive, discount / coupon / promo / courtesy credit, refund, warranty (and "lifetime warranty"), priority, exception, price match, call-back, arrival ("will be there", "can come out"), booking confirmed, same-day / next-day, 24/7, and today / tomorrow / tonight when the sentence commits to something.
- **Promise words are matched by shared nearby words.** A promise is green when a sheet line uses the same word and shares at least 2 nearby words with the reply (1 for a call-back). That is a heuristic. It can go wrong both ways: the held-out test has two false reds in one reply ("warranty" and "no charge" in "still under warranty, there's no charge for the check", when the sheet's warranty line uses other words).
- **Values from the customer's own email or history aren't known.** Their appointment date or last invoice shows red. Add such facts to the fact box if they are right.
- **Totals.** It knows multiples (2 x $45) and sums of two sheet prices only. Other correct totals show red.
- **Hours** need am/pm or hh:mm. Bare ranges ("Sat 9-3") are only read inside a sentence with an hours word and a day. Phone-line hours on an "emergency" line aren't treated as opening hours. Place names (pickup or service areas) aren't checked.
- English only; US-style dates (12/25) and $ prices.

## The proof (tests scored by code)

Run every test with one command (Node 18+; no installs):

```
node tests/run-all.mjs
```

(or `npm test`). It runs:

1. **Extractor unit tests** (`tests/extractor.test.mjs`): 19 tests covering money forms, percentages, phone formats, emails versus web addresses, dates, times and "8 to 2 pm" ranges, durations, days, holidays, promise phrases, overlap rules, the hours parser and the checker. These run the engine taken straight out of `index.html` (`tests/engine.mjs`), so the tested code is the shipped code.
2. **30 fictional Northgate replies** (`tests/fixtures/replies.json`): planted invented claims, supported controls and correct totals, with every claim the checker finds labelled in the answer key. Gate: 100% of planted claims flagged, at most 1 false flag in any one reply, no unlabelled claims, and no correct total shown green.
3. **10 held-out replies** (`tests/fixtures/holdout.json`): written after the engine was frozen, scored once, never tuned against. These are reported and don't gate the run, because they include cases the tool is expected to miss.
4. **Network test** (`tests/network.test.mjs`): opens `index.html` in headless Chromium (via an already-installed `playwright-core`; set `PLAYWRIGHT_CORE` and `BROWSER_PATH` to point elsewhere, Edge works too), from `file://` and from a local `http://127.0.0.1` server. It clicks every button, types into both boxes and records each request at two levels (Playwright and the Chrome DevTools protocol), plus WebSockets, console errors and CSP violations. Gate: exactly one request (the page itself) and nothing after it. A static scan also checks the file for external scripts, styles, images and network APIs.

Results are written to `tests/results/` (`summary.json`, `replies-score.json`, `holdout-score.json`, `network.json`).

### Results, 2026-12-31

| Test | Result |
|---|---|
| Extractor unit tests | 19 / 19 pass |
| 30 replies: planted claims flagged | **48 / 48 (100%)**, all red |
| 30 replies: false flags on supported controls | **0 / 86** |
| 30 replies: correct totals shown green | 0 / 3 (all 3 amber) |
| Held-out 10: planted claims flagged | **23 / 27 (85.2%)**. All 4 misses were labelled "expected miss" before scoring: a sheet value or open day reused for an invented thing |
| Held-out 10: false flags | 2 / 28 (both in one reply, both predicted before scoring) |
| Network requests after load | **0** (file:// and http://), 0 WebSockets, 0 CSP violations |

How the scores were reached, honestly: the rules were built on an earlier set of 30 example replies for a different made-up business. Its first run caught 45 of 48 with 1 false flag, and four rule fixes followed: "no ... fee" phrases stopped counting their own words as support; "lifetime" now has to appear in the sheet; holidays count in hours sentences; one shared word is enough for a call-back. The rules have not changed since 2026-12-29. On 2026-12-31 the built-in example and both test sets were rewritten for a made-up bike shop, keeping the same cases. The 30 replies follow the cases the rules were built on, so treat them as a development set; they were scored once, with no changes after it. The 10 held-out replies were written before anything ran on them, with the expected misses and false flags labelled in advance, and scored once: the 4 misses and 2 false flags are exactly the predicted ones. The only engine edit was swapping the example business name in the list of words the promise check ignores.

All the data is made up: Northgate Bike Works, its towns, customers, the 555-01xx phones and the example.com addresses.

## Files

- `index.html`: the whole tool (engine in `<script id="engine">`, UI in `<script id="ui">`, the example in two `text/plain` blocks)
- `tests/`: the tests above, fixtures and results
- `launch/`: drafts for the listing, the Short and the page copy (not published)
- `LICENSE`: MIT, Sturdywright

## Related

The lasting fix for invented prices is a fact file your AI reads before it writes. Free: [Business Brain Kit](https://sturdywright.gumroad.com/l/business-brain-kit) (pay what you want). Done for you: [Brain Setup](https://sturdywright.gumroad.com/l/brain-setup), from $49.
