/* ============================================================
 *  POMODORO FC — Career Mode
 *  Productivity game inspired by FIFA Career Mode.
 *  Each focused work session = a competitive football match.
 * ============================================================ */

// -------------------- CONSTANTS --------------------

const POSITIONS = ['GK', 'DEF', 'MID', 'ATT'];
const FORMATIONS = {
  '4-3-3': { GK: 1, DEF: 4, MID: 3, ATT: 3 },
  '4-4-2': { GK: 1, DEF: 4, MID: 4, ATT: 2 },
  '5-3-2': { GK: 1, DEF: 5, MID: 3, ATT: 2 },
  '3-4-3': { GK: 1, DEF: 3, MID: 4, ATT: 3 },
};
const PITCH_LAYOUT = {
  '4-3-3': { GK:[[50,92]], DEF:[[15,72],[38,75],[62,75],[85,72]], MID:[[25,52],[50,55],[75,52]], ATT:[[20,25],[50,18],[80,25]] },
  '4-4-2': { GK:[[50,92]], DEF:[[15,72],[38,75],[62,75],[85,72]], MID:[[15,50],[38,52],[62,52],[85,50]], ATT:[[35,22],[65,22]] },
  '5-3-2': { GK:[[50,92]], DEF:[[10,75],[30,78],[50,80],[70,78],[90,75]], MID:[[25,55],[50,55],[75,55]], ATT:[[35,25],[65,25]] },
  '3-4-3': { GK:[[50,92]], DEF:[[25,75],[50,78],[75,75]], MID:[[15,52],[38,55],[62,55],[85,52]], ATT:[[20,22],[50,18],[80,22]] },
};

const LEAGUES = [
  { id: 0, name: 'Concentration Conference', short: 'CC', tier: 1, color: '#ffd34d', strength: 90 },
  { id: 1, name: 'Productivity Premiership', short: 'PP', tier: 2, color: '#c5d2dd', strength: 75 },
  { id: 2, name: 'Focus First Division',     short: 'F1', tier: 3, color: '#cd7f32', strength: 60 },
  { id: 3, name: 'Starter Series',            short: 'SS', tier: 4, color: '#8aa0c7', strength: 45 },
];

const FIRST_NAMES = ['Leo','Marco','Diego','Jamal','Kai','Mateo','Noah','Yuki','Olu','Ravi','Tariq','Felix','Andre','Sasha','Bruno','Tobias','Dimi','Hiro','Iván','Luka','Erik','Pavel','Omar','Caleb','Finn','Adrián','Sven','Jorge','Theo','Mads','Ciro','Bilal','Reza','Yusuf','Sami','Niko','Pierre','Oscar','Eli','Joel','Mika'];
const LAST_NAMES = ['Park','Santos','Rossi','Müller','Tanaka','Kovač','Adebayo','Singh','Hassan','Wójcik','Andersen','Costa','Almeida','Vargas','Bauer','Petrov','Lindberg','Mensah','Okafor','Reyes','Ferreira','Yamamoto','García','Fischer','Janssen','Diallo','Eriksson','Romero','Khoury','Ng','Wallace','Bianchi','Salah','Pavlov','Ito','Kovalenko','Verstraete','Ito','Aoki'];
const CLUB_NAMES = ['Procrastinators FC','Distraction City','Notification United','Snooze Athletic','Doomscroll Rovers','Burnout Borussia','Caffeine Crew','Inbox Inferno','Deadline Devils','Hyperfocus Hotspur','Flow State FC','Deep Work Dynamo','Sprint Saints','Backlog Boys','Standup Stars','Refactor Rangers','Sprint Sparta','Bug Hunters','Edge Cases','Hotfix Hawks','Async Athletic','Async Aces','Pomodoro United','Tomato Town','Timer Titans','Calendar Crushers','Habit Heights','Routine Rovers','Discipline Dragons','Grindset Galaxy','Hustle Heights','Zone Zenith'];
const OPP_BADGES = ['🦁','🐺','🐻','🦅','🐉','🦊','🐴','🦏','🐯','🦈','⚔️','🛡️','⚡','🔥','💀','👑','🌟','🚀','🎯','🌪️','🌊','🏔️','🎭','🎪','🏰','⛩️','🗽','🦾','🧨','🎲'];

// -------------------- STATE --------------------

let state = null;
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

function newState() {
  return {
    club: { name: 'Focus United', badge: '⚡', founded: 1 },
    manager: { name: 'The Gaffer', rating: 50 },
    coins: 300,
    reputation: 5,
    morale: 70,
    season: 1,
    week: 1,
    leagueId: 3,
    formation: '4-3-3',
    mentality: 'bal',
    captainId: null,
    squad: [],
    league: null,            // current league simulation
    market: [],
    fixtureIdx: 0,
    pendingMatch: null,
    careerLog: [],
    trophies: [],
    stats: { matches: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, focusMinutes: 0 },
    settings: { soundOn: true },
    version: 1,
  };
}

// -------------------- HELPERS --------------------

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function leagueOf(id) { return LEAGUES[id]; }

// -------------------- PLAYER GENERATION --------------------

