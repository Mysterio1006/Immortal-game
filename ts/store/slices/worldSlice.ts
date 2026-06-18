import { GameState, ItemType, GachaResult, ItemAdd, GongfaQuality } from '../../types.js';
import { createToast, addPlayerExp } from '../utils.js';
import { MAP_LOCATIONS, GONGFA_DEFS, getTokensCost, DAILY_TASKS, WEEKLY_TASKS, OBJECTIVE_TASKS, CHECKIN_REWARDS, ACTIVITY_REWARDS, PILL_DEFS, ITEMS, MATERIALS, getGongfaUpgradeCost } from '../../config.js';
import { addItemsToState, costItemFromInv, rollQuality } from '../../engine/inventory.js';

export const createWorldSlice = (set: any, get: any) => ({
    submitOrder: (type: string, uid: string) => set((s: GameState) => {
        let order: any;
        const newOrders = JSON.parse(JSON.stringify(s.orders || {}));
        if (type === 'daily') order = (newOrders.daily || []).find((o: any) => o.uid === uid);
        else if (type === 'weekly') order = newOrders.activeWeekly;
        else if (type === 'wandering') order = (newOrders.wandering || []).find((o: any) => o.uid === uid);

        if (!order || order.finished) return {};

        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        if (!costItemFromInv(inv, order.req.type, order.req.id, order.req.quality, order.req.qty)) { return createToast(s, '所需物品数量不足'); }

        let stones = (s.spiritStones || 0) + (order.reward.stones || 0);
        let tokens = (s.tokens || 0) + (order.reward.tokens || 0);
        let tBag = [...(s.tempBag || [])];

        if (order.reward.item) {
            const { inv: newInv, tBag: newTBag } = addItemsToState(inv, tBag, s.bagSize, [order.reward.item]);
            Object.assign(inv, newInv); tBag = newTBag;
        }

        if (type === 'daily' || type === 'weekly') order.finished = true;
        else if (type === 'wandering') newOrders.wandering = (newOrders.wandering || []).filter((o: any) => o.uid !== uid);

        const stats = JSON.parse(JSON.stringify(s.stats || { daily: {}, weekly: {}, total: {} }));
        if (!stats.daily) stats.daily = {}; if (!stats.weekly) stats.weekly = {}; if (!stats.total) stats.total = {};
        stats.daily.orders = (stats.daily.orders || 0) + 1;
        stats.weekly.orders = (stats.weekly.orders || 0) + 1;
        stats.total.orders = (stats.total.orders || 0) + 1;

        const expGain = 50; 
        const oldLevel = s.playerLevel || 1;
        const { playerLevel, playerExp } = addPlayerExp(oldLevel, s.playerExp || 0, expGain);

        let msg = `仙盟委托交付成功！经验+${expGain}`;
        if (playerLevel > oldLevel) msg += `，提升至 Lv.${playerLevel}！`;

        return { inventory: inv, tempBag: tBag, spiritStones: stones, tokens, orders: newOrders, stats, playerLevel, playerExp, ...createToast(s, msg) };
    }),

    acceptWeeklyOrder: (uid: string) => set((s: GameState) => {
        const order = (s.orders?.weeklyChoices || []).find((o: any) => o.uid === uid);
        if (!order) return {};
        return { orders: { ...(s.orders || {}), activeWeekly: { ...order, finished: false }, weeklyChoices: [] }, ...createToast(s, '已接取大单！') };
    }),

    doCheckIn: () => set((s: GameState) => {
        const gameMonth = Math.floor((s.timeSecs || 0) / (86400 * 30));
        const gameDay = Math.floor(((s.timeSecs || 0) % (86400 * 30)) / 86400) + 1; 

        let checkIn = s.checkIn || { lastMonth: '-1', checkedDays: 0, lastDay: '' };
        if (checkIn.lastMonth !== gameMonth.toString()) {
            checkIn = { lastMonth: gameMonth.toString(), checkedDays: 0, lastDay: '' };
        }

        if (checkIn.checkedDays >= gameDay) return createToast(s, '今日已签到过啦');

        let earnedStones = 0; let earnedTokens = 0;
        for (let i = checkIn.checkedDays; i < gameDay; i++) {
            const reward = CHECKIN_REWARDS[i];
            if (reward.type === 'stones') earnedStones += reward.val;
            else if (reward.type === 'tokens') earnedTokens += reward.val;
        }

        return { checkIn: { ...checkIn, checkedDays: gameDay, lastDay: gameDay.toString() }, spiritStones: (s.spiritStones || 0) + earnedStones, tokens: (s.tokens || 0) + earnedTokens, ...createToast(s, `签到成功！共获得 ${earnedStones}仙石 ${earnedTokens}造化令`) };
    }),

    claimTask: (type: string, id: string) => set((s: GameState) => {
        const tasks = { ...(s.tasks || {}) } as any;
        let stones = s.spiritStones || 0; let tokens = s.tokens || 0;
        let expGain = 0;

        if (type === 'daily_reward') {
            const rIdx = parseInt(id);
            if (!(tasks.dailyClaimed || []).includes(rIdx)) {
                tasks.dailyClaimed = [...(tasks.dailyClaimed || []), rIdx];
                const r = ACTIVITY_REWARDS.daily[rIdx];
                if (r.stones) stones += r.stones;
                if (r.tokens) tokens += r.tokens;
                expGain = 50;
            }
        } else if (type === 'weekly_reward') {
            const rIdx = parseInt(id);
            if (!(tasks.weeklyClaimed || []).includes(rIdx)) {
                tasks.weeklyClaimed = [...(tasks.weeklyClaimed || []), rIdx];
                const r = ACTIVITY_REWARDS.weekly[rIdx];
                if (r.stones) stones += r.stones;
                if (r.tokens) tokens += r.tokens;
                expGain = 100;
            }
        } else if (type === 'daily' && !(tasks.dailyTaskClaimed || []).includes(id)) {
            tasks.dailyTaskClaimed = [...(tasks.dailyTaskClaimed || []), id];
            const t = DAILY_TASKS.find(x => x.id === id);
            if (t) {
                tasks.dailyActivity = (tasks.dailyActivity || 0) + t.activity;
                tasks.weeklyActivity = (tasks.weeklyActivity || 0) + t.activity;
            }
            expGain = 20;
        } else if (type === 'weekly' && !(tasks.weeklyTaskClaimed || []).includes(id)) {
            tasks.weeklyTaskClaimed = [...(tasks.weeklyTaskClaimed || []), id];
            const t = WEEKLY_TASKS.find(x => x.id === id);
            if (t) tasks.weeklyActivity = (tasks.weeklyActivity || 0) + t.activity;
            expGain = 50;
        } else if (type === 'obj' && !(tasks.objClaimed || []).includes(id)) {
            tasks.objClaimed = [...(tasks.objClaimed || []), id];
            const t = OBJECTIVE_TASKS.find(x => x.id === id);
            if (t) { stones += (t.stones || 0); tokens += (t.tokens || 0); }
            expGain = 200;
        }

        const oldLevel = s.playerLevel || 1;
        const { playerLevel, playerExp } = addPlayerExp(oldLevel, s.playerExp || 0, expGain);
        
        let msg = '奖励领取成功';
        if (expGain > 0) {
            msg += `，经验+${expGain}`;
            if (playerLevel > oldLevel) msg += `，提升至 Lv.${playerLevel}！`;
        }

        return { tasks, spiritStones: stones, tokens, playerLevel, playerExp, ...createToast(s, msg) };
    }),

    doGacha: (times: number) => set((s: GameState) => {
        const cost = times;
        if ((s.tokens || 0) < cost) return createToast(s, '造化令不足');

        const results: GachaResult[] = [];
        const totalDraws = (s.gacha?.totalDraws || 0);
        const gf = JSON.parse(JSON.stringify(s.gongfa || {}));

        for (let i = 0; i < times; i++) {
            let def: typeof GONGFA_DEFS[0];
            let fragments = 10;
            const wishlist = s.gacha?.wishlist;
            const isWishlistDraw = wishlist && (totalDraws + i) >= 50 && Math.random() < 0.2; 

            if (isWishlistDraw) {
                def = GONGFA_DEFS.find(g => g.id === wishlist)!;
            } else {
                const rand = Math.random();
                let tProb = 0.01, dProb = 0.08, xProb = 0.31;
                if (totalDraws + i < 20) { tProb = 0; dProb = 0.02; xProb = 0.28; } 
                else if (totalDraws + i < 50) { tProb = 0.005; dProb = 0.05; xProb = 0.30; }

                let quality: GongfaQuality = '黄';
                if (rand < tProb) quality = '天';
                else if (rand < tProb + dProb) quality = '地';
                else if (rand < tProb + dProb + xProb) quality = '玄';

                const pool = GONGFA_DEFS.filter(g => g.baseQuality === quality);
                def = pool[Math.floor(Math.random() * pool.length)] || GONGFA_DEFS[0];
            }

            if (def.baseQuality === '天' || def.baseQuality === '地') {
                fragments = Math.floor(Math.random() * 4) + 2; 
                if (Math.random() < 0.1) fragments = 10; 
            } else {
                fragments = Math.floor(Math.random() * 6) + 5; 
            }

            let newlyUnlocked = false;
            if (!gf[def.id]) gf[def.id] = { level: 0, quality: def.baseQuality, fragments: 0 };
            
            gf[def.id].fragments += fragments;
            
            const unlockCost = getGongfaUpgradeCost(def, 0, def.baseQuality) as number;
            if (gf[def.id].level === 0 && gf[def.id].fragments >= unlockCost) {
                gf[def.id].level = 1;
                gf[def.id].fragments -= unlockCost;
                newlyUnlocked = true;
            }

            results.push({ def, isNew: newlyUnlocked, fragments });
        }

        return {
            tokens: (s.tokens || 0) - cost, gacha: { ...(s.gacha || {}), totalDraws: totalDraws + times }, gongfa: gf,
            stats: { ...(s.stats || {}), daily: { ...(s.stats?.daily || {}), gacha: ((s.stats?.daily || {}).gacha || 0) + times }, total: { ...(s.stats?.total || {}), gacha: ((s.stats?.total || {}).gacha || 0) + times } },
            ui: { modal: 'GACHA_RESULT', modalData: results },
        };
    }),

    buyTokens: (qty: number) => set((s: GameState) => {
        const cost = getTokensCost(qty, s.gacha?.boughtThisMonth || 0);
        if ((s.spiritStones || 0) < cost) return createToast(s, '仙石不足');
        return { spiritStones: (s.spiritStones || 0) - cost, tokens: (s.tokens || 0) + qty, gacha: { ...(s.gacha || {}), boughtThisMonth: ((s.gacha || {}).boughtThisMonth || 0) + qty }, ...createToast(s, `消耗 ${cost} 仙石，兑换了 ${qty} 枚造化令`) };
    }),

    buyFromTiangong: (type: 'blueprint' | 'item' | 'material', id: string) => set((s: GameState) => {
        let cost = 0;
        if (type === 'blueprint') {
            const def = PILL_DEFS[id];
            if (!def) return {};
            cost = def.bpPrice;
        } else if (type === 'item') {
            const def = ITEMS[id];
            if (!def) return {};
            cost = def.price;
        } else if (type === 'material') {
            const def = MATERIALS[id];
            if (!def) return {};
            cost = def.price;
        }
        
        if ((s.spiritStones || 0) < cost) return createToast(s, '仙石不足');

        if (type === 'blueprint') {
            if ((s.blueprints || []).includes(id)) return createToast(s, '已拥有该丹方');
            return { 
                spiritStones: (s.spiritStones || 0) - cost, 
                blueprints: [...(s.blueprints || []), id], 
                ...createToast(s, `领悟成功，获得【${PILL_DEFS[id].name}】丹方`) 
            };
        } else {
            const { inv, tBag, overflowCount } = addItemsToState(s.inventory, s.tempBag, s.bagSize, [{ id, type, qty: 1 }]);
            return { 
                spiritStones: (s.spiritStones || 0) - cost, 
                inventory: inv, 
                tempBag: tBag, 
                ...createToast(s, `购买成功` + (overflowCount > 0 ? ' (部分溢出)' : '')) 
            };
        }
    }),

    startWandering: (locId: string, hours: number) => set((s: GameState) => {
        const loc = MAP_LOCATIONS.find(l => l.id === locId);
        if (!loc) return {};
        const reqStones = loc.reqStones || 0;
        if ((s.spiritStones || 0) < reqStones) return createToast(s, '仙石不足，无法前往此地');
        return { spiritStones: (s.spiritStones || 0) - reqStones, wandering: { ...(s.wandering || {}), activeTask: { locId, startTime: s.timeSecs, targetHours: hours } } };
    }),

    finishWandering: () => set((s: GameState) => {
        const task = s.wandering?.activeTask;
        if (!task) return {};

        const loc = MAP_LOCATIONS.find(l => l.id === task.locId);
        const timeSpent = Math.max(0, (s.timeSecs || 0) - task.startTime);
        const hoursSpent = Math.floor(timeSpent / 3600);

        const dropsToDisplay: Record<string, number> = {};
        const itemsToAdd: ItemAdd[] = [];

        if (loc && hoursSpent > 0) {
            loc.drops.forEach((d: string) => {
                const parts = d.split(':');
                const type = parts[0]; const id = parts[1]; const qty = hoursSpent;
                if (type === 'plant' || type === 'pill') {
                    for (let i = 0; i < qty; i++) {
                        const q = rollQuality();
                        itemsToAdd.push({ id, type: type as ItemType, quality: q, qty: 1 });
                        const dispKey = `${id}_${q}`; dropsToDisplay[dispKey] = (dropsToDisplay[dispKey] || 0) + 1;
                    }
                } else {
                    const finalType = type === 'mat' ? 'material' : type;
                    itemsToAdd.push({ id, type: finalType as ItemType, qty });
                    dropsToDisplay[id] = (dropsToDisplay[id] || 0) + qty;
                }
            });
        }

        const { inv, tBag, overflowCount } = addItemsToState(s.inventory, s.tempBag, s.bagSize, itemsToAdd);
        const exploration = { ...(s.wandering?.exploration || {}) };
        const gain = Math.min(100 - (exploration[task.locId] || 0), hoursSpent * 2);
        exploration[task.locId] = (exploration[task.locId] || 0) + gain;

        const stats = JSON.parse(JSON.stringify(s.stats || { daily: {}, weekly: {}, total: {} }));
        if (!stats.daily) stats.daily = {}; if (!stats.weekly) stats.weekly = {}; if (!stats.total) stats.total = {};
        stats.daily.wandering = (stats.daily.wandering || 0) + 1;
        stats.weekly.wandering = (stats.weekly.wandering || 0) + 1;
        stats.total.wandering = (stats.total.wandering || 0) + 1;

        return { wandering: { ...(s.wandering || {}), activeTask: null, exploration }, inventory: inv, tempBag: tBag, stats, ui: { modal: 'WANDERING_RESULT', modalData: { locName: loc?.name, hours: hoursSpent, progressGain: gain, drops: dropsToDisplay, overflow: overflowCount > 0 } } };
    }),

    depositBank: (currency: 'stones'|'coins', amount: number, type: 'demand'|'time', days?: number) => set((s: GameState) => {
        if (amount <= 0 || isNaN(amount)) return {};
        const costKey = currency === 'stones' ? 'spiritStones' : 'copperCoins';
        if ((s[costKey] || 0) < amount) return createToast(s, '随身行囊中资金不足，无法存入');
        
        const bank = { ...s.bank };
        if (type === 'demand') {
            if (currency === 'stones') bank.demandStones += amount;
            else bank.demandCoins += amount;
        } else if (type === 'time') {
            const rate = days === 30 ? 0.01 : 0.005;
            bank.timeDeposits = [...bank.timeDeposits, { id: Math.random().toString(36).substr(2, 9), amount, currency, daysTotal: days!, daysPassed: 0, interestRate: rate }];
        }
        return { [costKey]: s[costKey] - amount, bank, ...createToast(s, '存款成功，已录入仙簿') };
    }),

    withdrawBank: (currency: 'stones'|'coins', amount: number, type: 'demand'|'time', id?: string) => set((s: GameState) => {
        const costKey = currency === 'stones' ? 'spiritStones' : 'copperCoins';
        const bank = { ...s.bank };
        let gain = 0;
        
        if (type === 'demand') {
            if (amount <= 0 || isNaN(amount)) return {};
            if (currency === 'stones') {
                if (bank.demandStones < amount) return createToast(s, '活期户头仙石余额不足');
                bank.demandStones -= amount;
            } else {
                if (bank.demandCoins < amount) return createToast(s, '活期户头铜钱余额不足');
                bank.demandCoins -= amount;
            }
            gain = amount;
        } else if (type === 'time' && id) {
            const tdIdx = bank.timeDeposits.findIndex(t => t.id === id);
            if (tdIdx < 0) return {};
            const td = bank.timeDeposits[tdIdx];
            if (td.daysPassed >= td.daysTotal) { gain = Math.floor(td.amount * Math.pow(1 + td.interestRate, td.daysTotal)); } 
            else { gain = td.amount; }
            bank.timeDeposits.splice(tdIdx, 1);
        }
        
        return { [costKey]: s[costKey] + gain, bank, ...createToast(s, '取款成功，资金已送达随身行囊') };
    }),

    takeLoan: (currency: 'stones'|'coins', amount: number, days: number) => set((s: GameState) => {
        if (amount <= 0 || isNaN(amount)) return {};
        const bank = { ...s.bank };
        if (bank.loans.length >= 3) return createToast(s, '天地钱庄对道友的信任已达上限，最多同时承担3笔借贷');
        
        const rate = 0.02; 
        const totalInterest = Math.floor(amount * rate * days);
        const totalOwed = amount + totalInterest;
        const dailyInstallment = Math.ceil(totalOwed / days);
        
        bank.loans = [...bank.loans, { id: Math.random().toString(36).substr(2, 9), principal: amount, currency, totalOwed, amountPaid: 0, daysTotal: days, daysPassed: 0, dailyInstallment }];
        const costKey = currency === 'stones' ? 'spiritStones' : 'copperCoins';
        return { [costKey]: s[costKey] + amount, bank, ...createToast(s, '画押成功！贷款已发放，切记每日在卯时自动结息。') };
    }),

    repayLoan: (id: string) => set((s: GameState) => {
        const bank = { ...s.bank };
        const loanIdx = bank.loans.findIndex(l => l.id === id);
        if (loanIdx < 0) return {};
        const loan = bank.loans[loanIdx];
        const remaining = loan.totalOwed - loan.amountPaid;
        const costKey = loan.currency === 'stones' ? 'spiritStones' : 'copperCoins';
        if (s[costKey] < remaining) return createToast(s, '随身行囊资金不足，无法全款结清！');
        
        bank.loans.splice(loanIdx, 1);
        return { [costKey]: s[costKey] - remaining, bank, ...createToast(s, '信誉良好！契约已烧毁，贷款彻底结清。') };
    }),

// 🌟 LLM NPC “钱老板” 执行系统指令钩子
    executeBankCommand: (cmd: string) => set((s: GameState) => {
        const bank = { ...s.bank };
        let stones = s.spiritStones || 0;
        let msg = '';

        if (cmd === 'CLEAR_LOANS') {
            if (bank.loans.length > 0) {
                bank.loans = [];
                msg = '【天地特权】钱胖子大手一挥，你的所有天道契约贷款竟被一笔勾销！';
            }
        } else if (cmd === 'GIFT_1000') {
            stones += 1000;
            msg = '【天地特权】钱胖子龙颜大悦，赏了你 1000 仙石！';
        } else if (cmd === 'STEAL_500') {
            const loss = Math.min(500, stones);
            if (loss > 0) {
                stones -= loss;
                msg = `【天地特权】钱胖子以各种名目克扣了你 ${loss} 仙石手续费！`;
            } else {
                msg = `【天地特权】钱胖子想克扣你的仙石，发现你是个穷光蛋，对你一顿臭骂！`;
            }
        } else if (cmd === 'UP_INTEREST') {
            // 🌟 新增：处理玩家图内“提升活期利息”的要求
            stones += 2000;
            msg = '【天地特权】钱胖子给你走了后门，以“利息补贴”的名义私下给你发了 2000 仙石！';
        }

        if (msg) return { bank, spiritStones: stones, ...createToast(s, msg) };
        return {};
    })
});