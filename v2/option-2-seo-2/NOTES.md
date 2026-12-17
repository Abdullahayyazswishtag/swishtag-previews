# v2 / option-2-seo-2: option-2 with a Question & answer SEO / growth section

Copy of v2/option-2 (cp -r, 2026-12-15 ~8:57 PM PKT). option-2 and option-2-seo are untouched.

Changed only: #growth (doc2 §04), #journey (doc2 §05), plus a CSS block appended before </style>. Everything else is byte-identical to option-2 (checked by stripping these two sections and the added CSS and comparing).

## Concept: Question & answer
Plain-language Q&A cards. Each card has a big pastel icon tile and the question on the left (stacked above on phones), and the answer on the right. No tables and no sideways swipe.
- "What is it?": "An optional 90-day program. It focuses on relevant buyer searches, useful content and measurable inquiry or sales opportunities." Then: two programs, Website Growth and Store Growth.
- "What do you do each month?": two icon lists. Website Growth is a light mint card; Store Growth is a graphite card. Every doc2 §04 table row is covered, in shorter plain words.
- "What does it cost?": two price boxes. Website Growth $500/month or $1,000 prepaid / 90 days; Store Growth $750/month or $1,500 prepaid / 90 days. Note: "Pay monthly, or prepay for 90 days. No mandatory SEO renewal."
- "What will I get in 90 days?": three dark tiles with big lime numbers: 12 buyer-focused articles, 6 commercial page improvements, 3 monthly reports. Below them: "Store Growth adds up to 30 product optimizations, limited to available products."
- #journey: a fifth Q&A card, "What happens month by month?", with Month 1/2/3 rows using the doc2 text unchanged.
- Small print: citation line, "AI search readiness is included; no guaranteed AI mentions.", "No promises of ranking, traffic, leads or orders.", "No mandatory SEO renewal." No savings claims and no invented stats.

## QA (headless Chrome via puppeteer-core)
- 360 / 390 / 1280: document scrollWidth equals clientWidth. No #growth/#journey element sticks out, and nothing scrolls sideways. One H1.
- Console: no JS errors. The only 404 is /favicon.ico, which option-2 also requests.
- http://localhost:8765/v2/option-2-seo-2/ returns 200.
- thumb.png (1280 full page), thumb-mobile.png (390 full page).
