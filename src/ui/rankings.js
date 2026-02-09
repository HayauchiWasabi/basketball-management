import { store } from '../state/store.js';

export function renderRankings() {
    const allPlayers = [];
    store.state.teams.forEach(team => {
        team.roster.forEach(p => {
            allPlayers.push({
                player: p,
                teamName: team.name
            });
        });
    });

    // 各部門のトップ5を取得
    const getTop5 = (statFn) => {
        return [...allPlayers].sort((a, b) => statFn(b) - statFn(a)).slice(0, 5);
    };

    const ppg = (p) => p.player.stats.points / (p.player.stats.gamesPlayed || 1);
    const rpg = (p) => p.player.stats.rebounds / (p.player.stats.gamesPlayed || 1);
    const apg = (p) => p.player.stats.assists / (p.player.stats.gamesPlayed || 1);

    return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>League Leaders (Per Game)</h2>
        <button onclick="window.navigate('dashboard')">Back</button>
      </div>
      <div class="grid">
        <div class="stats-column">
          <h3>Points (PPG)</h3>
          ${renderList(getTop5(ppg), ppg)}
        </div>
        <div class="stats-column">
          <h3>Rebounds (RPG)</h3>
          ${renderList(getTop5(rpg), rpg)}
        </div>
        <div class="stats-column">
          <h3>Assists (APG)</h3>
          ${renderList(getTop5(apg), apg)}
        </div>
      </div>
    </div>
  `;
}

function renderList(list, statFn) {
    return `
    <ul style="list-style: none; padding: 0;">
      ${list.map((item, i) => `
        <li style="padding: 8px 0; border-bottom: 1px solid #334155; display: flex; justify-content: space-between;">
          <span>${i + 1}. ${item.player.name} (${item.teamName})</span>
          <strong style="color: var(--accent-color)">${statFn(item).toFixed(1)}</strong>
        </li>
      `).join('')}
    </ul>
  `;
}