function generatePlayer(opts = {}) {
  const pos = opts.pos || choice(POSITIONS);
  const tierStr = opts.tierStr ?? 50;
  const age = opts.age || rand(17, 33);
  // Younger players have lower OVR but higher potential
  const ovrBase = clamp(tierStr + rand(-12, 12), 40, 92);
  const youngPenalty = age < 21 ? -rand(3, 8) : 0;
  const veteran = age > 30 ? -rand(0, 4) : 0;
  const ovr = clamp(ovrBase + youngPenalty + veteran, 38, 94);
  const potential = clamp(ovr + (age < 22 ? rand(6, 18) : age < 26 ? rand(2, 10) : rand(-2, 4)), ovr, 95);
  const stats = posStats(pos, ovr);
  return {
    id: uid(),
    name: `${choice(FIRST_NAMES)} ${choice(LAST_NAMES)}`,
    pos, age, ovr, potential,
    stats,
    form: rand(5, 8),
    morale: rand(60, 90),
    stamina: 100,
    injured: 0,
    goals: 0, assists: 0, motm: 0, apps: 0,
    xp: 0,
    contract: rand(1, 3), // seasons left
    value: priceForOVR(ovr, age, potential),
  };
}
function posStats(pos, ovr) {
  // FOC = focus, STA = stamina, DIS = discipline, CRE = creativity
  const base = { FOC: ovr, STA: ovr, DIS: ovr, CRE: ovr };
  const j = (n) => clamp(n + rand(-8, 8), 35, 99);
  if (pos === 'GK')  return { FOC: clamp(j(ovr+5),35,99), STA: j(ovr-5), DIS: clamp(j(ovr+4),35,99), CRE: j(ovr-8) };
  if (pos === 'DEF') return { FOC: j(ovr+3), STA: j(ovr), DIS: clamp(j(ovr+4),35,99), CRE: j(ovr-6) };
  if (pos === 'MID') return { FOC: j(ovr+1), STA: clamp(j(ovr+3),35,99), DIS: j(ovr), CRE: clamp(j(ovr+3),35,99) };
  if (pos === 'ATT') return { FOC: j(ovr-1), STA: j(ovr), DIS: j(ovr-2), CRE: clamp(j(ovr+5),35,99) };
  return base;
}
function priceForOVR(ovr, age, potential) {
  let v = Math.pow(Math.max(ovr - 40, 1), 1.9) * 8;
  if (age < 23) v *= 1.4;
  if (age > 30) v *= 0.6;
  v *= 1 + (potential - ovr) * 0.04;
  return Math.round(v / 5) * 5;
}
function recomputeOVR(p) {
  const s = p.stats;
  const avg = (s.FOC + s.STA + s.DIS + s.CRE) / 4;
  let ovr;
  if (p.pos === 'GK') ovr = (s.FOC * 0.4 + s.DIS * 0.3 + s.STA * 0.15 + s.CRE * 0.15);
  else if (p.pos === 'DEF') ovr = (s.DIS * 0.35 + s.FOC * 0.3 + s.STA * 0.2 + s.CRE * 0.15);
  else if (p.pos === 'MID') ovr = (s.STA * 0.3 + s.CRE * 0.3 + s.FOC * 0.25 + s.DIS * 0.15);
  else ovr = (s.CRE * 0.35 + s.FOC * 0.3 + s.STA * 0.2 + s.DIS * 0.15);
  p.ovr = Math.round(clamp(ovr, 35, 99));
  p.value = priceForOVR(p.ovr, p.age, p.potential);
}

// -------------------- INIT NEW CAREER --------------------

function initCareer(clubName, clubBadge, managerName) {
  state = newState();
  state.club.name = clubName || state.club.name;
  state.club.badge = clubBadge || state.club.badge;
  state.manager.name = managerName || state.manager.name;
  // Generate initial squad: 15 players, weak (tier 4 strength ~45)
  for (let i = 0; i < 15; i++) {
    const pos = i < 2 ? 'GK' : i < 7 ? 'DEF' : i < 12 ? 'MID' : 'ATT';
    state.squad.push(generatePlayer({ pos, tierStr: 45 + rand(-5, 5) }));
  }
  state.captainId = bestPlayer().id;
  state.league = buildLeague(state.leagueId);
  state.market = generateMarket();
  saveState();
  logCareer(`Welcome to ${state.club.name}! New manager ${state.manager.name} starts in ${leagueOf(state.leagueId).name}.`, 'event');
}

// -------------------- LEAGUE / SIM --------------------

function buildLeague(leagueId) {
  const lg = leagueOf(leagueId);
  const teams = [{ id: 'you', name: state.club.name, badge: state.club.badge, strength: avgSquadOVR(), you: true }];
  const usedNames = new Set([state.club.name]);
  for (let i = 0; i < 9; i++) {
    let name;
    do { name = choice(CLUB_NAMES); } while (usedNames.has(name));
    usedNames.add(name);
    teams.push({
      id: uid(),
      name,
      badge: choice(OPP_BADGES),
      strength: clamp(lg.strength + rand(-12, 12), 30, 95),
      you: false,
    });
  }
  // double round-robin fixture list = (n-1)*2 weeks
  const fixtures = generateFixtures(teams);
  return {
    leagueId, teams, fixtures, results: [],
    standings: teams.map(t => ({ id: t.id, P:0,W:0,D:0,L:0,GF:0,GA:0,Pts:0 })),
    cup: { stage: 'Round 1', alive: true, draw: drawCupRound(teams) },
  };
}
function generateFixtures(teams) {
  // round-robin (Berger tables), then mirror
  const n = teams.length;
  const arr = teams.slice();
  const rounds = [];
  const t = arr.slice();
  for (let r = 0; r < n - 1; r++) {
    const matches = [];
    for (let i = 0; i < n / 2; i++) {
      matches.push({ home: t[i].id, away: t[n - 1 - i].id, played: false });
    }
    rounds.push(matches);
    // rotate (fix first)
    const fixed = t[0];
    const rest = t.slice(1);
    rest.unshift(rest.pop());
    t.splice(0, t.length, fixed, ...rest);
  }
  // mirror return leg
  const ret = rounds.map(r => r.map(m => ({ home: m.away, away: m.home, played: false })));
  return [...rounds, ...ret];
}
function drawCupRound(teams) {
  const shuffled = teams.slice().sort(() => Math.random() - 0.5);
  const pairs = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    pairs.push({ home: shuffled[i].id, away: shuffled[i + 1]?.id, played: false });
  }
  return pairs;
}

function avgSquadOVR() {
  if (!state.squad.length) return 50;
  // top 11
  const sorted = [...state.squad].filter(p => !p.injured).sort((a, b) => b.ovr - a.ovr).slice(0, 11);
  if (!sorted.length) return 40;
  return Math.round(sorted.reduce((s, p) => s + p.ovr, 0) / sorted.length);
}

function getOpponent() {
  const fix = state.league.fixtures[state.fixtureIdx];
  if (!fix) return null;
  const match = fix.find(m => m.home === 'you' || m.away === 'you');
  if (!match) return null;
  const oppId = match.home === 'you' ? match.away : match.home;
  const opp = state.league.teams.find(t => t.id === oppId);
  return { opp, home: match.home === 'you', match };
}

function simAIMatch(home, away, lg) {
  // Skill-vs-skill with randomness
  const sH = home.strength + rand(-8, 8) + (home.you ? 0 : 3); // home advantage
  const sA = away.strength + rand(-8, 8);
  const expH = Math.max(0.2, sH / 35);
  const expA = Math.max(0.2, sA / 35);
  const goalsH = poisson(expH);
  const goalsA = poisson(expA);
  return { goalsH, goalsA };
}
function poisson(lambda) {
  const L = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return k - 1;
}

