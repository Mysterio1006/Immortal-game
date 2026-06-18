// configs/orders.ts — Daily, weekly, and wandering order pools

export const ORDER_POOLS = {
    // ─── Daily Orders ─────────────────────────────────────────────
    daily: [
        { id: 'do_1', name: '散修求药', desc: '道友，我急需凝露丹疗伤。', req: { type: 'pill', id: 'f_ninglu', quality: '良', qty: 5 }, reward: { stones: 300 } },
        { id: 'do_2', name: '百草阁收购', desc: '坊市缺货，高价收青木草。', req: { type: 'plant', id: 'f_qingmu', quality: '优', qty: 10 }, reward: { stones: 400 } },
        { id: 'do_3', name: '丹童的请求', desc: '师傅要我准备辅料，还差一点。', req: { type: 'material', id: 'm_mortal', qty: 15 }, reward: { stones: 200, item: { type: 'seed', id: 'f_tiexian', qty: 5 } } },
        // ── New daily orders ──
        { id: 'do_4', name: '银叶散收', desc: '炼器坊需要银叶草提炼精华。', req: { type: 'plant', id: 'f_yinye', quality: '良', qty: 8 }, reward: { stones: 250 } },
        { id: 'do_5', name: '蛇涎果需求', desc: '毒医谷急需蛇涎果配制解毒散。', req: { type: 'plant', id: 'f_shexian', quality: '优', qty: 6 }, reward: { stones: 350, item: { type: 'material', id: 'm_mortal', qty: 5 } } },
        { id: 'do_6', name: '地黄丹补给', desc: '前线修士需要大量地黄丹补充灵力。', req: { type: 'pill', id: 'f_dihuang', quality: '良', qty: 5 }, reward: { stones: 500 } },
        { id: 'do_7', name: '灵阶辅料急征', desc: '高阶丹房缺少灵阶辅料，速来！', req: { type: 'material', id: 'm_spirit', qty: 5 }, reward: { stones: 600, item: { type: 'seed', id: 'l_huanxin', qty: 3 } } },
        { id: 'do_8', name: '雪灵茶订单', desc: '仙茶楼定制雪灵茶，品质要求上乘。', req: { type: 'plant', id: 'f_xueling', quality: '优', qty: 8 }, reward: { stones: 700 } },
        { id: 'do_9', name: '青木丹量产', desc: '青木丹库存告急，请速炼制。', req: { type: 'pill', id: 'f_qingmu', quality: '良', qty: 10 }, reward: { stones: 350, item: { type: 'seed', id: 'f_xingban', qty: 5 } } },
        { id: 'do_10', name: '星斑蕨采购', desc: '阵法师需要星斑蕨布阵。', req: { type: 'plant', id: 'f_xingban', quality: '良', qty: 12 }, reward: { stones: 300 } },
        { id: 'do_11', name: '铁线莲搜购', desc: '铸剑师以铁线莲淬剑，需求量大。', req: { type: 'plant', id: 'f_tiexian', quality: '优', qty: 5 }, reward: { stones: 800, item: { type: 'material', id: 'm_spirit', qty: 2 } } },
    ],

    // ─── Weekly Orders ────────────────────────────────────────────
    weekly: [
        { id: 'wo_1', name: '天机阁大单', desc: '征收极品幻心丹，报酬丰厚。', req: { type: 'pill', id: 'l_huanxin', quality: '极', qty: 2 }, reward: { stones: 5000, tokens: 2 } },
        { id: 'wo_2', name: '皇朝贡品', desc: '需大批地黄参作为国主寿礼。', req: { type: 'plant', id: 'f_dihuang', quality: '佳', qty: 50 }, reward: { stones: 4000, item: { type: 'item', id: 'i_voidstone', qty: 1 } } },
        // ── New weekly orders ──
        { id: 'wo_3', name: '紫煞丹供奉', desc: '顶级宗门征收紫煞丹用于秘境探索。', req: { type: 'pill', id: 'l_zisha', quality: '佳', qty: 10 }, reward: { stones: 8000, tokens: 3 } },
        { id: 'wo_4', name: '龙须藤编织', desc: '仙人需龙须藤编织捆仙绳。', req: { type: 'plant', id: 'l_longxu', quality: '优', qty: 30 }, reward: { stones: 6000, item: { type: 'item', id: 'i_voidstone', qty: 1 } } },
        { id: 'wo_5', name: '赤渊火莲献祭', desc: '火系修士以赤渊火莲祭祀神火。', req: { type: 'pill', id: 'l_chiyuan', quality: '极', qty: 3 }, reward: { stones: 10000, tokens: 2 } },
        { id: 'wo_6', name: '九穗仙禾供奉', desc: '天道祭坛需九穗仙禾祭祀天地。', req: { type: 'plant', id: 'l_jiusui', quality: '佳', qty: 20 }, reward: { stones: 15000, tokens: 5 } },
        { id: 'wo_7', name: '碧落海藤药浴', desc: '大能以碧落海藤配制天阶药浴。', req: { type: 'pill', id: 'l_biluo', quality: '优', qty: 8 }, reward: { stones: 12000, item: { type: 'material', id: 'm_earth', qty: 3 } } },
        { id: 'wo_8', name: '冰心丹急征', desc: '冰渊秘境探险队急需冰心丹御寒。', req: { type: 'pill', id: 'l_bingxin', quality: '佳', qty: 15 }, reward: { stones: 7000, tokens: 2 } },
    ],

    // ─── Wandering Orders (time-limited, encountered while wandering) ──
    wandering: [
        { id: 'co_1', name: '重伤的剑修', desc: '道友若有极品冰心丹，我愿以造化令相赠！', req: { type: 'pill', id: 'l_bingxin', quality: '极', qty: 1 }, reward: { tokens: 5 }, timeLimit: 7200 },
        { id: 'co_2', name: '神秘商人', desc: '拿赤渊火莲来，换你想要的东西。', req: { type: 'plant', id: 'l_chiyuan', quality: '优', qty: 10 }, reward: { stones: 8000, tokens: 1 }, timeLimit: 14400 },
        // ── New wandering orders ──
        { id: 'co_3', name: '迷路的炼丹师', desc: '我的辅料用完了，能卖我一些吗？', req: { type: 'material', id: 'm_spirit', qty: 8 }, reward: { stones: 3000, item: { type: 'seed', id: 'l_bingxin', qty: 3 } }, timeLimit: 3600 },
        { id: 'co_4', name: '受伤的灵兽', desc: '小兽受伤了，需要上等凝露丹救治。', req: { type: 'pill', id: 'f_ninglu', quality: '佳', qty: 20 }, reward: { stones: 2000, item: { type: 'material', id: 'm_spirit', qty: 3 } }, timeLimit: 5400 },
        { id: 'co_5', name: '云游散仙', desc: '老夫需要龙须藤炼制法宝，报酬从优。', req: { type: 'plant', id: 'l_longxu', quality: '佳', qty: 5 }, reward: { stones: 10000, tokens: 2 }, timeLimit: 10800 },
        { id: 'co_6', name: '魔修遗书', desc: '交出幻心丹，我告诉你一个秘密。', req: { type: 'pill', id: 'l_huanxin', quality: '优', qty: 5 }, reward: { stones: 5000, tokens: 1 }, timeLimit: 9000 },
        { id: 'co_7', name: '灵兽山猎人', desc: '地阶辅料是猎杀妖兽的必需品，急需！', req: { type: 'material', id: 'm_earth', qty: 3 }, reward: { stones: 5000, item: { type: 'item', id: 'i_voidstone', qty: 1 } }, timeLimit: 7200 },
        { id: 'co_8', name: '天道使者', desc: '碧落海藤乃天道试炼之钥，献上即可获赐造化。', req: { type: 'plant', id: 'l_biluo', quality: '佳', qty: 8 }, reward: { tokens: 8 }, timeLimit: 18000 },
    ],
};
