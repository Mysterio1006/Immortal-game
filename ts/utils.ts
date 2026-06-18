// ts/utils.ts
import { GameState, Quality, InventoryData } from './types.js';
import { GONGFA_DEFS, QUALITY_MULT, QUALITIES, PILL_DEFS, QUALITY_MULTIPLIERS, REALMS, MATERIALS, ITEMS, PLANT_DEFS, getMaxExp, ORDER_POOLS, MARKET_EVENTS } from './config.js';

export const rollQuality = (): Quality => {
    const r = Math.random();
    if (r < 0.5) return '劣';
    if (r < 0.8) return '良';
    if (r < 0.95) return '优';
    if (r < 0.99) return '佳';
    return '极';
};

export const getInvDictKey = (type: string) => type + 's';
export const getItemKey = (id: string, quality?: string) => quality ? `${id}_${quality}` : id;

export const getBonus = (state: GameState, type: string): number => {
    let total = 0;
    GONGFA_DEFS.forEach(def => {
        const gf = state.gongfa[def.id];
        if (def.type === type && gf && gf.level > 0) {
            total += gf.level * (def.val || 0) * (QUALITY_MULT[gf.quality] || 1);
        }
    });
    return total;
};

export const getUsedSlots = (inv: InventoryData): number => {
    let c = 0;
    if (!inv) return 0;
    ['seeds', 'plants', 'pills', 'materials', 'items'].forEach(cat => {
        if(inv[cat]) for (const k in inv[cat]) { if (inv[cat][k] > 0) c++; }
    });
    return c;
};

// 🌟 修复：加强对象兜底，防止旧档或异常导致的存入物品崩溃
export const addItemsToState = (state: GameState, itemsToAdd: any[]) => {
    const inv = JSON.parse(JSON.stringify(state.inventory || {}));
    ['seeds', 'plants', 'pills', 'materials', 'items'].forEach(k => {
        if (!inv[k]) inv[k] = {};
    });
    
    const tBag = [...(state.tempBag || [])];
    let currentSlots = getUsedSlots(inv);
    let overflowCount = 0;
    const bagSize = state.bagSize || 80;

    itemsToAdd.forEach(it => {
        const dictKey = getInvDictKey(it.type);
        const itemKey = getItemKey(it.id, it.quality);
        
        if (!inv[dictKey]) inv[dictKey] = {};
        
        let exists = (inv[dictKey][itemKey] || 0) > 0;

        if (exists || currentSlots < bagSize) {
            if (!exists) currentSlots++;
            inv[dictKey][itemKey] = (inv[dictKey][itemKey] || 0) + it.qty;
        } else {
            const tbIdx = tBag.findIndex(x => x.id === it.id && x.type === it.type && x.quality === it.quality);
            if (tbIdx >= 0) tBag[tbIdx].qty += it.qty;
            else if (tBag.length < 50) tBag.push(it);
            overflowCount++;
        }
    });
    return { inv, tBag, overflowCount };
};

export const getItemCount = (inv: InventoryData, type: string, id: string, quality?: string) => {
    if (!inv) return 0;
    const dictKey = getInvDictKey(type);
    if (!inv[dictKey]) return 0;
    return inv[dictKey][getItemKey(id, quality)] || 0;
};

export const costItemFromInv = (inv: InventoryData, type: string, id: string, quality: string | undefined, qty: number) => {
    const dictKey = getInvDictKey(type);
    const itemKey = getItemKey(id, quality);
    if (!inv[dictKey]) return false;
    
    if ((inv[dictKey][itemKey] || 0) >= qty) {
        inv[dictKey][itemKey] -= qty;
        if (inv[dictKey][itemKey] <= 0) delete inv[dictKey][itemKey];
        return true;
    }
    return false;
};