function applyResult(homeId, awayId, gH, gA) {
  const lg = state.league;
  const sH = lg.standings.find(s => s.id === homeId);
  const sA = lg.standings.find(s => s.id === awayId);
  sH.P++; sA.P++;
  sH.GF += gH; sH.GA += gA;
  sA.GF += gA; sA.GA += gH;
  if (gH > gA) { sH.W++; sH.Pts += 3; sA.L++; }
  else if (gH < gA) { sA.W++; sA.Pts += 3; sH.L++; }
  else { sH.D++; sH.Pts++; sA.D++; sA.Pts++; }
}

function simWeek() {
  const week = state.league.fixtures[state.fixtureIdx];
  for (const m of week) {
    if (m.home === 'you' || m.away === 'you') continue; // your match handled separately
    if (m.played) continue;
    const home = state.league.teams.find(t => t.id === m.home);
    const away = state.league.teams.find(t => t.id === m.away);
    const { goalsH, goalsA } = simAIMatch(home, away);
    m.played = true; m.result = { goalsH, goalsA };
    applyResult(home.id, away.id, goalsH, goalsA);
  }
}

function sortStandings() {
  return state.league.standings
    .map(s => ({ ...s, GD: s.GF - s.GA, team: state.league.teams.find(t => t.id === s.id) }))
    .sort((a, b) => b.Pts - a.Pts || b.GD - a.GD || b.GF - a.GF || a.team.name.localeCompare(b.team.name));
}

// -------------------- MARKET --------------------

function generateMarket() {
  const tier = leagueOf(state.leagueId).strength;
  const list = [];
  for (let i = 0; i < 8; i++) {
    list.push(generatePlayer({ tierStr: tier + rand(-5, 15) }));
  }
  return list;
}

// -------------------- LINEUP --------------------

function pickLineup() {
  const form = FORMATIONS[state.formation];
  const result = [];
  for (const pos of POSITIONS) {
    const need = form[pos];
    const pool = state.squad
      .filter(p => p.pos === pos && !p.injured)
      .sort((a, b) => (b.ovr + b.form) - (a.ovr + a.form))
      .slice(0, need);
    result.push(...pool);
  }
  // If short of position, fill with bench OVR
  if (result.length < 11) {
    const remaining = state.squad
      .filter(p => !p.injured && !result.includes(p))
      .sort((a, b) => b.ovr - a.ovr);
    while (result.length < 11 && remaining.length) result.push(remaining.shift());
  }
  return result;
}

function teamStrengthForMatch(xi) {
  if (!xi.length) return 30;
  // Mentality boosts
  const ment = state.mentality;
  let total = xi.reduce((s, p) => {
    const formMod = (p.form - 5) * 1.2;
    const moraleMod = (p.morale - 70) * 0.05;
    return s + p.ovr + formMod + moraleMod;
  }, 0) / xi.length;
  // captain bonus
  const captain = xi.find(p => p.id === state.captainId);
  if (captain) total += 2;
  // mentality
  if (ment === 'att') total += 1.5;
  if (ment === 'def') total -= 0.5;
  return total;
}

// -------------------- RENDERING --------------------

function render() {
  renderHud();
  renderMatch();
  renderSquad();
  renderTactics();
  renderTraining();
  renderTransfers();
  renderLeague();
  renderTrophies();
  renderClub();
}

function renderHud() {
  $('hud-coins').textContent = state.coins;
  $('hud-rep').textContent = state.reputation;
  $('hud-morale').textContent = state.morale;
  $('hud-season').textContent = state.season;
  $('hud-week').textContent = state.week;
  const lg = leagueOf(state.leagueId);
  $('hud-league').textContent = lg.short + ' · ' + lg.name;
  $('hud-league').style.background = `linear-gradient(180deg, ${lg.color}40, ${lg.color}20)`;
}

function renderMatch() {
  const ctx = getOpponent();
  if (!ctx) { return; }
  const { opp, home } = ctx;
  $('home-name').textContent = home ? state.club.name : opp.name;
  $('away-name').textContent = home ? opp.name : state.club.name;
  $('home-badge').textContent = home ? state.club.badge : opp.badge;
  $('away-badge').textContent = home ? opp.badge : state.club.badge;
  $('home-form').textContent = home ? `OVR ${avgSquadOVR()}` : `OVR ${opp.strength}`;
  $('away-form').textContent = home ? `OVR ${opp.strength}` : `OVR ${avgSquadOVR()}`;
  $('competition-line').textContent = `${leagueOf(state.leagueId).name} — Matchday ${state.week}`;
  // Lineup
  const xi = pickLineup();
  $('lineup-list').innerHTML = xi.map(p => `
    <div class="lineup-row">
      <span><span class="pos-tag pos-${p.pos.toLowerCase()}">${p.pos}</span>${p.name}${p.id === state.captainId ? ' (C)' : ''}</span>
      <span>${p.ovr}</span>
    </div>
  `).join('') || '<div class="muted">No players available</div>';
  // Fixtures upcoming
  const upcoming = [];
  for (let i = state.fixtureIdx; i < Math.min(state.fixtureIdx + 4, state.league.fixtures.length); i++) {
    const m = state.league.fixtures[i].find(f => f.home === 'you' || f.away === 'you');
    if (!m) continue;
    const opp = state.league.teams.find(t => t.id === (m.home === 'you' ? m.away : m.home));
    upcoming.push(`<li><span>MD${i + 1}</span><span>${m.home === 'you' ? '(H)' : '(A)'} vs ${opp.name}</span></li>`);
  }
  $('fixtures-list').innerHTML = upcoming.join('') || '<li class="muted">Season complete</li>';
}

function renderSquad() {
  const html = [...state.squad].sort((a, b) => POSITIONS.indexOf(a.pos) - POSITIONS.indexOf(b.pos) || b.ovr - a.ovr)
    .map(p => playerCardHTML(p, { onClick: `openPlayer('${p.id}')` })).join('');
  $('squad-list').innerHTML = html || '<div class="muted">No players</div>';
}
function playerCardHTML(p, opts = {}) {
  const isCap = p.id === state.captainId;
  return `
    <div class="player-card ${isCap ? 'captain' : ''}" ${opts.onClick ? `onclick="${opts.onClick}"` : ''}>
      <div class="ovr">${p.ovr}</div>
      <div class="name">${isCap ? '⭐ ' : ''}${p.name}</div>
      <div class="meta">
        <span class="pos-tag pos-${p.pos.toLowerCase()}">${p.pos}</span>
        Age ${p.age} · Pot ${p.potential} · ${p.injured ? `<span class="injured">Injured (${p.injured}wk)</span>` : `Form ${p.form}/10`}
      </div>
      <div class="stats">
        <div class="stat-pill">FOC ${p.stats.FOC}</div>
        <div class="stat-pill">STA ${p.stats.STA}</div>
        <div class="stat-pill">DIS ${p.stats.DIS}</div>
        <div class="stat-pill">CRE ${p.stats.CRE}</div>
      </div>
      <div class="meta" style="margin-top:6px">⚽${p.goals} 🎯${p.assists} 🌟${p.motm} · 🪙${p.value}</div>
    </div>
  `;
}

