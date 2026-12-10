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
- Dotted words are glossary terms. Tapping one opens a bottom sheet with the definition. Tapping a 📰 marker on the PixelForge chart opens that news story. Both use the native HTML `popover` attribute, so there's still no JavaScript.
- On news stories, "Why did this move prices?" opens and closes using a native `<details>` element.
- `styles.css` holds the whole look. Colours are CSS variables at the top of the file.

## Touch / iPad

The game will mostly be played on iPads, so the mockup is designed for touch first:

- Tap targets are at least 44px: nav, buttons, filter chips, segment controls, table rows and the quantity stepper.
- Nothing depends on hover. Hover effects only apply on devices with a real pointer (`@media (hover: hover)`), and every tappable item has a pressed state.
- On iPad landscape (about 1180px wide) you get the sidebar layout. On iPad portrait (about 820px) and on phones you get a bottom tab bar.
- When the company page is a single column, a sticky Buy/Sell bar keeps trading within thumb reach.
- Search inputs use a 16px font so iOS doesn't zoom in. Taps have no double-tap delay. The sector filter chips scroll sideways rather than wrapping.

## Viewing on a real iPad

Serve the folder from your computer and open it over Wi-Fi:

1. From the repo root, run `npx serve .mock`. This needs Node.js installed.
2. Find the **Network** address it prints, for example `http://192.168.1.20:3000`.
3. Make sure the iPad is on the same Wi-Fi, then open that address in Safari.

If the iPad can't connect, check whether Windows Firewall has blocked Node. If it asks, allow access on private networks.
