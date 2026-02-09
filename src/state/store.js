import { Player, Team } from '../data/models.js';
import { generateLeague } from '../data/generator.js';
import { MatchSim } from '../engine/matchSim.js';

const STORAGE_KEY = 'basketball_gm_save';

class GameStore {
    constructor() {
        this.state = this.load();
        if (!this.state) {
            this.state = this.initialState();
            this.save();
        } else {
            // オブジェクトを再生成してメソッドを復旧 (Hydration)
            this.hydrate();
        }
    }

    initialState() {
        const teams = generateLeague();
        const userTeam = teams[0];
        // ユーザーチームの選手は最初からスカウト済み
        userTeam.roster.forEach(p => p.scouted = true);

        return {
            teams,
            userTeamId: userTeam.id,
            currentDate: { year: 2026, month: 10, day: 25 },
            season: 1,
            schedule: this.generateSchedule(teams),
            history: [],
            lastMatchResult: null,
            currentScheduleIndex: 0
        };
    }

    hydrate() {
        this.state.teams = this.state.teams.map(tData => {
            const team = new Team(tData);
            team.wins = tData.wins;
            team.losses = tData.losses;
            team.roster = tData.roster.map(pData => new Player(pData));
            return team;
        });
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

        // ユーザーの試合のインデックスを取得
        const userMatchIndex = this.state.schedule.indexOf(userMatch);

        // ユーザーの試合より前にある未消化の試合をすべて消化する
        // これにより、全チームの試合数が揃う
        for (let i = 0; i < userMatchIndex; i++) {
            const match = this.state.schedule[i];
            if (!match.played) {
                this.simulateMatch(match);
            }
        }
    }

    runUserMatch(match) {
        const result = this.simulateMatch(match);
        return result;
    }

    simulateMatch(match) {
        const home = this.getTeamById(match.home);
        const away = this.getTeamById(match.away);

        const sim = new MatchSim(home, away);
        const result = sim.simulate();

        if (result.scores.home > result.scores.away) {
            home.wins++;
            away.losses++;
        } else {
            away.wins++;
            home.losses++;
        }

        // 出場選手の試合数カウント
        home.roster.forEach(p => p.stats.gamesPlayed++);
        away.roster.forEach(p => p.stats.gamesPlayed++);

        match.played = true;
        match.result = result.scores;

        return result;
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

    scoutPlayer(playerId, teamId) {
        const team = this.getTeamById(teamId);
        const player = team.roster.find(p => p.id === playerId);
        if (player) {
            player.scouted = true;
            this.save();
        }
    }
}

export const store = new GameStore();