function renderTactics() {
  $('formation-select').value = state.formation;
  $('mentality-select').value = state.mentality;
  // Captain
  const capSel = $('captain-select');
  capSel.innerHTML = state.squad.map(p => `<option value="${p.id}" ${p.id === state.captainId ? 'selected' : ''}>${p.name} (${p.pos} · ${p.ovr})</option>`).join('');
  // Pitch
  const xi = pickLineup();
  const layout = PITCH_LAYOUT[state.formation];
  const grouped = { GK: [], DEF: [], MID: [], ATT: [] };
  xi.forEach(p => grouped[p.pos]?.push(p));
  const spots = [];
  POSITIONS.forEach(pos => {
    const pts = layout[pos] || [];
    grouped[pos].slice(0, pts.length).forEach((p, i) => {
      const [x, y] = pts[i];
      spots.push(`<div class="pitch-spot" style="left:${x}%;top:${y}%" title="${p.name} (${p.ovr})">
        <div class="pos-mini">${p.pos}</div>
        <div>${(p.name.split(' ')[1] || p.name).slice(0, 8)}</div>
        <div style="color:var(--acc);font-size:9px">${p.ovr}</div>
      </div>`);
    });
  });
  $('pitch-view').innerHTML = spots.join('');
}

function renderTraining() {
  $('training-list').innerHTML = state.squad
    .sort((a, b) => b.ovr - a.ovr)
    .map(p => `
      <div class="player-card">
        <div class="ovr">${p.ovr}</div>
        <div class="name">${p.name}</div>
        <div class="meta"><span class="pos-tag pos-${p.pos.toLowerCase()}">${p.pos}</span>Age ${p.age} · Pot ${p.potential}</div>
        <div class="stats">
          <div class="stat-pill"><button class="btn" style="padding:2px 6px" onclick="trainStat('${p.id}','FOC')">FOC ${p.stats.FOC} +</button></div>
          <div class="stat-pill"><button class="btn" style="padding:2px 6px" onclick="trainStat('${p.id}','STA')">STA ${p.stats.STA} +</button></div>
          <div class="stat-pill"><button class="btn" style="padding:2px 6px" onclick="trainStat('${p.id}','DIS')">DIS ${p.stats.DIS} +</button></div>
          <div class="stat-pill"><button class="btn" style="padding:2px 6px" onclick="trainStat('${p.id}','CRE')">CRE ${p.stats.CRE} +</button></div>
        </div>
      </div>
    `).join('');
}

function renderTransfers() {
  $('market-list').innerHTML = state.market.map(p => `
    <div class="player-card">
      <div class="ovr">${p.ovr}</div>
      <div class="name">${p.name}</div>
      <div class="meta"><span class="pos-tag pos-${p.pos.toLowerCase()}">${p.pos}</span>Age ${p.age} · Pot ${p.potential}</div>
      <div class="stats">
        <div class="stat-pill">FOC ${p.stats.FOC}</div>
        <div class="stat-pill">STA ${p.stats.STA}</div>
        <div class="stat-pill">DIS ${p.stats.DIS}</div>
        <div class="stat-pill">CRE ${p.stats.CRE}</div>
      </div>
      <button class="btn primary" style="margin-top:6px;width:100%" onclick="buyPlayer('${p.id}')">Buy 🪙${p.value}</button>
    </div>
  `).join('') || '<div class="muted">Market is empty. Scout new players.</div>';
  $('sell-list').innerHTML = state.squad.map(p => `
    <div class="player-card">
      <div class="ovr">${p.ovr}</div>
      <div class="name">${p.name}</div>
      <div class="meta"><span class="pos-tag pos-${p.pos.toLowerCase()}">${p.pos}</span>Age ${p.age}</div>
      <button class="btn danger" style="margin-top:6px;width:100%" onclick="sellPlayer('${p.id}')">Sell 🪙${Math.round(p.value * 0.7)}</button>
    </div>
  `).join('');
}

function renderLeague() {
  const lg = leagueOf(state.leagueId);
  $('league-title').textContent = `${lg.name} — Season ${state.season}`;
  const sorted = sortStandings();
  const tbody = $$('#league-table tbody')[0];
  tbody.innerHTML = sorted.map((s, i) => {
    const promo = state.leagueId > 0 && i < 2 ? 'promo' : '';
    const releg = state.leagueId < LEAGUES.length - 1 && i >= sorted.length - 2 ? 'releg' : '';
    const you = s.id === 'you' ? 'you' : '';
    return `<tr class="${[promo, releg, you].filter(Boolean).join(' ')}">
      <td>${i + 1}</td><td>${s.team.badge} ${s.team.name}</td>
      <td>${s.P}</td><td>${s.W}</td><td>${s.D}</td><td>${s.L}</td>
      <td>${s.GF}</td><td>${s.GA}</td><td>${s.GD}</td><td>${s.Pts}</td>
    </tr>`;
  }).join('');
  // Full fixtures
  const allHtml = state.league.fixtures.map((week, idx) => {
    const rows = week.map(m => {
      const home = state.league.teams.find(t => t.id === m.home);
      const away = state.league.teams.find(t => t.id === m.away);
      const isYour = (m.home === 'you' || m.away === 'you') ? 'your' : '';
      let res = '—';
      let cls = '';
      if (m.played && m.result) {
        res = `${m.result.goalsH}-${m.result.goalsA}`;
        if (isYour) {
          const yh = m.home === 'you';
          const youG = yh ? m.result.goalsH : m.result.goalsA;
          const oppG = yh ? m.result.goalsA : m.result.goalsH;
          cls = youG > oppG ? 'w' : youG < oppG ? 'l' : 'd';
        }
      }
      return `<div class="fix-row ${isYour}">
        <span>${home.badge}</span><span>${home.name}</span>
        <span class="res ${cls}">${res}</span>
        <span>${away.badge} ${away.name}</span>
      </div>`;
    }).join('');
    return `<div class="fix-week-head">Matchday ${idx + 1}${idx + 1 === state.week ? ' · CURRENT' : ''}</div>${rows}`;
  }).join('');
  $('all-fixtures').innerHTML = allHtml;
}

