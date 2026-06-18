export const MAP_LOCATIONS = [
    { id: 'loc_1', name: '青牛村', diff: '安全', color: 'text-mortal', minHours: 1, reqRealm: 0, reqStones: 0, timeTo100: 5, type: 'mixed', drops: ['seed:f_ninglu', 'mat:m_mortal', 'plant:f_qingmu'], next: ['loc_2'] },
    { id: 'loc_2', name: '落日谷', diff: '简单', color: 'text-blue', minHours: 2, reqRealm: 1, reqStones: 100, timeTo100: 12, type: 'specialized', drops: ['plant:f_dihuang'], next: ['loc_2b'] },
    { id: 'loc_2b', name: '灵兽山', diff: '简单', color: 'text-blue', minHours: 3, reqRealm: 1, reqStones: 200, timeTo100: 16, type: 'mixed', drops: ['seed:f_yinye', 'seed:f_xingban', 'mat:m_spirit'], next: ['loc_3', 'loc_4'] },
    { id: 'loc_3', name: '炎魔洞', diff: '风险', color: 'text-danger', minHours: 4, reqRealm: 2, reqStones: 500, timeTo100: 24, type: 'mixed', drops: ['seed:l_chiyuan', 'mat:m_spirit'], next: ['loc_5'] },
    { id: 'loc_4', name: '冰渊秘境', diff: '风险', color: 'text-spirit', minHours: 4, reqRealm: 2, reqStones: 1000, timeTo100: 24, type: 'specialized', drops: ['seed:l_bingxin'], next: ['loc_4b'] },
    { id: 'loc_4b', name: '幽冥深渊', diff: '危险', color: 'text-spirit', minHours: 6, reqRealm: 3, reqStones: 2000, timeTo100: 32, type: 'mixed', drops: ['seed:l_huanxin', 'seed:l_zisha', 'mat:m_earth'], next: ['loc_5'] },
    { id: 'loc_5', name: '葬星岛', diff: '危险', color: 'text-spirit', minHours: 8, reqRealm: 4, reqStones: 5000, timeTo100: 48, type: 'mixed', drops: ['item:i_voidstone', 'mat:m_earth', 'seed:l_longxu'], next: ['loc_5b'] },
    { id: 'loc_5b', name: '天雷峰', diff: '危险', color: 'text-stone', minHours: 10, reqRealm: 5, reqStones: 10000, timeTo100: 60, type: 'specialized', drops: ['seed:f_xueling', 'seed:f_tiexian', 'item:i_voidstone'], next: ['loc_5c'] },
    { id: 'loc_5c', name: '仙人遗迹', diff: '地狱', color: 'text-stone', minHours: 11, reqRealm: 5, reqStones: 15000, timeTo100: 80, type: 'mixed', drops: ['seed:l_biluo', 'mat:m_earth', 'plant:l_longxu'], next: ['loc_6'] },
    { id: 'loc_6', name: '混沌星海', diff: '地狱', color: 'text-stone', minHours: 12, reqRealm: 6, reqStones: 20000, timeTo100: 100, type: 'mixed', drops: ['seed:l_jiusui', 'item:i_voidstone', 'plant:l_biluo'], next: [] },
];

export const MARKET_EVENTS = [
    { id: 'me_1', name: '凡俗疫病', desc: '凡人城镇爆发大面积疫病，低阶疗伤药草遭哄抢。', targets: ['f_ninglu', 'f_qingmu', 'f_shexian'], effect: 0.25 },
    { id: 'me_2', name: '宗门大比', desc: '修仙大宗即将开启斗法大比，有助于恢复与爆发的丹药原材紧缺。', targets: ['f_yinye', 'f_dihuang', 'l_zisha', 'l_chiyuan'], effect: 0.3 },
    { id: 'me_3', name: '天劫降临', desc: '渡劫期修士密集冲击天劫，雷属性灵草需求暴涨。', targets: ['f_xingban', 'l_chiyuan', 'l_zisha'], effect: 0.35 },
    { id: 'me_4', name: '仙草歉收', desc: '凡品灵草因天灾大面积减产，种子与成品双双涨价。', targets: ['f_ninglu', 'f_qingmu', 'f_yinye', 'f_shexian'], effect: 0.4 },
    { id: 'me_5', name: '妖兽入侵', desc: '妖兽潮来袭，防御类丹药与抗毒灵植成为硬通货。', targets: ['f_shexian', 'l_huanxin', 'f_tiexian'], effect: 0.3 },
    { id: 'me_6', name: '大宗开山', desc: '顶级宗门广收门徒，入门所需的灵品丹药供不应求。', targets: ['l_huanxin', 'l_bingxin', 'l_longxu'], effect: 0.35 },
    { id: 'me_7', name: '百年大庆', desc: '修仙界百年一度的庆典，各类灵植和丹药全面看涨。', targets: ['f_dihuang', 'f_xueling', 'l_biluo', 'l_jiusui'], effect: 0.2 },
    { id: 'me_8', name: '秘境出世', desc: '上古秘境重现世间，探索所需的冰系与灵阶灵草需求激增。', targets: ['l_bingxin', 'l_biluo', 'f_xueling', 'l_longxu'], effect: 0.3 },
];