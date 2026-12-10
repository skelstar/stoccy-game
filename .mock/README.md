# Stoccy: static mockup

Static HTML screens showing how the browser UI from [../.ai/plan.md](../.ai/plan.md) might look. They use plain links between pages and fixed sample data. There is no JavaScript and no working logic.

**View it:** open `index.html` in a browser and click around.

## Pages

| Page | Shows |
|---|---|
| `index.html` | **Home:** portfolio value and today's chart, league position, today's movers, the news feed, market mood, daily challenge |
| `market.html` | **Market:** all 20 companies with sector filters, today's sparkline, price and change |
| `company.html` | **Company:** PixelForge as the example. Season chart with news markers, holdings, personality ratings, news, and the buy/sell panel |
| `portfolio.html` | **Portfolio:** stats, season value chart, allocation by sector, holdings, trade history |
| `leagues.html` | **Leagues:** season progress, invite code, leaderboard by % return, past seasons, achievements |
| `learn.html` | **Learn:** Market Academy lessons and the glossary |
| `lesson.html` | **Lesson:** one example lesson with its quiz in the answered state |

## Notes

- Every company row links to the one example page (`company.html`).
- Buttons that would need logic (filters, Buy/Sell toggle, Join league) are visual only.
- Dotted words are glossary terms. Hover one to see its definition, or click it to jump to that entry in the glossary.
- On news stories, "Why did this move prices?" opens and closes using a native `<details>` element.
- Below 900px wide, the sidebar becomes a bottom tab bar, as it would on a phone.
- `styles.css` holds the whole look. Colours are CSS variables at the top of the file.
