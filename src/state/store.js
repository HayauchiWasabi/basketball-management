import { generateLeague } from '../data/generator.js';

const STORAGE_KEY = 'basketball_gm_save';

class GameStore {
    constructor() {
        this.state = this.load() || this.initialState();
    }

    initialState() {
        const teams = generateLeague();
        return {
            teams,
            userTeamId: teams[0].id, // 最初は最初のチームをユーザーチームとする
            currentDate: { year: 2026, month: 10, day: 25 },
            season: 1,
            schedule: this.generateSchedule(teams),
            history: [],
            lastMatchResult: null,
            currentScheduleIndex: 0
        };
    }

    /**
     * 総当り戦のスケジュールを生成
     */
    generateSchedule(teams) {
        const schedule = [];
        const teamIds = teams.map(t => t.id);

        // 簡易的な総当り: 各チームが他の全チームとホーム&アウェイで対戦 (29 * 2 = 58試合ずつ)
        // 実際はもっと多いが、MVPなので各対戦相手と2回ずつ
        for (let i = 0; i < teamIds.length; i++) {
            for (let j = i + 1; j < teamIds.length; j++) {
                schedule.push({ home: teamIds[i], away: teamIds[j], played: false });
                schedule.push({ home: teamIds[j], away: teamIds[i], played: false });
            }
        }

        // スケジュールをシャッフル
        return schedule.sort(() => Math.random() - 0.5);
    }

    save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    }

    load() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    }

    reset() {
        const newState = this.initialState();
        this.state = newState;
        this.save();
    }

    /**
     * 次のユーザーチームの試合を取得
     */
    getNextUserMatch() {
        return this.state.schedule.find(m =>
            !m.played && (m.home === this.state.userTeamId || m.away === this.state.userTeamId)
        );
    }

    /**
     * 全チームの「現在のスロット」の試合を一括シミュレーション（ユーザーの試合を除く）
     * 実際はユーザーが1試合進めるごとに、リーグ全体の他の試合も進む形式にする
     */
    advanceLeague() {
        const userMatch = this.getNextUserMatch();
        if (!userMatch) return;

        // ユーザーの試合と同じ「ラウンド」にある未消化の試合をいくつか消化する
        // 簡易的に、未消化の試合を上から15試合（15カード分）消化
        let processed = 0;
        for (let i = 0; i < this.state.schedule.length && processed < 15; i++) {
            const match = this.state.schedule[i];
            if (!match.played && match.home !== this.state.userTeamId && match.away !== this.state.userTeamId) {
                this.simulateMatch(match);
                processed++;
            }
        }
    }

    simulateMatch(match) {
        const home = this.state.teams.find(t => t.id === match.home);
        const away = this.state.teams.find(t => t.id === match.away);

        // MatchSimを使わずに簡易シミュレーション（高速化のため）
        const homePower = home.roster.reduce((sum, p) => sum + p.attributes.inside + p.attributes.threePoint, 0);
        const awayPower = away.roster.reduce((sum, p) => sum + p.attributes.inside + p.attributes.threePoint, 0);

        const homeScore = Math.floor(Math.random() * 40) + 80 + (homePower > awayPower ? 5 : 0);
        const awayScore = Math.floor(Math.random() * 40) + 80 + (awayPower > homePower ? 5 : 0);

        if (homeScore > awayScore) {
            home.wins++;
            away.losses++;
        } else {
            away.wins++;
            home.losses++;
        }

        match.played = true;
        match.result = { homeScore, awayScore };
    }

    /**
     * ユーザーチームを設定
     */
    setUserTeam(teamId) {
        this.state.userTeamId = teamId;
        this.save();
    }

    getUserTeam() {
        return this.state.teams.find(t => t.id === this.state.userTeamId);
    }

    getTeamById(id) {
        return this.state.teams.find(t => t.id === id);
    }

    scoutPlayer(playerId) {
        const userTeam = this.getUserTeam();
        const player = userTeam.roster.find(p => p.id === playerId);
        if (player) {
            player.scouted = true;
            this.save();
        }
    }
}

export const store = new GameStore();
