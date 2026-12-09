# Stoccy: frontend prototype

A clickable, throwaway mock of the browser UI described in [../.ai/plan.md](../.ai/plan.md). It has no backend, no build step and no dependencies.

**Run it:** open `index.html` in a browser. You can also serve the folder (`npx serve .mock`) and open it on a phone or tablet.

## What's in it

| Section | Shows |
|---|---|
| Home | Portfolio value and today's chart, league position, today's movers, the news feed with "why did this move?", a market-mood meter and a daily challenge |
| Market | All 20 companies with sector filters, search, sorting and today's sparklines. Tap a company to open its drawer: chart (today / 5 days / season) with news markers, personality meters, market value, holdings, buy/sell, and company news |
| Portfolio | Stats, season value chart, allocation by sector (diversification nudge), holdings, trade history |
| Leagues | Season progress, invite code, leaderboard ranked by % return, past seasons, achievements |
| Learn | The 7 Market Academy lessons with a one-question quiz each, and a searchable glossary |

Other things you can try:

- **Two separate portfolios.** Use the *My Portfolio / League* switch. Trades go into whichever one is selected; the drawer also has a "Trading in" picker.
- **A live market.** One simulated 30-minute price update happens every 12 seconds. Random breaking news sometimes arrives and moves specific companies.
- **Learning on demand.** Any dotted word opens a plain-English explanation.
- **Game layer.** Trades, lessons and challenges award XP and unlock achievements.
- **Responsive.** Wide screens get a sidebar; below 900px it switches to a bottom tab bar.

## Not real

- **Prices.** They are a seeded random walk plus scripted news shocks (`SCRIPTED_EVENTS` in `data.js`), built so the screens have something to show. This is **not** the market model from the game design spec.
- **Other players.** League rivals' returns are made up.
- **State.** Nothing is saved; refreshing resets it.
- **Unbuilt features.** Join/create league and the profile button only show a toast.

## Files

- `index.html`: the app shell (sidebar, top bar, mobile tab bar, overlay containers)
- `styles.css`: the theme and responsive layout
- `data.js`: companies, sectors, news events, glossary, lessons and league players
- `app.js`: the simulation, portfolio maths, views and event handling
