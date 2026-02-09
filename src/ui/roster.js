import { store } from '../state/store.js';

export function renderRoster(teamId) {
  const team = store.getTeamById(teamId);
  const isUserTeam = teamId === store.state.userTeamId;

  return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Team Roster: ${team.name} ${isUserTeam ? '(My Team)' : ''}</h2>
        <button onclick="window.navigate('dashboard')">Back to Dashboard</button>
      </div>
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem;">
          <thead>
            <tr style="border-bottom: 2px solid var(--accent-color); text-align: left;">
              <th style="padding: 10px;">Pos</th>
              <th style="padding: 10px;">Name</th>
              <th style="padding: 10px;">Age</th>
              <th style="padding: 10px;">OVR</th>
              <th style="padding: 10px;">SPD</th>
              <th style="padding: 10px;">MID</th>
              <th style="padding: 10px;">3PT</th>
              <th style="padding: 10px;">INS</th>
              <th style="padding: 10px;">DEF</th>
              <th style="padding: 10px;">REB</th>
              <th style="padding: 10px;">POT</th>
            </tr>
          </thead>
          <tbody>
            ${team.roster.sort((a, b) => b.getOverall() - a.getOverall()).map(player => `
              <tr style="border-bottom: 1px solid #334155;">
                <td style="padding: 10px; color: var(--text-secondary);">${player.position}</td>
                <td style="padding: 10px; font-weight: bold;">${player.name}</td>
                <td style="padding: 10px;">${player.age}</td>
                <td style="padding: 10px; font-weight: bold; color: var(--accent-color);">${player.getOverall()}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.speed)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.middle)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.threePoint)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.inside)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.defense)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.rebound)}</td>
                <td style="padding: 10px; color: var(--success);">
                  ${player.scouted
      ? Math.round(player.potential)
      : `<button style="padding: 4px 10px; font-size: 0.7rem;" onclick="window.scoutPlayer('${player.id}', '${team.id}')">Scout</button>`
    }
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.scoutPlayer = (playerId, teamId) => {
  store.scoutPlayer(playerId, teamId);
  window.navigate('roster', teamId); // Refresh
};