function renderTrophies() {
  $('trophy-cabinet').innerHTML = state.trophies.length
    ? state.trophies.map(t => `<div class="trophy ${t.tier}"><div class="icon">${t.icon}</div><div><strong>${t.name}</strong></div><div class="muted small">S${t.season}</div></div>`).join('')
    : '<div class="muted">No trophies yet. Win competitions to fill the cabinet.</div>';
  $('career-log').innerHTML = state.careerLog.slice(-50).reverse().map(l => `<li class="${l.type || ''}">${l.text}</li>`).join('');
}

function renderClub() {
  $('club-name').value = state.club.name;
  $('club-badge').value = state.club.badge;
  $('manager-name').value = state.manager.name;
  $('club-founded').textContent = state.club.founded;
  $('club-matches').textContent = state.stats.matches;
  $('club-wins').textContent = state.stats.wins;
  $('club-goals').textContent = state.stats.goalsFor;
  $('club-rating').textContent = state.manager.rating;
  $('club-minutes').textContent = state.stats.focusMinutes;
}

// -------------------- INTERACTIONS --------------------

window.openPlayer = (id) => {
  const p = state.squad.find(x => x.id === id);
  if (!p) return;
  showModal(`${p.name} (${p.pos})`, `
    <p><strong>OVR:</strong> ${p.ovr} · <strong>Potential:</strong> ${p.potential}</p>
    <p><strong>Age:</strong> ${p.age} · <strong>Form:</strong> ${p.form}/10 · <strong>Morale:</strong> ${p.morale}/100</p>
    <p><strong>Stamina:</strong> ${p.stamina}/100 ${p.injured ? `· <span style="color:var(--danger)">Injured (${p.injured}wk)</span>` : ''}</p>
    <p><strong>Stats:</strong> FOC ${p.stats.FOC} · STA ${p.stats.STA} · DIS ${p.stats.DIS} · CRE ${p.stats.CRE}</p>
    <p><strong>Season:</strong> ${p.apps} apps · ${p.goals} ⚽ · ${p.assists} 🎯 · ${p.motm} MOTM</p>
    <p><strong>Contract:</strong> ${p.contract} season(s) · <strong>Value:</strong> 🪙${p.value}</p>
  `, [
    { label: 'Make Captain', cls: 'primary', onClick: () => { state.captainId = p.id; saveState(); render(); closeModal(); }},
    { label: `Release (free)`, cls: 'danger', onClick: () => { releasePlayer(p.id); closeModal(); }},
    { label: 'Close', onClick: closeModal },
  ]);
};

window.trainStat = (id, stat) => {
  if (state.coins < 50) { toast('Not enough coins'); return; }
  const p = state.squad.find(x => x.id === id);
  if (!p) return;
  if (p.stats[stat] >= 99 || p.ovr >= p.potential) {
    toast(`${p.name} can't improve ${stat} further`);
    return;
  }
  state.coins -= 50;
  const gain = rand(1, 3);
  p.stats[stat] = clamp(p.stats[stat] + gain, 35, 99);
  recomputeOVR(p);
  p.morale = clamp(p.morale + 3, 0, 100);
  logCareer(`${p.name} trained ${stat} (+${gain}). New ${stat}: ${p.stats[stat]}`, 'event');
  saveState();
  render();
};

window.buyPlayer = (id) => {
  const p = state.market.find(x => x.id === id);
  if (!p) return;
  if (state.coins < p.value) { toast('Not enough coins'); return; }
  if (state.squad.length >= 25) { toast('Squad full (max 25)'); return; }
  state.coins -= p.value;
  state.market = state.market.filter(x => x.id !== id);
  state.squad.push(p);
  logCareer(`Signed ${p.name} (${p.pos}, OVR ${p.ovr}) for 🪙${p.value}`, 'event');
  saveState();
  render();
};
window.sellPlayer = (id) => {
  if (state.squad.length <= 11) { toast('Need at least 11 players'); return; }
  const p = state.squad.find(x => x.id === id);
  if (!p) return;
  const fee = Math.round(p.value * 0.7);
  state.coins += fee;
  state.squad = state.squad.filter(x => x.id !== id);
  if (state.captainId === id) state.captainId = bestPlayer()?.id || null;
  logCareer(`Sold ${p.name} for 🪙${fee}`, 'event');
  saveState();
  render();
};
function releasePlayer(id) {
  if (state.squad.length <= 11) { toast('Need at least 11 players'); return; }
  state.squad = state.squad.filter(x => x.id !== id);
  if (state.captainId === id) state.captainId = bestPlayer()?.id || null;
  saveState();
  render();
}
function bestPlayer() {
  return state.squad.slice().sort((a, b) => b.ovr - a.ovr)[0];
}

// -------------------- MATCH ENGINE (TIMER) --------------------

const timer = {
  running: false, paused: false, totalSec: 25 * 60, elapsedSec: 0,
  interval: null, lastEventTick: 0, opponentPace: 0,
  homeGoals: 0, awayGoals: 0, isHome: true, opp: null, xi: [],
  abandoned: false, lostFocus: 0,
};

function ringDashoffset(progress) {
  const C = 2 * Math.PI * 92;
  return C * (1 - progress);
}

function startMatch() {
  const ctx = getOpponent();
  if (!ctx) { toast('No fixture available'); return; }
  timer.opp = ctx.opp; timer.isHome = ctx.home;
  timer.xi = pickLineup();
  if (timer.xi.length < 11) { toast('Need 11 fit players to play!'); return; }
  const dur = parseInt($('session-length').value, 10) || 25;
  timer.totalSec = dur * 60;
  timer.elapsedSec = 0;
  timer.running = true; timer.paused = false; timer.abandoned = false;
  timer.homeGoals = 0; timer.awayGoals = 0; timer.lastEventTick = 0; timer.lostFocus = 0;
  $('score-home').textContent = '0';
  $('score-away').textContent = '0';
  $('btn-start').disabled = true;
  $('btn-pause').disabled = false;
  $('btn-abandon').disabled = false;
  $('timer-phase').textContent = '⚽ LIVE';
  $('commentary').innerHTML = '';
  addCommentary(`Kickoff! ${state.club.name} ${timer.isHome ? '(H)' : '(A)'} vs ${timer.opp.name}.`, 'event');
  const task = $('task-input').value.trim();
  if (task) addCommentary(`Manager's focus: "${task}"`, 'event');
  timer.interval = setInterval(matchTick, 1000);
}

