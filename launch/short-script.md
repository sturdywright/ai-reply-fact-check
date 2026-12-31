# Short script draft: AI Reply Fact Check (NOT PUBLISHED)

Status: draft, 2026-12-29. Channel: @sturdywright (YouTube Shorts; the same cut for LinkedIn native video only as a 9:16 upload, never a 4:5 cut sent to YouTube). Go-public needs Kevin's yes by name and a slot in LinkedIn Studio's `schedule.md`.

- **Format:** 9:16, 1080x1920, 38 s target (30-45 s window).
- **Footage rule:** screen recordings of the real tool only, running the built-in Northgate Bike Works example (made-up bike shop). Label "REAL CAPTURE". Don't stage a result the tool didn't produce. Every number on screen comes from `tests/results/`.
- **Hook rule:** key visual first. The spoken hook, the on-screen text and the visual say the same thing in the first 2 seconds.

| Time | Visual (9:16) | On-screen text | Voice-over |
|---|---|---|---|
| 0.0-2.5 s | **First frame:** a tight crop on the AI reply line "A full tune-up is just **$59**", with $59 already highlighted red and its wavy underline. No logo, no title card before it. | **"$59? Our price is $129. Your AI made that up."** | "Fifty-nine dollars? Our price is one twenty-nine. Your AI made that up." |
| 2.5-6 s | Pull back to the full reply: five more red highlights pop in one by one: same-day, can come out, Sunday, 10 am, lifetime warranty. | "The AI made up 6 things" | "We let AI answer one customer email. It made up six things." |
| 6-11 s | Split: fact sheet box on the left, reply on the right. Cursor taps **Load example**, then **Check**. | "Paste your facts + the AI reply" | "Paste your fact sheet and the AI's reply into this free tool." |
| 11-17 s | Scroll to the red list. Zoom on item 4: "Sunday: Your facts say you are closed on Sunday." | "Red = not in your facts" | "Anything red isn't in your facts. Here it promised a Sunday visit. You're closed Sundays." |
| 17-21 s | Zoom on a green item: "(555) 010-0142: In your facts", with the fact line shown. | "Green = your facts back it up" | "Green means your sheet backs it up, and it shows you the line." |
| 21-27 s | Cut to a terminal running `node tests/run-all.mjs`; hold on "48 / 48" and "0 after load". | "Tested: 48/48 caught · 0 network requests" | "We tested it: forty-eight of forty-eight made-up claims caught, and zero network requests. Nothing you paste leaves your computer." |
| 27-33 s | Back to the page: the yellow note "This is a pattern checker, not AI ... can miss things". | "It can miss things" | "It's a pattern checker, not AI. It can miss a claim with no numbers in it, so still read the reply." |
| 33-38 s | End card: the tool page with the logo mark. | "Free · link in description" | "It's free. Link in the description." |

**Caveat (required, already in the script):** 27-33 s. Don't cut it for time.

**Description (draft):**
> Free tool: AI Reply Fact Check: [tool link, once live]
> Paste your fact sheet and an AI-written reply. Every price, date, time and promise that isn't in your facts turns red. One HTML file, runs offline, sends nothing anywhere. Tested by code: 48/48 planted claims caught on 30 test emails, 0 network requests.
> It's a pattern checker, not AI, so it can miss claims written in plain words.
> Free Business Brain Kit: sturdywright.gumroad.com/l/business-brain-kit
> Northgate Bike Works is a made-up bike shop used for testing.

**Title options:** "Your AI made up this price" / "We let AI answer a customer email. It made up 6 things."

**Pairs with:** the explainer "Why AI invents a price" and the U1 episode (use-case plan). Don't claim U1 results here until U1 is published.

**Capture checklist:** run with the after-hours box ticked (the example ticks it); Chrome at 1080 px wide in a 9:16 crop; real cursor; no other tabs visible; nothing from work-side folders on screen.
