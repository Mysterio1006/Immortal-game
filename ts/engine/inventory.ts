import {
    Quality, ItemType, InvCategoryKey,
    InventoryData, TempBagItem, ItemAdd, AddItemsResult, GameState
} from '../types.js';
import { GONGFA_DEFS, QUALITY_MULT, REALMS, getMaxExp } from '../config.js';

export const rollQuality = (): Quality => {
    const r = Math.random();
    if (r < 0.5) return '劣'; if (r < 0.8) return '良'; if (r < 0.95) return '优'; if (r < 0.99) return '佳'; return '极';
};

export const getInvDictKey = (type: ItemType): InvCategoryKey => type + 's' as InvCategoryKey;
export const getItemKey = (id: string, quality?: string): string => quality ? `${id}_${quality}` : id;

// 🌟 新增：计算累加跨级品阶倍率（例如玄阶1层 = 满级黄阶加成 + 玄阶1层加成）
export const getGongfaMultiplier = (baseQuality: string, currentQuality: string, currentLevel: number): number => {
    if (currentLevel === 0) return 0;
    const qArr = ['黄', '玄', '地', '天'];
    const bIdx = qArr.indexOf(baseQuality);
    const cIdx = qArr.indexOf(currentQuality);
    
    let mult = 0;
    // 补足之前所有已经突破品阶的满额（9级）倍率
    for (let i = bIdx; i < cIdx; i++) {
        mult += 9 * QUALITY_MULT[qArr[i]];
    }
    // 叠加当前品阶的倍率
    mult += currentLevel * QUALITY_MULT[currentQuality];
    return mult;
};

export const getBonus = (state: GameState, type: string): number => {
    let total = 0;
    GONGFA_DEFS.forEach(def => {
        const gf = state.gongfa[def.id];
        if (def.type === type && gf && gf.level > 0) { 
            const mult = getGongfaMultiplier(def.baseQuality, gf.quality, gf.level);
            total += (def.val || 0) * mult;
        }
    });
    return total;
};

export const getTotalPassive = (state: GameState): number => {
    const maxE = getMaxExp(state.realm, state.level);
    const isMax = state.realm >= REALMS.length - 1 && state.level >= 20;
    if (isMax) return 0;

    const arrayBonus = 1 + ((state.facilities?.array || 0) * 0.1);
    const base = (state.passiveExp + (state.artifact === 'power' ? 2 : 0) + getBonus(state, 'passive_exp')) * arrayBonus;

    return state.exp >= maxE ? base / 2 : base;
};

export const getUsedSlots = (inv: InventoryData): number => {
    let c = 0;
    if (!inv) return 0;
    const cats: InvCategoryKey[] = ['seeds', 'plants', 'pills', 'materials', 'items'];
    cats.forEach(cat => {
        const dict = inv[cat];
        if (dict) for (const k in dict) { if (dict[k] > 0) c++; }
    });
    return c;
};

export const addItemsToState = (inv: InventoryData, tempBag: TempBagItem[], bagSize: number, itemsToAdd: ItemAdd[]): AddItemsResult => {
    const newInv: InventoryData = JSON.parse(JSON.stringify(inv || {}));
    const cats: InvCategoryKey[] = ['seeds', 'plants', 'pills', 'materials', 'items'];
    cats.forEach(k => { if (!newInv[k]) newInv[k] = {}; });

    const tBag: TempBagItem[] = [...(tempBag || [])];
    let currentSlots = getUsedSlots(newInv);
    let overflowCount = 0;

    itemsToAdd.forEach(it => {
        const dictKey = getInvDictKey(it.type);
        const itemKey = getItemKey(it.id, it.quality);
        if (!newInv[dictKey]) newInv[dictKey] = {};
        const exists = (newInv[dictKey][itemKey] || 0) > 0;

        if (exists || currentSlots < bagSize) {
            if (!exists) currentSlots++;
            newInv[dictKey][itemKey] = (newInv[dictKey][itemKey] || 0) + it.qty;
        } else {
            const tbIdx = tBag.findIndex(x => x.id === it.id && x.type === it.type && x.quality === it.quality);
            if (tbIdx >= 0) tBag[tbIdx].qty += it.qty;
            else if (tBag.length < 50) tBag.push({ id: it.id, type: it.type, quality: it.quality, qty: it.qty });
            overflowCount++;
        }
    });

    return { inv: newInv, tBag, overflowCount };
};

export const getItemCount = (inv: InventoryData, type: ItemType, id: string, quality?: string): number => {
    if (!inv) return 0;
    const dictKey = getInvDictKey(type);
    if (!inv[dictKey]) return 0;
    return inv[dictKey][getItemKey(id, quality)] || 0;
};

export const costItemFromInv = (inv: InventoryData, type: ItemType, id: string, quality: string | undefined, qty: number): boolean => {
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