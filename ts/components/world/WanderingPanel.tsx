import { h } from 'preact';
import { useGameStore } from '../../store.js';
import { MAP_LOCATIONS, REALMS } from '../../config.js';
import WorldHeader from './WorldHeader.js';

export default function WanderingPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="云游历练" onBack={onBack} />
            <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-3">
                {s.wandering.activeTask ? (
                    <div className="bg-paper border border-spirit rounded p-4 text-center">
                        <h4 className="text-spirit font-bold mb-2">正在游历中...</h4>
                        <p className="text-sm text-gray-500 mb-4">目标：{MAP_LOCATIONS.find(l => l.id === s.wandering.activeTask?.locId)?.name}</p>
                        <div className="progress-bg mb-2"><div className="progress-fill bg-spirit" style={{ width: `${Math.min(100, (s.timeSecs - s.wandering.activeTask.startTime) / (s.wandering.activeTask.targetHours * 3600) * 100)}%` }}></div></div>
                        <p className="text-[11px] text-danger mb-4 opacity-80">（云游期间洞府修为精进衰减至 20%）</p>
                        <button className="btn btn-purple" onClick={() => s.finishWandering()}>施法召回并结算</button>
                    </div>
                ) : (
                    MAP_LOCATIONS.map(loc => {
                        const exp = s.wandering.exploration[loc.id] ?? 0;
                        const isLocked = s.realm < loc.reqRealm;
                        const totalCost = loc.reqStones;
                        return (
                            <div key={loc.id} className={`bg-paper border border-borderC rounded p-3 flex flex-col gap-2 ${isLocked ? 'opacity-60' : ''}`}>
                                <div className="flex justify-between items-center">
                                    <span className={`font-bold text-sm ${loc.color}`}>{loc.name} <span className="text-xs text-gray-500 font-normal">({loc.diff})</span></span>
                                    <span className="text-xs text-blue font-bold">探索度 {Math.min(100, exp)}%</span>
                                </div>
                                <div className="text-[11px] text-gray-500 flex justify-between">
                                    <span>境界要求: {REALMS[loc.reqRealm]}</span>
                                    <span>消耗: <span className={s.spiritStones >= totalCost ? 'text-stone font-bold' : 'text-danger font-bold'}>{totalCost} 仙石</span>/次</span>
                                </div>
                                {isLocked ? (
                                    <button className="btn btn-cave border-borderC mt-1 !py-1.5 text-xs" disabled>修为不足以踏入此地</button>
                                ) : (
                                    <button className="btn btn-blue mt-1 !py-1.5 text-xs" onClick={() => s.openModal('WANDERING_SETUP', loc)}>准备启程</button>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
