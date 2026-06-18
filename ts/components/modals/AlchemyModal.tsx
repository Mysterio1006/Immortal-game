import { h, Fragment } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { useGameStore, helpers } from '../../store.js';
import { PILL_DEFS, QUALITIES, MATERIALS, QUALITY_COLORS_MAP } from '../../config.js';
import ModalLayout from './ModalLayout.js';
import type { Quality } from '../../types.js';

interface AlchemyModalData {
    pillId: string;
}

export default function AlchemyModal({ data }: { data: AlchemyModalData }) {
    const s = useGameStore();
    if (!data) return null;
    const def = PILL_DEFS[data.pillId];

    const [quality, setQuality] = useState<Quality | ''>('');
    const [matId, setMatId] = useState<string>(def.matId);
    const [qty, setQty] = useState<number | ''>(1);

    const getPlantCount = (q: string) => helpers.getItemCount('plant', data.pillId, q);
    const matInv = helpers.getItemCount('material', matId);

    useEffect(() => {
        let defaultQ: Quality | '' = '';
        for (const q of QUALITIES) { if (getPlantCount(q) >= def.cost) { defaultQ = q; break; } }
        setQuality(defaultQ);
        setMatId(def.matId);
        setQty(defaultQ ? 1 : '');
    }, [data.pillId]);

    const maxByPlant = quality ? Math.floor(getPlantCount(quality) / def.cost) : 0;
    const maxByMat = Math.floor(matInv / def.matCost);
    const max = Math.min(maxByPlant, maxByMat);
    const displayQty = typeof qty === 'number' ? qty : 1;

    const rates = quality ? helpers.getAlchemyRates(data.pillId, quality, matId) : null;
    const totalTime = rates ? rates.timePerPill * displayQty : 0;

    const handleConfirm = () => {
        if (!quality || max < 1) return;
        const finalQty = typeof qty === 'number' ? qty : 1;
        s.startAlchemy(data.pillId, quality, matId, finalQty);
        s.closeModal();
    };

    const footer = (
        <div className="flex gap-3 mt-3 flex-shrink-0 w-full">
            <button className="btn bg-[#e6dac6] text-[#3e332a] border-transparent shadow-sm flex-1 hover:bg-[#d8cebc]" onClick={s.closeModal}>取消</button>
            <button className="btn btn-green flex-1" onClick={handleConfirm} disabled={max < 1}>起炉</button>
        </div>
    );

    return (
        <ModalLayout title="调和鼎鼐" footer={footer}>
            <div className="text-center font-bold text-[15px] text-stone flex-shrink-0 truncate mt-1">炼制【{def.name}】</div>

            <div className="text-xs text-gray-500 mb-0 mt-1 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-mortal rounded-full"></span> 投入主药 ({def.cost}株/炉)</div>
            <div className="bg-paper p-2 rounded border border-borderC flex flex-wrap gap-2 justify-start mt-0">
                {QUALITIES.map(q => {
                    const count = getPlantCount(q);
                    const canUse = count >= def.cost;
                    return (
                        <button key={q} disabled={!canUse} onClick={() => { setQuality(q); setQty(1); }}
                            className={`py-1 px-2.5 text-xs rounded border transition-all ${quality === q ? 'bg-spirit text-btnText border-spirit shadow-md' : (canUse ? 'bg-white border-borderC text-main' : 'bg-transparent border-dashed border-borderC text-gray-400')}`}>
                            {q}品 ({count})
                        </button>
                    );
                })}
            </div>

            <div className="text-xs text-gray-500 mt-1 mb-0 flex items-center gap-1 justify-between">
                <div><span className="w-1.5 h-1.5 bg-blue rounded-full inline-block"></span> 调和辅料 ({def.matCost}份/炉)</div>
            </div>
            <div className="bg-paper p-1.5 rounded border border-borderC flex flex-col gap-1.5 mt-0">
                {Object.entries(MATERIALS).map(([mId, mDef]) => {
                    const isRecommended = mId === def.matId;
                    const isSelected = matId === mId;
                    return (
                        <div key={mId} onClick={() => setMatId(mId)} className={`flex justify-between items-center p-1.5 rounded cursor-pointer border ${isSelected ? 'border-blue bg-blue/5' : 'border-transparent hover:bg-black/5'}`}>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full border border-gray-400 flex items-center justify-center ${isSelected ? 'border-blue bg-blue' : ''}`}><div className="w-1 h-1 bg-white rounded-full"></div></div>
                                <span className={`text-xs ${mDef.color} font-bold`}>{mDef.name} <span className="text-gray-500 font-normal">({helpers.getItemCount('material', mId)})</span></span>
                            </div>
                            {isRecommended && <span className="text-[10px] text-mortal bg-mortal/10 px-1 rounded border border-mortal/30">契合</span>}
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-col items-center flex-shrink-0 w-full mt-2 relative">
                <input
                    type="number" min="1" max={Math.max(1, max)} value={qty}
                    onInput={e => {
                        const val = e.currentTarget.value;
                        if (val === '') { setQty(''); return; }
                        const v = parseInt(val);
                        if (!isNaN(v)) setQty(Math.min(Math.max(1, max), v));
                    }}
                    onBlur={() => { if (qty === '' || qty < 1) setQty(1); }}
                    className="w-20 bg-transparent border-b-2 border-borderC text-center text-xl font-bold text-stone outline-none focus:border-stone transition-colors mb-2 pb-0.5"
                />
                <div className="flex items-center gap-2 w-full">
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper flex items-center justify-center shadow-sm" onClick={() => setQty(Math.max(1, displayQty - 1))}>-</button>
                    <input type="range" min="1" max={Math.max(1, max)} value={displayQty} onInput={e => setQty(parseInt(e.currentTarget.value))} className="flex-1 accent-btnBg min-w-0" disabled={max < 1} />
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper flex items-center justify-center shadow-sm" onClick={() => setQty(Math.min(Math.max(1, max), displayQty + 1))}>+</button>
                    <button className="btn btn-cave !py-1 px-2 text-[12px] font-bold border-borderC shadow-sm" onClick={() => setQty(max)} disabled={max < 1}>最大</button>
                </div>
            </div>

            <div className="bg-gradient-to-r from-card to-paper border border-dashed border-borderC rounded p-3 text-xs flex flex-col gap-2 mt-1">
                {rates ? (
                    <Fragment>
                        <div className="flex justify-between items-center"><span className="text-gray-500">成丹概率:</span><span className={`${rates.tierDiff < 0 ? 'text-danger' : 'text-mortal'} font-bold text-sm`}>{Math.floor(rates.successRate * 100)}% {rates.tierDiff < 0 && <span className="text-[10px] ml-1">(极易炸炉)</span>}</span></div>
                        <div className="flex justify-between items-center"><span className="text-gray-500">出丹下限:</span><span className={`font-bold ${QUALITY_COLORS_MAP[quality as Quality]}`}>{quality}品 <span className="text-[10px] text-spirit opacity-80 ml-1">({Math.floor(rates.upgradeChance * 100)}%几率升品)</span> {rates.tierDiff > 0 && <span className="text-[10px] text-danger ml-1">(易出极品)</span>}</span></div>
                        <div className="flex justify-between items-center"><span className="text-gray-500">炼制耗时:</span><span className="font-bold text-danger">{totalTime.toFixed(1)} 秒 <span className="text-[10px] text-gray-400 font-normal ml-1">({rates.timePerPill.toFixed(1)}s/炉)</span></span></div>
                    </Fragment>
                ) : <div className="text-center text-gray-400 py-4">请选择灵草主料</div>}
            </div>
        </ModalLayout>
    );
}
