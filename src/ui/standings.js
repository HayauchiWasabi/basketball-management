import { store } from '../state/store.js';

export function renderStandings(navigate) {
  const teams = [...store.state.teams].sort((a, b) => {
    const winPctA = a.wins / (a.wins + a.losses || 1);
    const winPctB = b.wins / (b.wins + b.losses || 1);
    return winPctB - winPctA;
  });

  return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>League Standings</h2>
        <button onclick="window.navigate('dashboard')">Back to Dashboard</button>
      </div>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="border-bottom: 2px solid var(--accent-color); text-align: left;">
            <th style="padding: 10px;">Rank</th>
            <th style="padding: 10px;">Team</th>
            <th style="padding: 10px;">Power</th>
            <th style="padding: 10px;">Wins</th>
            <th style="padding: 10px;">Losses</th>
            <th style="padding: 10px;">Win %</th>
          </tr>
        </thead>
        <tbody>
          ${teams.map((team, index) => `
            <tr style="border-bottom: 1px solid #334155; ${team.id === store.state.userTeamId ? 'background-color: #0c4a6e;' : ''}">
              <td style="padding: 10px;">${index + 1}</td>
              <td style="padding: 10px; cursor: pointer; color: var(--accent-color);" onclick="window.navigate('roster', '${team.id}')">${team.name}</td>
              <td style="padding: 10px;">${team.getPower()}</td>
              <td style="padding: 10px;">${team.wins}</td>
              <td style="padding: 10px;">${team.losses}</td>
              <td style="padding: 10px;">${(team.wins / (team.wins + team.losses || 1)).toFixed(3)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}
