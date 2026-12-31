# Gumroad listing draft: AI Reply Fact Check (NOT PUBLISHED)

Status: draft, 2026-12-29. Needs Kevin's yes by name before it goes live. Price: **$0+ (pay what you want), suggested $0**.
Every claim below is checked against `README.md` and `tests/results/`. If the tests are re-run and the numbers change, update this copy first.

---

**Name:** AI Reply Fact Check (free, offline)

**Summary line (Gumroad "summary"):** Find the prices, dates and promises your AI made up, before the customer sees them.

**Description:**

You let an AI draft a reply to a customer. It reads well. But is the $59 tune-up real? Do you really open on Sundays? Did you ever offer a lifetime warranty?

AI Reply Fact Check is one HTML file. Paste your fact sheet and the AI's reply. Every price, percentage, date, day, time, phone number, email, web address, opening-hours claim and promise word in the reply is marked:

- green if your fact sheet backs it up (it shows you the line),
- red if it doesn't, or if your sheet says the opposite,
- amber if it's a price that adds up from your sheet prices, so you can check the math.

An after-hours check tests every day and time the reply offers against your opening hours.

**What's in the download**
- `index.html`: the tool. Open it in any browser. It works offline.
- A worked example from a made-up bike shop (fact sheet and reply).
- The test files: 30 example replies with an answer key, 10 held-out replies, and the scripts that score them.
- README.md: how to write a fact sheet it reads well, and the full list of what it can't do.

**Tested by code, not by opinion**
- On 30 made-up customer replies, it flagged 48 of 48 planted invented claims, with 0 false flags on 86 correct ones.
- On 10 more replies written after the tool was frozen, it flagged 23 of 27. The 4 misses are the kind it can't catch (see below).
- A headless-browser test opens the page, uses every button and records every network request. Result: 0 requests after the page loads. Nothing you paste leaves your computer.

**What it can't do**
It is a pattern checker, not AI. It checks values, not meaning: if your sheet has 10% for one plan and the AI offers 10% to everyone, that shows green. It doesn't know your calendar, so an invented slot on a day you're open won't be caught. It misses made-up claims written without numbers or promise words ("we service all bike brands"). Read the reply yourself before you send it.

**Free and open (MIT licence).** No account, no email needed to use it, no tracking.

**Want your AI to stop inventing prices in the first place?** It needs a fact file it reads before it writes. Free: the Business Brain Kit (sturdywright.gumroad.com/l/business-brain-kit). Done for you: Brain Setup, from $49 (sturdywright.gumroad.com/l/brain-setup).

---

**Category:** Software / Business tools (pick the closest one Gumroad offers).
**Tags:** ai fact checker, chatgpt, customer service, small business, ai email, hallucination checker, claude
**Cover:** a real screenshot of the tool showing the red "$59" on the Northgate Bike Works example (the desktop capture from the test run). Per the cover rule, real screenshot on screen; AI only for any background scene, if any.
**Receipt / thank-you text:** "Open index.html in your browser. Start with Load example. The tests are in tests/: run `node tests/run-all.mjs` to see the numbers yourself."

## Claims check (keep in sync)
| Claim in copy | Source |
|---|---|
| 48/48 planted, 0/86 false flags | `tests/results/replies-score.json` totals |
| 23/27 held-out | `tests/results/holdout-score.json` totals |
| 0 network requests after load | `tests/results/network.json` (`requestsAfterLoad: 0`, both runs) |
| Works offline, one file | `index.html` has no external references (static scan in `tests/network.test.mjs`) |
| Brain Setup from $49 | sturdywright.com/setup page and Gumroad listing (12-16) |
| No invented stats | none used; no user counts, no "saves X hours" |

Don't add: download counts, "used by N businesses", time-saved claims, or "catches every hallucination".
