/* Stoccy — clickable frontend prototype. No backend: the market is simulated in the browser. */
(() => {
  'use strict';
  const { SECTORS, COMPANIES, SCRIPTED_EVENTS, LIVE_EVENTS, GLOSSARY, LESSONS, PLAYERS, PAST_SEASONS } = window.STOCCY;

  const $ = (s, el = document) => el.querySelector(s);
  const SLOTS = 17;               // price updates per game day: 9:00, 9:30 … 17:00
  const SEASON_DAYS = 14;
  const START_CASH = 10000;
  const START_INDEX = 8 * SLOTS + 9; // we "arrive" on Day 9 at 13:30
  const TICK_MS = 12000;          // demo speed: one 30-minute update every 12 real seconds
  const NOISE = 0.6;              // scales day-to-day randomness so news-driven moves stand out

  /* ---------------- seeded randomness ---------------- */
  let seed = 20261210;
  const rng = () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  /* ---------------- market simulation ---------------- */
  const byT = Object.fromEntries(COMPANIES.map(c => [c.t, c]));
  const M = { i: 0, hist: {}, news: [] };
  COMPANIES.forEach(c => { M.hist[c.t] = [c.price]; });
  const eventsAt = {};
  SCRIPTED_EVENTS.forEach(e => { const k = (e.day - 1) * SLOTS + e.slot; (eventsAt[k] ||= []).push(e); });
  let newsId = 0;

  function step(extra) {
    const i = M.i + 1;
    const overnight = i % SLOTS === 0;
    const evs = [...(eventsAt[i] || [])];
    if (extra) evs.push(extra);
    const mkt = gauss() * 0.0025 * (overnight ? 2 : 1);
    const all = evs.reduce((s, e) => s + (e.impacts.ALL || 0), 0);
    for (const c of COMPANIES) {
      const h = M.hist[c.t];
      let r = c.drift + NOISE * c.vol * gauss() * (overnight ? 1.8 : 1) + (mkt + all) * c.beta;
      for (const e of evs) r += e.impacts[c.t] || 0;
      h.push(Math.max(0.5, Math.round(h[h.length - 1] * Math.exp(r) * 100) / 100));
    }
    const added = evs.map(e => ({ ...e, id: ++newsId, i }));
    M.news.unshift(...added.reverse());
    M.i = i;
    return added;
  }
  while (M.i < START_INDEX) step();

  const dayOf = i => Math.floor(i / SLOTS) + 1;
  const slotOf = i => i % SLOTS;
  const clock = i => { const s = slotOf(i); return `${9 + Math.floor(s / 2)}:${s % 2 ? '30' : '00'}`; };
  const stamp = i => `Day ${dayOf(i)} · ${clock(i)}`;
  const todayFrom = () => Math.max(0, M.i - slotOf(M.i) - 1); // previous close
  const price = t => M.hist[t][M.i];
  const dayChg = t => price(t) / M.hist[t][todayFrom()] - 1;
  const seasonDay = () => Math.min(SEASON_DAYS, dayOf(M.i));

  /* ---------------- portfolios ---------------- */
  const mkPortfolio = (name, short) => ({ name, short, cash: START_CASH, holdings: {}, tx: [] });
  const P = {
    personal: mkPortfolio('My Portfolio', 'My Portfolio'),
    league: mkPortfolio('Friday Friends · Season 3', 'League: Friday Friends'),
  };

  function trade(p, t, qty, side, i = M.i) {
    const px = M.hist[t][i], total = px * qty;
    if (!(qty > 0)) return { ok: false, msg: 'Choose how many shares' };
    if (side === 'buy') {
      if (total > p.cash + 1e-9) return { ok: false, msg: 'Not enough cash' };
      p.cash -= total;
      const h = (p.holdings[t] ||= { qty: 0, cost: 0 });
      h.qty += qty; h.cost += total;
      p.tx.unshift({ i, t, side, qty, price: px });
    } else {
      const h = p.holdings[t];
      if (!h || h.qty < qty) return { ok: false, msg: "You don't own that many" };
      const avg = h.cost / h.qty;
      h.cost -= avg * qty; h.qty -= qty; p.cash += total;
      if (!h.qty) delete p.holdings[t];
      p.tx.unshift({ i, t, side, qty, price: px, realized: (px - avg) * qty });
    }
    return { ok: true, price: px, total };
  }

  // Seed some history so the screens look lived-in (trades in time order).
  [['PIXL', 30, 2, 'buy'], ['MEGA', 30, 8, 'buy'], ['RCKT', 80, 14, 'buy'], ['PETS', 50, 30, 'buy'],
   ['RCKT', 80, 60, 'sell'], ['GRID', 60, 75, 'buy'], ['PIXL', 10, 110, 'buy'], ['CLD9', 15, 140, 'buy']]
    .forEach(([t, q, i, s]) => trade(P.personal, t, q, s, i));
  [['ARNX', 100, 4, 'buy'], ['FIVE', 200, 10, 'buy'], ['SKYH', 50, 20, 'buy'], ['RCKT', 120, 100, 'buy'],
   ['SKYH', 50, 118, 'sell'], ['KICK', 40, 120, 'buy']]
    .forEach(([t, q, i, s]) => trade(P.league, t, q, s, i));

  const holdingsValue = p => Object.entries(p.holdings).reduce((s, [t, h]) => s + h.qty * price(t), 0);
  const value = p => p.cash + holdingsValue(p);

  function valueSeries(p, from = 0) {
    const txs = [...p.tx].reverse();
    let cash = START_CASH, k = 0; const hold = {}, out = [];
    for (let j = 0; j <= M.i; j++) {
      while (k < txs.length && txs[k].i <= j) {
        const x = txs[k++];
        if (x.side === 'buy') { cash -= x.qty * x.price; hold[x.t] = (hold[x.t] || 0) + x.qty; }
        else { cash += x.qty * x.price; hold[x.t] -= x.qty; }
      }
      if (j >= from) out.push(cash + Object.entries(hold).reduce((s, [t, q]) => s + q * M.hist[t][j], 0));
    }
    return out;
  }

  /* ---------------- league players ---------------- */
  PLAYERS.forEach(pl => {
    const s = [START_CASH]; let noise = 0;
    for (let j = 1; j <= M.i; j++) { noise = noise * 0.97 + gauss() * 0.006; s.push(START_CASH * (1 + pl.base * (j / M.i) + noise * (1 - j / M.i))); }
    pl.series = s;
  });
  const playerRet = pl => pl.series[pl.series.length - 1] / START_CASH - 1;

  function leaderboard() {
    const rows = PLAYERS.map(pl => ({ name: pl.name, avatar: pl.avatar, ret: playerRet(pl), series: pl.series, best: pl.best }));
    rows.push({ name: 'Alex', avatar: '🚀', you: true, ret: value(P.league) / START_CASH - 1, series: valueSeries(P.league), best: bestPick(P.league) });
    return rows.sort((a, b) => b.ret - a.ret);
  }
  function bestPick(p) {
    let best = null, bv = -Infinity;
    for (const [t, h] of Object.entries(p.holdings)) { const g = price(t) / (h.cost / h.qty) - 1; if (g > bv) { bv = g; best = t; } }
    return best;
  }

  /* ---------------- UI state ---------------- */
  const S = {
    tab: 'home', mode: 'personal', xp: 340, sector: 'all', sort: 'change', q: '', glossQ: '',
    drawer: null, openNews: new Set(), lessonsDone: new Set([0, 1]), whyOpened: 3, claimed: false,
    nextTick: Date.now() + TICK_MS, liveUsed: new Set(),
  };
  const LEVELS = ['Rookie', 'Saver', 'Trader', 'Investor', 'Market Whiz', 'Tycoon', 'Legend'];
  const level = () => Math.floor(S.xp / 150) + 1;

  /* ---------------- formatting ---------------- */
  const nf = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = n => (n < 0 ? '−' : '') + '$' + nf.format(Math.abs(n));
  const smoney = n => (n >= 0 ? '+' : '−') + '$' + nf.format(Math.abs(n));
  const pct = n => (n >= 0 ? '+' : '−') + Math.abs(n * 100).toFixed(2) + '%';
  const tone = n => (n > 1e-6 ? 'up' : n < -1e-6 ? 'down' : 'flat');
  const arrow = n => (n >= 0 ? '▲' : '▼');
  const big = n => n >= 1e9 ? '$' + (n / 1e9).toFixed(2) + 'B' : '$' + (n / 1e6).toFixed(0) + 'M';
  const term = (key, label) => `<button class="term" data-term="${key}">${label || GLOSSARY[key].term}</button>`;
  const logo = (c, size = '') => `<span class="logo ${size}" style="--c:${c.color}">${c.emoji}</span>`;

  /* ---------------- charts ---------------- */
  let gid = 0;
  function spark(vals, color, h = 36) {
    if (vals.length < 2) vals = [vals[0], vals[0]];
    const w = 100, min = Math.min(...vals), max = Math.max(...vals), r = max - min || 1;
    const d = vals.map((v, k) => `${k ? 'L' : 'M'}${(k / (vals.length - 1) * w).toFixed(2)} ${(h - 3 - (v - min) / r * (h - 6)).toFixed(2)}`).join('');
    const id = 'sg' + gid++;
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" height="${h}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w} ${h}L0 ${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }

  const CHARTS = {};
  function bigChart(key, vals, from, color, markers = [], baseline) {
    if (vals.length < 2) vals = [vals[0], vals[0]];
    CHARTS[key] = { vals, from };
    const w = 600, h = 220, lo = Math.min(...vals, baseline ?? Infinity), hi = Math.max(...vals, baseline ?? -Infinity), r = hi - lo || 1;
    const X = k => k / (vals.length - 1) * w, Y = v => h - 12 - (v - lo) / r * (h - 32);
    const d = vals.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(2)} ${Y(v).toFixed(2)}`).join('');
    const id = 'bg' + gid++;
    const base = baseline != null ? `<line x1="0" x2="${w}" y1="${Y(baseline)}" y2="${Y(baseline)}" class="baseline" vector-effect="non-scaling-stroke"/>` : '';
    const dots = markers.filter(m => m.k >= 0 && m.k < vals.length).map(m =>
      `<span class="marker ${m.cls}" style="left:${X(m.k) / w * 100}%;top:${Y(vals[m.k]) / h * 100}%" title="${m.title.replace(/"/g, '&quot;')}">📰</span>`).join('');
    return `<div class="chart" data-chart="${key}">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      ${base}<path d="${d}L${w} ${h}L0 ${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
      ${dots}<div class="chart-line"></div><div class="chart-tip"></div>
      <div class="chart-axis"><span>${stamp(from)}</span><span>${stamp(from + vals.length - 1)}</span></div></div>`;
  }
  document.addEventListener('pointermove', e => {
    const el = e.target.closest?.('.chart'); document.querySelectorAll('.chart.hover').forEach(c => c !== el && c.classList.remove('hover'));
    if (!el) return;
    const data = CHARTS[el.dataset.chart]; if (!data) return;
    const rect = el.getBoundingClientRect(), x = Math.min(Math.max(e.clientX - rect.left, 0), rect.width);
    const k = Math.round(x / rect.width * (data.vals.length - 1));
    const px = k / (data.vals.length - 1) * rect.width;
    el.classList.add('hover');
    el.querySelector('.chart-line').style.left = px + 'px';
    const tip = el.querySelector('.chart-tip');
    tip.innerHTML = `<b>${money(data.vals[k])}</b><span>${stamp(data.from + k)}</span>`;
    tip.style.left = Math.min(Math.max(px, 60), rect.width - 60) + 'px';
  });

  /* ---------------- shared bits ---------------- */
  const modeSwitch = () => `<div class="seg mode-seg" role="tablist" aria-label="Which portfolio">
      <button class="${S.mode === 'personal' ? 'on' : ''}" data-mode="personal">💼 My Portfolio</button>
      <button class="${S.mode === 'league' ? 'on' : ''}" data-mode="league">🏆 League</button></div>`;

  function newsItem(n) {
    const chips = Object.entries(n.impacts).map(([t, v]) => {
      const label = t === 'ALL' ? '🌍 Whole market' : `${byT[t].emoji} ${t}`;
      return `<button class="chip ${tone(v)}" ${t === 'ALL' ? 'data-term="market-event"' : `data-company="${t}"`}>${label} ${arrow(v)}${Math.abs(Math.expm1(v) * 100).toFixed(0)}%</button>`;
    }).join('');
    const open = S.openNews.has(n.id);
    return `<article class="news ${n.live ? 'live' : ''}">
      <div class="news-meta"><span>${stamp(n.i)}</span>${n.live ? '<span class="badge-live">BREAKING</span>' : ''}</div>
      <h4>${n.headline}</h4>
      <div class="chips">${chips}</div>
      <button class="why-btn" data-news="${n.id}">${open ? '▾' : '▸'} Why did this move prices?</button>
      ${open ? `<p class="why">💡 ${n.why}</p>` : ''}
    </article>`;
  }

  function moodOf() {
    const avg = COMPANIES.reduce((s, c) => s + dayChg(c.t), 0) / COMPANIES.length;
    const m = avg > .01 ? ['😄', 'Excited'] : avg > .002 ? ['🙂', 'Optimistic'] : avg > -.002 ? ['😐', 'Calm'] : avg > -.01 ? ['😟', 'Worried'] : ['😱', 'Panicky'];
    return { avg, emoji: m[0], label: m[1], pos: Math.max(0, Math.min(100, 50 + avg * 2500)) };
  }

  const sectorsOwned = p => new Set(Object.keys(p.holdings).map(t => byT[t].sector)).size;

  /* ---------------- views ---------------- */
  function viewHome() {
    const p = P[S.mode], v = value(p), series = valueSeries(p, todayFrom());
    const dayAbs = v - series[0], dayPct = dayAbs / series[0], tot = v / START_CASH - 1;
    const movers = [...COMPANIES].sort((a, b) => dayChg(b.t) - dayChg(a.t));
    const lb = leaderboard(), me = lb.findIndex(r => r.you), mood = moodOf();
    const above = lb[me - 1];
    const sec = sectorsOwned(p);
    const hour = 9 + Math.floor(slotOf(M.i) / 2);
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const moverRow = c => `<button class="mover" data-company="${c.t}">${logo(c, 'sm')}<span class="mover-name"><b>${c.t}</b><small>${c.name}</small></span><span class="num ${tone(dayChg(c.t))}">${pct(dayChg(c.t))}</span></button>`;

    return `
    <div class="page-head">
      <div><h1>${greet}, Alex 👋</h1><p class="muted">Season day ${seasonDay()} of ${SEASON_DAYS} · ${M.news.filter(n => dayOf(n.i) === dayOf(M.i)).length} news stories today</p></div>
      ${modeSwitch()}
    </div>
    <div class="grid home">
      <section class="card hero">
        <div class="hero-top">
          <div>
            <div class="label">${S.mode === 'personal' ? 'My Portfolio' : 'League portfolio · Friday Friends'} value</div>
            <div class="hero-value num">${money(v)}</div>
            <div class="hero-sub"><span class="pill ${tone(dayAbs)}">${arrow(dayAbs)} ${smoney(dayAbs)} (${pct(dayPct)}) today</span>
              <span class="muted">Total ${term('return')}: <b class="${tone(tot)}">${pct(tot)}</b></span></div>
          </div>
          <div class="hero-split">
            <div><span class="label">${term('cash')}</span><b class="num">${money(p.cash)}</b></div>
            <div><span class="label">In shares</span><b class="num">${money(holdingsValue(p))}</b></div>
          </div>
        </div>
        ${bigChart('home', series, todayFrom(), dayAbs >= 0 ? 'var(--up)' : 'var(--down)', [], series[0])}
        <div class="hero-actions"><button class="btn primary" data-nav="market">Browse the market</button><button class="btn ghost" data-nav="portfolio">See holdings</button></div>
      </section>

      <section class="card league-card">
        <div class="card-head"><h3>🏆 Friday Friends</h3><button class="link" data-nav="leagues">Leaderboard →</button></div>
        <div class="place"><span class="place-num">${me + 1}<sup>${['st', 'nd', 'rd'][me] || 'th'}</sup></span><span class="muted">of ${lb.length} players</span></div>
        <p class="small">${above ? `You're <b>${((above.ret - lb[me].ret) * 100).toFixed(1)}%</b> behind ${above.avatar} ${above.name}. ${SEASON_DAYS - seasonDay()} days left to catch up!` : "You're top of the league! 🎉 Can you hold on?"}</p>
        <div class="mini-board">${lb.slice(0, 4).map((r, k) => `<div class="mini-row ${r.you ? 'you' : ''}"><span>${k + 1}</span><span>${r.avatar} ${r.name}</span><span class="num ${tone(r.ret)}">${pct(r.ret)}</span></div>`).join('')}</div>
        <div class="season-bar"><div style="width:${seasonDay() / SEASON_DAYS * 100}%"></div></div>
        <div class="small muted">Day ${seasonDay()} of ${SEASON_DAYS}</div>
      </section>

      <section class="card movers-card">
        <div class="card-head"><h3>Today's movers</h3><button class="link" data-nav="market">All 20 →</button></div>
        <div class="movers-cols"><div><div class="label up">▲ Rising</div>${movers.slice(0, 3).map(moverRow).join('')}</div>
        <div><div class="label down">▼ Falling</div>${movers.slice(-3).reverse().map(moverRow).join('')}</div></div>
      </section>

      <section class="card news-card">
        <div class="card-head"><h3>📰 Market news</h3><span class="muted small">Tap a story to see why prices moved</span></div>
        <div class="news-list">${M.news.slice(0, 6).map(newsItem).join('')}</div>
      </section>

      <section class="card mood-card">
        <div class="card-head"><h3>${term('sentiment', 'Market mood')}</h3></div>
        <div class="mood"><span class="mood-emoji">${mood.emoji}</span><div><b>${mood.label}</b><div class="muted small">Average move today ${pct(mood.avg)}</div></div></div>
        <div class="mood-bar"><span style="left:${mood.pos}%"></span></div>
        <div class="mood-ends small muted"><span>${term('bear', '🐻 Bear')}</span><span>${term('bull', 'Bull 🐂')}</span></div>
      </section>

      <section class="card challenge-card">
        <div class="card-head"><h3>🎯 Daily challenge</h3><span class="xp-chip">+50 XP</span></div>
        <p><b>Spread it out:</b> own shares in 3 different ${term('sector', 'sectors')}.</p>
        <div class="progress"><div style="width:${Math.min(sec, 3) / 3 * 100}%"></div></div>
        <div class="row-between small"><span class="muted">${Math.min(sec, 3)} / 3 sectors</span>
          ${S.claimed ? '<span class="up">✓ Claimed</span>' : sec >= 3 ? '<button class="btn tiny primary" data-claim>Claim</button>' : `<span class="muted">Hint: ${term('diversification')}</span>`}</div>
      </section>
    </div>`;
  }

  function marketRows() {
    let list = COMPANIES.filter(c => (S.sector === 'all' || c.sector === S.sector) &&
      (!S.q || (c.name + ' ' + c.t).toLowerCase().includes(S.q.toLowerCase())));
    const sorters = { change: (a, b) => dayChg(b.t) - dayChg(a.t), name: (a, b) => a.name.localeCompare(b.name), price: (a, b) => price(b.t) - price(a.t) };
    list.sort(sorters[S.sort]);
    if (!list.length) return '<div class="empty">No companies match. Try another search.</div>';
    const from = todayFrom();
    return list.map(c => {
      const ch = dayChg(c.t), own = P[S.mode].holdings[c.t];
      return `<button class="mrow" data-company="${c.t}">
        ${logo(c)}
        <span class="mrow-name"><b>${c.name}</b><small><span class="tick">${c.t}</span> · ${SECTORS[c.sector].name}${own ? ` · <span class="owned">You own ${own.qty}</span>` : ''}</small></span>
        <span class="mrow-tag">${c.tag}</span>
        <span class="mrow-spark">${spark(M.hist[c.t].slice(from), ch >= 0 ? 'var(--up)' : 'var(--down)', 34)}</span>
        <span class="mrow-price num">${money(price(c.t))}</span>
        <span class="mrow-ch num pill ${tone(ch)}">${pct(ch)}</span>
      </button>`;
    }).join('');
  }

  function viewMarket() {
    const chip = (k, label) => `<button class="fchip ${S.sector === k ? 'on' : ''}" data-sector="${k}">${label}</button>`;
    return `
    <div class="page-head"><div><h1>Market</h1><p class="muted">20 companies, 5 ${term('sector', 'sectors')}. Prices update every 30 minutes of game time.</p></div>
      <input class="search" id="search" type="search" placeholder="Search companies or ${'tickers'}…" value="${S.q}" aria-label="Search companies"></div>
    <div class="filters">${chip('all', 'All')}${Object.entries(SECTORS).map(([k, s]) => chip(k, `${s.icon} ${s.name}`)).join('')}
      <span class="spacer"></span>
      <label class="sort small muted">Sort <select id="sort">${[['change', 'Biggest movers'], ['name', 'Name'], ['price', 'Price']].map(([k, l]) => `<option value="${k}" ${S.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="card flush"><div class="mhead small muted"><span></span><span>Company</span><span class="mrow-tag">Personality</span><span class="mrow-spark">Today</span><span class="r">Price</span><span class="r">Change</span></div>
    <div id="market-list">${marketRows()}</div></div>`;
  }

  function viewPortfolio() {
    const p = P[S.mode], v = value(p), hv = holdingsValue(p), tot = v - START_CASH;
    const series = valueSeries(p);
    const bySector = {};
    for (const [t, h] of Object.entries(p.holdings)) bySector[byT[t].sector] = (bySector[byT[t].sector] || 0) + h.qty * price(t);
    const rows = Object.entries(p.holdings).sort((a, b) => b[1].qty * price(b[0]) - a[1].qty * price(a[0])).map(([t, h]) => {
      const c = byT[t], val = h.qty * price(t), avg = h.cost / h.qty, g = val - h.cost, gp = g / h.cost;
      return `<button class="hrow" data-company="${t}">${logo(c, 'sm')}<span class="hname"><b>${c.name}</b><small>${t} · ${h.qty} shares</small></span>
        <span class="num r hide-sm">${money(avg)}</span><span class="num r hide-sm">${money(price(t))}</span><span class="num r"><b>${money(val)}</b></span>
        <span class="num r ${tone(g)}">${smoney(g)}<small>${pct(gp)}</small></span></button>`;
    }).join('') || '<div class="empty">No shares yet. Head to the Market to buy your first ones!</div>';
    const tx = p.tx.slice(0, 12).map(x => `<div class="txrow"><span class="txside ${x.side}">${x.side === 'buy' ? 'BUY' : 'SELL'}</span>
      <span>${byT[x.t].emoji} <b>${x.qty} × ${x.t}</b> @ ${money(x.price)}</span>
      <span class="muted small">${stamp(x.i)}</span>
      <span class="num r ${x.realized != null ? tone(x.realized) : 'muted'}">${x.realized != null ? smoney(x.realized) : money(-x.qty * x.price)}</span></div>`).join('');

    return `
    <div class="page-head"><div><h1>${S.mode === 'personal' ? 'My Portfolio' : 'League Portfolio'}</h1>
      <p class="muted">${S.mode === 'personal' ? 'Your forever portfolio. It never resets.' : `Separate from your own portfolio. Started with ${money(START_CASH)} on Day 1 of Season 3.`}</p></div>${modeSwitch()}</div>
    <div class="stats">
      <div class="card stat"><span class="label">Total value</span><b class="num">${money(v)}</b></div>
      <div class="card stat"><span class="label">${term('cash')}</span><b class="num">${money(p.cash)}</b></div>
      <div class="card stat"><span class="label">Invested in ${term('share', 'shares')}</span><b class="num">${money(hv)}</b></div>
      <div class="card stat"><span class="label">${term('profit', 'Profit')} / ${term('loss', 'loss')} since start</span><b class="num ${tone(tot)}">${smoney(tot)} <small>${pct(tot / START_CASH)}</small></b></div>
    </div>
    <div class="grid two">
      <section class="card"><div class="card-head"><h3>Value this season</h3><span class="muted small">Dashed line = $10,000 start</span></div>
        ${bigChart('pf', series, 0, tot >= 0 ? 'var(--up)' : 'var(--down)', [], START_CASH)}</section>
      <section class="card"><div class="card-head"><h3>Where your money is</h3>${term('diversification', 'Why it matters')}</div>
        <div class="alloc">${Object.entries(bySector).map(([k, val]) => `<span style="flex:${val};background:${SECTORS[k].color}" title="${SECTORS[k].name}"></span>`).join('')}<span style="flex:${p.cash};background:var(--line)" title="Cash"></span></div>
        <div class="alloc-legend">${Object.entries(bySector).sort((a, b) => b[1] - a[1]).map(([k, val]) => `<div><i style="background:${SECTORS[k].color}"></i>${SECTORS[k].icon} ${SECTORS[k].name}<span class="num">${(val / v * 100).toFixed(0)}%</span></div>`).join('')}
          <div><i style="background:var(--line)"></i>💵 Cash<span class="num">${(p.cash / v * 100).toFixed(0)}%</span></div></div>
        <p class="tip">${sectorsOwned(p) >= 3 ? '👍 Nicely spread across ' + sectorsOwned(p) + ' sectors.' : '💡 Most of your money is in just ' + sectorsOwned(p) + ' sector(s). One piece of bad news could hit it all at once.'}</p>
      </section>
    </div>
    <section class="card flush"><div class="card-head pad"><h3>Holdings</h3><span class="muted small">Tap one to trade</span></div>
      <div class="hhead small muted"><span></span><span>Company</span><span class="r hide-sm">${term('avg-cost', 'Avg cost')}</span><span class="r hide-sm">Price</span><span class="r">Value</span><span class="r">Gain</span></div>
      ${rows}</section>
    <section class="card"><div class="card-head"><h3>History</h3></div><div class="txlist">${tx || '<div class="empty">No trades yet.</div>'}</div></section>`;
  }

  function viewLeagues() {
    const lb = leaderboard();
    const medal = k => ['🥇', '🥈', '🥉'][k] || k + 1;
    const ach = [
      ['🐣', 'First Trade', 'Buy your first share', P.personal.tx.length > 0],
      ['🧺', 'Diversifier', 'Own 3+ sectors', sectorsOwned(P.personal) >= 3 || sectorsOwned(P.league) >= 3],
      ['📰', 'News Hound', 'Read why 5 stories moved prices', S.whyOpened >= 5],
      ['🎓', 'Scholar', 'Finish 3 Academy lessons', S.lessonsDone.size >= 3],
      ['🥉', 'Podium', 'Finish a season in the top 3', true],
      ['💎', 'Diamond Hands', 'Hold a share for 7 days', true],
      ['🚀', 'To The Moon', 'One holding up 25%+', false],
      ['👑', 'Champion', 'Win a season', false],
    ];
    return `
    <div class="page-head"><div><h1>Leagues</h1><p class="muted">Private leagues with friends and family. Everyone trades the same market.</p></div>
      <div class="row gap"><button class="btn ghost" data-toast="🔑 Join with an invite code (not built yet)">Join with code</button><button class="btn primary" data-toast="✨ Create a league (not built yet)">+ New league</button></div></div>
    <div class="grid two">
      <section class="card league-hero">
        <div class="row-between"><div><div class="label">Season 3 · 14-day ${term('season')}</div><h2>🏆 Friday Friends</h2></div>
          <div class="invite"><span class="label">Invite code</span><button class="code" data-copy="PIGGY-42">PIGGY-42 📋</button></div></div>
        <div class="season-bar big"><div style="width:${seasonDay() / SEASON_DAYS * 100}%"></div></div>
        <div class="row-between small muted"><span>Day ${seasonDay()} of ${SEASON_DAYS}</span><span>Ends in ${SEASON_DAYS - seasonDay()} days</span></div>
        <p class="small">Ranked by ${term('return', '% return')}, so it's about smart picks, not who has more money. Everyone started with ${money(START_CASH)}.</p>
        <div class="board">${lb.map((r, k) => `<div class="brow ${r.you ? 'you' : ''}">
          <span class="rank">${medal(k)}</span><span class="avatar">${r.avatar}</span>
          <span class="bname"><b>${r.name}${r.you ? ' (you)' : ''}</b><small>Best pick: ${r.best ? byT[r.best].emoji + ' ' + r.best : '—'}</small></span>
          <span class="bspark">${spark(r.series, r.ret >= 0 ? 'var(--up)' : 'var(--down)', 28)}</span>
          <span class="num r ${tone(r.ret)}"><b>${pct(r.ret)}</b></span></div>`).join('')}</div>
        <button class="btn ghost full" data-mode="league" data-nav="portfolio">View my league portfolio →</button>
      </section>
      <div class="stack">
        <section class="card"><div class="card-head"><h3>Past seasons</h3></div>
          ${PAST_SEASONS.map(s => `<div class="past"><span class="medal">${['🥇', '🥈', '🥉'][s.place - 1] || '🎖️'}</span><div><b>${s.name}</b><div class="small muted">${s.place}${['st', 'nd', 'rd'][s.place - 1] || 'th'} of ${s.of} · winner ${s.winner}</div></div><span class="num ${tone(s.ret)}">${pct(s.ret)}</span></div>`).join('')}</section>
        <section class="card"><div class="card-head"><h3>Achievements</h3><span class="muted small">${ach.filter(a => a[3]).length}/${ach.length}</span></div>
          <div class="ach">${ach.map(([e, n, d, ok]) => `<div class="badge ${ok ? 'got' : ''}" title="${d}"><span>${e}</span><b>${n}</b><small>${d}</small></div>`).join('')}</div></section>
        <section class="card"><div class="card-head"><h3>Other leagues</h3></div>
          <div class="past"><span class="medal">👨‍👩‍👧</span><div><b>Kelly Family Cup</b><div class="small muted">Starts in 2 days · 4 players</div></div><button class="btn tiny ghost" data-toast="You'll get a reminder when it starts">Remind me</button></div></section>
      </div>
    </div>`;
  }

  function viewLearn() {
    const q = S.glossQ.toLowerCase();
    const terms = Object.entries(GLOSSARY).filter(([, g]) => !q || (g.term + g.def).toLowerCase().includes(q)).sort((a, b) => a[1].term.localeCompare(b[1].term));
    return `
    <div class="page-head"><div><h1>Learn</h1><p class="muted">Optional bite-sized lessons. Tap any <span class="term-demo">dotted word</span> in the game for a quick explanation.</p></div></div>
    <section class="card academy"><div class="card-head"><h3>🎓 Market Academy</h3><span class="muted small">${S.lessonsDone.size} of ${LESSONS.length} done</span></div>
      <div class="progress"><div style="width:${S.lessonsDone.size / LESSONS.length * 100}%"></div></div>
      <div class="lessons">${LESSONS.map((l, k) => `<button class="lesson ${S.lessonsDone.has(k) ? 'done' : ''}" data-lesson="${k}">
        <span class="lesson-emoji">${l.emoji}</span><span class="lesson-n">Lesson ${k + 1}</span><b>${l.title}</b>
        <small>${S.lessonsDone.has(k) ? '✓ Completed' : `${l.mins} min · +50 XP`}</small></button>`).join('')}</div></section>
    <section class="card"><div class="card-head"><h3>📖 Glossary</h3><input class="search sm" id="gloss" type="search" placeholder="Search terms…" value="${S.glossQ}" aria-label="Search glossary"></div>
      <div class="gloss" id="gloss-list">${terms.map(([, g]) => `<div class="gterm"><b>${g.term}</b><p>${g.def}</p></div>`).join('') || '<div class="empty">No matching terms.</div>'}</div></section>`;
  }

  const VIEWS = { home: viewHome, market: viewMarket, portfolio: viewPortfolio, leagues: viewLeagues, learn: viewLearn };

  /* ---------------- company drawer ---------------- */
  function openCompany(t) {
    S.drawer = { t, range: 'today', side: 'buy', qty: 1 };
    $('#drawer').innerHTML = `<div id="drawer-top"></div><div class="trade card" id="trade"></div><div id="drawer-bottom"></div>`;
    renderDrawer(true);
    openLayer('#drawer');
  }

  function renderDrawer(full) {
    const d = S.drawer; if (!d) return;
    const c = byT[d.t], ch = dayChg(c.t), p = P[S.mode], own = p.holdings[c.t];
    const from = d.range === 'today' ? todayFrom() : d.range === '5d' ? Math.max(0, M.i - 5 * SLOTS) : 0;
    const vals = M.hist[c.t].slice(from, M.i + 1);
    const rangeCh = vals[vals.length - 1] / vals[0] - 1;
    const news = M.news.filter(n => n.impacts[c.t] || n.impacts.ALL);
    const markers = news.filter(n => n.i >= from).map(n => ({ k: n.i - from, title: n.headline, cls: tone(n.impacts[c.t] || n.impacts.ALL) }));
    const meter = (label, n, key) => `<div class="meter"><span>${key ? term(key, label) : label}</span><span class="dots">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span></div>`;

    $('#drawer-top').innerHTML = `
      <div class="dhead">${logo(c, 'lg')}<div class="dtitle"><h2>${c.name}</h2><div class="muted small">${term('ticker', c.t)} · ${SECTORS[c.sector].icon} ${SECTORS[c.sector].name} · <i>${c.tag}</i></div></div>
        <button class="icon-btn" data-close aria-label="Close">✕</button></div>
      <div class="dprice"><span class="num">${money(price(c.t))}</span><span class="pill ${tone(ch)}">${arrow(ch)} ${pct(ch)} today</span></div>
      <div class="seg sm">${[['today', 'Today'], ['5d', '5 days'], ['season', 'Season']].map(([k, l]) => `<button class="${d.range === k ? 'on' : ''}" data-range="${k}">${l}</button>`).join('')}
        <span class="muted small range-ch">${pct(rangeCh)} over this period</span></div>
      ${bigChart('co', vals, from, rangeCh >= 0 ? 'var(--up)' : 'var(--down)', markers)}
      <p class="small muted">📰 = a news story. Hover or tap it to see what happened.</p>
      ${own ? `<div class="owned-box"><div><span class="label">You own</span><b>${own.qty} shares</b></div><div><span class="label">Worth</span><b class="num">${money(own.qty * price(c.t))}</b></div>
        <div><span class="label">Gain</span><b class="num ${tone(own.qty * price(c.t) - own.cost)}">${smoney(own.qty * price(c.t) - own.cost)}</b></div></div>` : ''}`;

    if (full) {
      $('#drawer-bottom').innerHTML = `
      <section class="dsec"><h3>About</h3><p>${c.about}</p>
        <div class="meters">${meter('Stability', c.stability)}${meter('Growth', c.growth)}${meter('Risk', c.risk, 'volatility')}</div>
        <div class="facts"><div><span class="label">${term('market-cap')}</span><b>${big(price(c.t) * c.shares * 1e6)}</b></div><div><span class="label">Shares in total</span><b>${c.shares}M</b></div><div><span class="label">Season start</span><b>${money(M.hist[c.t][0])}</b></div></div></section>
      <section class="dsec"><h3>News about ${c.name}</h3>${news.slice(0, 5).map(newsItem).join('') || '<p class="muted">No news yet this season.</p>'}</section>`;
      renderTrade(true);
    } else renderTrade(false);
  }

  function renderTrade(full) {
    const d = S.drawer, c = byT[d.t], p = P[S.mode], own = p.holdings[c.t], px = price(c.t);
    const max = d.side === 'buy' ? Math.floor(p.cash / px) : (own ? own.qty : 0);
    if (full) {
      $('#trade').innerHTML = `
        <div class="seg trade-seg"><button class="${d.side === 'buy' ? 'on buy' : ''}" data-side="buy">Buy</button><button class="${d.side === 'sell' ? 'on sell' : ''}" data-side="sell">Sell</button></div>
        <label class="trading-in small muted">Trading in
          <select id="trade-mode"><option value="personal" ${S.mode === 'personal' ? 'selected' : ''}>💼 My Portfolio</option><option value="league" ${S.mode === 'league' ? 'selected' : ''}>🏆 League: Friday Friends</option></select></label>
        <div class="qty"><button class="icon-btn" data-qty="-1" aria-label="One fewer">−</button><input id="qty" type="number" inputmode="numeric" min="1" value="${d.qty}" aria-label="Number of shares"><button class="icon-btn" data-qty="1" aria-label="One more">+</button><button class="btn tiny ghost" data-qty="max">Max</button></div>
        <div id="trade-dyn"></div>`;
    }
    const total = d.qty * px;
    let err = '';
    if (!(d.qty > 0)) err = 'Choose how many shares';
    else if (d.side === 'buy' && total > p.cash) err = `Not enough ${term('cash')}. You can afford ${max}.`;
    else if (d.side === 'sell' && (!own || d.qty > own.qty)) err = own ? `You only own ${own.qty}.` : `You don't own any ${c.t} in this portfolio.`;
    const after = d.side === 'buy' ? p.cash - total : p.cash + total;
    const realized = d.side === 'sell' && own ? (px - own.cost / own.qty) * d.qty : null;
    $('#trade-dyn').innerHTML = `
      <div class="tsum"><div><span>${d.qty || 0} × ${money(px)}</span><b class="num">${money(total || 0)}</b></div>
        <div><span>${term('cash')} after</span><span class="num">${money(after)}</span></div>
        ${realized != null && !err ? `<div><span>${realized >= 0 ? term('profit', 'Profit') : term('loss', 'Loss')} on this sale</span><span class="num ${tone(realized)}">${smoney(realized)}</span></div>` : ''}
        <div class="muted small">Max: ${max} shares</div></div>
      ${err ? `<div class="terr">${err}</div>` : ''}
      <button class="btn big full ${d.side}" data-confirm ${err ? 'disabled' : ''}>${d.side === 'buy' ? 'Buy' : 'Sell'} ${d.qty || 0} ${c.t} for ${money(total || 0)}</button>`;
  }

  function doTrade() {
    const d = S.drawer, p = P[S.mode];
    const r = trade(p, d.t, d.qty, d.side);
    if (!r.ok) return toast('⚠️ ' + r.msg, 'warn');
    S.xp += 15;
    toast(`${d.side === 'buy' ? '🛒 Bought' : '💸 Sold'} ${d.qty} ${d.t} for ${money(r.total)} <span class="xp-chip">+15 XP</span>`, d.side === 'buy' ? 'up' : 'info');
    if (p.tx.length === 1 || (P.personal.tx.length + P.league.tx.length) === 1) toast('🏅 Achievement unlocked: First Trade!', 'gold');
    d.qty = 1;
    renderDrawer(true); render();
  }

  /* ---------------- lessons ---------------- */
  function openLesson(k) {
    const l = LESSONS[k];
    $('#modal').innerHTML = `
      <div class="mhead2"><span class="lesson-emoji big">${l.emoji}</span><div><div class="label">Lesson ${k + 1} · ${l.mins} min</div><h2>${l.title}</h2></div><button class="icon-btn" data-close aria-label="Close">✕</button></div>
      ${l.body.map(b => `<p>${b}</p>`).join('')}
      <div class="quiz"><div class="label">Quick check</div><p><b>${l.quiz.q}</b></p>
        ${l.quiz.options.map((o, i) => `<button class="qopt" data-answer="${k}:${i}">${o}</button>`).join('')}<div id="quiz-res"></div></div>`;
    openLayer('#modal');
  }
  function answer(k, i, btn) {
    const l = LESSONS[k], ok = i === l.quiz.answer;
    document.querySelectorAll('.qopt').forEach((b, j) => { b.disabled = true; if (j === l.quiz.answer) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    const first = !S.lessonsDone.has(k);
    if (ok && first) { S.lessonsDone.add(k); S.xp += 50; }
    $('#quiz-res').innerHTML = ok ? `<p class="up">🎉 Correct!${first ? ' <span class="xp-chip">+50 XP</span>' : ''}</p>` : `<p class="down">Not quite. The highlighted answer is right. <button class="link" data-lesson="${k}">Try again</button></p>`;
    renderChrome(); if (S.tab === 'learn') render();
  }

  /* ---------------- layers, popover, toasts ---------------- */
  function openLayer(sel) { $('#scrim').classList.add('open'); $(sel).classList.add('open'); document.body.classList.add('locked'); }
  function closeLayers() {
    ['#scrim', '#drawer', '#modal'].forEach(s => $(s).classList.remove('open'));
    document.body.classList.remove('locked'); S.drawer = null; hidePop();
  }
  function showTerm(key, el) {
    const g = GLOSSARY[key]; if (!g) return;
    const pop = $('#popover');
    pop.innerHTML = `<div class="pop-term">📘 ${g.term}</div><p>${g.def}</p><button class="link" data-nav="learn">More in Learn →</button>`;
    pop.classList.add('open');
    const r = el.getBoundingClientRect(), pw = Math.min(300, window.innerWidth - 24);
    pop.style.width = pw + 'px';
    pop.style.left = Math.max(12, Math.min(r.left + r.width / 2 - pw / 2, window.innerWidth - pw - 12)) + 'px';
    const below = r.bottom + 10, ph = pop.offsetHeight;
    pop.style.top = (below + ph > window.innerHeight - 10 ? r.top - ph - 10 : below) + 'px';
  }
  const hidePop = () => $('#popover').classList.remove('open');
  function toast(html, kind = 'info') {
    const el = document.createElement('div');
    el.className = 'toast ' + kind; el.innerHTML = html;
    $('#toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 3800); setTimeout(() => el.remove(), 4300);
  }

  /* ---------------- chrome & routing ---------------- */
  function renderChrome() {
    const lv = level(), into = S.xp % 150;
    $('#xp').innerHTML = `<span class="lv">Lv ${lv}</span><span class="xp-text"><b>${LEVELS[Math.min(lv - 1, LEVELS.length - 1)]}</b><span class="xpbar"><i style="width:${into / 150 * 100}%"></i></span></span>`;
    const closing = slotOf(M.i) === SLOTS - 1;
    $('#mkt').innerHTML = `<span class="dot ${closing ? 'amber' : ''}"></span><b>${closing ? 'Closing bell' : 'Market open'}</b><span class="muted">${stamp(M.i)}</span>`;
    document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.closest('.nav') && b.dataset.nav === S.tab));
  }
  function render() {
    $('#view').innerHTML = VIEWS[S.tab]();
    renderChrome();
  }
  function go(tab) {
    if (!VIEWS[tab]) tab = 'home';
    S.tab = tab; closeLayers();
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
    render(); window.scrollTo(0, 0);
  }

  /* ---------------- live ticking ---------------- */
  function tick() {
    let extra = null;
    if (rng() < 0.3) {
      const pool = LIVE_EVENTS.filter((_, k) => !S.liveUsed.has(k));
      if (pool.length) { const e = pool[Math.floor(rng() * pool.length)]; S.liveUsed.add(LIVE_EVENTS.indexOf(e)); extra = { ...e, live: true }; }
    }
    const added = step(extra);
    PLAYERS.forEach(pl => { const s = pl.series; s.push(s[s.length - 1] * (1 + gauss() * 0.004 + 0.0003)); });
    added.forEach(n => toast(`📰 <b>${n.headline}</b>`, 'news'));
    S.nextTick = Date.now() + TICK_MS;
    if (S.tab !== 'market' || !document.activeElement?.matches('#search')) render();
    else $('#market-list').innerHTML = marketRows();
    if (S.drawer && $('#drawer').classList.contains('open')) {
      renderDrawer(false);
      $('#drawer').classList.remove('pulse'); void $('#drawer').offsetWidth; $('#drawer').classList.add('pulse');
    }
  }
  setInterval(() => {
    const s = Math.max(0, Math.ceil((S.nextTick - Date.now()) / 1000));
    const el = $('#countdown'); if (el) el.textContent = `Next price update in ${s}s`;
    if (Date.now() >= S.nextTick) tick();
  }, 250);

  /* ---------------- events ---------------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const hit = sel => t.closest(sel);
    let el;
    if ((el = hit('[data-term]'))) { e.preventDefault(); e.stopPropagation(); return showTerm(el.dataset.term, el); }
    if (!hit('#popover')) hidePop();
    if ((el = hit('[data-close]')) || t.id === 'scrim') return closeLayers();
    if ((el = hit('[data-mode]'))) { S.mode = el.dataset.mode; if (!el.dataset.nav) return render(); }
    if ((el = hit('[data-nav]'))) { e.preventDefault(); return go(el.dataset.nav); }
    if ((el = hit('[data-company]'))) return openCompany(el.dataset.company);
    if ((el = hit('[data-sector]'))) { S.sector = el.dataset.sector; return render(); }
    if ((el = hit('[data-news]'))) {
      const id = +el.dataset.news;
      if (S.openNews.has(id)) S.openNews.delete(id); else { S.openNews.add(id); S.whyOpened++; if (S.whyOpened === 5) toast('🏅 Achievement unlocked: News Hound!', 'gold'); }
      render(); if (S.drawer) renderDrawer(true); return;
    }
    if ((el = hit('[data-range]'))) { S.drawer.range = el.dataset.range; return renderDrawer(false); }
    if ((el = hit('[data-side]'))) { S.drawer.side = el.dataset.side; S.drawer.qty = 1; return renderTrade(true); }
    if ((el = hit('[data-qty]'))) {
      const d = S.drawer, v = el.dataset.qty, p = P[S.mode], px = price(d.t);
      d.qty = v === 'max' ? (d.side === 'buy' ? Math.floor(p.cash / px) : (p.holdings[d.t]?.qty || 0)) : Math.max(1, (d.qty || 0) + +v);
      $('#qty').value = d.qty; return renderTrade(false);
    }
    if (hit('[data-confirm]')) return doTrade();
    if ((el = hit('[data-lesson]'))) return openLesson(+el.dataset.lesson);
    if ((el = hit('[data-answer]'))) { const [k, i] = el.dataset.answer.split(':').map(Number); return answer(k, i, el); }
    if ((el = hit('[data-copy]'))) { navigator.clipboard?.writeText(el.dataset.copy).catch(() => {}); return toast('📋 Invite code copied. Send it to a friend!'); }
    if (hit('[data-claim]')) { S.claimed = true; S.xp += 50; toast('🎯 Challenge complete! <span class="xp-chip">+50 XP</span>', 'gold'); return render(); }
    if ((el = hit('[data-toast]'))) return toast(el.dataset.toast);
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'search') { S.q = e.target.value; $('#market-list').innerHTML = marketRows(); }
    if (e.target.id === 'gloss') { S.glossQ = e.target.value; const v = viewLearn(); const tmp = document.createElement('div'); tmp.innerHTML = v; $('#gloss-list').innerHTML = tmp.querySelector('#gloss-list').innerHTML; }
    if (e.target.id === 'qty') { S.drawer.qty = Math.max(0, parseInt(e.target.value, 10) || 0); renderTrade(false); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'sort') { S.sort = e.target.value; $('#market-list').innerHTML = marketRows(); }
    if (e.target.id === 'trade-mode') { S.mode = e.target.value; S.drawer.qty = 1; renderDrawer(true); render(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { hidePop(); closeLayers(); } });
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  window.addEventListener('resize', hidePop);
  document.addEventListener('scroll', hidePop, true);

  go(location.hash.slice(1) || 'home');
  setTimeout(() => toast('👋 Welcome back! The market kept moving while you were away. Check the news.', 'info'), 600);
})();
