import { store } from '../state/store.js';

export function renderRoster(navigate) {
  const userTeam = store.getUserTeam();

  return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Team Roster: ${userTeam.name}</h2>
        <button onclick="window.navigate('dashboard')">Back to Dashboard</button>
      </div>
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
          <thead>
            <tr style="border-bottom: 2px solid var(--accent-color); text-align: left;">
              <th style="padding: 10px;">Name</th>
              <th style="padding: 10px;">Age</th>
              <th style="padding: 10px;">Height</th>
              <th style="padding: 10px;">3PT</th>
              <th style="padding: 10px;">Inside</th>
              <th style="padding: 10px;">DEF</th>
              <th style="padding: 10px;">REB</th>
              <th style="padding: 10px;">STA</th>
              <th style="padding: 10px;">IQ</th>
              <th style="padding: 10px;">POT</th>
            </tr>
          </thead>
          <tbody>
            ${userTeam.roster.map(player => `
              <tr style="border-bottom: 1px solid #334155;">
                <td style="padding: 10px; font-weight: bold;">${player.name}</td>
                <td style="padding: 10px;">${player.age}</td>
                <td style="padding: 10px;">${player.attributes.height}cm</td>
                <td style="padding: 10px;">${Math.round(player.attributes.threePoint)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.inside)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.defense)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.rebound)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.stamina)}</td>
                <td style="padding: 10px;">${Math.round(player.attributes.iq)}</td>
                <td style="padding: 10px; color: var(--accent-color);">
                  ${player.scouted
      ? Math.round(player.potential)
      : `<button style="padding: 4px 8px; font-size: 0.7rem;" onclick="window.scoutPlayer('${player.id}')">Scout</button>`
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

window.scoutPlayer = (playerId) => {
  store.scoutPlayer(playerId);
  window.navigate('roster'); // Refresh
};
