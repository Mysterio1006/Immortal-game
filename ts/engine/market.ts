import { GameState, Quality, ItemType, TradeDirection, MarketEntry, MarketEvent, ExchangeRate, BlackMarket, BlackMarketItem } from '../types.js';
import { PLANT_DEFS, PILL_DEFS, MATERIALS, ITEMS, QUALITY_MULTIPLIERS, MARKET_EVENTS } from '../config.js';
import { getBonus, rollQuality } from './inventory.js';

export const getTradePrice = (state: GameState, type: TradeDirection, itemType: ItemType, id: string, quality: Quality = '良'): number => {
    const m: MarketEntry = state.market[id] || { currentMultiplier: 1, history: [1], playerImpact: 0, momentum: 0 };
    if (itemType === 'material') return MATERIALS[id].price;
    if (itemType === 'item') return ITEMS[id].price;

    const def = PLANT_DEFS.find(p => p.id === id)!;
    const pill = PILL_DEFS[id];

    let base: number;
    if (itemType === 'seed') base = type === 'buy' ? def.baseSeedPrice : Math.max(1, Math.floor(def.baseSeedPrice * 0.5));
    else if (itemType === 'plant') base = type === 'buy' ? Math.floor(def.baseSellPrice * 1.5) : def.baseSellPrice;
    else base = type === 'buy' ? Math.floor(pill.price * 1.5) : pill.price;

    let p = base * m.currentMultiplier;
    if (itemType !== 'seed') p *= QUALITY_MULTIPLIERS[quality];

    // 股市滑点与税率机制（买入贵2%，卖出折2%，防止原价无脑倒腾）
    if (type === 'buy') {
        p *= (1 - Math.min(0.8, getBonus(state, 'buy_discount') + (state.artifact === 'wealth' ? 0.1 : 0)));
        p *= 1.02; 
    } else {
        p *= (1 + getBonus(state, 'sell_bonus') + (state.artifact === 'nature' ? 0.15 : 0));
        p *= 0.98;
    }
    return Math.max(1, Math.floor(p));
};

export const updateMarketPrices = (market: Record<string, MarketEntry>, marketEvent: MarketEvent | null, resetCount: number): Record<string, MarketEntry> => {
    const mkt: Record<string, MarketEntry> = JSON.parse(JSON.stringify(market));
    const cappedResets = Math.min(resetCount, 30);
    
    for (let i = 0; i < cappedResets; i++) {
        PLANT_DEFS.forEach(p => {
            if (!mkt[p.id]) mkt[p.id] = { currentMultiplier: 1, history: Array(30).fill(1), playerImpact: 0, momentum: 0 };
            const m = mkt[p.id];
            
            // 真实股市动量公式
            const eventShift = (marketEvent && marketEvent.targets.includes(p.id)) ? marketEvent.effect * 0.05 : 0;
            m.momentum = m.momentum * 0.85 + (Math.random() - 0.5) * 0.04 + m.playerImpact + eventShift;
            m.playerImpact *= 0.5; // 玩家影响迅速衰减，但已经转化为动量
            
            m.currentMultiplier = m.currentMultiplier * (1 + m.momentum);
            
            // 极限均值回归，防止涨上天或跌成狗
            if (m.currentMultiplier > 4.0) m.momentum -= 0.05;
            if (m.currentMultiplier < 0.25) m.momentum += 0.05;

            m.currentMultiplier = Math.max(0.1, Math.min(m.currentMultiplier, 6.0));
            m.history.push(m.currentMultiplier);
            if (m.history.length > 30) m.history.shift();
        });
    }
    return mkt;
};

export const updateExchangeRate = (exchange: ExchangeRate, resetCount: number): ExchangeRate => {
    const ex = { ...exchange };
    const cappedResets = Math.min(resetCount, 30);
    
    for (let i = 0; i < cappedResets; i++) {
        // 模拟 NPC 散户的随机交易恐慌
        const npcPanic = (Math.random() - 0.5) * 0.06;
        ex.momentum = ex.momentum * 0.9 + npcPanic;
        
        ex.currentRate = ex.currentRate * (1 + ex.momentum);
        
        // 汇率硬保底：1仙石 兑换 50~250 铜钱
        if (ex.currentRate > 200) ex.momentum -= 0.05;
        if (ex.currentRate < 60) ex.momentum += 0.05;
        ex.currentRate = Math.max(30, Math.min(ex.currentRate, 300));
        
        ex.history.push(ex.currentRate);
        if (ex.history.length > 30) ex.history.shift();
    }
    return ex;
};

export const processBlackMarket = (blackMarket: BlackMarket, currentTimeSecs: number): { bm: BlackMarket, toast: string | null } => {
    if (blackMarket.active) {
        if (currentTimeSecs >= blackMarket.expireAt) return { bm: { active: false, expireAt: 0, items: [] }, toast: '【鬼市传闻】鬼市商人已隐匿行踪...' };
        return { bm: blackMarket, toast: null };
    } else {
        // 15% probability per cycle (1 hour game time) to spawn
        if (Math.random() < 0.15) {
            const items: BlackMarketItem[] = [];
            const pool = [...PLANT_DEFS.map(p => ({ id: p.id, type: 'seed' as ItemType, baseCost: p.baseSeedPrice })), 
                          ...Object.keys(PILL_DEFS).map(id => ({ id, type: 'pill' as ItemType, baseCost: PILL_DEFS[id].price }))];
            
            for(let i=0; i<4; i++) {
                const pick = pool[Math.floor(Math.random() * pool.length)];
                const qty = Math.floor(Math.random() * 10) + 1;
                // 鬼市以仙石计价，基础按 1仙石=100铜钱 换算，然后打折 30%~70%
                const discount = 0.3 + Math.random() * 0.4;
                const priceStones = Math.max(1, Math.floor((pick.baseCost * qty / 100) * discount));
                items.push({ id: pick.id, type: pick.type, quality: pick.type === 'pill' ? rollQuality() : undefined, qty, priceStones, bought: false });
            }
            return { bm: { active: true, expireAt: currentTimeSecs + 3600 * (2 + Math.floor(Math.random() * 2)), items }, toast: '【鬼市传闻】阴风阵阵，鬼市悄然开启，速去寻宝！' };
        }
    }
    return { bm: blackMarket, toast: null };
};

export const generateMarketEvent = (currentTimeSecs: number, currentEvent: MarketEvent | null, isOffline: boolean) => {
    if (currentEvent && currentTimeSecs <= currentEvent.expireAt) return { event: currentEvent, toast: null };
    if (Math.random() < 0.35) {
        const ev = MARKET_EVENTS[Math.floor(Math.random() * MARKET_EVENTS.length)];
        const newEvent: MarketEvent = { ...ev, expireAt: currentTimeSecs + 86400 * (1 + Math.floor(Math.random() * 2)) };
        return { event: newEvent, toast: isOffline ? null : `【坊市传闻】${ev.name}` };
    }
    return { event: null, toast: null };
};