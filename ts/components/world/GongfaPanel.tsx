import { h } from 'preact';
import { useGameStore } from '../../store.js';
import { GONGFA_DEFS, QUALITY_COLORS, getGongfaUpgradeCost } from '../../config.js';
import { getGongfaMultiplier } from '../../engine/inventory.js';
import WorldHeader from './WorldHeader.js';

export default function GongfaPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="功法录" onBack={onBack} />
            <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-2">
                {GONGFA_DEFS.map(def => {
                    const data = s.gongfa[def.id] ?? { level: 0, quality: def.baseQuality, fragments: 0 };
                    const isUnlocked = data.level > 0;
                    
                    // 获取当前级别动态所需开销
                    const reqFrags = getGongfaUpgradeCost(def, data.level, data.quality);
                    const isMax = reqFrags === 'MAX';
                    const canUp = !isMax && data.fragments >= (reqFrags as number);
                    
                    // 动态状态按钮文字
                    const btnText = !isUnlocked ? '领悟' : (isMax ? '已满' : (data.level >= 9 ? '进阶' : '精进'));
                    
                    // 真实的累加倍率收益
                    const effectiveMult = getGongfaMultiplier(def.baseQuality, data.quality, data.level);
                    const currentBonusText = isUnlocked 
                        ? `当前增益: +${(effectiveMult * def.val * (def.type.includes('bonus') || def.type.includes('speed') ? 100 : 1)).toFixed(1)}${def.type.includes('bonus') || def.type.includes('speed') ? '%' : ''}` 
                        : '未修习';

                    return (
                        <div key={def.id} className={`bg-paper border border-borderC rounded p-2.5 flex flex-col gap-1.5 ${!isUnlocked ? 'opacity-70 grayscale-[30%]' : ''}`}>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <span className={`font-bold text-sm ${QUALITY_COLORS[data.quality]}`}>{def.name}</span>
                                    {isUnlocked && <span className="text-[10px] font-bold text-white bg-stone px-1 rounded">Lv.{data.level}</span>}
                                    {data.quality !== def.baseQuality && <span className={`text-[10px] border px-1 rounded ${QUALITY_COLORS[data.quality]} border-current`}>{data.quality}阶</span>}
                                </div>
                                <span className={`text-[11px] ${isMax ? 'text-stone font-bold' : (canUp ? 'text-green-600 font-bold' : 'text-gray-500')}`}>
                                    {isMax ? '已臻化境' : `残页: ${data.fragments}/${reqFrags}`}
                                </span>
                            </div>
                            <div className="text-[11px] text-gray-500">{def.desc}</div>
                            <div className="flex justify-between items-center mt-1 border-t border-dashed border-borderC pt-1.5">
                                <span className="text-[10px] text-blue">{currentBonusText}</span>
                                <button 
                                    className={`btn !w-16 !py-1 text-xs ${isMax ? 'bg-gray-300 text-gray-500' : (canUp ? (data.level >= 9 ? 'btn-blue' : 'btn-purple') : 'btn-cave border-borderC')}`} 
                                    disabled={!canUp || isMax} 
                                    onClick={() => !isMax && s.upgradeGongfa(def.id)}
                                >
                                    {btnText}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}