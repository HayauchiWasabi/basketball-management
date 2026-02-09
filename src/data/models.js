/**
 * 選手のクラス
 */
export class Player {
    constructor(data) {
        this.id = data.id || Math.random().toString(36).substr(2, 9);
        this.name = data.name;
        this.age = data.age;

        // ステータス
        this.attributes = {
            speed: data.attributes.speed,      // スピード
            dribble: data.attributes.dribble,  // ドリブル
            pass: data.attributes.pass,        // パス
            defense: data.attributes.defense,  // ディフェンス
            inside: data.attributes.inside,    // インサイド
            middle: data.attributes.middle,    // ミドル
            threePoint: data.attributes.threePoint, // 3pt
            rebound: data.attributes.rebound,  // リバウンド
            stamina: data.attributes.stamina,  // スタミナ
            iq: data.attributes.iq,            // IQ
            height: data.attributes.height,    // 身長（cm）
        };

        this.potential = data.potential;      // 潜在能力（隠しパラメータ）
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
}
