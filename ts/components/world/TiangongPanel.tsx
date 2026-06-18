import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import WorldHeader from './WorldHeader.js';
import { PILL_DEFS, ITEMS, MATERIALS } from '../../config.js';

export default function TiangongPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();
    const [tab, setTab] = useState<'blueprint' | 'item' | 'material'>('blueprint');

    const availableBps = Object.entries(PILL_DEFS)
        .filter(([id, def]) => def.bpPrice > 0 && !(s.blueprints || []).includes(id))
        .map(([id, def]) => ({
            id, type: 'blueprint' as const, name: `【${def.name}】丹方`, desc: `记载着${def.name}炼制之法的玉简。`, price: def.bpPrice, color: def.color
        }));

    const availableItems = Object.entries(ITEMS).map(([id, def]) => ({
        id, type: 'item' as const, name: def.name, desc: def.desc, price: def.price, color: def.color
    }));

    // 🌟 新增：天工阁可直接花费仙石购买各类辅料
    const availableMaterials = Object.entries(MATERIALS).map(([id, def]) => ({
        id, type: 'material' as const, name: def.name, desc: def.desc, price: def.price, color: def.color
    }));

    const shopItems = tab === 'blueprint' ? availableBps : (tab === 'item' ? availableItems : availableMaterials);

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="天工阁" onBack={onBack} />
            <div className="flex justify-around border-b border-borderC mb-3 flex-shrink-0">
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'blueprint' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('blueprint')}>珍稀丹方</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'material' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('material')}>丹药辅料</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'item' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('item')}>特殊物品</div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-1 min-h-0">
                <div className="text-center mb-3 flex-shrink-0">
                    <p className="text-xs text-stone font-bold">持有仙石: {s.spiritStones} 晶</p>
                </div>

                <div className="space-y-3">
                    {shopItems.map(item => {
                        const canAfford = s.spiritStones >= item.price;
                        return (
                            <div key={`${item.type}_${item.id}`} className="bg-paper border border-borderC rounded-lg p-3 flex flex-col gap-2">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className={`font-bold text-sm ${item.color}`}>{item.name}</span>
                                        <div className="text-[11px] text-gray-500 mt-1">{item.desc}</div>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center border-t border-dashed border-borderC pt-2 mt-1">
                                    <span className="text-[11px] text-gray-500">
                                        单价: <span className={canAfford ? 'text-stone font-bold' : 'text-danger font-bold'}>{item.price}石</span>
                                    </span>
                                    <button
                                        className={`btn w-16 py-1 text-xs ${canAfford ? 'btn-purple' : 'btn-cave border-borderC'}`}
                                        disabled={!canAfford}
                                        onClick={() => s.buyFromTiangong(item.type, item.id)}
                                    >
                                        购买
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                    {shopItems.length === 0 && (
                        <div className="text-center text-gray-400 py-6 text-sm">阁内暂无此分类商品可售...</div>
                    )}
                </div>
            </div>
        </div>
    );
}