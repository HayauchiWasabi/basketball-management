/**
 * 試合シミュレーションエンジン
 */
export class MatchSim {
    constructor(homeTeam, awayTeam) {
        this.homeTeam = homeTeam;
        this.awayTeam = awayTeam;
        this.scores = { home: 0, away: 0 };
        this.logs = [];
        this.possessions = 100; // 1試合約100ポゼッション
    }

    simulate() {
        // 試合開始前にスタミナをリセット（簡易的な実装として）
        this.homeTeam.roster.forEach(p => p.currentStamina = p.attributes.stamina);
        this.awayTeam.roster.forEach(p => p.currentStamina = p.attributes.stamina);

        for (let p = 0; p < this.possessions; p++) {
            // 交互に攻撃
            this.handlePossession(this.homeTeam, this.awayTeam, 'home');
            this.handlePossession(this.awayTeam, this.homeTeam, 'away');
        }

        return {
            scores: this.scores,
            logs: this.logs
        };
    }

    handlePossession(offense, defense, side) {
        // 1. ボールハンドラー選定 (とりあえずランダムな上位8名から)
        const activeOffense = offense.roster.slice(0, 8);
        const activeDefense = defense.roster.slice(0, 8);
        const handler = activeOffense[Math.floor(Math.random() * activeOffense.length)];
        const defender = activeDefense[Math.floor(Math.random() * activeDefense.length)];

        // 2. ターンオーバー判定 (Dribble vs Defense)
        const toProb = 0.1 + (defender.attributes.defense - handler.attributes.dribble) / 200;
        if (Math.random() < toProb) {
            handler.stats.turnovers++;
            this.logs.push(`${offense.name}: ${handler.name}がターンオーバー`);
            return;
        }

        // 3. シュートタイプの選択 (3pt, Middle, Inside)
        const rand = Math.random();
        let type = 'inside';
        if (rand < 0.3) type = 'threePoint';
        else if (rand < 0.6) type = 'middle';

        // 4. 成功判定
        let basePct = 0.45; // 基礎成功率 (FG 45%)
        if (type === 'threePoint') basePct = 0.35;
        if (type === 'inside') basePct = 0.55;

        // 属性による補正 (属性差 10につき 2.5% 変化など)
        const attrDiff = (handler.attributes[type] - defender.attributes.defense) / 400;
        const heightDiff = (handler.attributes.height - defender.attributes.height) / 200; // 身長差ボーナス
        const staminaPenalty = (100 - handler.currentStamina) / 500;

        const finalProb = basePct + attrDiff + heightDiff - staminaPenalty;

        handler.stats.fgAttempted++;
        if (type === 'threePoint') handler.stats.threeAttempted++;

        if (Math.random() < finalProb) {
            // 成功
            const pts = type === 'threePoint' ? 3 : 2;
            this.scores[side] += pts;
            handler.stats.points += pts;
            handler.stats.fgMade++;
            if (type === 'threePoint') handler.stats.threeMade++;
            this.logs.push(`${offense.name}: ${handler.name}が${type === 'threePoint' ? '3pt' : '2pt'}シュート成功 (${this.scores.home}-${this.scores.away})`);
        } else {
            // 失敗 -> リバウンド判定
            this.logs.push(`${offense.name}: ${handler.name}がシュート失敗`);
            this.handleRebound(activeOffense, activeDefense, side);
        }

        // スタミナ消費
        handler.currentStamina -= 0.5;
    }

    handleRebound(offense, defense, side) {
        // チーム合計のリバウンド能力 + 身長
        const offReb = offense.reduce((sum, p) => sum + p.attributes.rebound + (p.attributes.height - 180), 0);
        const defReb = defense.reduce((sum, p) => sum + p.attributes.rebound + (p.attributes.height - 180), 0) * 2; // ディフェンスリバウンドが有利

        const total = offReb + defReb;
        if (Math.random() < offReb / total) {
            // オフェンスリバウンド (簡易的に誰かに付与)
            offense[Math.floor(Math.random() * 5)].stats.rebounds++;
        } else {
            // ディフェンスリバウンド
            defense[Math.floor(Math.random() * 5)].stats.rebounds++;
        }
    }
}
