import './style.css';
import { store } from './state/store.js';
import { MatchSim } from './engine/matchSim.js';
import { renderStandings } from './ui/standings.js';
import { renderRoster } from './ui/roster.js';

const app = document.querySelector('#app');
let currentView = 'dashboard';

window.navigate = (view) => {
  currentView = view;
  render();
};

function render() {
  if (currentView === 'dashboard') {
    renderDashboard();
  } else if (currentView === 'standings') {
    app.innerHTML = renderStandings();
  } else if (currentView === 'roster') {
    app.innerHTML = renderRoster();
  }
}

function renderDashboard() {
  const userTeam = store.getUserTeam();
  const nextMatch = store.getNextUserMatch();
  const opponent = nextMatch ? store.getTeamById(nextMatch.home === userTeam.id ? nextMatch.away : nextMatch.home) : null;
  const lastResult = store.state.lastMatchResult;

  app.innerHTML = `
    <header class="dashboard-header">
      <h1>BASKETBALL GM SIM</h1>
      <div id="game-status">Season ${store.state.season} - ${userTeam.name}</div>
    </header>
    <main>
      <div class="grid">
        <div class="card">
          <h2>Next Game</h2>
          ${opponent ? `
            <p>${userTeam.name} vs <strong>${opponent.name}</strong></p>
            <button id="sim-game">Simulate Game</button>
          ` : '<p>Season Finished!</p>'}
        </div>
        <div class="card">
          <h2>Standings</h2>
          <p>Record: ${userTeam.wins}W - ${userTeam.losses}L</p>
          <button onclick="window.navigate('standings')">View League</button>
        </div>
        <div class="card">
          <h2>Roster</h2>
          <p>${userTeam.roster.length} Players Active</p>
          <button onclick="window.navigate('roster')">Manage Team</button>
        </div>
      </div>
      <div id="log-output" class="card" style="margin-top: 2rem; max-height: 400px; overflow-y: auto;">
        <h3>Last Game Log</h3>
        ${lastResult ? `
          <h4>Result: ${lastResult.scores.home} - ${lastResult.scores.away}</h4>
          <ul>
            ${lastResult.logs.slice(-20).map(l => `<li>${l}</li>`).join('')}
          </ul>
        ` : '<p>No games played yet.</p>'}
      </div>
    </main>
  `;

  const simBtn = document.getElementById('sim-game');
  if (simBtn) {
    simBtn.onclick = () => {
      if (!nextMatch) return;

      const homeTeam = store.getTeamById(nextMatch.home);
      const awayTeam = store.getTeamById(nextMatch.away);
      const sim = new MatchSim(homeTeam, awayTeam);
      const result = sim.simulate();

      // 結果を反映
      if (result.scores.home > result.scores.away) {
        homeTeam.wins++;
        awayTeam.losses++;
      } else {
        awayTeam.wins++;
        homeTeam.losses++;
      }

      nextMatch.played = true;
      nextMatch.result = result.scores;

      // 他の試合も進める
      store.advanceLeague();

      store.state.lastMatchResult = result;
      store.save();
      renderDashboard();
    };
  }
}

render();
console.log("Game Initialized", store.state.teams);
