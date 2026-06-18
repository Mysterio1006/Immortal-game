// configs/gongfa.ts — Gongfa definitions & quality multipliers

import { GongfaDef, GongfaQuality } from '../types.js';

export const GONGFA_DEFS: GongfaDef[] = [
    { id: 'gf_changchun', name: '长春青木诀', desc: '木系吐纳法门，提升冥想效率。', baseQuality: '黄', type: 'passive_exp', val: 1, price: 1000 },
    { id: 'gf_caishen', name: '聚宝金蟾功', desc: '商贾之道，提升坊市售出溢价。', baseQuality: '黄', type: 'sell_bonus', val: 0.02, price: 1500 },
    { id: 'gf_shennong', name: '神农百草经', desc: '上古培育之法，加速灵草生长。', baseQuality: '玄', type: 'plant_speed', val: 0.05, price: 5000 },
    { id: 'gf_bamin', name: '八面玲珑步', desc: '长袖善舞，降低坊市买入价格。', baseQuality: '玄', type: 'buy_discount', val: 0.02, price: 6000 },
    { id: 'gf_dandao', name: '太上清丹诀', desc: '无上炼丹真解，提升丹药成功率。', baseQuality: '地', type: 'pill_success', val: 0.05, price: 20000 },
    { id: 'gf_fortune', name: '天机引气诀', desc: '造化通天，灵石获取翻倍提升。', baseQuality: '地', type: 'stones_bonus', val: 0.05, price: 25000 },
    { id: 'gf_zhouyin', name: '大周天星辰诀', desc: '满溢修为将直接凝聚为灵石。', baseQuality: '天', type: 'overflow_stones', val: 1, price: 100000 },
];

export const QUALITY_MULT: Record<string, number> = { '黄': 1, '玄': 2, '地': 4, '天': 8 };
export const QUALITY_COLORS: Record<string, string> = { '黄': 'text-qHuang', '玄': 'text-qXuan', '地': 'text-qDi', '天': 'text-qTian' };

// 🌟 新增：动态计算功法升级/进阶的碎片开销
export const getGongfaUpgradeCost = (def: GongfaDef, level: number, currentQuality: GongfaQuality): number | 'MAX' => {
    if (level >= 9 && currentQuality === '天') return 'MAX';
    
    // 基于功法价格的平滑缩放倍率，防止顶级功法所需碎片溢出天际
    const priceScale = Math.max(1, Math.round(Math.pow(def.price / 1000, 0.35)));
    
    let baseLevelMult = 1;
    if (level === 0) baseLevelMult = 1; // 领悟
    else if (level >= 9) baseLevelMult = 10; // 进阶跨越代价极高
    else baseLevelMult = level; // 平滑精进
    
    return 10 * baseLevelMult * priceScale * QUALITY_MULT[currentQuality];
};