export const getAlchemyRates = (state: GameState, pillId: string, plantQuality: Quality, usedMatId: string) => {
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

export const getTradePrice = (state: GameState, type: 'buy'|'sell', itemType: string, id: string, quality: Quality = '良') => {
    const m = state.market[id] || { currentMultiplier: 1, history: [1], playerImpact: 0 };
    if (itemType === 'gongfa') {
        const def = GONGFA_DEFS.find(g => g.id === id)!;
        const discount = type === 'buy' ? (1 - Math.min(0.8, getBonus(state, 'buy_discount') + (state.artifact === 'wealth' ? 0.1 : 0))) : 1;
        return Math.max(1, Math.floor(def.price * m.currentMultiplier * discount));
    }
    
    if (itemType === 'material') return MATERIALS[id].price;
    if (itemType === 'item') return ITEMS[id].price;
    
    const def = PLANT_DEFS.find(p => p.id === id)!;
    const pill = PILL_DEFS[id];
    
    let base = itemType === 'seed' 
        ? (type === 'buy' ? def.baseSeedPrice : Math.max(1, Math.floor(def.baseSeedPrice * 0.5)))
        : itemType === 'plant' 
            ? (type === 'buy' ? Math.floor(def.baseSellPrice * 1.5) : def.baseSellPrice)
            : (type === 'buy' ? Math.floor(pill.price * 1.5) : pill.price);
            
    let p = base * m.currentMultiplier;
    if (itemType !== 'seed') p *= QUALITY_MULTIPLIERS[quality];
    
    if (type === 'buy') {
        p *= (1 - Math.min(0.8, getBonus(state, 'buy_discount') + (state.artifact === 'wealth' ? 0.1 : 0)));
    } else {
        p *= (1 + getBonus(state, 'sell_bonus') + (state.artifact === 'nature' ? 0.15 : 0));
    }
    
    return Math.max(1, Math.floor(p));
};

export const getTotalPassive = (state: GameState) => {
    const maxE = getMaxExp(state.realm, state.level);
    const isMax = state.realm >= REALMS.length - 1 && state.level >= 20;
    if (isMax) return 0;
    
    const arrayBonus = 1 + ((state.facilities?.array || 0) * 0.1);
    const base = (state.passiveExp + (state.artifact === 'power' ? 2 : 0) + getBonus(state, 'passive_exp')) * arrayBonus;
    
    return state.exp >= maxE ? base / 2 : base;
};

export const processTick = (s: GameState, dt: number, isOffline = false) => {
    const updates: Partial<GameState> = { timeSecs: s.timeSecs + dt, lastSaveTime: Date.now() };
    const newToasts: string[] = [];
    
    let earnedStones = 0;
    let earnedExp = 0;
    let grown = 0;
    
    let newOrders = { ...s.orders };
    
    const currentDayStr = Math.floor((s.timeSecs + dt) / 86400).toString();
    const currentWeekStr = Math.floor((s.timeSecs + dt) / (86400 * 7)).toString();
    let newTasks = { ...s.tasks };
    let newStats = { ...s.stats };

    if (newTasks.dailyDate !== currentDayStr) {
        newTasks = { ...newTasks, dailyDate: currentDayStr, dailyActivity: 0, dailyClaimed: [], dailyTaskClaimed: [] };
        newStats = { ...newStats, daily: { login: 1, harvested: 0, crafted: 0, marketBuy: 0, gacha: 0 } };
        
        const dPool = [...ORDER_POOLS.daily].sort(() => Math.random() - 0.5);
        newOrders.daily = dPool.slice(0, 3).map(o => ({ ...o, uid: Math.random().toString(36).substring(2, 9), finished: false }));
        if (!isOffline && s.timeSecs > 0) newToasts.push(`🌅 新的一天开始了，仙盟下发了新的传书委托`);
    }

    if (newTasks.weeklyDate !== currentWeekStr) {
        newTasks = { ...newTasks, weeklyDate: currentWeekStr, weeklyActivity: 0, weeklyClaimed: [], weeklyTaskClaimed: [] };
        newStats = { ...newStats, weekly: { harvested: 0, crafted: 0, stonesSpent: 0, gacha: 0, activity: 0 } };
        
        const wPool = [...ORDER_POOLS.weekly].sort(() => Math.random() - 0.5);
        newOrders.weeklyChoices = wPool.slice(0, 2).map(o => ({ ...o, uid: Math.random().toString(36).substring(2, 9) }));
        newOrders.activeWeekly = null;
    }
    
    updates.tasks = newTasks;
    updates.stats = newStats;

    if (s.wandering.activeTask) {
        if (Math.random() < (dt / 3600) * 0.15) {
            const randomOrder = ORDER_POOLS.wandering[Math.floor(Math.random() * ORDER_POOLS.wandering.length)];
            if (!newOrders.wandering.some((o: any) => o.id === randomOrder.id)) {
                newOrders.wandering = [...newOrders.wandering, { ...randomOrder, uid: Math.random().toString(36).substr(2, 9), expireAt: s.timeSecs + dt + randomOrder.timeLimit }];
                if (!isOffline) newToasts.push(`【云游奇遇】收到新的限时传书！`);
            }
        }
    }
    
    if (newOrders.wandering.length > 0) {
        newOrders.wandering = newOrders.wandering.filter((o: any) => o.expireAt > s.timeSecs + dt);
    }
    updates.orders = newOrders;

    const offMult = isOffline ? 0.2 : 1.0; 
    const speedBonus = getBonus(s, 'plant_speed') + (s.artifact === 'nature' ? 0.2 : 0) + (s.facilities?.soil || 0) * 0.05;
    
    const fields = s.fields.map(f => {
        if (!f || f.timeLeft <= 0) return f;
        const r = f.timeLeft - (dt * (1 + speedBonus));
        if (r <= 0) grown++;
        return { ...f, timeLeft: Math.max(0, r) };
    });
    updates.fields = fields;

    if (s.rootLevel >= 100) {
        const arrayBonus = 1 + ((s.facilities?.array || 0) * 0.1);
        const wanderingPenalty = s.wandering.activeTask ? 0.2 : 1.0;
        const passive = (s.passiveExp + (s.artifact === 'power' ? 2 : 0) + getBonus(s, 'passive_exp')) * arrayBonus * offMult * wanderingPenalty;
        const maxE = getMaxExp(s.realm, s.level);
        const isMax = s.realm >= REALMS.length - 1 && s.level >= 20;
        const overflowBase = getBonus(s, 'overflow_stones');
        
        if (isMax) {
            if (overflowBase > 0) earnedStones = dt * overflowBase * (1 + getBonus(s, 'stones_bonus') + (s.artifact === 'wealth' ? 0.2 : 0)) * offMult;
        } else {
            if (s.exp >= maxE) {
                earnedExp = dt * passive * 0.5;
                if (overflowBase > 0) earnedStones = dt * overflowBase * (1 + getBonus(s, 'stones_bonus') + (s.artifact === 'wealth' ? 0.2 : 0)) * offMult;
            } else {
                const timeToMax = (maxE - s.exp) / passive;
                if (dt > timeToMax) {
                    earnedExp = (maxE - s.exp) + (dt - timeToMax) * passive * 0.5;
                    if (overflowBase > 0) earnedStones = (dt - timeToMax) * overflowBase * (1 + getBonus(s, 'stones_bonus') + (s.artifact === 'wealth' ? 0.2 : 0)) * offMult;
                } else {
                    earnedExp = dt * passive;
                }
            }
        }
    }

    if (earnedStones > 0) updates.spiritStones = s.spiritStones + Math.floor(earnedStones);
    if (earnedExp > 0) updates.exp = s.exp + earnedExp;
    
    if (s.alchemy.activeTask) {
        const task = { ...s.alchemy.activeTask };
        task.timeLeft -= dt;
        if (task.timeLeft <= 0) {
            let successCount = 0;
            const results: Record<string, number> = { '劣': 0, '良': 0, '优': 0, '佳': 0, '极': 0 };
            const rates = getAlchemyRates(s, task.pillId, task.baseQuality, task.matId);
            const baseQIdx = QUALITIES.indexOf(task.baseQuality);

            for (let i = 0; i < task.qty; i++) {
                if (Math.random() < rates.successRate) {
                    successCount++;
                    let finalQIdx = baseQIdx;
                    const r = Math.random();
                    if (r < rates.upgradeChance * 0.2 && finalQIdx < 3) finalQIdx += 2;
                    else if (r < rates.upgradeChance && finalQIdx < 4) finalQIdx += 1;
                    results[QUALITIES[finalQIdx]]++;
                }
            }

            const toAdd: any[] = [];
            Object.entries(results).forEach(([q, count]) => {
                if (count > 0) toAdd.push({ id: task.pillId, type: 'pill', quality: q, qty: count });
            });
            
            const { inv, tBag, overflowCount } = addItemsToState(s, toAdd);
            const expMultiplier = 1 + Math.floor(Object.keys(PILL_DEFS).indexOf(task.pillId) / 3);
            
            let newExp = s.alchemy.exp + (task.qty * expMultiplier);
            let newLv = s.alchemy.level;
            while (newLv < 10 && newExp >= (newLv * newLv * 20)) { newExp -= (newLv * newLv * 20); newLv++; }

            const failCount = task.qty - successCount;
            let msg = `炼制完成！成功 ${successCount} 枚`;
            if (failCount > 0) msg += `，废丹 ${failCount} 炉`;
            if (overflowCount > 0) msg += ' (部分溢出)';

            updates.inventory = inv;
            updates.tempBag = tBag;
            updates.alchemy = { level: newLv, exp: newExp, activeTask: null };
            updates.stats = { ...s.stats, daily: {...s.stats.daily, crafted: (s.stats.daily.crafted || 0) + task.qty}, weekly: {...s.stats.weekly, crafted: (s.stats.weekly.crafted || 0) + task.qty}, total: {...s.stats.total, crafted: (s.stats.total.crafted || 0) + task.qty} };
            newToasts.push(msg);
        } else {
            updates.alchemy = { ...s.alchemy, activeTask: task };
        }
    }

    const currentMonthDay = Math.floor((updates.timeSecs as number) / 86400);
    if (s.gacha.lastResetMonth !== currentMonthDay) updates.gacha = { ...s.gacha, lastResetMonth: currentMonthDay, boughtThisMonth: 0 };

    const resetsPassed = Math.floor((updates.timeSecs as number) / 43200) - Math.floor(s.timeSecs / 43200);
    if (resetsPassed > 0) {
        let newEvent = s.marketEvent;
        if (!newEvent || s.timeSecs > newEvent.expireAt) {
            if (Math.random() < 0.35) {
                const ev = MARKET_EVENTS[Math.floor(Math.random() * MARKET_EVENTS.length)];
                newEvent = { ...ev, expireAt: s.timeSecs + 86400 * (2 + Math.floor(Math.random() * 3)) };
                if (!isOffline) newToasts.push(`【坊市传闻】${ev.name}`);
            } else {
                newEvent = null;
            }
        }
        updates.marketEvent = newEvent;

        const mkt = JSON.parse(JSON.stringify(s.market));
        for (let i = 0; i < Math.min(resetsPassed, 30); i++) {
            PLANT_DEFS.forEach(p => {
                const m = mkt[p.id];
                const eventShift = (newEvent && newEvent.targets.includes(p.id)) ? newEvent.effect * 0.1 : 0;
                let mult = m.currentMultiplier + ((Math.random() - 0.5) * 0.2) + (m.playerImpact * 0.05) + eventShift;
                mult += (1.0 - mult) * 0.06;
                m.currentMultiplier = Math.max(0.15, Math.min(mult, 5.0));
                m.playerImpact *= 0.6;
                m.history.push(m.currentMultiplier);
                if (m.history.length > 30) m.history.shift();
            });
            GONGFA_DEFS.forEach(g => {
                const m = mkt[g.id];
                let mult = m.currentMultiplier + ((Math.random() - 0.5) * 0.2 + m.playerImpact * 0.05);
                mult += (1.0 - mult) * 0.05;
                m.currentMultiplier = Math.max(0.5, Math.min(mult, 3.0));
                m.playerImpact *= 0.6;
                m.history.push(m.currentMultiplier);
                if (m.history.length > 30) m.history.shift();
            });
        }
        updates.market = mkt;
    }

    if (isOffline && dt > 60) updates.offlineReport = { sec: dt, exp: earnedExp, stones: Math.floor(earnedStones), harvested: grown };
    return { updates, newToasts };
};