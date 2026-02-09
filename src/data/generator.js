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
export function generateRandomPlayer(forcedPosition = null) {
    const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];

    const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
    const position = forcedPosition || positions[Math.floor(Math.random() * positions.length)];

    // ポジションに応じた身長
    let baseHeight = 180;
    if (position === 'PG') baseHeight = 188;
    else if (position === 'SG') baseHeight = 196;
    else if (position === 'SF') baseHeight = 201;
    else if (position === 'PF') baseHeight = 206;
    else if (position === 'C') baseHeight = 213;

    const height = baseHeight + getRandomInt(-5, 5);
    const heightBonus = (height - 195) / 10;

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

    // ポジション別の属性強化
    if (position === 'PG') { attributes.pass += 10; attributes.dribble += 10; attributes.speed += 5; }
    if (position === 'SG') { attributes.threePoint += 10; attributes.middle += 5; }
    if (position === 'C') { attributes.inside += 10; attributes.rebound += 10; attributes.defense += 5; }

    Object.keys(attributes).forEach(key => {
        if (key !== 'height') attributes[key] = Math.max(30, Math.min(99, attributes[key]));
    });

    const player = new Player({
        name: `${firstName} ${lastName}`,
        age: getRandomInt(19, 35),
        attributes,
        position,
        potential: 0 // 仮
    });

    // Potentialは現在のOverallより高く設定 (若いほど伸びしろがある)
    const currentOverall = player.getOverall();
    player.potential = currentOverall + getRandomInt(2, 12) + Math.max(0, 25 - player.age);
    player.potential = Math.min(99, Math.max(player.potential, currentOverall));

    return player;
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
        // 最低限各ポジションを生成
        roster.push(generateRandomPlayer('PG'));
        roster.push(generateRandomPlayer('SG'));
        roster.push(generateRandomPlayer('SF'));
        roster.push(generateRandomPlayer('PF'));
        roster.push(generateRandomPlayer('C'));
        for (let j = 0; j < 10; j++) {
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
