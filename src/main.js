import './style.css';
import { store } from './state/store.js';
import { MatchSim } from './engine/matchSim.js';
import { renderStandings } from './ui/standings.js';
import { renderRoster } from './ui/roster.js';
import { renderBoxScore } from './ui/boxScore.js';
import { renderRankings } from './ui/rankings.js';

const app = document.querySelector('#app');
let currentView = 'dashboard';
let selectedTeamId = null;

window.navigate = (view, teamId = null) => {
  currentView = view;
  selectedTeamId = teamId;
  render();
};

function render() {
  if (currentView === 'dashboard') {
    renderDashboard();
  } else if (currentView === 'standings') {
    app.innerHTML = renderStandings();
  } else if (currentView === 'roster') {
    const teamId = selectedTeamId || store.state.userTeamId;
    app.innerHTML = renderRoster(teamId);
  } else if (currentView === 'boxscore') {
    app.innerHTML = renderBoxScore();
  } else if (currentView === 'rankings') {
    app.innerHTML = renderRankings();
  }
}

function renderDashboard() {
  const userTeam = store.getUserTeam();
  const nextMatch = store.getNextUserMatch();
  const opponent = nextMatch ? store.getTeamById(nextMatch.home === userTeam.id ? nextMatch.away : nextMatch.home) : null;
  const lastResult = store.state.lastMatchResult;

  app.innerHTML = `
    <header class="dashboard-header">
      <div>
        <h1>BASKETBALL GM SIM</h1>
        <p style="color: var(--text-secondary)">Team Power: <strong style="color: var(--accent-color)">${userTeam.getPower()}</strong></p>
      </div>
      <div id="game-status">Season ${store.state.season} - ${userTeam.name}</div>
    </header>
    <main>
      <div class="grid">
        <div class="card">
          <h2>Next Game</h2>
          ${opponent ? `
            <p>${userTeam.name} vs <strong>${opponent.name}</strong></p>
            <p style="font-size: 0.8rem; color: var(--text-secondary)">Opponent Power: ${opponent.getPower()}</p>
            <button id="sim-game">Simulate Game</button>
          ` : '<p>Season Finished!</p>'}
        </div>
        <div class="card">
          <h2>Standings</h2>
          <p>Record: ${userTeam.wins}W - ${userTeam.losses}L</p>
          <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
            <button onclick="window.navigate('standings')">View League</button>
            <button onclick="window.navigate('rankings')">View Leaders</button>
          </div>
        </div>
        <div class="card">
          <h2>Roster</h2>
          <p>${userTeam.roster.length} Players Active</p>
          <button onclick="window.navigate('roster', '${userTeam.id}')">Manage Team</button>
        </div>
      </div>
      ${lastResult ? `
      <div class="card" style="grid-column: span 3; margin-top: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h2 style="margin: 0;">Game Summary</h2>
          <div style="display: flex; gap: 10px;">
            <button class="secondary" onclick="window.navigate('boxscore')">Detailed Stats</button>
            <button class="danger" onclick="store.reset(); window.location.reload();">Reset Save</button>
          </div>
        </div>
        <div style="background: rgba(15, 23, 42, 0.5); padding: 1.5rem; border-radius: 8px; border: 1px solid #334155;">
          <div style="display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 2rem; margin-bottom: 1.5rem;">
            <div style="text-align: right;">
              <h3 style="margin: 0; color: var(--accent-color)">${lastResult.boxScore[0].teamName}</h3>
              <div style="font-size: 2.5rem; font-weight: 800; margin: 0.5rem 0;">${lastResult.scores.home}</div>
            </div>
            <div style="font-size: 1.5rem; color: var(--text-secondary); opacity: 0.5;">VS</div>
            <div style="text-align: left;">
              <h3 style="margin: 0; color: var(--accent-light)">${lastResult.boxScore.find(p => p.teamName !== lastResult.boxScore[0].teamName).teamName}</h3>
              <div style="font-size: 2.5rem; font-weight: 800; margin: 0.5rem 0;">${lastResult.scores.away}</div>
            </div>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; border-top: 1px solid #334155; padding-top: 1rem;">
            ${[lastResult.boxScore[0].teamName, lastResult.boxScore.find(p => p.teamName !== lastResult.boxScore[0].teamName).teamName].map(team => {
    const teamPlayers = lastResult.boxScore.filter(p => p.teamName === team);
    const topScorer = [...teamPlayers].sort((a, b) => b.points - a.points)[0];
    const teamPts = teamPlayers.reduce((s, p) => s + p.points, 0);
    const teamReb = teamPlayers.reduce((s, p) => s + p.rebounds, 0);
    const teamAst = teamPlayers.reduce((s, p) => s + p.assists, 0);
    return `
                <div style="padding: 10px;">
                  <h4 style="margin: 0 0 8px 0; color: var(--text-secondary); font-size: 0.8rem; text-transform: uppercase;">Top Performer</h4>
                  <div style="font-weight: bold; margin-bottom: 4px;">${topScorer.name}</div>
                  <div style="font-size: 0.9rem; color: var(--accent-color)">${topScorer.points} PTS, ${topScorer.rebounds} REB, ${topScorer.assists} AST</div>
                  <div style="margin-top: 10px; font-size: 0.8rem; opacity: 0.7;">
                    Team: ${teamReb} REB, ${teamAst} AST, ${teamPts} PTS
                  </div>
                </div>
              `;
  }).join('')}
          </div>
        </div>
      </div>
    ` : '<p class="card" style="grid-column: span 3; margin-top: 1rem; text-align: center; padding: 2rem;">No games played yet.</p>'}
      </div>
    </main>
  `;

  const simBtn = document.getElementById('sim-game');
  if (simBtn) {
    simBtn.onclick = () => {
      if (!nextMatch) return;

      const result = store.runUserMatch(nextMatch);

      // 他の試合も進める (自分より前の未消化試合を消化)
      store.advanceLeague();

      store.state.lastMatchResult = result;
      store.save();
      window.navigate('boxscore');
    };
  }
}

render();
console.log("Game Initialized", store.state.teams);
