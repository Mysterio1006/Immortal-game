import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore, helpers } from '../store.js';
import { getUsedSlots } from '../engine/inventory.js';
import { PLANT_DEFS, PILL_DEFS, QUALITIES, QUALITY_COLORS_MAP, MATERIALS, ITEMS } from '../config.js';

type TabCategory = 'all' | 'plant' | 'pill' | 'material' | 'item';

export default function Warehouse() {
    const s = useGameStore();
    const [cat, setCat] = useState<TabCategory>('all');

    const slots = getUsedSlots(s.inventory);

    const categories: { id: TabCategory; label: string }[] = [
        { id: 'all', label: '全 部' },
        { id: 'plant', label: '灵 植' },
        { id: 'pill', label: '丹 药' },
        { id: 'material', label: '材 料' },
        { id: 'item', label: '物 品' }
    ];

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.3s]">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h3 className="text-lg font-bold border-l-4 border-stone pl-2 text-[#3e332a] m-0">随身行囊</h3>
                <div className="text-[11px] text-gray-500">
                    容量: <span className={slots >= s.bagSize ? 'text-danger font-bold' : 'text-stone'}>{slots}</span> / {s.bagSize}
                </div>
                <button className="btn btn-cave !py-1.5 !px-3 text-xs border-borderC shadow-sm w-auto relative" onClick={() => s.openModal('TEMP_BAG', null)}>
                    临时储物袋
                    {s.tempBag.length > 0 && <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-danger rounded-full animate-ping"></span>}
                    {s.tempBag.length > 0 && <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-danger rounded-full border border-card"></span>}
                </button>
            </div>

            <div className="flex gap-1 mb-4 bg-paper p-1 rounded-lg border border-borderC flex-shrink-0 shadow-inner overflow-x-auto whitespace-nowrap scrollbar-hide">
                {categories.map(c => (
                    <button key={c.id}
                        className={`flex-1 py-1.5 px-2 rounded-md text-[13px] transition-all duration-200 ${cat === c.id ? 'bg-btnBg text-btnText font-bold shadow-md' : 'text-[#847565] hover:bg-[#e6dac6]'}`}
                        onClick={() => setCat(c.id)}>
                        {c.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-2">
                {/* ITEMS */}
                {(cat === 'all' || cat === 'item') && Object.entries(ITEMS).map(([id, def]) => {
                    const qty = helpers.getItemCount('item', id);
                    if (qty <= 0) return null;
                    return (
                        <div key={id} className="flex justify-between items-center p-2.5 bg-paper border border-borderC rounded-xl shadow-sm mb-2 animate-[fadeIn_0.2s]">
                            <div className="flex flex-col flex-1 min-w-0 pr-2">
                                <span className={`${def.color} font-bold text-sm truncate`}>{def.name}</span>
                                <span className="text-[10px] text-gray-500 leading-tight mt-1 truncate">{def.desc}</span>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                                <span className="text-xs text-gray-500">数量 <span className="text-stone font-bold">{qty}</span></span>
                                <button className="btn btn-purple !py-1 !px-3 text-[11px]" onClick={() => s.useItem(id, 1)}>使用</button>
                            </div>
                        </div>
                    );
                })}

                {/* MATERIALS */}
                {(cat === 'all' || cat === 'material') && Object.entries(MATERIALS).map(([id, def]) => {
                    const qty = helpers.getItemCount('material', id);
                    if (qty <= 0) return null;
                    return (
                        <div key={id} className="flex justify-between items-center p-2.5 bg-paper border border-borderC rounded-xl shadow-sm mb-2 animate-[fadeIn_0.2s]">
                            <span className={`${def.color} font-bold text-sm`}>{def.name}</span>
                            <span className="text-xs text-gray-500">数量 <span className="font-bold text-stone">{qty}</span></span>
                        </div>
                    );
                })}

                {/* PLANTS & PILLS */}
                {PLANT_DEFS.map(def => {
                    const invSeeds = helpers.getItemCount('seed', def.id);
                    const plantCounts = QUALITIES.map(q => ({ q, qty: helpers.getItemCount('plant', def.id, q) }));
                    const pillCounts = QUALITIES.map(q => ({ q, qty: helpers.getItemCount('pill', def.id, q) }));

                    const pill = PILL_DEFS[def.id];

                    const hasAnyPlant = invSeeds > 0 || plantCounts.some(x => x.qty > 0);
                    const hasAnyPill = pillCounts.some(x => x.qty > 0);

                    if (!((cat === 'all' && (hasAnyPlant || hasAnyPill)) || (cat === 'plant' && hasAnyPlant) || (cat === 'pill' && hasAnyPill))) return null;

                    return (
                        <div key={def.id} className="flex flex-col bg-paper border border-borderC rounded-xl shadow-sm overflow-hidden mb-2 animate-[fadeIn_0.2s]">
                            {/* 种子信息展示 + 熟练度展示 */}
                            {cat !== 'pill' && cat !== 'material' && cat !== 'item' && invSeeds > 0 && (
                                <div className="flex justify-between items-center p-2.5 border-b border-dashed border-borderC/50 last:border-b-0">
                                    <div className="flex items-center gap-2">
                                        <span className={`${def.color} font-bold text-sm tracking-wide`}>{def.name}种子</span>
                                        {(() => {
                                            const pExp = s.plantExp?.[def.id] || 0;
                                            const isCapped = pExp >= def.expCap;
                                            return (
                                                <span className={`text-[10px] px-1 rounded border ${isCapped ? 'text-danger border-danger/30 bg-danger/5' : 'text-blue border-blue/30 bg-blue/5'}`}>熟练: {Math.min(pExp, def.expCap)}/{def.expCap}</span>
                                            );
                                        })()}
                                    </div>
                                    <span className="text-xs text-gray-500 flex-shrink-0">数量 <span className="font-bold text-stone">{invSeeds}</span></span>
                                </div>
                            )}

                            {cat !== 'pill' && cat !== 'material' && cat !== 'item' && plantCounts.map(({q, qty}) => {
                                if (qty <= 0) return null;
                                return (
                                    <div key={`plant_${q}`} className="flex justify-between items-center p-2.5 bg-gradient-to-r from-card to-paper border-b border-dashed border-borderC/50 last:border-b-0">
                                        <div className="flex items-center gap-2">
                                            <span className={`${def.color} font-bold text-sm tracking-wide`}>{def.name}</span>
                                            <span className={`text-[10px] font-bold ${QUALITY_COLORS_MAP[q]} border border-gray-400/30 px-1 rounded`}>{q}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs text-gray-500">数量 <span className="font-bold text-mortal">{qty}</span></span>
                                            <button className="btn btn-purple !py-1 !px-3 text-[11px] shadow-sm" onClick={() => s.openModal('TRADE', { type: 'sell', itemType: 'plant', id: def.id, quality: q })}>卖出</button>
                                        </div>
                                    </div>
                                );
                            })}

                            {cat !== 'plant' && cat !== 'material' && cat !== 'item' && pillCounts.map(({q, qty}) => {
                                if (qty <= 0) return null;
                                return (
                                    <div key={`pill_${q}`} className="flex justify-between items-center p-2.5 bg-gradient-to-r from-paper to-[#e6dac6]/30 border-b border-dashed border-borderC/50 last:border-b-0">
                                        <div className="flex items-center gap-2">
                                            <span className={`${pill.color} font-bold text-sm tracking-wide`}>【{pill.name}】</span>
                                            <span className={`text-[10px] font-bold ${QUALITY_COLORS_MAP[q]} border border-gray-400/30 px-1 rounded`}>{q}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs text-gray-500">成丹 <span className="font-bold text-spirit">{qty}</span></span>
                                            <button className="btn btn-blue !py-1 !px-3 text-[11px] shadow-sm" onClick={() => s.openModal('TRADE', { type: 'sell', itemType: 'pill', id: def.id, quality: q })}>售丹</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}