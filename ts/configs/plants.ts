import { PlantDef } from '../types.js';

export const PLANT_DEFS: PlantDef[] = [
    // 凡品 (经验上限较低)
    { id: 'f_ninglu', name: '凝露草', quality: '凡品', color: 'text-mortal', baseSeedPrice: 2, baseSellPrice: 5, growthTime: 5, expCap: 500 },
    { id: 'f_qingmu', name: '青木草', quality: '凡品', color: 'text-mortal', baseSeedPrice: 3, baseSellPrice: 8, growthTime: 6, expCap: 800 },
    { id: 'f_yinye', name: '银叶草', quality: '凡品', color: 'text-mortal', baseSeedPrice: 4, baseSellPrice: 10, growthTime: 8, expCap: 1000 },
    { id: 'f_xingban', name: '星斑蕨', quality: '凡品', color: 'text-mortal', baseSeedPrice: 5, baseSellPrice: 12, growthTime: 10, expCap: 1500 },
    
    // 灵品 (重新划分部分原有低阶为灵品)
    { id: 'f_shexian', name: '蛇涎果', quality: '灵品', color: 'text-blue', baseSeedPrice: 6, baseSellPrice: 15, growthTime: 11, expCap: 2500 },
    { id: 'f_dihuang', name: '地黄参', quality: '灵品', color: 'text-blue', baseSeedPrice: 8, baseSellPrice: 20, growthTime: 12, expCap: 3000 },
    { id: 'f_xueling', name: '雪灵茶', quality: '灵品', color: 'text-blue', baseSeedPrice: 10, baseSellPrice: 25, growthTime: 15, expCap: 4000 },
    { id: 'f_tiexian', name: '铁线莲', quality: '灵品', color: 'text-blue', baseSeedPrice: 15, baseSellPrice: 35, growthTime: 20, expCap: 5000 },
    
    // 极品 (紫色传说品质)
    { id: 'l_huanxin', name: '幻心草', quality: '极品', color: 'text-spirit', baseSeedPrice: 20, baseSellPrice: 50, growthTime: 25, expCap: 8000 },
    { id: 'l_zisha', name: '紫煞冥兰', quality: '极品', color: 'text-spirit', baseSeedPrice: 25, baseSellPrice: 65, growthTime: 30, expCap: 10000 },
    { id: 'l_bingxin', name: '冰心果', quality: '极品', color: 'text-spirit', baseSeedPrice: 40, baseSellPrice: 100, growthTime: 35, expCap: 15000 },
    { id: 'l_chiyuan', name: '赤渊火莲', quality: '极品', color: 'text-spirit', baseSeedPrice: 50, baseSellPrice: 140, growthTime: 45, expCap: 20000 },
    { id: 'j_tianxing', name: '天星芝', quality: '极品', color: 'text-spirit', baseSeedPrice: 60, baseSellPrice: 180, growthTime: 50, expCap: 25000 }, // 🌟 新增极品
    
    // 仙品 (金色不朽品质)
    { id: 'l_longxu', name: '龙须藤', quality: '仙品', color: 'text-stone', baseSeedPrice: 80, baseSellPrice: 220, growthTime: 60, expCap: 40000 },
    { id: 'l_biluo', name: '碧落海藤', quality: '仙品', color: 'text-stone', baseSeedPrice: 100, baseSellPrice: 300, growthTime: 70, expCap: 60000 },
    { id: 'l_jiusui', name: '九穗仙禾', quality: '仙品', color: 'text-stone', baseSeedPrice: 150, baseSellPrice: 450, growthTime: 85, expCap: 80000 },
    { id: 'x_yuhua', name: '羽化仙藤', quality: '仙品', color: 'text-stone', baseSeedPrice: 200, baseSellPrice: 600, growthTime: 100, expCap: 100000 }, // 🌟 新增仙品
];