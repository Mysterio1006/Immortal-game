import { GameState, FieldPlot, DailyStats, WeeklyStats, StatsState, TaskState, OrdersState, OfflineReport, TickResult, AlchemyTask, BankState } from '../types.js';
import { REALMS, getMaxExp, ORDER_POOLS } from '../config.js';
import { getBonus } from './inventory.js';
import { executeAlchemy } from './alchemy.js';
import { updateMarketPrices, generateMarketEvent, updateExchangeRate, processBlackMarket } from './market.js';

export const processFieldGrowth = (fields: Array<FieldPlot | null>, dt: number, speedBonus: number): { fields: Array<FieldPlot | null>; grown: number } => {
    let grown = 0;
    const newFields = fields.map(f => {
        if (!f || f.timeLeft <= 0) return f;
        const r = f.timeLeft - (dt * (1 + speedBonus));
        if (r <= 0) grown++;
        return { ...f, timeLeft: Math.max(0, r) };
    });
    return { fields: newFields, grown };
};

export const processPassiveExp = (state: GameState, dt: number, isOffline: boolean): { earnedExp: number; earnedStones: number } => {
    if (state.rootLevel < 100) return { earnedExp: 0, earnedStones: 0 };
    const offMult = isOffline ? 0.2 : 1.0;
    const arrayBonus = 1 + ((state.facilities?.array || 0) * 0.1);
    const wanderingPenalty = state.wandering.activeTask ? 0.2 : 1.0;
    const passive = (state.passiveExp + (state.artifact === 'power' ? 2 : 0) + getBonus(state, 'passive_exp')) * arrayBonus * offMult * wanderingPenalty;
    const maxE = getMaxExp(state.realm, state.level);
    const isMax = state.realm >= REALMS.length - 1 && state.level >= 20;
    const overflowBase = getBonus(state, 'overflow_stones');
    const stonesMult = 1 + getBonus(state, 'stones_bonus') + (state.artifact === 'wealth' ? 0.2 : 0);

    let earnedExp = 0; let earnedStones = 0;
    if (isMax) {
        if (overflowBase > 0) earnedStones = dt * overflowBase * stonesMult * offMult;
    } else {
        if (state.exp >= maxE) {
            earnedExp = dt * passive * 0.5;
            if (overflowBase > 0) earnedStones = dt * overflowBase * stonesMult * offMult;
        } else {
            const timeToMax = (maxE - state.exp) / passive;
            if (dt > timeToMax) {
                earnedExp = (maxE - state.exp) + (dt - timeToMax) * passive * 0.5;
                if (overflowBase > 0) earnedStones = (dt - timeToMax) * overflowBase * stonesMult * offMult;
            } else { earnedExp = dt * passive; }
        }
    }
    return { earnedExp, earnedStones };
};

export const processAlchemy = (state: GameState, dt: number): { updates: Partial<GameState>; toast: string | null } => {
    if (!state.alchemy.activeTask) return { updates: {}, toast: null };
    const task: AlchemyTask = { ...state.alchemy.activeTask };
    task.timeLeft -= dt;
    if (task.timeLeft <= 0) {
        const result = executeAlchemy(state, task);
        return { updates: { inventory: result.inventory, tempBag: result.tempBag, alchemy: result.alchemy, stats: result.stats }, toast: result.toast };
    } else {
        return { updates: { alchemy: { ...state.alchemy, activeTask: task } }, toast: null };
    }
};

export const processMarket = (state: GameState, newTimeSecs: number, isOffline: boolean): { updates: Partial<GameState>; toasts: string[] } => {
    const oldResets = Math.floor(state.timeSecs / 3600);
    const newResets = Math.floor(newTimeSecs / 3600);
    const resetsPassed = newResets - oldResets;
    const toasts: string[] = [];

    if (resetsPassed <= 0) return { updates: {}, toasts };

    const { event: newEvent, toast: eventToast } = generateMarketEvent(newTimeSecs, state.marketEvent, isOffline);
    if (eventToast) toasts.push(eventToast);

    const newMarket = updateMarketPrices(state.market, newEvent, resetsPassed);
    const newExchange = updateExchangeRate(state.exchange, resetsPassed);
    const { bm, toast: bmToast } = processBlackMarket(state.blackMarket, newTimeSecs);
    if (bmToast && !isOffline) toasts.push(bmToast);

    return { updates: { marketEvent: newEvent, market: newMarket, exchange: newExchange, blackMarket: bm }, toasts };
};

