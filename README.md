# ⚽ Pomodoro FC — Career Mode

A full Pomodoro productivity game heavily inspired by **FIFA Career Mode**. Every focused work session is a real competitive football match. Build your squad, climb four divisions, win trophies, train players, and lift cups — all while getting deep work done.

## Play

Just open `index.html` in any modern browser. No build step, no install.

```bash
# Optional: serve locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

Your career saves to `localStorage` automatically.

## FIFA-Inspired Features

### 🍅 The Pomodoro Core
- **25-minute "Full Match"** sessions are the default Pomodoro length.
- Sessions are mapped to a 90-minute match clock so commentary references real match minutes.
- **Pausing**, switching browser tabs, or abandoning the match all carry in-game penalties (lost focus, dropped goals, hit to morale & manager rating).
- Variants: 15-min Half, 45-min Cup Final, 5-min Practice.

### 👥 Squad Building
- Start with a 15-player squad.
- Players have a **position** (GK / DEF / MID / ATT), **age**, **OVR**, **Potential**, **Form**, **Morale**, **Stamina**, **Contract**, and four core stats: **FOC**, **STA**, **DIS**, **CRE**.
- Max squad size: 25. Captains get a strength bonus.

### 📐 Tactics
- Four formations: **4-3-3**, **4-4-2**, **5-3-2**, **3-4-3** — rendered live on a pitch view.
- Three mentalities: **Defensive**, **Balanced**, **Attacking** — each tunes goals scored and stamina cost.
- Automatic best-XI selection by position, OVR + form.

### ⚽ Match Engine
- Live commentary feed with goal events, saves, blocked attacks, and flavour text.
- Goal probability is computed from your players' stats vs. the opponent's strength, with home advantage and mentality modifiers.
- **Man of the Match** awarded after each fixture.
- Players accumulate **apps, goals, assists, MOTM** awards.

### 🏆 Four-Tier League Pyramid
1. **Concentration Conference** (top flight)
2. **Productivity Premiership**
3. **Focus First Division**
4. **Starter Series** (you start here)

- 10-team double round-robin = 18 matchdays per season.
- Top 2 promoted, bottom 2 relegated.
- AI fixtures are simulated each week so the table evolves around you.
- Full fixtures and live league table on the **League** tab.

### 🏋️ Training Ground
- Spend coins (🪙50 per drill) to boost any player's FOC/STA/DIS/CRE.
- Stat gains feed back into OVR (recomputed live).
- Capped by each player's individual **Potential**.

### 💸 Transfer Market
- Scout new players for 🪙100. Buy / sell with realistic valuations driven by OVR, age, and potential.
- Selling returns 70% of value. Squad must stay ≥ 11.
- Market refreshes each season; you can manually scout for new lists weekly.

### 📈 Player Growth & Decline
- Young players (≤21) grow much faster.
- Each match has a chance to bump a random stat.
- Players age each season, retire at 36+ or when their contract expires.
- New free-agents fill the gap automatically.

### 🏆 Trophy Cabinet
- **League titles**, runner-up medals, third-place medals.
- **Promotion trophies** when you climb a tier.
- Full career log of every match, signing, injury, and stat growth.

### 🏟️ Club & Manager
- Name your club, pick a badge emoji, name yourself.
- Track **Manager Rating** (boosted by wins, hit by losses) — fall too low and the board resets you.
- Stats: career matches, wins, goals, focus minutes banked.

### 💾 Save System
- Automatic `localStorage` saves on every action.
- **Export / Import** save codes (base64) for portability.
- "Start New Career" wipes everything.

## Productivity Mechanic

The game heavily rewards staying focused:

| Action | In-game effect |
|---|---|
| Complete a session uninterrupted | Full coin reward + focus bonus |
| Pause during a match | Bench loses composure, goals may be deducted |
| Switch browser tab | "Manager left the touchline" — focus penalty |
| Abandon a match | Counts as 3-0 loss, rating hit |
| Win cleanly | +Reputation, +Manager Rating, big coin reward |

The longer streaks of completed matches you string together, the better your team performs.

## File Structure

```
index.html  — markup + tabs
style.css   — full theming
game.js     — game state, engine, simulation, persistence
```
