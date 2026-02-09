import { store } from '../state/store.js';

export function renderBoxScore() {
  const lastResult = store.state.lastMatchResult;
  if (!lastResult || !lastResult.boxScore) return '<p>No match data available.</p>';

  // 活躍度 (EFF) でソート: (PTS + REB + AST + STL + BLK) - ((FGA - FGM) + TO)
  const players = lastResult.boxScore.map(p => {
    const eff = (p.points + p.rebounds + p.assists + p.steals + p.blocks) - ((p.fga - p.fgm) + p.turnovers);
    return { ...p, eff };
  }).sort((a, b) => b.eff - a.eff);

  const { home: homeScore, away: awayScore } = lastResult.scores;
  const homeWon = homeScore > awayScore;

  // 最初の選手のチーム名をHomeと仮定（MatchSimの実装上、Homeが先にループされる）
  const homeTeamName = lastResult.boxScore[0]?.teamName;
  const awayTeamName = lastResult.boxScore.find(p => p.teamName !== homeTeamName)?.teamName;

  const calculateTotals = (teamName) => {
    const teamPlayers = players.filter(p => p.teamName === teamName);
    return {
      points: teamPlayers.reduce((sum, p) => sum + p.points, 0),
      rebounds: teamPlayers.reduce((sum, p) => sum + p.rebounds, 0),
      assists: teamPlayers.reduce((sum, p) => sum + p.assists, 0),
      steals: teamPlayers.reduce((sum, p) => sum + p.steals, 0),
      blocks: teamPlayers.reduce((sum, p) => sum + p.blocks, 0),
      fgm: teamPlayers.reduce((sum, p) => sum + p.fgm, 0),
      fga: teamPlayers.reduce((sum, p) => sum + p.fga, 0),
      tpm: teamPlayers.reduce((sum, p) => sum + p.tpm, 0),
      tpa: teamPlayers.reduce((sum, p) => sum + p.tpa, 0),
      turnovers: teamPlayers.reduce((sum, p) => sum + p.turnovers, 0)
    };
  };

  const homeTotals = calculateTotals(homeTeamName);
  const awayTotals = calculateTotals(awayTeamName);

  const renderRow = (p, isTotal = false) => `
    <tr style="border-bottom: 1px solid #334155; ${isTotal ? 'background: rgba(255,255,255,0.05); font-weight: bold;' : ''}">
      <td style="padding: 10px;">${isTotal ? 'TOTAL' : p.name}</td>
      <td style="padding: 10px; color: var(--text-secondary)">${p.teamName.split(' ')[0]}</td>
      <td style="padding: 10px;">${p.points}</td>
      <td style="padding: 10px;">${p.rebounds}</td>
      <td style="padding: 10px;">${p.assists}</td>
      <td style="padding: 10px;">${p.steals}</td>
      <td style="padding: 10px;">${p.blocks}</td>
      <td style="padding: 10px;">${p.fgm}/${p.fga}</td>
      <td style="padding: 10px;">${p.tpm}/${p.tpa}</td>
      <td style="padding: 10px;">${p.turnovers}</td>
      <td style="padding: 10px; font-weight: bold; color: var(--accent-color)">${isTotal ? '-' : p.eff}</td>
    </tr>
  `;

  return `
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <div>
            <h2 style="margin: 0;">Box Score: ${homeScore} - ${awayScore}</h2>
            <div style="display: flex; gap: 10px; margin-top: 5px; font-size: 0.9rem;">
                <span style="color: ${homeWon ? 'var(--success)' : 'var(--danger)'}">
                    ${homeTeamName}: ${homeWon ? 'Win' : 'Loss'}
                </span>
                <span style="color: ${!homeWon ? 'var(--success)' : 'var(--danger)'}">
                    ${awayTeamName}: ${!homeWon ? 'Win' : 'Loss'}
                </span>
            </div>
        </div>
        <button onclick="window.navigate('dashboard')">Close</button>
      </div>
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.8rem;">
          <thead>
            <tr style="border-bottom: 2px solid var(--accent-color); text-align: left;">
              <th style="padding: 10px;">Player</th>
              <th style="padding: 10px;">Team</th>
              <th style="padding: 10px;">PTS</th>
              <th style="padding: 10px;">REB</th>
              <th style="padding: 10px;">AST</th>
              <th style="padding: 10px;">STL</th>
              <th style="padding: 10px;">BLK</th>
              <th style="padding: 10px;">FG</th>
              <th style="padding: 10px;">3PT</th>
              <th style="padding: 10px;">TO</th>
              <th style="padding: 10px; color: var(--accent-color)">EFF</th>
            </tr>
          </thead>
          <tbody>
            ${players.filter(p => p.teamName === homeTeamName).map(p => renderRow(p)).join('')}
            ${renderRow({ ...homeTotals, teamName: homeTeamName }, true)}
            <tr style="height: 20px;"></tr>
            ${players.filter(p => p.teamName === awayTeamName).map(p => renderRow(p)).join('')}
            ${renderRow({ ...awayTotals, teamName: awayTeamName }, true)}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