function pauseMatch() {
  if (!timer.running) return;
  timer.paused = !timer.paused;
  $('btn-pause').textContent = timer.paused ? '▶ Resume' : '⏸ Pause';
  $('timer-phase').textContent = timer.paused ? '⏸ PAUSED' : '⚽ LIVE';
  if (timer.paused) {
    // Pause penalty
    addCommentary('Manager called a timeout. The bench loses concentration...', 'bad');
    timer.lostFocus += 1;
  } else {
    addCommentary('Match resumes!', 'event');
  }
}

function abandonMatch() {
  if (!timer.running) return;
  if (!confirm('Abandon the match? This counts as a loss (3-0).')) return;
  clearInterval(timer.interval);
  timer.running = false; timer.abandoned = true;
  $('btn-pause').disabled = true;
  $('btn-abandon').disabled = true;
  $('btn-start').disabled = false;
  $('btn-pause').textContent = '⏸ Pause';
  // Apply abandonment penalty
  finalizeMatch({ youGoals: 0, oppGoals: 3, abandoned: true });
}

function matchTick() {
  if (timer.paused) return;
  timer.elapsedSec++;
  const remaining = timer.totalSec - timer.elapsedSec;
  const minSec = Math.floor(remaining / 60).toString().padStart(2, '0') + ':' + (remaining % 60).toString().padStart(2, '0');
  $('timer-time').textContent = minSec;
  const progress = timer.elapsedSec / timer.totalSec;
  $('ring-fg').setAttribute('stroke-dashoffset', ringDashoffset(progress));
  const matchMinute = Math.floor(progress * 90);
  $('match-minute').textContent = `Minute ${matchMinute}'`;
  // Random events ~ every 30-60s
  if (timer.elapsedSec - timer.lastEventTick > rand(28, 60)) {
    timer.lastEventTick = timer.elapsedSec;
    triggerMatchEvent(matchMinute);
  }
  if (remaining <= 0) {
    clearInterval(timer.interval);
    timer.running = false;
    finalizeMatch({});
  }
}

function triggerMatchEvent(minute) {
  // base chance for an event for each side, scaled by team strength
  const oursStr = teamStrengthForMatch(timer.xi);
  const theirsStr = timer.opp.strength;
  const ment = state.mentality;
  const attackBoost = ment === 'att' ? 1.25 : ment === 'def' ? 0.8 : 1;
  const defBoost = ment === 'def' ? 1.25 : ment === 'att' ? 0.8 : 1;

  // Our chance
  if (Math.random() < 0.55) {
    const att = choice(timer.xi.filter(p => p.pos === 'ATT' || p.pos === 'MID'));
    if (att && Math.random() * 100 < (att.stats.CRE * 0.45 + att.stats.FOC * 0.25) * attackBoost - theirsStr * 0.5) {
      // goal!
      timer.homeGoals += timer.isHome ? 1 : 0;
      timer.awayGoals += timer.isHome ? 0 : 1;
      updateScore();
      att.goals = (att.goals || 0) + 1;
      const assister = choice(timer.xi.filter(p => p.id !== att.id && (p.pos === 'MID' || p.pos === 'ATT')));
      if (assister) assister.assists = (assister.assists || 0) + 1;
      flashScore(timer.isHome ? 'home' : 'away');
      addCommentary(`⚽ GOAL! ${att.name} scores for ${state.club.name}! ${assister ? '(assist: ' + assister.name + ')' : ''} (${minute}')`, 'goal');
      return;
    } else if (att) {
      addCommentary(`${att.name} shoots — saved! (${minute}')`, 'event');
      return;
    }
  }
  // Opponent chance
  if (Math.random() < 0.45) {
    const gk = timer.xi.find(p => p.pos === 'GK');
    const def = choice(timer.xi.filter(p => p.pos === 'DEF'));
    const oppShot = theirsStr * 0.55 * (1 / defBoost);
    const def_quality = (def?.stats.DIS || 50) * 0.4 + (gk?.stats.FOC || 50) * 0.3;
    if (Math.random() * 120 < oppShot - def_quality) {
      timer.homeGoals += timer.isHome ? 0 : 1;
      timer.awayGoals += timer.isHome ? 1 : 0;
      updateScore();
      flashScore(timer.isHome ? 'away' : 'home');
      addCommentary(`💥 ${timer.opp.name} scores! ${gk ? gk.name + ' can\'t stop it' : 'Defence cut open'} (${minute}')`, 'bad');
      return;
    } else {
      addCommentary(`${timer.opp.name} attack repelled by ${def?.name || 'the defence'}. (${minute}')`, 'event');
      return;
    }
  }
  // Generic event
  const flavors = [
    'Possession battle in midfield.',
    'A quiet spell in the game.',
    'The crowd urges the team forward.',
    'Tight tackling from both sides.',
    'Sloppy passing all round.',
  ];
  addCommentary(`${minute}' — ${choice(flavors)}`, 'event');
}

function updateScore() {
  $('score-home').textContent = timer.homeGoals;
  $('score-away').textContent = timer.awayGoals;
}
function flashScore(side) {
  const el = side === 'home' ? $('score-home') : $('score-away');
  el.classList.add('goal-flash');
  setTimeout(() => el.classList.remove('goal-flash'), 1000);
}

function addCommentary(text, cls = '') {
  const ul = $('commentary');
  const li = document.createElement('li');
  if (cls) li.className = cls;
  li.textContent = text;
  ul.prepend(li);
  // cap
  while (ul.children.length > 40) ul.removeChild(ul.lastChild);
}

