# Stock Market Game — Project Brief & Development Plan

## 1. Project overview

I want to develop a multiplayer, browser-based stock market simulation game aimed initially at my 11-year-old son.

The game should teach children how the stock market works through playing, experimenting and making investment decisions.

It should be genuinely enjoyable from the outset. Education should be incorporated naturally rather than making the experience feel like schoolwork.

The game will use fictional companies and a simulated stock market. Players will start with virtual money, buy and sell shares, follow company news and compete against friends.

Ultimately, I'd like this to become a private multiplayer game that my son can play with his friends.

This is a software development project. I am a software engineer and intend to build it myself with AI's assistance.

## 2. Core design decisions

These decisions have already been made:

| Area | Decision |
|---|---|
| Target audience | Initially children around 11 years old |
| Market | Completely fictional |
| Companies | 20 fictional companies |
| Trading | Hybrid: prices move throughout the day, with scheduled events |
| Game modes | Persistent portfolios AND competitive seasons |
| Visual style | Modern trading platform with game personality |
| Multiplayer | Multiple users, private leagues and friends |
| Starting capital | $10,000 |
| Competition duration | Initially 14-day seasons |
| Real money | None; entirely virtual currency |
| Platform | Browser-based, responsive for desktop, tablet and mobile; touch-first, primarily played on iPads |
| Trading costs | Flat broker fee per trade from the first release |
| Benchmark | A market index ("Stoccy 20") that players can compare themselves against |

## 3. Design philosophy

There are several important principles:

1. **Fun comes first.** The game must be enjoyable even if the player has no particular interest in learning about finance.
2. **Don't overwhelm players.** Introduce financial concepts gradually.
3. **Immediate engagement.** A new player should be able to start trading within a couple of minutes.
4. **A living market.** The market continues to evolve when players are offline.
5. **Social competition.** Playing with friends should be a major attraction.
6. **Learning on demand.** Players should be able to click unfamiliar financial terms and get simple explanations.
7. **Fairness.** All players experience the same market, share prices and news events.
8. **No requirement to constantly monitor the game.** Players should be able to check in a couple of times per day.

## 4. The fictional companies

The market will contain 20 companies across five industries.

The names below are working names.

### Entertainment and comics
- PanelPop Comics — comic book publisher
- ToonWorks — animation studio
- MovieMax — cinema chain
- HeroCollect — collectible toys

### Gaming and technology
- PixelForge — video game developer
- ArenaX — esports company
- RoboCore — robotics
- CloudNine — cloud technology

### Sport and lifestyle
- Five-a-Side — futsal equipment
- KickPro — sportswear and football equipment
- PetPlanet — pet supplies
- RocketFuel — energy drinks

### Retail and food
- BurgerBlast — fast food
- MegaMart — supermarkets
- SweetTooth — confectionery
- SpeedyShip — logistics and delivery

### Industry and infrastructure
- GreenGrid — renewable energy
- SkyHigh — airlines
- BuildIt — construction
- AquaWorld — leisure and entertainment

Companies should have distinctive personalities and financial characteristics.

For example:
- MegaMart: relatively stable, modest growth.
- PixelForge: high growth, but unpredictable.
- Five-a-Side: seasonal demand.
- GreenGrid: sensitive to government policy.
- SkyHigh: vulnerable to fuel prices and economic conditions.

Each company should have a name, ticker, logo, description, share price, financial characteristics and its own news events.

## 5. Game modes

### A. Persistent portfolio

Each player has a personal portfolio.

- Starts with $10,000.
- Never resets automatically (but see "Fresh start" below).
- Players buy and sell shares.
- Portfolio value changes as share prices move.
- Transaction history is maintained.
- Dividends can eventually be introduced.
- Performance is tracked over time.

#### Keeping players in the game after a bad run

A player who loses most of their money must always have a way back. Otherwise they stop playing.

