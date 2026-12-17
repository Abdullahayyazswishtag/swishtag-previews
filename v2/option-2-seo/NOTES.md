# v2 / option-2-seo — option-2 with a simpler SEO / growth section

Copy of v2/option-2 (created 2026-12-15 ~8:48 PM PKT). option-2 itself is untouched.

Changed only: #growth (doc2 §04), #journey (doc2 §05), plus CSS appended for the new components. Every other section is byte-identical to option-2 (checked by stripping these two sections and the added CSS block and comparing).

## Growth programs (#growth)
- Centred heading and doc2 intro: "Turn your new website into a growth channel. Our 90-day programs focus on relevant buyer searches, useful content and measurable inquiry or sales opportunities."
- Two cards side by side (stacked on mobile), no table and no sideways swipe: Website Growth (light glass card) and Store Growth (graphite card).
  - Each card has a price box: "Pay monthly $500/month or Prepay 90 days $1,000 prepaid / 90 days" (Store: $750 / $1,500).
  - "What you get each month": short icon list. Website: 4 buyer-focused articles, 2 commercial page improvements, 25 keywords monitored, monthly report, up to 5 minor updates, chat-assisted support, local SEO and 4 Google Business Profile posts where eligible. Store: 4 buyer-focused articles, 2 commercial or collection page improvements, up to 10 existing product optimizations, 50 keywords monitored, monthly report, up to 5 minor updates, chat-assisted support, local SEO/GBP posts (Store includes the "same core activities").
  - Collapsible "See everything included" (native <details>, keyboard accessible) with the doc2 table rows verbatim.
- Dark "What you get in 90 days" strip with doc2 quarterly totals: 12 buyer-focused articles, 6 commercial page improvements, 3 monthly reports, 30 product optimizations (up to, with Store Growth, limited to available products).
- Small print: citations line, "AI search readiness is included; no guaranteed AI mentions.", "No promises of ranking, traffic, leads or orders.", "No mandatory SEO renewal." No savings claims.

## 90-day journey (#journey)
- Three step cards 01/02/03 labelled Month 1/2/3, joined by a lime-to-peach line on desktop and stacked on mobile. doc2 text unchanged.

## QA (headless Chrome)
- 360 / 390 / 1280: document scrollWidth equals clientWidth, no element in #growth/#journey sticks out, no horizontal scroll.
- Console: no JS errors. The only 404 is /favicon.ico, which option-2 also requests.
- "See everything included" opened: still no overflow at 360 or 1280.
- thumb.png (1280 full page), thumb-mobile.png (390 full page).
