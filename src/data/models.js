/**
 * 選手のクラス
 */
export class Player {
    constructor(data) {
        this.id = data.id || Math.random().toString(36).substr(2, 9);
        this.name = data.name;
        this.age = data.age;
        this.position = data.position; // PG, SG, SF, PF, C

        // ステータス
        this.attributes = {
            speed: data.attributes.speed,      // スピード
            dribble: data.attributes.dribble,  // ドリブル
            pass: data.attributes.pass,        // パス
            defense: data.attributes.defense,  // ディフェンス
            inside: data.attributes.inside,    // インサイド
            middle: data.attributes.middle,    // ミドルレンジ
            threePoint: data.attributes.threePoint, // 3pt
            rebound: data.attributes.rebound,  // リバウンド
            stamina: data.attributes.stamina,  // スタミナ
            iq: data.attributes.iq,            // IQ
            height: data.attributes.height,    // 身長（cm）
        };

        this.potential = data.potential;      // 潜在能力（最終的な最大Overall）
        this.scouted = data.scouted || false; // スカウト済みかどうか

        // 試合中の動的ステータス
        this.currentStamina = data.attributes.stamina;

        // シーズンを通した統計
        this.stats = {
            gamesPlayed: 0,
            points: 0,
            rebounds: 0,
            assists: 0,
            steals: 0,
            blocks: 0,
            turnovers: 0,
            fgAttempted: 0,
            fgMade: 0,
            threeAttempted: 0,
            threeMade: 0,
        };
    }

    /**
     * ポジションに応じた重み付けで総合値を計算
     */
    getOverall() {
        const attr = this.attributes;
        let weights = {
            speed: 0.1, dribble: 0.1, pass: 0.1, defense: 0.1, inside: 0.1,
            middle: 0.1, threePoint: 0.1, rebound: 0.1, stamina: 0.1, iq: 0.1
        };

        switch (this.position) {
            case 'PG':
                weights = { speed: 0.15, dribble: 0.15, pass: 0.2, defense: 0.1, inside: 0.05, middle: 0.1, threePoint: 0.1, rebound: 0.05, stamina: 0.05, iq: 0.05 };
                break;
            case 'SG':
                weights = { speed: 0.1, dribble: 0.1, pass: 0.1, defense: 0.1, inside: 0.1, middle: 0.15, threePoint: 0.2, rebound: 0.05, stamina: 0.05, iq: 0.05 };
                break;
            case 'SF':
                weights = { speed: 0.1, dribble: 0.1, pass: 0.1, defense: 0.1, inside: 0.1, middle: 0.1, threePoint: 0.1, rebound: 0.1, stamina: 0.1, iq: 0.1 };
                break;
            case 'PF':
                weights = { speed: 0.05, dribble: 0.05, pass: 0.05, defense: 0.1, inside: 0.2, middle: 0.1, threePoint: 0.1, rebound: 0.2, stamina: 0.1, iq: 0.05 };
                break;
            case 'C':
                weights = { speed: 0.05, dribble: 0.05, pass: 0.05, defense: 0.15, inside: 0.25, middle: 0.05, threePoint: 0.05, rebound: 0.25, stamina: 0.05, iq: 0.05 };
                break;
        }

        let weightedSum = 0;
        for (let key in weights) {
            weightedSum += attr[key] * weights[key];
        }
        return Math.round(weightedSum);
    }
}

/**
 * チームのクラス
 */
export class Team {
    constructor(data) {
        this.id = data.id || Math.random().toString(36).substr(2, 9);
        this.name = data.name;
        this.location = data.location;
        this.roster = data.roster || []; // Playerオブジェクトの配列

        this.wins = 0;
        this.losses = 0;

        this.tactics = {
            pace: 50, // 0 (Slow) to 100 (Fast)
            focus: 'balanced', // 'inside', 'middle', 'three', 'balanced'
        };

        this.chemistry = 50; // 0 to 100
    }

    /**
     * チームパワーの計算
     * (上位5名のOverall平均 * 0.7) + (全15名のOverall平均 * 0.3)
     */
    getPower() {
        if (this.roster.length === 0) return 0;

        const overalls = this.roster.map(p => p.getOverall()).sort((a, b) => b - a);
        const top5Avg = overalls.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
        const allAvg = overalls.reduce((a, b) => a + b, 0) / overalls.length;

        return Math.round(top5Avg * 0.7 + allAvg * 0.3);
    }
}
