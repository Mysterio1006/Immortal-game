import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { useGameStore } from '../store.js';
import Cave from './Cave.js';
import Field from './Field.js';
import World from './World.js';
import Warehouse from './Warehouse.js';

type TabType = 'CAVE' | 'FIELD' | 'WORLD' | 'BAG';

export default function MainTabs() {
    const [tab, setTab] = useState<TabType>('CAVE');
    const spiritStones = useGameStore(s => s.spiritStones);
    const copperCoins = useGameStore(s => s.copperCoins);
    const tokens = useGameStore(s => s.tokens);
    const offlineReport = useGameStore(s => s.offlineReport);
    const openModal = useGameStore(s => s.openModal);
    
    // 🌟 获取玩家名字和经验等级信息
    const playerName = useGameStore(s => s.playerName || '无名修士');
    const playerLevel = useGameStore(s => s.playerLevel || 1);
    const playerExp = useGameStore(s => s.playerExp || 0);
    const maxExp = playerLevel * 100; // 每级上限规则

    useEffect(() => {
        if (offlineReport) {
            openModal('OFFLINE', offlineReport);
            useGameStore.setState({ offlineReport: null });
        }
    }, [offlineReport, openModal]);

    const renderCurrentTab = () => {
        switch (tab) {
            case 'CAVE': return <Cave />;
            case 'FIELD': return <Field />;
            case 'WORLD': return <World />;
            case 'BAG': return <Warehouse />;
            default: return null;
        }
    };

    return (
        <div className="w-full h-full flex flex-col bg-paper overflow-hidden relative">
            {/* 🌟 重新排版的顶栏：左边信息域，右边货币域 */}
            <div className="flex-shrink-0 flex justify-between items-center px-3 pb-3 pt-safe-12 bg-card border-b border-borderC shadow-sm z-10">
                
                {/* 左边：名号、等级、经验 */}
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                        <span className="font-bold text-main text-[14px] truncate max-w-[80px]">{playerName}</span>
                        <span className="text-[10px] font-bold text-white bg-stone px-1 rounded shadow-sm">Lv.{playerLevel}</span>
                    </div>
                    <div className="text-[10px] text-gray-500 font-bold tracking-wide">
                        经验: <span className="text-blue">{playerExp}</span>/{maxExp}
                    </div>
                </div>

                {/* 右边：货币系统集合 */}
                <div className="flex flex-col items-end gap-0.5">
                    <div className="flex gap-2 items-center">
                        <span className="font-bold text-stone text-[12px]">仙石: {spiritStones}</span>
                        <span className="font-bold text-[#b06921] text-[12px]">铜钱: {copperCoins}</span>
                    </div>
                    <span className="font-bold text-spirit text-[12px]">造化令: {tokens}</span>
                </div>
            </div>

            <div className="flex-1 min-h-0 p-3 flex flex-col overflow-hidden">
                {renderCurrentTab()}
            </div>

            <div className="flex-shrink-0 w-full flex bg-paper border-t border-borderC shadow-[0_-5px_15px_rgba(0,0,0,0.03)] z-20 pb-safe">
                <div className={`nav-tab ${tab === 'CAVE' ? 'nav-tab-active' : ''}`} onClick={() => setTab('CAVE')}>洞府</div>
                <div className={`nav-tab ${tab === 'FIELD' ? 'nav-tab-active' : ''}`} onClick={() => setTab('FIELD')}>灵田</div>
                <div className={`nav-tab ${tab === 'WORLD' ? 'nav-tab-active' : ''}`} onClick={() => setTab('WORLD')}>人界</div>
                <div className={`nav-tab ${tab === 'BAG' ? 'nav-tab-active' : ''}`} onClick={() => setTab('BAG')}>背包</div>
            </div>
        </div>
    );
}