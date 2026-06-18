import { h } from 'preact';
import { useState, useRef, useEffect } from 'preact/hooks';
import { useGameStore, helpers } from '../store.js';
import { getTotalPassive } from '../engine/inventory.js';
import { REALMS, getStageName, getMaxExp, PLANT_DEFS, PILL_DEFS, ARTIFACTS, ALCHEMIST_LEVELS, QUALITIES, ROOT_QUALITIES } from '../config.js';
import type { FacilityId } from '../types.js';

export default function Cave() {
    const s = useGameStore();
    const [tab, setTab] = useState<'cultivate' | 'alchemy' | 'facility' | 'character'>('cultivate');
    const timeTotal = s.timeSecs;

    const days = Math.floor(timeTotal / 86400);
    const hours = Math.floor((timeTotal % 86400) / 3600);
    const mins = Math.floor((timeTotal % 3600) / 60);

    const realmIdx = s.realm;
    const levelIdx = s.level;
    const maxE = getMaxExp(realmIdx, levelIdx);
    const isMax = realmIdx >= REALMS.length - 1 && levelIdx >= 20;
    const isOverflow = !isMax && s.exp >= maxE;

    const repairInterval = useRef<number | null>(null);

    const stopRepair = () => {
        if (repairInterval.current) {
            clearInterval(repairInterval.current);
            repairInterval.current = null;
        }
    };

    const startRepair = () => {
        // 🌟 修复：多指触控会导致多个 Interval 并发开启，快速抽干仙石
        if (repairInterval.current) return;

        const state = useGameStore.getState();
        const rootLvl = state.rootLevel;
        const stones = state.spiritStones;
        const cost = Math.floor(10 + Math.pow(1.05, rootLvl) * 5);
        if (rootLvl >= 100 || stones < cost) return;

        state.repairRoot();
        window.AppNative?.vibrate(20);

        repairInterval.current = window.setInterval(() => {
            const current = useGameStore.getState();
            const currRootLvl = current.rootLevel;
            const currentCost = Math.floor(10 + Math.pow(1.05, currRootLvl) * 5);
            if (currRootLvl >= 100 || current.spiritStones < currentCost) {
                stopRepair();
            } else {
                current.repairRoot();
                window.AppNative?.vibrate(10);
            }
        }, 150);
    };

    useEffect(() => {
        return () => stopRepair();
    }, []);

    const currentRootLevel = s.rootLevel;

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.3s]">
            <div className="flex justify-around mb-4 border-b border-borderC flex-shrink-0">
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'cultivate' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('cultivate')}>闭关</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'alchemy' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('alchemy')}>丹炉</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'facility' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('facility')}>基建</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'character' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('character')}>本命</div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pb-4 pr-1">
                {tab === 'cultivate' && (currentRootLevel < 100 ? (
                    <div className="mt-4">
                        <h3 className="font-bold border-l-4 border-spirit pl-2 text-left mb-2">淬体·灵根修复</h3>
                        <p className="text-xs text-gray-500 mb-4 text-left">凡人需引气入体，淬炼残缺灵根，方可踏上修仙大道。</p>
                        <p className="text-sm mb-1">修复进度: <span className="font-bold text-spirit">{currentRootLevel}%</span></p>

                        <div className="progress-bg"><div className="progress-fill bg-spirit" style={{ width: `${currentRootLevel}%` }}></div></div>
                        <p className="text-xs text-center text-gray-500 mt-5 mb-2">每次消耗 <span className="text-stone font-bold">{Math.floor(10 + Math.pow(1.05, currentRootLevel) * 5)}</span> 仙石</p>

                        <button
                            className="btn btn-purple py-3 text-base select-none shadow-md"
                            onPointerDown={startRepair}
                            onPointerUp={stopRepair}
                            onPointerLeave={stopRepair}
                            onContextMenu={e => e.preventDefault()}
                        >长按持续淬炼</button>
                    </div>
                ) : (
                    <div>
                        <div className="text-center py-6 bg-gradient-to-b from-[#fffbf0] via-[#f0e8d5] to-[#fffbf0] rounded-xl border border-dashed border-borderC mb-4 flex-shrink-0">
                            <div className="text-xs text-mortal animate-pulse font-bold tracking-[2px] mb-2">
                                {isMax ? '【 境界已臻化境 】' : (isOverflow ? '【 修为满溢可突破，冥想效率减半 】' : '【 冥想聚气中... 】')}
                            </div>
                            <h3 className="text-2xl font-bold text-spirit justify-center items-center flex gap-2 m-0">
                                {REALMS[realmIdx]} <span className="text-sm text-gray-500 font-normal">{getStageName(levelIdx)}</span>
                                <span className="text-sm text-stone">({levelIdx}/20)</span>
                            </h3>
                        </div>

                        <div className="bg-paper p-3 rounded-lg border border-borderC flex-shrink-0">
                            <div className="flex justify-between text-xs text-gray-500 mb-1">
                                <span>当前修为</span>
                                <span><span className={`${isOverflow ? 'text-spirit' : 'text-stone'} font-bold`}>{Math.floor(s.exp)}</span> / {isMax ? 'MAX' : maxE}</span>
                            </div>
                            <div className="progress-bg !mt-0 !h-3">
                                <div className={`progress-fill ${isOverflow ? 'bg-spirit' : 'bg-blue'}`} style={{ width: `${isMax ? 100 : Math.min(100, (s.exp / maxE) * 100)}%` }}></div>
                            </div>
                            <div className="text-center text-xs text-gray-500 mt-2">冥想效率: <span className="text-danger font-bold">{getTotalPassive(s).toFixed(1)} 点/秒</span></div>
                        </div>

                        <div className="flex gap-4 mt-6 flex-shrink-0">
                            <button className="btn btn-blue flex-1 min-w-0" onClick={() => s.openModal('CONSUME', null)}>服用仙丹</button>
                            <button className={`btn flex-1 min-w-0 ${isOverflow ? 'btn-purple animate-[pulse_2s_ease-in-out_infinite] shadow-[0_0_10px_rgba(92,59,100,0.4)]' : 'bg-[#e6dac6] text-[#a49784] border-transparent'}`} disabled={!isOverflow} onClick={s.breakthrough}>突破境界</button>
                        </div>
                    </div>
                ))}

                {tab === 'alchemy' && (
                    <div className="space-y-3 flex flex-col min-h-full">
                        <div className="flex justify-between items-end border-b border-dashed border-borderC pb-2 flex-shrink-0">
                            <div className="font-bold border-l-4 border-spirit pl-2">八卦丹炉</div>
                            <div className="text-xs text-gray-500">
                                <span className="text-spirit font-bold">{ALCHEMIST_LEVELS[Math.min(9, s.alchemy.level - 1)]}</span>
                                <span className="ml-2">熟练度: {s.alchemy.exp}/{s.alchemy.level < 10 ? s.alchemy.level * s.alchemy.level * 20 : 'MAX'}</span>
                            </div>
                        </div>

                        {s.alchemy.activeTask && (
                            <div className="bg-gradient-to-r from-card to-paper border border-spirit p-3 rounded-lg flex items-center justify-between gap-3 shadow-sm animate-[fadeIn_0.3s]">
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-bold text-spirit mb-1 truncate">
                                        炼制中: 【{PILL_DEFS[s.alchemy.activeTask.pillId].name}】 x{s.alchemy.activeTask.qty}
                                    </div>
                                    <div className="progress-bg !mt-0 !h-1.5">
                                        <div className="progress-fill bg-danger" style={{ width: `${Math.max(0, (1 - s.alchemy.activeTask.timeLeft / s.alchemy.activeTask.totalTime) * 100)}%` }}></div>
                                    </div>
                                    <div className="text-[10px] text-gray-500 mt-1">需时: {Math.ceil(s.alchemy.activeTask.timeLeft)}s</div>
                                </div>
                                <div className="w-10 h-10 rounded-full border-2 border-spirit border-t-transparent animate-spin flex-shrink-0"></div>
                            </div>
                        )}

                        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                            {PLANT_DEFS.slice(0, s.alchemy.level * 2).map(def => {
                                const pill = PILL_DEFS[def.id];

                                const totalOwned = QUALITIES.reduce((acc, q) => acc + helpers.getItemCount('plant', def.id, q), 0);
                                const hasBp = s.blueprints.includes(def.id);

                                return (
                                    <div key={def.id} className="flex justify-between items-center p-2.5 bg-paper border border-borderC rounded-lg gap-2">
                                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                                            <div className={`${pill.color} font-bold text-[13px] truncate`}>【{pill.name}】</div>
                                            <div className="text-[10px] text-gray-500 mt-1 truncate">药引: {pill.cost}株{def.name} | 总共: {totalOwned}株</div>
                                        </div>
                                        {!hasBp ? (
                                            <span className="text-[11px] text-danger font-bold flex-shrink-0 px-2 py-1.5 border border-danger/30 rounded bg-danger/5">未掌握丹方</span>
                                        ) : (
                                            <button className={`btn w-16 py-1.5 text-xs flex-shrink-0 ${totalOwned >= pill.cost && !s.alchemy.activeTask ? 'btn-green' : 'btn-cave border-borderC'}`}
                                                    disabled={totalOwned < pill.cost || !!s.alchemy.activeTask}
                                                    onClick={() => s.openModal('ALCHEMY_CRAFT', { pillId: def.id })}>
                                                炼制
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {tab === 'facility' && (
                    <div className="space-y-3">
                        <div className="font-bold border-l-4 border-spirit pl-2 mb-2 flex-shrink-0">洞府基建</div>
                        <p className="text-[11px] text-[#847565] mb-3 flex-shrink-0">消耗仙石升级基建，可获得永久的修行增益效果。</p>

                        {([
                            { id: 'array' as FacilityId, name: '聚灵法阵', desc: '按比例提升冥想的基础修为获取率', current: `+${s.facilities.array * 10}%` },
                            { id: 'soil' as FacilityId, name: '息壤灵池', desc: '提升洞府内所有灵草的生长速度', current: `+${s.facilities.soil * 5}%` },
                            { id: 'cauldron' as FacilityId, name: '地火灵脉', desc: '大幅提升炼丹成功率及出产高品质概率', current: `+${s.facilities.cauldron * 5}%` }
                        ]).map(fac => {
                            const lv = s.facilities[fac.id];
                            const cost = Math.floor(500 * Math.pow(1.8, lv));
                            const canUp = s.spiritStones >= cost;
                            return (
                                <div key={fac.id} className="bg-paper border border-borderC rounded p-3 flex flex-col gap-1.5">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-sm text-stone">{fac.name} <span className="text-[11px] text-gray-500 font-normal">Lv.{lv}</span></span>
                                        <span className="text-[11px] text-spirit font-bold bg-spirit/10 px-1.5 rounded">当前: {fac.current}</span>
                                    </div>
                                    <div className="text-[11px] text-gray-500 mb-1">{fac.desc}</div>
                                    <div className="flex justify-between items-center mt-1 border-t border-dashed border-borderC pt-2">
                                        <span className="text-[11px] text-gray-500">升级需: <span className={canUp ? "text-stone font-bold" : "text-danger font-bold"}>{cost} 仙石</span></span>
                                        <button className={`btn w-16 py-1 text-xs ${canUp ? 'btn-blue' : 'btn-cave border-borderC'}`} disabled={!canUp} onClick={() => s.upgradeFacility(fac.id)}>升级</button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {tab === 'character' && (
                    <div className="space-y-3 text-sm pb-2">
                        <div className="font-bold border-l-4 border-spirit pl-2 mb-2 mt-2">命理明鉴</div>
                        <div className="flex justify-between border-b border-dashed border-borderC pb-2"><span>道号:</span><span className="text-stone font-bold truncate pl-2">{s.playerName}</span></div>
                        <div className="flex justify-between border-b border-dashed border-borderC pb-2"><span>修行:</span><span className="text-stone font-bold">历练 {days}天 {hours}时 {mins}分</span></div>
                        <div className="flex justify-between border-b border-dashed border-borderC pb-2">
                            <span>灵根:</span>
                            <span className="text-spirit font-bold">{currentRootLevel < 100 ? `修复中(${currentRootLevel}%)` : `${ROOT_QUALITIES[s.rootQuality]}灵根`}</span>
                        </div>
                        <div className="flex justify-between border-b border-dashed border-borderC pb-2">
                            <span>伴生神器:</span>
                            <span>{s.artifact ? <span className="font-bold" style={{ color: ARTIFACTS[s.artifact].color }}>{ARTIFACTS[s.artifact].name}</span> : '无'}</span>
                        </div>

                        <div className="font-bold border-l-4 border-spirit pl-2 mb-2 mt-4">洞府底蕴</div>
                        <div className="flex justify-between border-b border-dashed border-borderC pb-2"><span>库存灵石:</span><span className="text-stone font-bold">{s.spiritStones} 晶</span></div>
                        <div className="flex justify-between border-b border-dashed border-borderC pb-2"><span>开拓灵田:</span><span className="text-stone font-bold">{s.maxFields} 块</span></div>

                        <div className="font-bold border-l-4 border-spirit pl-2 mb-2 mt-4">天道轮回</div>
                        <div className="flex gap-4 mt-2">
                            <button className="btn btn-green flex-1 py-2 text-xs min-w-0" onClick={() => { s.saveGame(); s.addToast('大道印记已留存'); }}>保存当前进度</button>
                            <button className="btn btn-cave border-danger text-danger flex-1 py-2 text-xs min-w-0" onClick={() => { if (confirm('确认重入轮回？')) s.set({ activeSlot: 0 }); }}>重入轮回</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}