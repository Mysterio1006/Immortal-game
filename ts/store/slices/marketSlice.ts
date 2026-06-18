import { GameState, Quality, ItemType, ItemAdd, MarketEvent } from '../../types.js';
import { createToast } from '../utils.js';
import { PLANT_DEFS, PILL_DEFS } from '../../config.js';
import { addItemsToState, costItemFromInv, rollQuality } from '../../engine/inventory.js';
import { deduceMarketLLM } from '../../engine/llm.js';

export const createMarketSlice = (set: any, get: any) => ({
    // 🌟 新增：天道推演业务逻辑
    divineMarket: async () => {
        const s = get();
        if ((s.spiritStones || 0) < 500) {
            set((state: GameState) => ({ ...createToast(state, '仙石不足，无法窥探天机（需 500 仙石）') }));
            return;
        }
        
        // 预扣费并提醒
        set((state: GameState) => ({ 
            spiritStones: state.spiritStones - 500, 
            ...createToast(state, '天道运转中，正在推演大势命数...') 
        }));

        // 发起后台 AI 推演
        const res = await deduceMarketLLM();
        
        if (!res || !res.rumorName) {
            set((state: GameState) => ({ ...createToast(state, '天机被蒙蔽，大模型推演失败') }));
            return;
        }

        set((state: GameState) => {
            const mkt = JSON.parse(JSON.stringify(state.market || {}));
            
            // 将 AI 指定的暴涨物品施加极端动量
            (res.bullItems || []).forEach((id: string) => {
                if (!mkt[id]) mkt[id] = { currentMultiplier: 1, history: Array(30).fill(1), playerImpact: 0, momentum: 0 };
                mkt[id].momentum += 0.5; // 强烈拉升
            });
            
            // 将 AI 指定的暴跌物品施加极端动量
            (res.bearItems || []).forEach((id: string) => {
                if (!mkt[id]) mkt[id] = { currentMultiplier: 1, history: Array(30).fill(1), playerImpact: 0, momentum: 0 };
                mkt[id].momentum -= 0.5; // 强烈砸盘
            });

            // AI 控制鬼市开启逻辑
            let bm = state.blackMarket;
            if (res.openBlackMarket && !bm.active) {
                const items: any[] = [];
                const pool = [...PLANT_DEFS.map(p => ({ id: p.id, type: 'seed', baseCost: p.baseSeedPrice })),
                              ...Object.keys(PILL_DEFS).map(id => ({ id, type: 'pill', baseCost: PILL_DEFS[id].price }))];

                for(let i=0; i<4; i++) {
                    const pick = pool[Math.floor(Math.random() * pool.length)];
                    const qty = Math.floor(Math.random() * 10) + 1;
                    const discount = 0.3 + Math.random() * 0.4;
                    const priceStones = Math.max(1, Math.floor((pick.baseCost * qty / 100) * discount));
                    items.push({ id: pick.id, type: pick.type as any, quality: pick.type === 'pill' ? rollQuality() : undefined, qty, priceStones, bought: false });
                }
                bm = { active: true, expireAt: state.timeSecs + 7200, items };
            }

            const newEvent: MarketEvent = {
                id: 'llm_event_' + Date.now(),
                name: res.rumorName,
                desc: res.rumorDesc,
                targets: [...(res.bullItems || []), ...(res.bearItems || [])],
                effect: 0.6,
                expireAt: state.timeSecs + 86400 * 3 // 事件持续 3 天
            };

            const { toasts } = createToast(state, `【天道传闻】${newEvent.name}: ${newEvent.desc}`);

            return { market: mkt, blackMarket: bm, marketEvent: newEvent, toasts: [...(state.toasts || []), ...toasts] };
        });
    },

    manipulateMarket: (id: string, type: 'bull' | 'bear') => set((s: GameState) => {
        const baseVal = PLANT_DEFS.find(p => p.id === id)?.baseSellPrice || 10;
        const cost = Math.floor(Math.max(2000, baseVal * 300));
        if ((s.copperCoins || 0) < cost) return createToast(s, '铜钱不足');
        const mkt = { ...(s.market || {}) };
        if (!mkt[id]) mkt[id] = { currentMultiplier: 1, history: Array(30).fill(1), playerImpact: 0, momentum: 0 };
        mkt[id].playerImpact += (type === 'bull' ? 0.08 : -0.08);
        return { copperCoins: (s.copperCoins || 0) - cost, market: mkt, ...createToast(s, '巨资砸入，暗流已涌动...') };
    }),

    tradeItem: (type: string, itemType: ItemType, id: string, quality: Quality, qty: number, price: number) => set((s: GameState) => {
        const cost = qty * price;
        const stats = JSON.parse(JSON.stringify(s.stats || { daily: {}, weekly: {}, total: {} }));
        if (!stats.daily) stats.daily = {}; if (!stats.weekly) stats.weekly = {}; if (!stats.total) stats.total = {};

        if (type === 'buy' || type === 'buy_direct') {
            if ((s.copperCoins || 0) < cost) return createToast(s, '铜钱不足');
            stats.daily.marketBuy = (stats.daily.marketBuy || 0) + qty;
            stats.weekly.marketBuy = (stats.weekly.marketBuy || 0) + qty;
            
            const toAdd: ItemAdd[] = [];
            if (itemType === 'seed' || itemType === 'material' || itemType === 'item') {
                toAdd.push({ id, type: itemType as ItemType, qty });
            } else {
                for (let i = 0; i < qty; i++) toAdd.push({ id, type: itemType as ItemType, quality: rollQuality(), qty: 1 });
            }

            const { inv, tBag, overflowCount } = addItemsToState(s.inventory, s.tempBag, s.bagSize, toAdd);
            const mkt = { ...(s.market || {}) };
            
            if (type === 'buy') {
                if (!mkt[id]) mkt[id] = { currentMultiplier: 1, history: Array(30).fill(1), playerImpact: 0, momentum: 0 };
                mkt[id].playerImpact += (qty * 0.005);
            }

            return { copperCoins: (s.copperCoins || 0) - cost, inventory: inv, tempBag: tBag, market: mkt, stats, ...createToast(s, overflowCount > 0 ? '部分溢出至临时储物袋' : '购买成功') };
        } else {
            const inv = JSON.parse(JSON.stringify(s.inventory || {}));
            costItemFromInv(inv, itemType as ItemType, id, quality, qty);
            stats.daily.marketSell = (stats.daily.marketSell || 0) + qty;
            stats.weekly.marketSell = (stats.weekly.marketSell || 0) + qty;

            const mkt = { ...(s.market || {}) };
            if (mkt[id]) mkt[id].playerImpact -= (qty * 0.005);

            return { copperCoins: (s.copperCoins || 0) + cost, inventory: inv, market: mkt, stats, ...createToast(s, `售出成功，获得 ${cost} 铜钱`) };
        }
    }),

    exchangeCurrency: (type: 'buy' | 'sell', stonesQty: number) => set((s: GameState) => {
        const rate = s.exchange.currentRate;
        if (type === 'buy') {
            const copperCost = Math.floor(stonesQty * rate * 1.02);
            if ((s.copperCoins || 0) < copperCost) return createToast(s, '铜钱不足');
            return { copperCoins: s.copperCoins - copperCost, spiritStones: s.spiritStones + stonesQty, ...createToast(s, `钱庄结汇：购入 ${stonesQty} 仙石`) };
        } else {
            if (s.spiritStones < stonesQty) return createToast(s, '仙石不足');
            const copperGain = Math.floor(stonesQty * rate * 0.98);
            return { spiritStones: s.spiritStones - stonesQty, copperCoins: (s.copperCoins || 0) + copperGain, ...createToast(s, `钱庄结汇：换得 ${copperGain} 铜钱`) };
        }
    }),

    buyBlackMarketItem: (index: number) => set((s: GameState) => {
        const bm = { ...s.blackMarket };
        const item = bm.items[index];
        if (!item || item.bought) return {};
        if (s.spiritStones < item.priceStones) return createToast(s, '仙石不足，鬼市商人对你嗤之以鼻');

        const { inv, tBag, overflowCount } = addItemsToState(s.inventory, s.tempBag, s.bagSize, [{ id: item.id, type: item.type, quality: item.quality, qty: item.qty }]);
        
        bm.items[index] = { ...item, bought: true };
        return { spiritStones: s.spiritStones - item.priceStones, inventory: inv, tempBag: tBag, blackMarket: bm, ...createToast(s, '鬼市扫货成功！' + (overflowCount > 0 ? '(部分溢出)' : '')) };
    })
});