export const processOrders = (state: GameState, dt: number, newTimeSecs: number, isOffline: boolean, baseOrders?: OrdersState): { orders: OrdersState; toasts: string[] } => {
    const newOrders: OrdersState = { ...(baseOrders || state.orders) };
    const toasts: string[] = [];
    if (state.wandering.activeTask) {
        if (Math.random() < (dt / 3600) * 0.15) {
            const randomOrder = ORDER_POOLS.wandering[Math.floor(Math.random() * ORDER_POOLS.wandering.length)];
            if (!newOrders.wandering.some(o => o.id === randomOrder.id)) {
                newOrders.wandering = [...newOrders.wandering, { ...randomOrder, uid: Math.random().toString(36).substring(2, 9), expireAt: newTimeSecs + randomOrder.timeLimit }];
                if (!isOffline) toasts.push(`【云游奇遇】收到新的限时传书！`);
            }
        }
    }
    if (newOrders.wandering.length > 0) newOrders.wandering = newOrders.wandering.filter(o => o.expireAt > newTimeSecs);
    return { orders: newOrders, toasts };
};

// 🌟 这里新增了银行业务天数推移与扣款结算
export const processDateResets = (state: GameState, newTimeSecs: number, isOffline: boolean): { tasks: TaskState; stats: StatsState; orders: OrdersState; bank: BankState; spiritStones: number; copperCoins: number; toasts: string[] } => {
    const currentDayStr = Math.floor(newTimeSecs / 86400).toString();
    const currentWeekStr = Math.floor(newTimeSecs / (86400 * 7)).toString();
    let newTasks: TaskState = { ...state.tasks }; let newStats: StatsState = { ...state.stats }; let newOrders: OrdersState = { ...state.orders };
    let newBank: BankState = { ...(state.bank || { demandStones: 0, demandCoins: 0, timeDeposits: [], loans: [] }) };
    if (!newBank.timeDeposits) newBank = { demandStones: 0, demandCoins: 0, timeDeposits: [], loans: [] };
    
    let stones = state.spiritStones || 0; let coins = state.copperCoins || 0;
    const toasts: string[] = [];

    if (!newStats.daily) newStats.daily = { login: 1, harvested: 0, crafted: 0, marketBuy: 0, marketSell: 0, gacha: 0, orders: 0, wandering: 0 };
    if (!newStats.weekly) newStats.weekly = { harvested: 0, crafted: 0, stonesSpent: 0, gacha: 0, activity: 0, marketBuy: 0, marketSell: 0, orders: 0, wandering: 0 };

    if (newTasks.dailyDate !== currentDayStr) {
        newTasks = { ...newTasks, dailyDate: currentDayStr, dailyActivity: 0, dailyClaimed: [], dailyTaskClaimed: [] };
        newStats.daily = { login: 1, harvested: 0, crafted: 0, marketBuy: 0, marketSell: 0, gacha: 0, orders: 0, wandering: 0 };
        const dPool = [...ORDER_POOLS.daily].sort(() => Math.random() - 0.5);
        newOrders = { ...newOrders, daily: dPool.slice(0, 3).map(o => ({ ...o, uid: Math.random().toString(36).substring(2, 9), finished: false })) };
        if (!isOffline && state.timeSecs > 0) toasts.push(`🌅 新的一天开始了，仙盟下发了新的传书委托`);
    }

    if (newTasks.weeklyDate !== currentWeekStr) {
        newTasks = { ...newTasks, weeklyDate: currentWeekStr, weeklyActivity: 0, weeklyClaimed: [], weeklyTaskClaimed: [] };
        newStats.weekly = { harvested: 0, crafted: 0, stonesSpent: 0, gacha: 0, activity: 0, marketBuy: 0, marketSell: 0, orders: 0, wandering: 0 };
        const wPool = [...ORDER_POOLS.weekly].sort(() => Math.random() - 0.5);
        newOrders = { ...newOrders, weeklyChoices: wPool.slice(0, 2).map(o => ({ ...o, uid: Math.random().toString(36).substring(2, 9) })), activeWeekly: null };
    }

    // 🌟 计算利息和贷款扣除逻辑
    const oldDay = Math.floor(state.timeSecs / 86400);
    const newDay = Math.floor(newTimeSecs / 86400);
    const daysPassed = newDay - oldDay;

    if (daysPassed > 0) {
        newBank.demandStones = Math.floor(newBank.demandStones * Math.pow(1.001, daysPassed));
        newBank.demandCoins = Math.floor(newBank.demandCoins * Math.pow(1.001, daysPassed));
        newBank.timeDeposits = newBank.timeDeposits.map(td => ({ ...td, daysPassed: td.daysPassed + daysPassed }));
        
        newBank.loans = newBank.loans.map(loan => {
            let updatedLoan = { ...loan };
            for (let i = 0; i < daysPassed; i++) {
                if (updatedLoan.daysPassed < updatedLoan.daysTotal) {
                    updatedLoan.daysPassed++;
                    const amountNeeded = updatedLoan.dailyInstallment;
                    if (updatedLoan.currency === 'stones') {
                        if (stones >= amountNeeded) { stones -= amountNeeded; updatedLoan.amountPaid += amountNeeded; }
                        else { updatedLoan.amountPaid += stones; stones = 0; updatedLoan.totalOwed += Math.floor(amountNeeded * 0.1); }
                    } else {
                        if (coins >= amountNeeded) { coins -= amountNeeded; updatedLoan.amountPaid += amountNeeded; }
                        else { updatedLoan.amountPaid += coins; coins = 0; updatedLoan.totalOwed += Math.floor(amountNeeded * 0.1); }
                    }
                }
            }
            return updatedLoan;
        });
        
        newBank.loans = newBank.loans.filter(l => l.amountPaid < l.totalOwed);
    }

    return { tasks: newTasks, stats: newStats, orders: newOrders, bank: newBank, spiritStones: stones, copperCoins: coins, toasts };
};

