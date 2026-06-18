// configs/tasks.ts — Activity rewards & task definitions

export const ACTIVITY_REWARDS = {
    daily: [
        { req: 20, stones: 10 },
        { req: 40, stones: 15 },
        { req: 60, tokens: 1 },
        { req: 80, stones: 20 },
        { req: 100, tokens: 2 },
    ],
    weekly: [
        { req: 200, stones: 50 },
        { req: 400, stones: 100 },
        { req: 600, tokens: 3 },
        { req: 800, stones: 200 },
        { req: 1000, tokens: 5 },
    ],
};

export const DAILY_TASKS = [
    { id: 'd_login', desc: '每日登录', target: 1, type: 'login', activity: 10 },
    { id: 'd_harvest_5', desc: '收获灵草 5次', target: 5, type: 'harvested', activity: 5 },
    { id: 'd_harvest_15', desc: '收获灵草 15次', target: 15, type: 'harvested', activity: 10 },
    { id: 'd_craft_3', desc: '炼制丹药 3次', target: 3, type: 'crafted', activity: 10 },
    { id: 'd_craft_10', desc: '炼制丹药 10次', target: 10, type: 'crafted', activity: 10 },
    { id: 'd_buy', desc: '坊市买入 1笔', target: 1, type: 'marketBuy', activity: 5 },
    { id: 'd_sell', desc: '坊市卖出 5笔', target: 5, type: 'marketSell', activity: 10 },
    { id: 'd_order_1', desc: '仙盟传书 1次', target: 1, type: 'orders', activity: 15 },
    { id: 'd_order_3', desc: '仙盟传书 3次', target: 3, type: 'orders', activity: 15 },
    { id: 'd_wandering', desc: '云游归来 1次', target: 1, type: 'wandering', activity: 15 },
    { id: 'd_gacha', desc: '仙缘参悟 1次', target: 1, type: 'gacha', activity: 15 },
];

export const WEEKLY_TASKS = [
    { id: 'w_harvest_50', desc: '收获灵草 50次', target: 50, type: 'harvested', activity: 50 },
    { id: 'w_harvest_150', desc: '收获灵草 150次', target: 150, type: 'harvested', activity: 100 },
    { id: 'w_craft_30', desc: '炼制丹药 30次', target: 30, type: 'crafted', activity: 50 },
    { id: 'w_craft_100', desc: '炼制丹药 100次', target: 100, type: 'crafted', activity: 100 },
    { id: 'w_spend', desc: '消耗 1000 仙石', target: 1000, type: 'stonesSpent', activity: 50 },
    { id: 'w_gacha', desc: '仙缘参悟 10次', target: 10, type: 'gacha', activity: 50 },
    { id: 'w_order_10', desc: '完成仙盟传书 10次', target: 10, type: 'orders', activity: 100 },
    { id: 'w_wandering_5', desc: '完成云游历练 5次', target: 5, type: 'wandering', activity: 100 },
];

export const OBJECTIVE_TASKS = [
    { id: 'o_realm_1', desc: '境界达到 筑基期', target: 1, type: 'realm', tokens: 5 },
    { id: 'o_realm_2', desc: '境界达到 金丹期', target: 2, type: 'realm', tokens: 5 },
    { id: 'o_realm_3', desc: '境界达到 元婴期', target: 3, type: 'realm', tokens: 10 },
    { id: 'o_realm_4', desc: '境界达到 化神期', target: 4, type: 'realm', tokens: 10 },
    { id: 'o_realm_5', desc: '境界达到 渡劫期', target: 5, type: 'realm', tokens: 15 },
    { id: 'o_realm_6', desc: '境界达到 大乘期', target: 6, type: 'realm', tokens: 20 },
    { id: 'o_field_8', desc: '开拓 8块 灵田', target: 8, type: 'fields', stones: 500 },
    { id: 'o_field_16', desc: '开拓 16块 灵田', target: 16, type: 'fields', stones: 2000 },
    { id: 'o_field_32', desc: '开拓 32块 灵田', target: 32, type: 'fields', stones: 5000 },
    { id: 'o_harvest_100', desc: '累计收获 100株 灵草', target: 100, type: 'harvested', stones: 200 },
    { id: 'o_harvest_1000', desc: '累计收获 1000株 灵草', target: 1000, type: 'harvested', stones: 1000 },
    { id: 'o_gacha_50', desc: '累计参悟 50次', target: 50, type: 'gacha', tokens: 5 },
    { id: 'o_gacha_200', desc: '累计参悟 200次', target: 200, type: 'gacha', tokens: 15 },
    { id: 'o_spend_1w', desc: '累计消耗 1万 仙石', target: 10000, type: 'stonesSpent', tokens: 5 },
    { id: 'o_spend_10w', desc: '累计消耗 10万 仙石', target: 100000, type: 'stonesSpent', tokens: 15 },
    { id: 'o_orders_50', desc: '累计交付 50次 传书', target: 50, type: 'orders', stones: 3000 },
    { id: 'o_wandering_20', desc: '累计完成 20次 云游', target: 20, type: 'wandering', stones: 4000 },
];