# v2 / option-2-seo-3: option-2 with a "Pick your plan" tabbed SEO / growth section

Copy of v2/option-2 (cp -r, 2026-12-15 ~8:57 PM PKT). option-2 and option-2-seo are untouched.

Changed only: #growth (doc2 §04), #journey (doc2 §05), a CSS block appended before </style>, and a small tab script before </body>. Everything else is byte-identical to option-2 (checked by stripping these parts and comparing).

## Concept: Pick your plan tabbed switcher
- "Pick your plan" tabs: Website Growth / Store Growth. They use ARIA tab roles, work with arrow keys, Home and End, and show a visible focus ring. Without JavaScript, both panels are shown one under the other (noscript fallback).
- Each tab shows:
  - the price as two pill options, "Pay monthly $500/month" or "Prepay 90 days $1,000 prepaid / 90 days" (Store: $750 / $1,500). These are display pills, not clickable choices.
  - 6 icon tiles of monthly deliverables. Website: 4 articles, 2 commercial page improvements, 25 keywords, monthly report, up to 5 minor updates, local SEO and 4 GBP posts where eligible. Store: 4 articles, 2 commercial or collection page improvements, up to 10 product optimizations, 50 keywords, monthly report, chat-assisted support.
  - an "Also included" line with the remaining doc2 §04 rows.
  - "Your 90-day journey": a 3-step 01-02-03 progress bar, horizontal on desktop and stacked vertically on phones, with the doc2 Month 1/2/3 text.
- Website panel is light lavender; Store panel is graphite.
- #journey: "The 90-day journey" as three cards joined by a lime-to-peach line on desktop, stacked on mobile. doc2 text unchanged.
- Small print: citation line, "AI search readiness is included; no guaranteed AI mentions.", "No promises of ranking, traffic, leads or orders.", "No mandatory SEO renewal." No savings claims and no invented stats.

## QA (headless Chrome via puppeteer-core)
- 360 / 390 / 1280, with both the Website and Store tabs open: document scrollWidth equals clientWidth. No #growth/#journey element sticks out, and nothing scrolls sideways. One H1.
- Tab click switches panels. ArrowLeft moves focus and selection. No JS errors.
- http://localhost:8765/v2/option-2-seo-3/ returns 200.
- thumb.png (1280 full page), thumb-mobile.png (390 full page), both with the default Website tab.
