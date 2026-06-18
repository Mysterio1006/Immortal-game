import { GameState, ItemAdd } from '../../types.js';
import { createToast, addPlayerExp } from '../utils.js';
import { PLANT_DEFS } from '../../config.js';
import { rollQuality, addItemsToState, getUsedSlots, getInvDictKey, getItemKey, costItemFromInv } from '../../engine/inventory.js';

export const createInventorySlice = (set: any, get: any) => ({
    plantSeed: (indices: number[] | 'ALL', seedId: string) => set((s: GameState) => {
        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        const def = PLANT_DEFS.find(p => p.id === seedId);
        if (!def) return {};
        const currentQty = inv.seeds?.[seedId] || 0;
        if (currentQty <= 0) return createToast(s, '种子不足');

        const fields = [...(s.fields || [])]; let planted = 0;
        if (indices === 'ALL') {
            for (let i = 0; i < (s.maxFields || 4); i++) {
                if (!fields[i] && planted < currentQty) { fields[i] = { plantId: seedId, timeLeft: def.growthTime }; planted++; }
            }
        } else {
            indices.forEach(i => {
                if (i < (s.maxFields || 4) && !fields[i] && planted < currentQty) { fields[i] = { plantId: seedId, timeLeft: def.growthTime }; planted++; }
            });
        }

        if (planted === 0) return createToast(s, '没有空闲的灵田');
        inv.seeds[seedId] -= planted;
        if (inv.seeds[seedId] <= 0) delete inv.seeds[seedId];
        return { fields, inventory: inv, ...createToast(s, `成功播种 ${planted} 颗 ${def.name}`) };
    }),

    harvestAll: () => set((s: GameState) => {
        const fields = [...(s.fields || [])]; let count = 0; const toAdd: ItemAdd[] = [];
        let expGain = 0;
        const newPlantExp = { ...(s.plantExp || {}) };

        fields.forEach((f, i) => {
            if (f && f.timeLeft <= 0) { 
                toAdd.push({ id: f.plantId, type: 'plant', quality: rollQuality(), qty: 1 }); 
                fields[i] = null; 
                count++; 
                
                // 🌟 新增：基于品质阶梯与上限截断计算经验
                const def = PLANT_DEFS.find(p => p.id === f.plantId);
                if (def) {
                    const baseExp = def.quality === '仙品' ? 20 : def.quality === '极品' ? 15 : def.quality === '灵品' ? 10 : 5;
                    const currentExp = newPlantExp[def.id] || 0;
                    
                    if (currentExp >= def.expCap) {
                        expGain += 1; // 超过该品种熟练度上限后，经验缩水为 1
                    } else {
                        expGain += baseExp;
                        newPlantExp[def.id] = currentExp + baseExp;
                    }
                }
            }
        });
        if (count === 0) return {};
        const { inv, tBag, overflowCount } = addItemsToState(s.inventory, s.tempBag, s.bagSize, toAdd);
        
        // 🌟 派发角色经验
        const oldLevel = s.playerLevel || 1;
        const { playerLevel, playerExp } = addPlayerExp(oldLevel, s.playerExp || 0, expGain);
        
        let msg = `采摘了 ${count} 株灵草，经验+${expGain}` + (overflowCount > 0 ? ' (部分溢出)' : '');
        if (playerLevel > oldLevel) msg += `，提升至 Lv.${playerLevel}！`;

        return {
            fields, 
            inventory: inv, 
            tempBag: tBag,
            playerLevel, 
            playerExp,
            plantExp: newPlantExp, // 保存累计的物种经验
            stats: { 
                ...(s.stats || {}), 
                daily: { ...(s.stats?.daily || {}), harvested: (s.stats?.daily?.harvested || 0) + count }, 
                weekly: { ...(s.stats?.weekly || {}), harvested: (s.stats?.weekly?.harvested || 0) + count }, 
                total: { ...(s.stats?.total || {}), harvested: (s.stats?.total?.harvested || 0) + count } 
            },
            ...createToast(s, msg)
        };
    }),

    unlockTempBag: () => set((s: GameState) => {
        if ((s.spiritStones || 0) < 1000) return createToast(s, '仙石不足');
        return { spiritStones: (s.spiritStones || 0) - 1000, tempBagUnlocked: true, ...createToast(s, '临时储物袋封印已解开') };
    }),

    withdrawTempBag: (idx: number, qty: number) => set((s: GameState) => {
        if (!s.tempBag || !s.tempBagUnlocked) return {};
        const tb = [...s.tempBag]; const item = tb[idx]; if (!item) return {};

        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        ['seeds', 'plants', 'pills', 'materials', 'items'].forEach(k => { if (!inv[k]) inv[k] = {}; });

        const currentSlots = getUsedSlots(inv);
        const dictKey = getInvDictKey(item.type);
        const itemKey = getItemKey(item.id, item.quality);
        if (!inv[dictKey]) inv[dictKey] = {};
        const exists = (inv[dictKey][itemKey] || 0) > 0;

        if (!exists && currentSlots >= (s.bagSize || 80) && item.id !== 'i_voidstone') {
            return createToast(s, '随身行囊已满');
        }

        inv[dictKey][itemKey] = (inv[dictKey][itemKey] || 0) + item.qty;
        tb.splice(idx, 1);
        return { inventory: inv, tempBag: tb, ...createToast(s, '提取成功') };
    }),

    useItem: (id: string, qty: number) => set((s: GameState) => {
        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        if (!costItemFromInv(inv, 'item', id, undefined, qty)) { return createToast(s, '物品数量不足'); }
        if (id === 'i_voidstone') { return { inventory: inv, bagSize: (s.bagSize || 80) + 5 * qty, ...createToast(s, `虚空石释放空间法则，背包扩容 +${5 * qty}`) }; }
        return { inventory: inv, ...createToast(s, '使用了物品') };
    })
});