- **Weekly pocket money.** Every player receives a fixed amount of fresh cash each week, provisionally $250. It means nobody stays broke, it rewards coming back each week without needing daily check-ins, and it teaches regular investing.
- **Fair performance measure.** Because pocket money adds cash over time, personal performance is measured on what the player did with the money they received, not on total value. Otherwise long-standing players would look like the best investors.
- **Fresh start.** As a last resort, a player can reset their personal portfolio to $10,000, at most once a month. The old run stays in their history ("Portfolio #1: −72%"). They keep XP and achievements and earn a "Comeback" badge. The monthly limit stops players making reckless bets on the assumption that they can simply reset.
- **No automatic rescue cash.** The game never tops players up when they get low. That would reward losing.
- **Things to do without money.** XP, lessons, achievements and daily challenges keep a low-cash player engaged. A possible prediction mini-game ("Will PIXL be up or down tomorrow?") would earn XP without needing cash.

League portfolios do not get pocket money or fresh starts. The 14-day season is their reset.

### B. Competitive seasons

Players can participate in private leagues.

- Each season initially lasts 14 days.
- Everyone starts with $10,000.
- Everyone experiences the same market.
- Each player has a separate competition portfolio.
- Performance is measured by percentage return, after fees.
- Leaderboards show rankings.
- The market index appears on every leaderboard as a computer-controlled benchmark ("Did you beat the market?").
- Completed seasons are retained in player history.

Persistent portfolios and competition portfolios must be separate.

Multiple leagues should be able to operate simultaneously.

## 6. Market simulation

This is a critical part of the project.

I do not want share prices to simply move randomly. There should be an underlying economic model.

Share prices should be influenced by three factors:

1. Company performance — sales, profits, growth and financial health.
2. Market sentiment — investor enthusiasm, pessimism and expectations.
3. Unexpected events — product launches, scandals, contracts, disasters and other news.

The game should demonstrate that a company's share price does not necessarily reflect whether it is a good or bad company.

### Proposed trading schedule

- Prices update periodically throughout the day.
- Significant news events can trigger additional price movements.
- A major market update happens overnight.
- Players can buy and sell during trading hours.
- The market operates independently of whether players are logged in.

A suggested starting frequency is a price update every 30 minutes during market hours.

The exact market schedule and simulation mechanics still need to be designed.

### Initial trading rules

Keep trading simple:
- Buy shares.
- Sell shares.
- Hold shares.
- No short selling.
- No leverage.
- No complicated order types.
- A flat broker fee on every trade (see below).
- No company bankruptcies for now. Shares can fall a long way but never to zero. This may be revisited later as a rare, well-signposted event.
- A gentle warning when a single company makes up more than half of a portfolio.

### Fees, brokers and funds

**Broker fee.** Every buy and sell costs a flat fee, provisionally $10. The exact amount will be set in playtesting. Fees exist from the first release because:
- Without them, the best strategy with 30-minute price updates is to chase every news spike. That rewards whoever checks the game most often, which goes against design principle 8.
- They make holding a real decision: is this news worth a fee to act on?
- Adding them later would change the rules for existing portfolios and league results.

A flat fee is easier for children to understand than a percentage, and it naturally teaches that very small trades are wasteful. The trade preview always shows the fee and the total. League returns are calculated after fees.

**Broker.** The broker is the explanation for the fee, not a game mechanic: the broker places your trade and charges for doing so. It appears in the glossary, and possibly as a friendly character who explains the fee on a player's first trade. Choosing between brokers with different fees is deferred.

