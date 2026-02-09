/**
 * 試合シミュレーションエンジン
 */
export class MatchSim {
    constructor(homeTeam, awayTeam) {
        this.homeTeam = homeTeam;
        this.awayTeam = awayTeam;
        this.scores = { home: 0, away: 0 };
        this.logs = [];
        this.boxScore = new Map(); // PlayerId -> Stats for this game
        this.possessions = 100;
    }

    simulate() {
        this.homeTeam.roster.forEach(p => {
            p.currentStamina = p.attributes.stamina;
            this.boxScore.set(p.id, this.createEmptyStats(p.name, this.homeTeam.name));
        });
        this.awayTeam.roster.forEach(p => {
            p.currentStamina = p.attributes.stamina;
            this.boxScore.set(p.id, this.createEmptyStats(p.name, this.awayTeam.name));
        });

        for (let p = 0; p < this.possessions; p++) {
            this.handlePossession(this.homeTeam, this.awayTeam, 'home');
            this.handlePossession(this.awayTeam, this.homeTeam, 'away');
        }

        return {
            scores: this.scores,
            logs: this.logs,
            boxScore: Array.from(this.boxScore.values())
        };
    }

    createEmptyStats(name, teamName) {
        return {
            name, teamName, points: 0, rebounds: 0, assists: 0, steals: 0, blocks: 0,
            turnovers: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0
        };
    }

    updateStat(player, stat, amount = 1, statKey = null) {
        // BoxScore (この試合)
        const entry = this.boxScore.get(player.id);
        if (entry) entry[stat] += amount;

        // Cumulative (シーズン累計)
        const key = statKey || this.mapStatToKey(stat);
        if (key && player.stats) {
            player.stats[key] += (stat === 'points' ? amount : 1);
        }
    }

    mapStatToKey(stat) {
        const mapping = {
            points: 'points', rebounds: 'rebounds', assists: 'assists',
            steals: 'steals', blocks: 'blocks', turnovers: 'turnovers',
            fga: 'fgAttempted', fgm: 'fgMade', tpa: 'threeAttempted', tpm: 'threeMade'
        };
        return mapping[stat];
    }

    handlePossession(offense, defense, side) {
        // 1. 出場選手の選定 (上位8名から5名選出)
        const activeOffense = offense.roster.slice(0, 10).sort(() => Math.random() - 0.5).slice(0, 5);
        const activeDefense = defense.roster.slice(0, 10).sort(() => Math.random() - 0.5).slice(0, 5);

        // 2. ボール運び (PGのIQ/Speed判定)
        const pg = activeOffense.find(p => p.position === 'PG') || activeOffense[0];
        const primaryDefender = activeDefense.find(p => p.position === 'PG' || p.position === 'SG') || activeDefense[0];

        // スティール判定
        const stealProb = 0.05 + (primaryDefender.attributes.defense + primaryDefender.attributes.speed - pg.attributes.dribble - pg.attributes.speed) / 400;
        if (Math.random() < stealProb) {
            this.updateStat(primaryDefender, 'steals');
            this.updateStat(pg, 'turnovers');
            this.logs.push(`${defense.name}: ${primaryDefender.name}がスティール！速攻へ`);
            return;
        }

        // 3. 展開 (パス回し)
        let handler = pg;
        let assistant = null;
        if (Math.random() < 0.7) { // 70%の確率でパス
            assistant = handler;
            handler = activeOffense[Math.floor(Math.random() * activeOffense.length)];
        }

        const defender = activeDefense[Math.floor(Math.random() * activeDefense.length)];

        // 4. シュート選択
        const rand = Math.random();
        let type = 'inside';
        if (rand < 0.35) type = 'threePoint';
        else if (rand < 0.7) type = 'middle';

        // 5. ブロック判定 (特にInside/Middle)
        if (type !== 'threePoint') {
            const blockProb = 0.05 + (defender.attributes.height - handler.attributes.height) / 100 + (defender.attributes.defense / 400);
            if (Math.random() < blockProb) {
                this.updateStat(defender, 'blocks');
                this.updateStat(handler, 'fga');
                this.logs.push(`${defense.name}: ${defender.name}が${handler.name}のシュートをブロック！`);
                this.handleRebound(activeOffense, activeDefense, side);
                return;
            }
        }

        // 6. 成功判定
        let basePct = 0.48; // Middle 48%
        if (type === 'threePoint') basePct = 0.34;
        if (type === 'inside') basePct = 0.58;

        const attrDiff = (handler.attributes[type] - defender.attributes.defense) / 500;
        const speedBonus = (handler.attributes.speed - defender.attributes.speed) / 1000;
        const heightDiff = (handler.attributes.height - defender.attributes.height) / 250;
        const staminaPenalty = (100 - handler.currentStamina) / 400;

        const finalProb = basePct + attrDiff + speedBonus + heightDiff - staminaPenalty;

        this.updateStat(handler, 'fga');
        if (type === 'threePoint') {
            this.updateStat(handler, 'tpa');
        }

        if (Math.random() < finalProb) {
            // 成功
            const pts = type === 'threePoint' ? 3 : 2;
            this.scores[side] += pts;
            this.updateStat(handler, 'points', pts);
            this.updateStat(handler, 'fgm');
            if (type === 'threePoint') {
                this.updateStat(handler, 'tpm');
            }

            // アシスト判定
            if (assistant && assistant.id !== handler.id) {
                const assistProb = assistant.attributes.pass / 120;
                if (Math.random() < assistProb) {
                    this.updateStat(assistant, 'assists');
                    this.logs.push(`${offense.name}: ${assistant.name}のパスから${handler.name}が${type === 'threePoint' ? '3pt' : '2pt'}成功 (${this.scores.home}-${this.scores.away})`);
                } else {
                    this.logs.push(`${offense.name}: ${handler.name}が${type === 'threePoint' ? '3pt' : '2pt'}シュート成功 (${this.scores.home}-${this.scores.away})`);
                }
            } else {
                this.logs.push(`${offense.name}: ${handler.name}が決めた！ (${this.scores.home}-${this.scores.away})`);
            }
        } else {
            // 失敗
            this.logs.push(`${offense.name}: ${handler.name}がシュートを外す`);
            this.handleRebound(activeOffense, activeDefense, side);
        }

        // スタミナ消費
        handler.currentStamina -= 0.6;
        activeOffense.forEach(p => p.currentStamina -= 0.1);
    }

    handleRebound(offense, defense, side) {
        // チーム合計のリバウンド能力 + 身長
        const offReb = offense.reduce((sum, p) => sum + p.attributes.rebound + (p.attributes.height - 180), 0);
        const defReb = defense.reduce((sum, p) => sum + p.attributes.rebound + (p.attributes.height - 180), 0) * 2; // ディフェンスリバウンドが有利

        const total = offReb + defReb;
        if (Math.random() < offReb / total) {
            // オフェンスリバウンド (簡易的に誰かに付与)
            const winner = offense[Math.floor(Math.random() * offense.length)];
            this.updateStat(winner, 'rebounds');
        } else {
            // ディフェンスリバウンド
            const winner = defense[Math.floor(Math.random() * defense.length)];
            this.updateStat(winner, 'rebounds');
        }
    }
}
