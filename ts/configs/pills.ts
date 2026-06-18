import { PillDef } from '../types.js';

export const PILL_DEFS: Record<string, PillDef> = {
    // 凡品丹
    'f_ninglu': { name: '凝露丹', cost: 2, exp: 20, price: 30, color: 'text-mortal', baseTime: 3, bpPrice: 0, matId: 'm_mortal', matCost: 1 },
    'f_qingmu': { name: '青木丹', cost: 2, exp: 30, price: 39, color: 'text-mortal', baseTime: 4, bpPrice: 100, matId: 'm_mortal', matCost: 1 },
    'f_yinye':  { name: '银叶丹', cost: 2, exp: 40, price: 60, color: 'text-mortal', baseTime: 4, bpPrice: 200, matId: 'm_mortal', matCost: 2 },
    'f_xingban':{ name: '星斑丹', cost: 2, exp: 50, price: 66, color: 'text-mortal', baseTime: 5, bpPrice: 300, matId: 'm_mortal', matCost: 2 },
    // 灵品丹
    'f_shexian':{ name: '蛇涎丹', cost: 2, exp: 65, price: 75, color: 'text-blue', baseTime: 5, bpPrice: 400, matId: 'm_mortal', matCost: 2 },
    'f_dihuang':{ name: '地黄丹', cost: 2, exp: 80, price: 90, color: 'text-blue', baseTime: 6, bpPrice: 600, matId: 'm_mortal', matCost: 2 },
    'f_xueling':{ name: '雪灵丹', cost: 2, exp: 100, price: 120, color: 'text-blue', baseTime: 8, bpPrice: 1000, matId: 'm_mortal', matCost: 3 },
    'f_tiexian':{ name: '铁线丹', cost: 2, exp: 150, price: 150, color: 'text-blue', baseTime: 10, bpPrice: 1500, matId: 'm_mortal', matCost: 3 },
    // 极品丹
    'l_huanxin':{ name: '幻心丹', cost: 2, exp: 220, price: 225, color: 'text-spirit', baseTime: 12, bpPrice: 2500, matId: 'm_spirit', matCost: 1 },
    'l_zisha':  { name: '紫煞丹', cost: 2, exp: 300, price: 270, color: 'text-spirit', baseTime: 15, bpPrice: 3500, matId: 'm_spirit', matCost: 1 },
    'l_bingxin':{ name: '冰心丹', cost: 2, exp: 500, price: 450, color: 'text-spirit', baseTime: 20, bpPrice: 5000, matId: 'm_spirit', matCost: 2 },
    'l_chiyuan':{ name: '赤渊丹', cost: 2, exp: 800, price: 570, color: 'text-spirit', baseTime: 25, bpPrice: 8000, matId: 'm_spirit', matCost: 2 },
    'j_tianxing':{ name: '天星丹', cost: 2, exp: 1200, price: 720, color: 'text-spirit', baseTime: 30, bpPrice: 10000, matId: 'm_spirit', matCost: 3 },
    // 仙品丹
    'l_longxu': { name: '龙须丹', cost: 2, exp: 1800, price: 885, color: 'text-stone', baseTime: 35, bpPrice: 12000, matId: 'm_earth', matCost: 1 },
    'l_biluo':  { name: '碧落丹', cost: 2, exp: 2800, price: 1125, color: 'text-stone', baseTime: 45, bpPrice: 20000, matId: 'm_earth', matCost: 1 },
    'l_jiusui': { name: '九穗仙丹', cost: 2, exp: 4500, price: 1650, color: 'text-stone', baseTime: 60, bpPrice: 35000, matId: 'm_earth', matCost: 2 },
    'x_yuhua':  { name: '羽化仙丹', cost: 2, exp: 8000, price: 2500, color: 'text-stone', baseTime: 80, bpPrice: 60000, matId: 'm_earth', matCost: 3 },
};