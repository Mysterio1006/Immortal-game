import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore } from '../store.js';

import OrdersPanel from './world/OrdersPanel.js';
import MarketPanel from './world/MarketPanel.js';
import WanderingPanel from './world/WanderingPanel.js';
import TasksPanel from './world/TasksPanel.js';
import GachaPanel from './world/GachaPanel.js';
import GongfaPanel from './world/GongfaPanel.js';
import CheckinPanel from './world/CheckinPanel.js';
import TiangongPanel from './world/TiangongPanel.js';
import BankPanel from './world/BankPanel.js';

// 🌟 新增道友录与修仙通讯录模块
import DaoyouPanel from './world/DaoyouPanel.js';
import NpcChatPanel from './world/NpcChatPanel.js';

type PanelType = 'hub' | 'orders' | 'wandering' | 'checkin' | 'tasks' | 'gacha' | 'gongfa' | 'market' | 'tiangong' | 'bank' | 'daoyou' | 'npc_chat';

export default function World() {
    const s = useGameStore();
    const [panel, setPanel] = useState<PanelType>('hub');
    const [chatNpc, setChatNpc] = useState<string>(''); // 保存当前通话的 NPC ID
    const goHub = () => setPanel('hub');

    if (s.ui.modal === 'GACHA_RESULT') {
        return <GachaPanel onBack={goHub} />;
    }

    switch (panel) {
        case 'orders': return <OrdersPanel onBack={goHub} />;
        case 'market': return <MarketPanel onBack={goHub} />;
        case 'wandering': return <WanderingPanel onBack={goHub} />;
        case 'tasks': return <TasksPanel onBack={goHub} />;
        case 'gacha': return <GachaPanel onBack={goHub} />;
        case 'gongfa': return <GongfaPanel onBack={goHub} />;
        case 'checkin': return <CheckinPanel onBack={goHub} />;
        case 'tiangong': return <TiangongPanel onBack={goHub} />;
        case 'bank': return <BankPanel onBack={goHub} />;
        // 🌟 新增的两个分发页面
        case 'daoyou': return <DaoyouPanel onBack={goHub} onChat={(id) => { setChatNpc(id); setPanel('npc_chat'); }} />;
        case 'npc_chat': return <NpcChatPanel onBack={() => setPanel('daoyou')} npcId={chatNpc} />;
        
        case 'hub':
        default:
            return (
                <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm animate-[fadeIn_0.3s] flex flex-col flex-1 min-h-0">
                    <h3 className="text-lg font-bold border-l-4 border-danger pl-2 mb-4 text-[#3e332a] flex-shrink-0">大千世界</h3>
                    <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-1 min-h-0 content-start pb-4">
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform relative" onClick={() => setPanel('orders')}>
                            {s.orders.wandering.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full animate-ping"></span>}
                            <h4 className="m-0 text-danger font-bold text-lg">仙盟传书</h4>
                        </div>
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('wandering')}><h4 className="m-0 text-spirit font-bold text-lg">云游历练</h4></div>

                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('checkin')}><h4 className="m-0 text-mortal font-bold">月度签到</h4></div>
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('tasks')}><h4 className="m-0 text-stone font-bold">修仙课业</h4></div>
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('gacha')}><h4 className="m-0 text-spirit font-bold">仙缘阁</h4></div>
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('gongfa')}><h4 className="m-0 text-stone font-bold">功法录</h4></div>
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('market')}><h4 className="m-0 text-blue font-bold text-lg">仙药坊市</h4></div>
                        <div className="bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('bank')}><h4 className="m-0 text-[#b06921] font-bold text-lg">天地钱庄</h4></div>
                        
                        <div className="col-span-1 bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('daoyou')}><h4 className="m-0 text-[#3a5b3f] font-bold text-lg tracking-[5px]">道友录</h4></div>
                        <div className="col-span-1 bg-paper border border-borderC rounded-lg p-5 text-center cursor-pointer active:scale-95 transition-transform" onClick={() => setPanel('tiangong')}><h4 className="m-0 text-stone font-bold text-lg tracking-[5px]">天工阁</h4></div>
                    </div>
                </div>
            );
    }
}