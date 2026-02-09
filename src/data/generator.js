import { Player, Team } from './models.js';

const FIRST_NAMES = ['Kai', 'Sho', 'Ren', 'Yuto', 'Haru', 'Sora', 'Kaito', 'Riku', 'Takeru', 'Daiki', 'James', 'Kevin', 'Stephen', 'Luka', 'Nikola'];
const LAST_NAMES = ['Ikeda', 'Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones'];
const CITIES = ['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Sapporo', 'Yokohama', 'Kyoto', 'Hiroshima', 'Sendai', 'Chiba', 'New York', 'Los Angeles', 'Chicago', 'Miami', 'Golden State', 'Boston'];

/**
 * 指定された範囲のランダムな数値を返す
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * ランダムな選手を生成
 */
export function generateRandomPlayer() {
    const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];

    // ポジションに応じた身長のベース設定 (PG: 185, SG: 195, SF: 200, PF: 205, C: 212)
    const posRand = Math.random();
    let baseHeight = 180;
    if (posRand < 0.2) baseHeight = 185; // PG
    else if (posRand < 0.4) baseHeight = 195; // SG
    else if (posRand < 0.6) baseHeight = 200; // SF
    else if (posRand < 0.8) baseHeight = 205; // PF
    else baseHeight = 212; // C

    const height = baseHeight + getRandomInt(-5, 5);
    const potential = getRandomInt(60, 95);

    // 身長による属性ボーナス/ペナルティ
    // 高い：inside, reboundにプラス、speed, dribbleにマイナス
    const heightBonus = (height - 195) / 10; // 195cmを基準

    const attributes = {
        speed: Math.max(30, Math.min(99, getRandomInt(50, 90) - heightBonus * 10)),
        dribble: Math.max(30, Math.min(99, getRandomInt(50, 90) - heightBonus * 8)),
        pass: getRandomInt(50, 90),
        defense: getRandomInt(50, 90),
        inside: Math.max(30, Math.min(99, getRandomInt(50, 90) + heightBonus * 10)),
        middle: getRandomInt(50, 90),
        threePoint: Math.max(30, Math.min(99, getRandomInt(40, 85) - heightBonus * 5)),
        rebound: Math.max(30, Math.min(99, getRandomInt(50, 90) + heightBonus * 12)),
        stamina: getRandomInt(60, 95),
        iq: getRandomInt(50, 95),
        height: height
    };

    return new Player({
        name: `${firstName} ${lastName}`,
        age: getRandomInt(19, 35),
        attributes,
        potential
    });
}

/**
 * 30チームを生成
 */
export function generateLeague() {
    const teams = [];
    const usedCityNames = new Set();

    for (let i = 0; i < 30; i++) {
        let cityName = CITIES[i % CITIES.length];
        if (usedCityNames.has(cityName)) {
            cityName = `${cityName} ${Math.floor(i / CITIES.length) + 1}`;
        }
        usedCityNames.add(cityName);

        const roster = [];
        for (let j = 0; j < 15; j++) {
            roster.push(generateRandomPlayer());
        }

        teams.push(new Team({
            name: `${cityName} Ballers`,
            location: cityName,
            roster: roster
        }));
    }

    return teams;
}