function finalizeMatch({ youGoals, oppGoals, abandoned }) {
  $('btn-start').disabled = false;
  $('btn-pause').disabled = true;
  $('btn-abandon').disabled = true;
  $('btn-pause').textContent = '⏸ Pause';
  $('timer-phase').textContent = abandoned ? 'ABANDONED' : 'FULL TIME';
  let yG = youGoals ?? (timer.isHome ? timer.homeGoals : timer.awayGoals);
  let oG = oppGoals ?? (timer.isHome ? timer.awayGoals : timer.homeGoals);
  // Apply distraction penalties
  if (timer.lostFocus > 0 && !abandoned) {
    yG = Math.max(0, yG - Math.floor(timer.lostFocus / 2));
    addCommentary(`Distraction penalty: -${Math.floor(timer.lostFocus / 2)} goal(s) due to ${timer.lostFocus} pauses.`, 'bad');
  }
  // Record match
  const fixWeek = state.league.fixtures[state.fixtureIdx];
  const myFix = fixWeek.find(m => m.home === 'you' || m.away === 'you');
  myFix.played = true;
  const isHome = myFix.home === 'you';
  myFix.result = { goalsH: isHome ? yG : oG, goalsA: isHome ? oG : yG };
  applyResult(myFix.home, myFix.away, myFix.result.goalsH, myFix.result.goalsA);

  // Sim other matches this week
  simWeek();

  // Update player stats
  let motmPlayer = null;
  if (!abandoned) {
    let bestScore = -1;
    timer.xi.forEach(p => {
      p.apps = (p.apps || 0) + 1;
      p.stamina = clamp(p.stamina - rand(8, 18), 30, 100);
      // injury chance scales with low stamina + age
      const injChance = (p.age > 28 ? 0.02 : 0.01) + (p.stamina < 50 ? 0.02 : 0);
      if (Math.random() < injChance) {
        p.injured = rand(1, 3);
        logCareer(`💔 ${p.name} injured for ${p.injured} week(s).`, 'event');
      }
      // form
      const goalsThis = (timer.homeGoals + timer.awayGoals) > 0;
      const won = yG > oG;
      p.form = clamp(p.form + (won ? rand(0, 2) : yG === oG ? 0 : -rand(0, 2)), 1, 10);
      p.morale = clamp(p.morale + (won ? rand(2, 6) : -rand(2, 6)), 0, 100);
      const score = (p.goals || 0) * 4 + (p.assists || 0) * 2 + (won ? 3 : 0) + rand(0, 3);
      if (score > bestScore) { bestScore = score; motmPlayer = p; }
    });
    if (motmPlayer) {
      motmPlayer.motm = (motmPlayer.motm || 0) + 1;
      addCommentary(`🌟 Man of the Match: ${motmPlayer.name}`, 'goal');
    }
  }

  // Outcome bookkeeping
  state.stats.matches++;
  state.stats.goalsFor += yG;
  state.stats.goalsAgainst += oG;
  state.stats.focusMinutes += Math.floor((timer.elapsedSec) / 60);
  const result = yG > oG ? 'W' : yG < oG ? 'L' : 'D';
  let coinReward = 0;
  let repChange = 0;
  let moraleChange = 0;
  if (result === 'W') {
    state.stats.wins++;
    coinReward = 80 + leagueOf(state.leagueId).tier * 20;
    repChange = 1;
    moraleChange = 5;
    state.manager.rating = clamp(state.manager.rating + 1, 0, 100);
    logCareer(`✅ Beat ${timer.opp.name} ${yG}-${oG} (MD${state.week})`, 'win');
    addCommentary(`Full time: WIN ${yG}-${oG}! +🪙${coinReward}`, 'goal');
  } else if (result === 'D') {
    state.stats.draws++;
    coinReward = 30;
    repChange = 0;
    moraleChange = 0;
    logCareer(`➖ Drew ${timer.opp.name} ${yG}-${oG} (MD${state.week})`, 'draw');
    addCommentary(`Full time: Draw ${yG}-${oG}. +🪙${coinReward}`, 'event');
  } else {
    state.stats.losses++;
    coinReward = 15;
    repChange = -1;
    moraleChange = -8;
    state.manager.rating = clamp(state.manager.rating - 2, 0, 100);
    logCareer(`❌ Lost to ${timer.opp.name} ${yG}-${oG} (MD${state.week})`, 'loss');
    addCommentary(`Full time: Loss ${yG}-${oG}.`, 'bad');
  }
  // Focus bonus
  if (!abandoned) {
    const focusBonus = Math.floor((1 - timer.lostFocus * 0.15) * 30);
    if (focusBonus > 0) {
      coinReward += focusBonus;
      addCommentary(`Focus bonus: +🪙${focusBonus}`, 'event');
    }
  }
  state.coins += coinReward;
  state.reputation = clamp(state.reputation + repChange, 0, 100);
  state.morale = clamp(state.morale + moraleChange, 0, 100);

  // Advance week + heal
  state.fixtureIdx++;
  state.week++;
  state.squad.forEach(p => {
    if (p.injured) p.injured = Math.max(0, p.injured - 1);
    p.stamina = clamp(p.stamina + rand(10, 20), 0, 100);
  });
  state.pendingMatch = null;

  // Player growth chance
  state.squad.forEach(growthRoll);

  // Check season end
  if (state.fixtureIdx >= state.league.fixtures.length) {
    endSeason();
  }

  saveState();
  render();
}

function growthRoll(p) {
  if (p.ovr >= p.potential) return;
  // young players grow faster
  const base = p.age < 22 ? 0.18 : p.age < 26 ? 0.08 : 0.03;
  if (Math.random() < base) {
    const keys = ['FOC', 'STA', 'DIS', 'CRE'];
    const stat = choice(keys);
    p.stats[stat] = clamp(p.stats[stat] + 1, 35, 99);
    const oldOvr = p.ovr;
    recomputeOVR(p);
    if (p.ovr > oldOvr) logCareer(`📈 ${p.name} grew to OVR ${p.ovr}.`, 'event');
  }
}

// -------------------- END OF SEASON --------------------

