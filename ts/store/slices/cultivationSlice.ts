import { GameState, Quality, GongfaQuality } from '../../types.js';
import { createToast } from '../utils.js';
import { PILL_DEFS, getMaxExp, REALMS, QUALITY_MULTIPLIERS, QUALITIES, GONGFA_DEFS, getGongfaUpgradeCost } from '../../config.js';
import { costItemFromInv } from '../../engine/inventory.js';
import { getAlchemyRates } from '../../engine/alchemy.js';

export const createCultivationSlice = (set: any, get: any) => ({
    repairRoot: () => set((s: GameState) => {
        const rootLvl = s.rootLevel || 0;
        const cost = Math.floor(10 + Math.pow(1.05, rootLvl) * 5);
        if (rootLvl >= 100 || (s.spiritStones || 0) < cost) return {};
        const stats = JSON.parse(JSON.stringify(s.stats || {}));
        stats.total = stats.total || {}; stats.total.stonesSpent = (stats.total.stonesSpent || 0) + cost;
        return { spiritStones: (s.spiritStones || 0) - cost, rootLevel: rootLvl + 1, stats };
    }),

    breakthrough: () => set((s: GameState) => {
        const maxE = getMaxExp(s.realm, s.level);
        if ((s.exp || 0) < maxE) return {};
        
        let newRealm = s.realm; let newLevel = s.level + 1;
        if (newLevel > 20) { newLevel = 1; newRealm++; }
        
        const overflow = Math.max(0, (s.exp || 0) - maxE);
        const nextMaxE = getMaxExp(newRealm, newLevel);
        const retainedExp = Math.min(overflow, nextMaxE - 1);
        
        return { realm: newRealm, level: newLevel, exp: retainedExp, ...createToast(s, '境界突破成功！') };
    }),

    upgradeFacility: (id: string) => set((s: GameState) => {
        const facs = s.facilities || { array: 0, soil: 0, cauldron: 0 };
        const lv = facs[id as keyof typeof facs] || 0;
        const cost = Math.floor(500 * Math.pow(1.8, lv));
        if ((s.spiritStones || 0) < cost) return createToast(s, '仙石不足');
        return { spiritStones: (s.spiritStones || 0) - cost, facilities: { ...facs, [id]: lv + 1 }, ...createToast(s, '基建升级成功！') };
    }),

    startAlchemy: (pillId: string, plantQuality: Quality, matId: string, qty: number) => set((s: GameState) => {
        const def = PILL_DEFS[pillId];
        const reqPlantCount = def.cost * qty; const reqMatCount = def.matCost * qty;

        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        if (!costItemFromInv(inv, 'plant', pillId, plantQuality, reqPlantCount)) return createToast(s, '主药数量不足');
        if (!costItemFromInv(inv, 'material', matId, undefined, reqMatCount)) return createToast(s, '辅料数量不足');

        const rates = getAlchemyRates(s, pillId, plantQuality, matId);
        const totalTime = rates.timePerPill * qty;
        return { inventory: inv, alchemy: { ...(s.alchemy || {}), activeTask: { pillId, baseQuality: plantQuality, matId, qty, totalTime, timeLeft: totalTime } }, ...createToast(s, `开始炼制 ${qty} 炉丹药`) };
    }),

    consumePill: (id: string, quality: Quality, qty: number) => set((s: GameState) => {
        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        if (!costItemFromInv(inv, 'pill', id, quality, qty)) return {};
        const def = PILL_DEFS[id];
        const expGain = Math.floor(def.exp * QUALITY_MULTIPLIERS[quality]) * qty;
        const bonusGain = Math.floor(expGain * (1 + (s.artifact === 'power' ? 0.1 : 0)));
        return { inventory: inv, exp: (s.exp || 0) + bonusGain, ...createToast(s, `服用成功，修为大增 (+${bonusGain})`) };
    }),

    consumeAllPills: () => set((s: GameState) => {
        const inv = JSON.parse(JSON.stringify(s.inventory || {}));
        let totalExp = 0; let count = 0;
        if (inv.pills) {
            const keysToDelete: string[] = [];
            Object.entries(inv.pills).forEach(([key, qty]: [string, any]) => {
                let matched = false;
                for (const q of QUALITIES) {
                    const suffix = '_' + q;
                    if (key.endsWith(suffix)) {
                        const candidateId = key.slice(0, key.length - suffix.length);
                        const def = PILL_DEFS[candidateId];
                        if (def && qty > 0) {
                            totalExp += Math.floor(def.exp * QUALITY_MULTIPLIERS[q]) * qty; count += qty; keysToDelete.push(key); matched = true; break;
                        }
                    }
                }
                if (!matched && PILL_DEFS[key] && qty > 0) {
                    totalExp += Math.floor(PILL_DEFS[key].exp * QUALITY_MULTIPLIERS['良']) * qty; count += qty; keysToDelete.push(key);
                }
            });
            keysToDelete.forEach(k => delete inv.pills[k]);
        }
        if (count === 0) return createToast(s, '没有可服用的仙丹');
        const bonusGain = Math.floor(totalExp * (1 + (s.artifact === 'power' ? 0.1 : 0)));
        return { inventory: inv, exp: (s.exp || 0) + bonusGain, ...createToast(s, `一键吞服 ${count} 颗，修为暴涨 (+${bonusGain})`) };
    }),

    // 🌟 核心：全新功法晋级与跨阶突破逻辑
    upgradeGongfa: (id: string) => set((s: GameState) => {
        const gf = JSON.parse(JSON.stringify(s.gongfa || {}));
        const data = gf[id];
        if (!data) return {};
        const def = GONGFA_DEFS.find(g => g.id === id);
        if (!def) return {};

        const reqFrags = getGongfaUpgradeCost(def, data.level, data.quality);
        if (reqFrags === 'MAX' || data.fragments < reqFrags) return {};

        data.fragments -= reqFrags;
        
        let isAdvancing = false;
        if (data.level === 0) {
            data.level = 1; // 首次领悟
        } else if (data.level < 9) {
            data.level += 1; // 平稳精进
        } else if (data.level >= 9) {
            // 突破阶级桎梏
            const qArr: GongfaQuality[] = ['黄', '玄', '地', '天'];
            const currentIdx = qArr.indexOf(data.quality);
            if (currentIdx < 3) {
                data.quality = qArr[currentIdx + 1];
                data.level = 1;
                isAdvancing = true;
            }
        }

        const msg = data.level === 1 ? (isAdvancing ? '功法破境进阶！' : '领悟成功') : '功法精进成功！';
        return { gongfa: gf, ...createToast(s, msg) };
    })
});