export const processGachaReset = (state: GameState, newTimeSecs: number): Partial<GameState> => {
    const currentMonthDay = Math.floor(newTimeSecs / 86400);
    if (state.gacha.lastResetMonth !== currentMonthDay) return { gacha: { ...state.gacha, lastResetMonth: currentMonthDay, boughtThisMonth: 0 } };
    return {};
};

export const processTick = (s: GameState, dt: number, isOffline = false): TickResult => {
    const updates: Partial<GameState> = { timeSecs: s.timeSecs + dt, lastSaveTime: Date.now() };
    const newToasts: string[] = [];
    const newTimeSecs = updates.timeSecs!;

    const dateResult = processDateResets(s, newTimeSecs, isOffline);
    updates.tasks = dateResult.tasks; updates.stats = dateResult.stats; 
    updates.orders = dateResult.orders; updates.bank = dateResult.bank;
    updates.spiritStones = dateResult.spiritStones; updates.copperCoins = dateResult.copperCoins;
    newToasts.push(...dateResult.toasts);

    const ordersResult = processOrders(s, dt, newTimeSecs, isOffline, dateResult.orders);
    updates.orders = ordersResult.orders; newToasts.push(...ordersResult.toasts);

    const speedBonus = getBonus(s, 'plant_speed') + (s.artifact === 'nature' ? 0.2 : 0) + (s.facilities?.soil || 0) * 0.05;
    const fieldResult = processFieldGrowth(s.fields || [], dt, speedBonus);
    updates.fields = fieldResult.fields;

    const passiveResult = processPassiveExp(s, dt, isOffline);
    if (passiveResult.earnedStones > 0) updates.spiritStones = (updates.spiritStones || s.spiritStones) + Math.floor(passiveResult.earnedStones);
    if (passiveResult.earnedExp > 0) updates.exp = s.exp + passiveResult.earnedExp;

    const alchemyResult = processAlchemy(s, dt);
    Object.assign(updates, alchemyResult.updates);
    if (alchemyResult.toast) newToasts.push(alchemyResult.toast);

    const gachaUpdates = processGachaReset(s, newTimeSecs);
    if (gachaUpdates.gacha) updates.gacha = gachaUpdates.gacha;

    const marketResult = processMarket(s, newTimeSecs, isOffline);
    Object.assign(updates, marketResult.updates);
    newToasts.push(...marketResult.toasts);

    if (isOffline && dt > 60) updates.offlineReport = { sec: dt, exp: passiveResult.earnedExp, stones: Math.floor(passiveResult.earnedStones), harvested: fieldResult.grown };
    return { updates, newToasts };
};