# Page copy draft: sturdywright.com/tools/ai-reply-fact-check/ (NOT PUBLISHED)

Status: draft, 2026-12-29. A ready-to-deploy copy sits unlinked at `sturdywright-site/tools/ai-reply-fact-check/index.html`. It is not committed or pushed in the site repo, and not in the site nav. Going live needs Kevin's yes by name.

## Target search phrases (from `vault/Factories/Digital Assets/free-tools/research-2026-12-29.md`)
- **Primary:** "check AI email for made-up facts"
- **Secondary:** "ai fact checker free", "check ai response", "ai hallucination checker free"
- **Long-tail seen in autocomplete:** "check ai reply", "fact check ai responses", "how to double check ai responses", "chatgpt making up information"

## Where each phrase goes
| Place | Copy |
|---|---|
| `<title>` (60 chars max is ideal; the current one is longer, so swap in when deploying) | **Check AI emails for made-up facts: free AI fact checker** |
| Meta description | Free AI fact checker for business replies. Paste your fact sheet and an AI-written email: every price, date and promise your facts don't back up turns red. Runs in your browser; nothing is sent anywhere. |
| H1 (keep the brand voice) | AI Reply Fact Check. / Did your AI make that up? |
| First paragraph (already on page) | add: "Use it to **check an AI email for made-up facts** before you send it." |
| H2 under the tool (new, optional) | **How to double check an AI response** |
| H2 body | 1) Put your real prices, hours and policies in the left box, one per line. 2) Paste the AI's reply on the right. 3) Fix every red item, or add the fact to your sheet if it's right. This is a free AI hallucination checker for *your* facts: it doesn't check the open web, it checks the reply against what you wrote down. |
| H2 (new, optional) | **Tested by code** |
| H2 body | On 30 made-up customer emails it flagged 48 of 48 planted invented claims, with 0 false flags on 86 correct ones. On 10 more written after the tool was frozen, it flagged 23 of 27, and the misses are listed in the README. A browser test records 0 network requests after the page loads. [link: the test files, once the repo or download is public] |
| H2 (new, optional) | **Why does ChatGPT make up information?** (one paragraph, then link the "Why AI invents a price" explainer Short once live) |
| Body | A language model writes the most likely next words. "$59 tune-up" is a likely sentence even when your price is $129. Unless it reads your facts first, it fills the gap. The fix is a fact file it reads before it writes (link: free Business Brain Kit). |

## Rules for the page
- No invented stats, no user counts, no "catches all hallucinations".
- The "pattern checker, not AI, can miss things" note stays above the fold.
- Keep the page one self-contained file (CSP `default-src 'none'`). No analytics snippet. That is the privacy claim, and the test checks it.
- Canonical URL `https://sturdywright.com/tools/ai-reply-fact-check/`. Add `<link rel="canonical">` only at deploy; it is an attribute, not a request.
- Optional schema at deploy: `SoftwareApplication`, with `offers.price` 0 and `applicationCategory` BusinessApplication. Inline JSON-LD only.

## Not decided (for Kevin)
- Is the `/tools/` section linked from the home page nav? (Currently: no.)
- Is the GitHub repo public (where, and under which org)? See research open question 3.
