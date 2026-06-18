import { MaterialDef, ItemDef } from '../types.js';

export const MATERIALS: Record<string, MaterialDef> = {
    'm_mortal': { name: '凡阶辅料', price: 10, color: 'text-mortal', desc: '用于炼制凡品丹药的必需引子' },
    'm_spirit': { name: '灵阶辅料', price: 50, color: 'text-spirit', desc: '用于炼制灵品丹药的珍稀露水' },
    'm_earth':  { name: '地阶辅料', price: 200, color: 'text-stone', desc: '蕴含地脉之气的极品熔剂' },
};

export const ITEMS: Record<string, ItemDef> = {
    'i_voidstone': { name: '虚空石', price: 5000, color: 'text-[#8c52ff]', desc: '蕴含空间法则，使用后永久扩充 5 格背包上限' },
};

export const ARTIFACTS: Record<string, { name: string; desc: string; color: string }> = {
    'wealth': { name: '贪狼玉戒', desc: '【贪狼泣血】全局灵石获取+20%，坊市买入价格-10%', color: '#b06921' },
    'power':  { name: '造化青莲', desc: '【造化夺天】基础冥想效率+2，丹药修为吸收+10%', color: '#2d5a6b' },
    'nature': { name: '神农小鼎', desc: '【万物化生】灵草生长速度+20%，坊市售出价格+15%', color: '#3a5b3f' },
};