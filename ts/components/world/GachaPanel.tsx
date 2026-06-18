import { h } from 'preact';
import { useGameStore } from '../../store.js';
import { QUALITY_COLORS } from '../../config.js';
import WorldHeader from './WorldHeader.js';
import type { GachaResult } from '../../types.js';

export default function GachaPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();

    if (s.ui.modal === 'GACHA_RESULT') {
        const results = s.ui.modalData as GachaResult[];
        return (
            <div className="bg-card p-4 rounded-xl border border-borderC flex flex-col flex-1 min-h-0 animate-[fadeIn_0.3s]">
                <h3 className="text-center font-bold text-spirit text-lg mb-4 tracking-[4px] flex-shrink-0">天道造化</h3>
                <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center mt-2 pb-2">
                    <div className={`grid gap-2 w-full px-1 ${results.length >= 5 ? 'grid-cols-5 auto-rows-[115px]' : (results.length > 1 ? 'grid-cols-5 auto-rows-[115px]' : 'grid-cols-1 w-[60px] auto-rows-[115px]')}`}>
                        {results.map((res, i) => (
                            <div key={i} className="flex flex-col items-center py-2.5 bg-paper border border-borderC rounded shadow-sm relative overflow-hidden animate-[popIn_0.3s_ease-out]" style={{ animationDelay: `${i * 0.05}s`, animationFillMode: 'both' }}>
                                <div className="absolute top-0 left-0 w-full h-[3px]" style={{ backgroundColor: res.def.baseQuality === '天' ? '#b06921' : res.def.baseQuality === '地' ? '#5c3b64' : res.def.baseQuality === '玄' ? '#2d5a6b' : '#5c6e58' }}></div>
                                <div className={`font-bold text-[13px] flex-1 flex flex-col items-center justify-center gap-0.5 [writing-mode:horizontal-tb] ${QUALITY_COLORS[res.def.baseQuality]}`}>
                                    {res.def.name.split('').map((char, idx) => (<span key={idx} className="block leading-none">{char}</span>))}
                                </div>
                                <div className="text-[10px] w-full text-center mt-1.5 flex-shrink-0 h-[16px] flex items-center justify-center">
                                    {res.isNew ? <span className="text-spirit font-bold border border-spirit/30 bg-spirit/5 px-0.5 rounded scale-90">新领悟</span> : <span className="text-gray-500 scale-90">+{res.fragments}碎</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <button className="btn btn-blue mt-4 py-3.5 tracking-[2px] shadow-lg flex-shrink-0" onClick={s.closeModal}>收录玉简</button>
            </div>
        );
    }

    const currentBought = s.gacha.boughtThisMonth || 0;
    const currentDraws = s.gacha.totalDraws || 0;
    const wishlistUnlocked = currentDraws >= 50;

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="仙缘阁" onBack={onBack} />
            <div className="flex-1 overflow-y-auto pr-1 min-h-0 flex flex-col">
                
                <div className="bg-[#fbf8f1] border border-[#5c3b64]/30 rounded-lg p-5 text-center mb-5 flex-shrink-0 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#5c3b64]/40 to-transparent"></div>
                    <div className="text-[#5c3b64] text-[15px] font-bold mb-2 tracking-[2px]">天道造化 参悟玄机</div>
                    <p className="text-[12px] text-gray-500 mb-5 px-2">消耗造化令进行参悟，可获得珍稀功法残页与天材地宝。</p>
                    
                    <div className="flex justify-center items-center gap-3 mb-2">
                        <button className="btn bg-[#2d5a6b] text-white hover:bg-[#204452] flex-1 py-3 text-[13px] tracking-widest shadow-md" onClick={() => s.doGacha(1)}>参悟 1 次</button>
                        <button className="btn bg-[#3a5b3f] text-white hover:bg-[#2c4731] flex-1 py-3 text-[13px] tracking-widest shadow-md" onClick={() => s.doGacha(5)}>参悟 5 次</button>
                    </div>
                    <button className="btn bg-[#5c3b64] text-white hover:bg-[#462d4c] w-full py-3 text-[13px] tracking-widest shadow-md" onClick={() => s.doGacha(10)}>参悟 10 次</button>
                </div>

                <div className="bg-paper border border-[#e5decb] rounded-lg p-3.5 flex justify-between items-center mb-5 flex-shrink-0">
                    <span className="text-[13px] font-bold text-stone">持有造化令: {s.tokens} 枚</span>
                    <button 
                        className={`btn !w-auto !py-1.5 px-3 text-[12px] border transition-colors ${wishlistUnlocked ? 'btn-cave border-borderC text-[#3e332a]' : 'bg-transparent text-gray-400 border-dashed border-gray-300'}`} 
                        disabled={!wishlistUnlocked}
                        onClick={() => s.openModal('WISHLIST', null)}
                    >
                        {wishlistUnlocked ? '心愿单设置' : '50抽解锁'}
                    </button>
                </div>

                <div className="bg-paper border border-dashed border-borderC rounded-lg p-4 text-center flex-shrink-0">
                    <div className="text-[14px] font-bold text-[#3e332a] mb-1">仙石兑换</div>
                    <div className="text-[11px] text-gray-500 mb-3">使用仙石批量兑换造化令 (本月已购 {currentBought} 枚)</div>
                    <button className="btn btn-cave border-stone text-stone bg-stone/5 hover:bg-stone/10 transition-colors py-2 text-[13px]" onClick={() => s.openModal('BUY_TOKENS', null)}>
                        兑换造化令
                    </button>
                </div>
            </div>
        </div>
    );
}