**Market index.** The "Stoccy 20" is a weighted average of all 20 company prices. It is shown on charts and as a computer-controlled entry on league leaderboards. It teaches the most important lesson in investing (most people don't beat the market) and costs little to build.

**Funds (later).** An index fund and sector funds that players can buy, each with a small management fee. They teach diversification, the difference between funds that pick shares and funds that follow the index, and how fees eat into returns. Computer-run fund managers with personalities could later join leagues as opponents.

**Player-run funds (future idea).** A player acts as a fund manager: they launch a fund, other players invest some of their cash, the manager trades it, and takes a fee. This needs a much larger player base than a few small leagues. It also needs safeguards suitable for children:
- Managers can never withdraw investors' money, only the stated fee.
- It must not encourage pressuring friends to invest.
- Its effect on league fairness must be thought through.

## 7. News and events

The market should feel alive.

Examples of possible events:

- A gaming company announces a new game.
- A comic book publisher releases a popular new series.
- A sports company signs a major sponsorship deal.
- A fast-food company experiences supply problems.
- An airline is affected by rising fuel costs.
- A technology company announces disappointing results.
- An economic announcement affects the whole market.

News should be generated from the underlying simulation, not just randomly attached to share-price movements.

Players should be able to understand why their investments have changed.

## 8. Multiplayer

Multiplayer is an important part of the vision, not merely a future enhancement.

Features envisaged:

- Multiple user accounts.
- Private leagues.
- Invitation codes.
- Friends and family groups.
- Shared market and news feed.
- Leaderboards.
- Portfolio comparisons.
- Season results.
- Achievements.

Initially, avoid open chat and unnecessary social networking features.

Because the game is designed for children, privacy and account security are important. Collect minimal personal information and use private invitations.

## 9. Learning and help

The game should not force players through financial tutorials.

Instead, introduce learning progressively.

### Contextual explanations

Financial terms should be clickable wherever they appear.

Examples:
- Share
- Portfolio
- Profit
- Loss
- Dividend
- Volatility
- Market capitalisation
- IPO
- Broker and fee
- Index

Explanations should use straightforward language appropriate for an 11-year-old.

### Market Academy

An optional section with short lessons:

1. What is a share?
2. Why do share prices change?
3. How do I make money?
4. Why do companies pay dividends?
5. Why is diversification important?
6. Why do markets sometimes crash?
7. What makes a company valuable?

### Financial advisor

Each player has a financial advisor: a character who is always there, watching their portfolio and giving advice. It suits this game well. News is generated from the simulation, so the game always knows the real reason a price moved, and the advisor explains facts rather than guessing.

It is built in two layers:

1. **Rule-based advisor (first release).** No AI. The game watches for situations, and the advisor comments with lines written in its own personality. For example:
   - One company makes up more than half the portfolio.
   - The player has paid a lot in fees.
   - Overnight news hit a company they own.
   - They are behind the market index.
   - Cash has been sitting idle for days.

   It is cheap, predictable and safe for children.
2. **AI advisor (later).** A language model receives the player's portfolio, recent news and the simulation's real causes, and turns them into natural explanations. It can also answer follow-up questions such as "Why did my portfolio drop today?". The rule layer still decides *when* the advisor speaks; the AI decides *how* it says it. This replaces the earlier idea of a separate AI-powered explanation feature.

Design rules for both layers:
- **It never tells players what to buy or sell.** It explains, warns and asks questions. Tips would play the game for the player and flatten league competition. A good advisor makes the player think.
- **Tappable questions before free text.** Start with fixed questions ("Why did this move?", "Am I too risky?", "How am I doing vs the market?"), in line with the no-open-chat rule. If free-text questions come later, the AI must stay strictly on the game, with filtering of what goes in and out, and must never collect personal information.
- **It only talks about this game's fictional companies and events,** never real-world financial advice.
- **Running costs** of the AI layer must be considered when choosing the technology in Phase 3.

## 10. Proposed interface

Modern, clean and visually appealing.

Five main navigation sections:

1. Home — portfolio summary, news, market activity and league position.
2. Market — all 20 companies, share prices, charts and trading.
3. Portfolio — holdings, cash, performance and transaction history.
4. Leagues — friends, competitions and leaderboards.
5. Learn — glossary and optional lessons.

The interface should feel like a modern trading platform with some personality and game elements, rather than a children's educational application.

## 11. Proposed first release

The first playable version should include:

- 20 fictional companies.
- Company profiles and visual identities.
- Shared market simulation.
- Periodic share-price movements.
- Buying and selling, with a flat broker fee per trade.
- The "Stoccy 20" market index as a benchmark on charts and leaderboards.
- Individual user accounts.
- Persistent portfolios, with weekly pocket money and a monthly fresh-start option.
- Private multiplayer leagues.
- 14-day competitions.
- News and market events.
- Basic company financials.
- Contextual glossary.
- Rule-based financial advisor.

Features to defer:
- Dividends.
- Advanced financial analysis.
- AI-powered advisor (natural-language explanations and questions).
- IPOs and company takeovers.
- Advanced trading mechanisms.
- More elaborate achievements.
- Choosing between brokers with different fees.
- Index and sector funds that players can buy, and computer-run fund managers.
- Player-run funds (needs a larger player base and child-safety safeguards).

## 12. Development roadmap

Work through the project in this order.

### Phase 1 — Game design specification
- Define the market mechanics.
- Define how share prices are calculated.
- Define company financial characteristics.
- Define news and event generation.
- Define trading rules.
- Define competition scoring.
- Define the market clock.

Deliverable: A complete game design specification.

### Phase 2 — Company design
- Finalise all 20 companies.
- Define their financial personalities.
- Define initial share prices.
- Define company profiles.
- Design logos and visual identities.
- Define possible company-specific events.

Deliverable: A complete fictional market.

### Phase 3 — Technical architecture
- Choose the frontend framework.
- Choose backend technology.
- Design the database.
- Design authentication and user accounts.
- Design the market simulation engine.
- Design scheduled jobs.
- Design multiplayer and league management.

Deliverable: Technical architecture and database schema.

### Phase 4 — Build the market engine
- Implement company performance.
- Implement price movements.
- Implement market sentiment.
- Implement event generation.
- Implement trading.
- Implement market history.
- Implement portfolio valuation.

Deliverable: A functioning simulated stock market.

### Phase 5 — Build the application
- User registration and login.
- Dashboard.
- Market screens.
- Company profiles.
- Trading interface.
- Portfolio.
- News feed.
- Help and glossary.

Deliverable: A playable single-user game.

### Phase 6 — Multiplayer
- Private leagues.
- Invitation system.
- Competition portfolios.
- Leaderboards.
- Season management.
- Player comparisons.

Deliverable: A playable multiplayer game.

### Phase 7 — Testing and refinement
- Test market behaviour.
- Test economic consistency.
- Test trading and portfolio calculations.
- Test simultaneous users.
- Test on desktop, tablet and mobile.
- Playtest with my son.
- Refine based on actual enjoyment and feedback.

Deliverable: First family-and-friends release.

## 13. How I want AI to help

Act as a combination of product designer, game designer, software architect and development partner.

Important working preferences:

- Don't rush into coding before the design is sufficiently clear.
- Challenge design decisions when appropriate.
- Avoid unnecessary complexity.
- Keep the target audience in mind.
- Prioritise a fun, playable experience.
- Break development into manageable stages.
- Maintain project documentation in files.
- Keep documentation current as decisions change.
- Don't create huge, unwieldy documents unnecessarily.
- When implementing, provide complete files rather than disconnected code fragments where practical.
- Keep technical and game-design decisions consistent across conversations.

## 14. Immediate next task

Start by reviewing this project brief and helping me develop the detailed Game Design Specification.

The first subject should be the market simulation mechanics.

Specifically, we need to work out:

1. How a company gets its initial valuation and share price.
2. How company performance affects its share price.
3. How investor sentiment affects prices.
4. How news events influence the market.
5. How individual company events and market-wide events interact.
6. How frequently prices change.
7. How the market behaves over a 14-day season.
8. How to make the simulation interesting without making it completely unpredictable.

Do not start implementing the application yet.

First establish the game rules and document the agreed decisions.