function endSeason() {
  const sorted = sortStandings();
  const myPos = sorted.findIndex(s => s.id === 'you') + 1;
  const lg = leagueOf(state.leagueId);
  logCareer(`🏁 ${lg.name} Season ${state.season} finished — ${state.club.name} ended ${ordinal(myPos)}`, 'event');

  // Title
  if (myPos === 1) {
    state.trophies.push({ name: `${lg.name} Title`, icon: '🏆', tier: 'gold', season: state.season });
    state.coins += 500;
    state.reputation = clamp(state.reputation + 8, 0, 100);
    state.manager.rating = clamp(state.manager.rating + 6, 0, 100);
    logCareer(`🏆 CHAMPIONS! ${lg.name} winners! +🪙500`, 'trophy');
  } else if (myPos === 2) {
    state.trophies.push({ name: `${lg.name} Runner-Up`, icon: '🥈', tier: 'silver', season: state.season });
    state.coins += 250;
    logCareer(`🥈 Runner-up in ${lg.name}.`, 'trophy');
  } else if (myPos === 3) {
    state.trophies.push({ name: `${lg.name} Third`, icon: '🥉', tier: 'bronze', season: state.season });
    state.coins += 150;
    logCareer(`🥉 Third place in ${lg.name}.`, 'trophy');
  }

  // Promotion / Relegation
  if (state.leagueId > 0 && myPos <= 2) {
    state.leagueId--;
    logCareer(`⬆️ PROMOTED to ${leagueOf(state.leagueId).name}!`, 'trophy');
    state.coins += 300;
    state.trophies.push({ name: `Promotion (${leagueOf(state.leagueId).short})`, icon: '⬆️', tier: 'gold', season: state.season });
  } else if (state.leagueId < LEAGUES.length - 1 && myPos >= sorted.length - 1) {
    state.leagueId++;
    logCareer(`⬇️ Relegated to ${leagueOf(state.leagueId).name}.`, 'loss');
    state.manager.rating = clamp(state.manager.rating - 8, 0, 100);
  }

  // Manager firing check
  if (state.manager.rating < 20) {
    state.manager.rating = 50;
    logCareer(`💼 Manager rating recovered after season reset.`, 'event');
  }

  // Age + contracts
  state.squad.forEach(p => {
    p.age++;
    p.contract = Math.max(0, p.contract - 1);
    p.apps = 0; p.goals = 0; p.assists = 0; p.motm = 0;
    p.stamina = 100;
    p.injured = 0;
    p.form = rand(5, 8);
  });
  // Retire old players or expired contracts
  const retired = [];
  state.squad = state.squad.filter(p => {
    if (p.age > 36 || (p.contract === 0 && Math.random() < 0.4)) {
      retired.push(p);
      return false;
    }
    return true;
  });
  if (retired.length) logCareer(`👋 Departed: ${retired.map(p => p.name).join(', ')}`, 'event');
  if (state.captainId && !state.squad.find(p => p.id === state.captainId)) {
    state.captainId = bestPlayer()?.id || null;
  }

  // Fill squad to 15 if needed
  while (state.squad.length < 13) {
    const pos = choice(POSITIONS);
    state.squad.push(generatePlayer({ pos, tierStr: leagueOf(state.leagueId).strength - 5 }));
  }

  // New season
  state.season++;
  state.week = 1;
  state.fixtureIdx = 0;
  state.league = buildLeague(state.leagueId);
  state.market = generateMarket();
  state.coins += 200; // sponsor bonus
  saveState();
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// -------------------- TOAST / MODAL --------------------

function showModal(title, bodyHtml, actions = []) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = bodyHtml;
  const ma = $('modal-actions'); ma.innerHTML = '';
  actions.forEach(a => {
    const b = document.createElement('button');
    b.className = `btn ${a.cls || ''}`;
    b.textContent = a.label;
    b.onclick = a.onClick;
    ma.appendChild(b);
  });
  $('modal').classList.remove('hidden');
}
function closeModal() { $('modal').classList.add('hidden'); }

function toast(msg) {
  // Lightweight: use commentary if available, else alert
  console.log(msg);
  const el = document.createElement('div');
  el.textContent = msg;
  el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--card);color:var(--text);padding:10px 16px;border-radius:8px;border:1px solid var(--line);z-index:200;box-shadow:0 8px 24px rgba(0,0,0,.4)';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function logCareer(text, type) {
  state.careerLog.push({ text: `S${state.season} W${state.week}: ${text}`, type });
  if (state.careerLog.length > 500) state.careerLog.shift();
}

// -------------------- PERSISTENCE --------------------

const SAVE_KEY = 'pomodoroFC.save.v1';
function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    state = JSON.parse(raw);
    return true;
  } catch (e) { return false; }
}

// -------------------- EVENT WIRING --------------------

function wireEvents() {
  // Tabs
  $$('.tab').forEach(t => {
    t.addEventListener('click', () => {
      $$('.tab').forEach(x => x.classList.remove('active'));
      $$('.tab-panel').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      $('tab-' + t.dataset.tab).classList.add('active');
      render();
    });
  });

  // Match controls
  $('btn-start').addEventListener('click', startMatch);
  $('btn-pause').addEventListener('click', pauseMatch);
  $('btn-abandon').addEventListener('click', abandonMatch);

  // Tactics
  $('formation-select').addEventListener('change', e => { state.formation = e.target.value; saveState(); render(); });
  $('mentality-select').addEventListener('change', e => { state.mentality = e.target.value; saveState(); render(); });
  $('captain-select').addEventListener('change', e => { state.captainId = e.target.value; saveState(); render(); });

  // Transfers
  $('btn-refresh-market').addEventListener('click', () => {
    if (state.coins < 100) { toast('Need 🪙100 to scout'); return; }
    state.coins -= 100;
    state.market = generateMarket();
    saveState(); render();
  });

  // Club
  $('club-name').addEventListener('change', e => { state.club.name = e.target.value || state.club.name; if (state.league) state.league.teams.find(t=>t.id==='you').name = state.club.name; saveState(); render(); });
  $('club-badge').addEventListener('change', e => { state.club.badge = e.target.value || state.club.badge; if (state.league) state.league.teams.find(t=>t.id==='you').badge = state.club.badge; saveState(); render(); });
  $('manager-name').addEventListener('change', e => { state.manager.name = e.target.value || state.manager.name; saveState(); render(); });

  $('btn-save').addEventListener('click', () => { saveState(); toast('Career saved!'); });
  $('btn-export').addEventListener('click', () => {
    const text = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    prompt('Copy this save code:', text);
  });
  $('btn-import').addEventListener('click', () => {
    const text = prompt('Paste save code:');
    if (!text) return;
    try {
      state = JSON.parse(decodeURIComponent(escape(atob(text))));
      saveState(); render(); toast('Save imported.');
    } catch (e) { toast('Invalid save code'); }
  });
  $('btn-newgame').addEventListener('click', () => {
    if (!confirm('Start a new career? Current save will be lost.')) return;
    localStorage.removeItem(SAVE_KEY);
    state = null;
    document.getElementById('onboarding').classList.remove('hidden');
  });

  // Onboarding
  $('onboard-start').addEventListener('click', () => {
    const c = $('onboard-club').value.trim() || 'Focus United';
    const b = $('onboard-badge').value.trim() || '⚡';
    const m = $('onboard-manager').value.trim() || 'The Gaffer';
    initCareer(c, b, m);
    $('onboarding').classList.add('hidden');
    render();
  });

  // Warn on unload during a match
  window.addEventListener('beforeunload', (e) => {
    if (timer.running && !timer.paused) {
      e.preventDefault(); e.returnValue = '';
    }
  });

  // Visibility - lose focus penalty
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer.running && !timer.paused) {
      timer.lostFocus += 1;
      addCommentary('Manager left the touchline! Players lose composure...', 'bad');
    }
  });
}

// -------------------- BOOT --------------------

function boot() {
  wireEvents();
  if (!loadState()) {
    $('onboarding').classList.remove('hidden');
  } else {
    // Backfill any missing fields for old saves
    if (!state.league) state.league = buildLeague(state.leagueId);
    if (!state.market) state.market = generateMarket();
    render();
  }
}

boot();
