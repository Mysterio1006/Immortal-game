import { GameState, Quality, AlchemyRates, AlchemyTask, AlchemyCompletionResult, AlchemyState, StatsState, ItemAdd } from '../types.js';
import { PILL_DEFS, QUALITIES } from '../config.js';
import { getBonus, addItemsToState } from './inventory.js';

export const getAlchemyRates = (state: GameState, pillId: string, plantQuality: Quality, usedMatId: string): AlchemyRates => {
    const def = PILL_DEFS[pillId];
    const pillKeys = Object.keys(PILL_DEFS);
    const pillIndex = pillKeys.indexOf(pillId);

    const pillTier = def.matId === 'm_mortal' ? 1 : def.matId === 'm_spirit' ? 2 : 3;
    const matTier = usedMatId === 'm_mortal' ? 1 : usedMatId === 'm_spirit' ? 2 : 3;
    const tierDiff = matTier - pillTier;

    const baseSuccess = 0.85 - (pillIndex * 0.04);
    const skillBonus = (state.alchemy.level * 0.03) + ((state.facilities?.cauldron || 0) * 0.05) + getBonus(state, 'pill_success');

    const matSuccessBonus = tierDiff * 0.25;
    const matUpgradeBonus = tierDiff > 0 ? tierDiff * 0.20 : (tierDiff < 0 ? -1 : 0);

    const successRate = Math.min(1.0, Math.max(0.01, baseSuccess + skillBonus + matSuccessBonus));
    const upgradeChance = tierDiff < 0 ? 0 : (state.alchemy.level * 0.03) + ((state.facilities?.cauldron || 0) * 0.05) + matUpgradeBonus;

    const qIdx = QUALITIES.indexOf(plantQuality);
    const timeReduction = Math.max(0.4, 1 - (state.alchemy.level * 0.04) - ((state.facilities?.cauldron || 0) * 0.02));
    const timeMult = (1 + qIdx * 0.15) * timeReduction;
    const timePerPill = Math.max(1, def.baseTime * timeMult);

    return { successRate, upgradeChance, timePerPill, tierDiff };
};

export const executeAlchemy = (state: GameState, task: AlchemyTask): AlchemyCompletionResult => {
    const rates = getAlchemyRates(state, task.pillId, task.baseQuality, task.matId);
    const baseQIdx = QUALITIES.indexOf(task.baseQuality);

    let successCount = 0;
    const results: Record<Quality, number> = { '劣': 0, '良': 0, '优': 0, '佳': 0, '极': 0 };

    for (let i = 0; i < task.qty; i++) {
        if (Math.random() < rates.successRate) {
            successCount++;
            let finalQIdx = baseQIdx;
            const r = Math.random();
            if (r < rates.upgradeChance * 0.2 && finalQIdx < 3) finalQIdx += 2;
            else if (r < rates.upgradeChance && finalQIdx < 4) finalQIdx += 1;
            results[QUALITIES[finalQIdx] as Quality]++;
        }
    }

    const toAdd: ItemAdd[] = [];
    (Object.entries(results) as [Quality, number][]).forEach(([q, count]) => {
        if (count > 0) toAdd.push({ id: task.pillId, type: 'pill', quality: q, qty: count });
    });

    const { inv, tBag, overflowCount } = addItemsToState(state.inventory, state.tempBag, state.bagSize, toAdd);

    const expMultiplier = 1 + Math.floor(Object.keys(PILL_DEFS).indexOf(task.pillId) / 3);
    let newExp = state.alchemy.exp + (task.qty * expMultiplier);
    let newLv = state.alchemy.level;
    while (newLv < 10 && newExp >= (newLv * newLv * 20)) {
        newExp -= (newLv * newLv * 20);
        newLv++;
    }

    const newAlchemy: AlchemyState = { level: newLv, exp: newExp, activeTask: null };

    const newStats: StatsState = {
        daily: { ...state.stats.daily, crafted: (state.stats.daily.crafted || 0) + task.qty },
        weekly: { ...state.stats.weekly, crafted: (state.stats.weekly.crafted || 0) + task.qty },
        total: { ...state.stats.total, crafted: (state.stats.total.crafted || 0) + task.qty },
    };

    const failCount = task.qty - successCount;
    let msg = `炼制完成！成功 ${successCount} 枚`;
    if (failCount > 0) msg += `，废丹 ${failCount} 炉`;
    if (overflowCount > 0) msg += ' (部分溢出)';

    return { inventory: inv, tempBag: tBag, alchemy: newAlchemy, stats: newStats, toast: msg };
};