/* Stoccy prototype — mock data. Everything here is fictional and hard-coded. */
window.STOCCY = (() => {
  const SECTORS = {
    ent:      { name: 'Entertainment',     color: '#f472b6', icon: '🎭' },
    tech:     { name: 'Gaming & Tech',     color: '#818cf8', icon: '🕹️' },
    sport:    { name: 'Sport & Lifestyle', color: '#34d399', icon: '🏅' },
    retail:   { name: 'Retail & Food',     color: '#fbbf24', icon: '🛍️' },
    industry: { name: 'Industry',          color: '#60a5fa', icon: '🏭' },
  };

  // vol/drift are per 30-minute price update. beta = how much it follows the whole market.
  // stability/growth/risk are 1–5 "personality" ratings shown to players.
  const C = (t, name, sector, emoji, color, price, shares, vol, drift, beta, stability, growth, risk, tag, about) =>
    ({ t, name, sector, emoji, color, price, shares, vol, drift, beta, stability, growth, risk, tag, about });

  const COMPANIES = [
    C('PNLP', 'PanelPop Comics', 'ent', '📚', '#f43f5e', 24.5, 40, .009, .0005, 1.0, 3, 3, 3, 'Hit-or-miss',
      'Publishes comic books and graphic novels. A hit new series can send sales soaring, while a flop can hurt.'),
    C('TOON', 'ToonWorks', 'ent', '🎬', '#f97316', 38.2, 55, .008, .0004, 1.0, 3, 3, 3, 'Blockbuster hunter',
      'Makes animated films and TV shows. Big releases only come a few times a year, so each one matters.'),
    C('MOVX', 'MovieMax', 'ent', '🍿', '#eab308', 17.8, 80, .007, .0001, 1.2, 3, 2, 3, 'Popcorn & weekends',
      'Runs cinemas. Does well when there are great films out and people have spare money to spend.'),
    C('HERO', 'HeroCollect', 'ent', '🦸', '#a855f7', 12.4, 30, .011, .0006, 1.1, 2, 4, 4, 'Craze chaser',
      'Makes collectible figures and toys. Sales jump when a character becomes popular.'),

    C('PIXL', 'PixelForge', 'tech', '🎮', '#6366f1', 52.0, 60, .016, .0010, 1.4, 1, 5, 5, 'Rollercoaster',
      'Video game developer. A huge hit can make a fortune. Delays and flops can crash the price.'),
    C('ARNX', 'ArenaX', 'tech', '🏆', '#06b6d4', 21.3, 45, .013, .0008, 1.3, 2, 4, 4, 'Young & hungry',
      'Runs esports leagues and teams. Growing fast, but not making much profit yet.'),
    C('ROBO', 'RoboCore', 'tech', '🤖', '#94a3b8', 88.1, 25, .010, .0007, 1.2, 3, 4, 3, 'Future builder',
      'Builds robots for factories and warehouses. Winning or losing a big contract matters a lot.'),
    C('CLD9', 'CloudNine', 'tech', '☁️', '#38bdf8', 64.7, 70, .009, .0008, 1.2, 3, 4, 3, 'Quiet giant',
      'Rents out computer power over the internet. Lots of steady customers who pay every month.'),

    C('FIVE', 'Five-a-Side', 'sport', '⚽', '#22c55e', 9.6, 20, .010, .0003, 0.9, 3, 3, 3, 'Seasonal',
      'Makes futsal balls, nets and kit. Sales rise and fall with the sports season.'),
    C('KICK', 'KickPro', 'sport', '👟', '#10b981', 31.4, 65, .007, .0004, 1.0, 4, 3, 2, 'Big brand',
      'Sportswear and football boots. Sponsorship deals with star players boost its image.'),
    C('PETS', 'PetPlanet', 'sport', '🐶', '#f59e0b', 27.9, 50, .005, .0004, 0.7, 4, 3, 2, 'Loyal customers',
      'Pet food and toys. People keep buying for their pets even when money is tight.'),
    C('RCKT', 'RocketFuel', 'sport', '⚡', '#ef4444', 14.2, 35, .014, .0005, 1.3, 2, 4, 5, 'Trendy',
      'Energy drinks. Fashionable today, but trends can change fast.'),

    C('BRGR', 'BurgerBlast', 'retail', '🍔', '#fb923c', 19.7, 90, .007, .0002, 0.9, 3, 2, 3, 'Fast & busy',
      'Fast-food restaurants everywhere. Sensitive to food prices and supply problems.'),
    C('MEGA', 'MegaMart', 'retail', '🛒', '#0ea5e9', 45.3, 120, .004, .0003, 0.6, 5, 2, 1, 'Steady Eddie',
      'Supermarkets. Everyone needs groceries, so sales are steady and the share price rarely jumps around.'),
    C('SWET', 'SweetTooth', 'retail', '🍭', '#ec4899', 11.8, 40, .006, .0002, 0.8, 4, 2, 2, 'Sugar rush',
      'Sweets and chocolate. Costs go up when sugar and cocoa prices rise.'),
    C('SHIP', 'SpeedyShip', 'retail', '📦', '#8b5cf6', 33.6, 55, .008, .0005, 1.1, 3, 3, 3, 'Always moving',
      'Delivers parcels for online shops. Busy when people shop online, but needs lots of drivers and vans.'),

    C('GRID', 'GreenGrid', 'industry', '🌱', '#84cc16', 26.4, 75, .010, .0006, 1.0, 2, 4, 4, 'Policy-powered',
      'Solar and wind power. Government decisions can help or hurt it a lot.'),
    C('SKYH', 'SkyHigh', 'industry', '✈️', '#3b82f6', 22.9, 85, .011, .0001, 1.5, 2, 2, 4, 'Fuel-sensitive',
      'An airline. Fuel is a huge cost, and fewer people fly when money is tight.'),
    C('BILD', 'BuildIt', 'industry', '🏗️', '#d97706', 40.1, 60, .007, .0003, 1.2, 3, 3, 3, 'Boom & bust',
      'Builds homes, schools and bridges. Does well when the economy is growing.'),
    C('AQUA', 'AquaWorld', 'industry', '🌊', '#14b8a6', 18.5, 35, .008, .0003, 1.1, 3, 3, 3, 'Sunny-day stock',
      'Water parks and aquariums. Busy in holidays and good weather.'),
  ];

  // Scripted history: news that already happened this season. impacts are log-returns applied on that update.
  const SCRIPTED_EVENTS = [
    { day: 1, slot: 3,  impacts: { PIXL: .09 }, headline: "PixelForge reveals trailer for 'Dragon Drift', and fans go wild",
      why: 'Investors expect lots of sales when the game launches, so they are willing to pay more for each share now.' },
    { day: 2, slot: 10, impacts: { ALL: -.025 }, headline: 'Interest rates rise a little, and investors get cautious',
      why: 'When borrowing costs more, companies grow more slowly. Most share prices dipped together. That is a market-wide event.' },
    { day: 3, slot: 0,  impacts: { SKYH: -.07 }, headline: 'Fuel prices jump 15% overnight',
      why: 'Fuel is one of the biggest costs for an airline. Higher costs mean lower profit, so the shares became less attractive.' },
    { day: 3, slot: 6,  impacts: { FIVE: .06, KICK: .02 }, headline: 'National futsal cup announced and schools rush to sign up',
      why: 'More teams means more balls, nets and kit to sell. Five-a-Side benefits most, and KickPro a little.' },
    { day: 4, slot: 12, impacts: { BRGR: -.08 }, headline: 'BurgerBlast runs out of buns at 200 restaurants',
      why: 'Fewer burgers sold means less money coming in. Investors also worry it might happen again.' },
    { day: 5, slot: 4,  impacts: { GRID: .10 }, headline: 'Government announces a big new solar power subsidy',
      why: 'A subsidy is money from the government. It makes GreenGrid\'s projects more profitable.' },
    { day: 5, slot: 14, impacts: { MEGA: .015 }, headline: "MegaMart sales up 3%. 'Boring but solid', says analyst",
      why: 'Small, steady growth. MegaMart rarely makes headlines, which is part of why its price is so stable.' },
    { day: 6, slot: 2,  impacts: { ARNX: .07, KICK: .015 }, headline: 'ArenaX signs a sponsorship deal with KickPro',
      why: 'ArenaX gets a big new source of money. KickPro gets its brand in front of millions of esports fans.' },
    { day: 6, slot: 9,  impacts: { PIXL: -.12 }, headline: "Uh-oh: 'Dragon Drift' delayed until next year 😬",
      why: 'The sales investors were counting on are now further away. Remember the trailer jump on Day 1? Much of it just disappeared.' },
    { day: 7, slot: 0,  impacts: { ALL: .02 }, headline: 'Economy grows faster than expected',
      why: 'When people have more money, companies sell more. Most shares rose, especially ones that follow the economy closely.' },
    { day: 7, slot: 8,  impacts: { RCKT: .08 }, headline: 'RocketFuel energy drink goes viral on a video app',
      why: 'Lots of free publicity could mean big sales. But viral trends can fade, so it is a risky jump.' },
    { day: 8, slot: 5,  impacts: { PNLP: .06, HERO: .04 }, headline: "PanelPop's new 'Moon Knights' series sells out and HeroCollect lands the toy licence",
      why: 'One hit helped two companies: PanelPop sells the comics, and HeroCollect sells the figures.' },
    { day: 8, slot: 13, impacts: { SHIP: -.05 }, headline: 'SpeedyShip delivery drivers go on strike',
      why: 'Without drivers, parcels do not move and customers may switch to other delivery companies.' },
    { day: 9, slot: 3,  impacts: { CLD9: .05 }, headline: 'CloudNine wins a 5-year contract with MegaMart',
      why: 'A long contract means years of guaranteed income. Investors love predictable money.' },
    { day: 9, slot: 7,  impacts: { SWET: -.04 }, headline: 'Sugar prices rise, so sweets cost more to make',
      why: 'If SweetTooth raises prices, people may buy fewer sweets. If it does not, it makes less profit on each one.' },
  ];

  // Pool of events that can fire live while the prototype is open.
  const LIVE_EVENTS = [
    { impacts: { ROBO: .06 }, headline: 'RoboCore robots chosen for a giant new warehouse', why: 'A big order means a big boost to sales over the next year.' },
    { impacts: { AQUA: .05 }, headline: 'Heatwave forecast for the weekend 🌞', why: 'Hot weather sends families to water parks. AquaWorld expects a busy few days.' },
    { impacts: { MOVX: -.05, TOON: -.03 }, headline: "Summer's biggest animated film is a flop", why: 'Fewer tickets for MovieMax, and ToonWorks made the film, so both are hurt.' },
    { impacts: { PETS: .03 }, headline: 'PetPlanet opens 50 new stores', why: 'More stores can mean more sales, but they cost money to build first.' },
    { impacts: { ALL: -.02 }, headline: 'Market jitters: investors worry about a slowdown', why: 'Nothing changed at most companies, but moods changed. That is called market sentiment.' },
    { impacts: { SKYH: .05 }, headline: 'Fuel prices fall back down', why: 'Lower costs mean SkyHigh keeps more of every ticket it sells.' },
    { impacts: { HERO: -.06 }, headline: 'HeroCollect recalls a toy over a loose part', why: 'Recalls cost money and can damage trust in a brand.' },
    { impacts: { BILD: .04, GRID: .02 }, headline: 'Government announces 10,000 new eco-homes', why: 'BuildIt gets building contracts, and the homes need solar panels from GreenGrid.' },
    { impacts: { RCKT: -.07 }, headline: 'Doctors warn about too many energy drinks', why: 'Bad publicity can scare customers away from a product.' },
    { impacts: { PIXL: .07 }, headline: 'PixelForge mobile game hits 10 million downloads', why: 'A surprise hit. Good news for a company that just had a delay.' },
    { impacts: { BRGR: .04 }, headline: 'BurgerBlast launches a plant-based burger that sells out', why: 'A new product reaching new customers can grow sales.' },
    { impacts: { ARNX: -.05 }, headline: "ArenaX's star team loses in the first round", why: 'Fewer viewers for the rest of the tournament means less advertising money.' },
  ];

  const GLOSSARY = {
    share: { term: 'Share', def: 'A tiny piece of a company. If a company were a pizza cut into 1 million slices, one share is one slice. Own a share and you own a bit of the company.' },
    'stock-market': { term: 'Stock market', def: 'A marketplace where people buy and sell shares. Prices change depending on how many people want to buy or sell.' },
    portfolio: { term: 'Portfolio', def: 'All the shares and cash you own, together. Your portfolio value is what it would all be worth if you sold everything right now.' },
    profit: { term: 'Profit', def: 'Money left over after paying all costs. If you buy a share for $10 and sell it for $13, your profit is $3.' },
    loss: { term: 'Loss', def: 'When you sell something for less than you paid. Buy at $10, sell at $8, and that is a $2 loss.' },
    dividend: { term: 'Dividend', def: 'Some companies share part of their profit with shareholders as regular cash payments. (Coming to Stoccy later!)' },
    volatility: { term: 'Volatility', def: 'How much a price jumps around. A volatile share can shoot up or crash quickly. A low-volatility share moves slowly and calmly.' },
    'market-cap': { term: 'Market value', def: 'Share price × number of shares. It is what the stock market thinks the whole company is worth right now. Also called market capitalisation.' },
    ipo: { term: 'IPO', def: 'Initial Public Offering: the first time a company sells its shares to the public. (Not in Stoccy yet.)' },
    diversification: { term: 'Diversification', def: "Not putting all your eggs in one basket. Owning different kinds of companies means one bad day won't sink your whole portfolio." },
    ticker: { term: 'Ticker', def: 'A short code for a company, like PIXL for PixelForge. Traders use them because they are quicker to type.' },
    sentiment: { term: 'Market mood', def: 'How investors feel overall: excited, nervous or calm. Moods can move prices even when nothing has changed inside a company. Also called sentiment.' },
    return: { term: 'Return', def: 'How much your money grew (or shrank), as a percentage. $10,000 becoming $11,000 is a +10% return. Leagues are ranked by return.' },
    cash: { term: 'Cash', def: 'Money in your account that is not invested in shares yet. You need cash to buy shares.' },
    'avg-cost': { term: 'Average cost', def: 'The average price you paid for each share you own. Compare it with today\'s price to see if you are up or down.' },
    sector: { term: 'Sector', def: 'A group of similar companies, like Retail & Food or Gaming & Tech. Companies in the same sector are often hit by the same news.' },
    bull: { term: 'Bull market', def: 'A time when prices are mostly going up. Bulls charge forwards, horns up! 🐂' },
    bear: { term: 'Bear market', def: 'A time when prices are mostly falling. Bears swipe downwards. 🐻' },
    season: { term: 'Season', def: 'A 14-day competition. Everyone starts with $10,000 in a fresh league portfolio. The highest return wins.' },
    'market-event': { term: 'Market-wide event', def: 'News that affects almost every company at once, like the economy speeding up or slowing down.' },
  };

  const LESSONS = [
    { emoji: '🍕', title: 'What is a share?', mins: 2, body: [
      'Imagine a company is a giant pizza. To raise money, the owners cut it into millions of slices and sell them. Each slice is a <b>share</b>.',
      'Own a share of PetPlanet and you own a (very small!) bit of PetPlanet. If the company grows and becomes more valuable, your slice becomes more valuable too.'],
      quiz: { q: 'If you own 10 shares of MegaMart, what do you own?', options: ['A tiny part of MegaMart', '10 shopping trolleys', 'A MegaMart gift card'], answer: 0 } },
    { emoji: '🎢', title: 'Why do share prices change?', mins: 3, body: [
      'Prices move because of <b>supply and demand</b>. When lots of people want to buy, the price goes up. When lots want to sell, it goes down.',
      'People decide based on how the company is doing (sales, profit), news (a new game, a strike) and their <b>mood</b>. Sometimes everyone gets nervous at once, even if nothing changed.'],
      quiz: { q: "PixelForge announced its big game is delayed. What probably happened to its price?", options: ['It went up', 'It went down', 'Nothing. News never matters'], answer: 1 } },
    { emoji: '💰', title: 'How do I make money?', mins: 2, body: [
      'Buy a share at one price and sell it later at a higher price. The difference is your <b>profit</b>.',
      "Until you sell, your gain is only 'on paper': it can still go up or down. Good investors think about <i>why</i> a price might rise, not just hope."],
      quiz: { q: 'You buy at $20 and sell at $26. What is your profit per share?', options: ['$26', '$6', '$46'], answer: 1 } },
    { emoji: '🎁', title: 'Why do companies pay dividends?', mins: 2, body: [
      'Some grown-up, steady companies make more profit than they need. They share some of it with shareholders as a <b>dividend</b>: cash paid just for owning shares.',
      'Fast-growing companies usually keep their profit to grow even faster instead.'],
      quiz: { q: 'Which company is more likely to pay a dividend?', options: ['MegaMart (steady supermarket)', 'ArenaX (young, growing fast)'], answer: 0 } },
    { emoji: '🧺', title: "Don't put all your eggs in one basket", mins: 3, body: [
      'If all your money is in airlines and fuel prices jump, ouch. If you own airlines, supermarkets <i>and</i> games, one bad piece of news hurts much less.',
      'Spreading your money around is called <b>diversification</b>. It will not make you rich overnight, but it stops one surprise from wrecking everything.'],
      quiz: { q: 'Which portfolio is most diversified?', options: ['All PixelForge', 'PixelForge + ArenaX', 'PixelForge + MegaMart + GreenGrid'], answer: 2 } },
    { emoji: '📉', title: 'Why do markets sometimes crash?', mins: 3, body: [
      'Sometimes lots of investors get scared at the same time and all try to sell. Prices fall fast. That is a <b>crash</b>.',
      'Fear spreads, even to good companies. Patient investors often do well by not panicking.'],
      quiz: { q: 'In a crash, do only bad companies fall?', options: ['Yes, only bad ones', 'No, good ones often fall too'], answer: 1 } },
    { emoji: '💎', title: 'What makes a company valuable?', mins: 3, body: [
      'A valuable company makes money now <i>and</i> is expected to make more in future. Loyal customers, great products and smart managers all help.',
      'But the share price is what people think it is worth. A great company can be overpriced, and a boring one can be a bargain!'],
      quiz: { q: 'Is a great company always a great share to buy?', options: ['Always', 'Not if the price is already too high'], answer: 1 } },
  ];

  const PLAYERS = [
    { name: 'Leo', avatar: '🦊', base: .084, best: 'RCKT' },
    { name: 'Maya', avatar: '🐼', base: .051, best: 'GRID' },
    { name: 'Dad', avatar: '🧔', base: .023, best: 'MEGA' },
    { name: 'Sam', avatar: '🐸', base: -.012, best: 'ARNX' },
    { name: 'Jess', avatar: '🦄', base: -.046, best: 'PIXL' },
  ];

  const PAST_SEASONS = [
    { name: 'Season 2', place: 4, of: 6, ret: .018, winner: 'Maya 🐼', best: 'GRID' },
    { name: 'Season 1', place: 2, of: 5, ret: .062, winner: 'Leo 🦊', best: 'PIXL' },
  ];

  return { SECTORS, COMPANIES, SCRIPTED_EVENTS, LIVE_EVENTS, GLOSSARY, LESSONS, PLAYERS, PAST_SEASONS };
})();
