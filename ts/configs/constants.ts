import { Quality } from '../types.js';

export const QUALITIES: Quality[] = ['劣', '良', '优', '佳', '极'];

export const QUALITY_COLORS_MAP: Record<string, string> = {
    '劣': 'text-gray-400', '良': 'text-mortal', '优': 'text-blue', '佳': 'text-spirit', '极': 'text-stone',
};

export const QUALITY_MULTIPLIERS: Record<string, number> = {
    '劣': 0.8, '良': 1.0, '优': 1.5, '佳': 2.5, '极': 5.0,
};

export const ALCHEMIST_LEVELS = [
    '一品炼丹师', '二品炼丹师', '三品炼丹师', '四品炼丹师',
    '五品炼丹师', '六品炼丹师', '七品炼丹师', '八品炼丹师',
    '九品炼丹师', '炼丹宗师',
];

export const ROOT_QUALITIES = ['残缺', '一等', '二等', '三等', '四等', '五等'];

export const REALMS = [
    '练气', '筑基', '金丹', '元婴', '化神',
    '渡劫', '大乘', '真仙', '地仙', '天仙',
    '金仙', '大罗金仙', '圣人',
];

export const REALM_NAMES: Record<number, string> = {};
REALMS.forEach((name, idx) => { REALM_NAMES[idx] = name; });

export const getStageName = (lv: number): string => lv <= 6 ? '初期' : (lv <= 13 ? '中期' : '圆满');

export const getMaxExp = (realm: number, lv: number): number => {
    const totalLv = realm * 20 + (lv - 1);
    return Math.floor(200 + 40 * Math.pow(totalLv, 1.8) + 1.5 * Math.pow(totalLv, 2.8));
};

export const getTokensCost = (qty: number, bought: number): number => {
    let cost = 0;
    for (let i = 0; i < qty; i++) cost += (50 + (bought + i) * 5);
    return cost;
};

// 🌟 新增：固定的 30 天签到奖励池
export const CHECKIN_REWARDS: Array<{ type: 'stones' | 'tokens'; val: number }> = [
    { type: 'stones', val: 50 }, { type: 'stones', val: 50 }, { type: 'tokens', val: 1 }, { type: 'stones', val: 50 }, { type: 'stones', val: 50 },
    { type: 'tokens', val: 1 }, { type: 'tokens', val: 2 }, { type: 'stones', val: 50 }, { type: 'tokens', val: 1 }, { type: 'stones', val: 50 },
    { type: 'stones', val: 50 }, { type: 'tokens', val: 1 }, { type: 'stones', val: 50 }, { type: 'tokens', val: 2 }, { type: 'tokens', val: 1 },
    { type: 'stones', val: 50 }, { type: 'stones', val: 50 }, { type: 'tokens', val: 1 }, { type: 'stones', val: 50 }, { type: 'stones', val: 50 },
    { type: 'tokens', val: 2 }, { type: 'stones', val: 50 }, { type: 'stones', val: 50 }, { type: 'tokens', val: 1 }, { type: 'stones', val: 50 },
    { type: 'stones', val: 50 }, { type: 'tokens', val: 1 }, { type: 'tokens', val: 2 }, { type: 'stones', val: 50 }, { type: 'tokens', val: 1 },
];