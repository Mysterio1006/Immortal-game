import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import { PLANT_DEFS, PILL_DEFS, MATERIALS, ITEMS, MAP_LOCATIONS } from '../../config.js';
import ModalLayout from './ModalLayout.js';

interface WanderingSetupData {
    id: string;
    name: string;
    minHours: number;
    reqStones: number;
}

export function WanderingSetupModal({ data }: { data: WanderingSetupData }) {
    const s = useGameStore();
    const [val, setVal] = useState(data.minHours);
    if (!data) return null;

    const totalCost = data.reqStones * val;
    const canAfford = s.spiritStones >= totalCost;

    const footer = (
        <div className="flex flex-col gap-1 mt-1 w-full">
            <div className="text-center text-[11px] text-gray-500">
                预计消耗: <span className={canAfford ? 'text-stone font-bold' : 'text-danger font-bold'}>{totalCost} 仙石</span>
                {' '}({data.reqStones} × {val}小时)
            </div>
            <button className={`btn py-3 text-base w-full ${canAfford ? 'btn-blue' : 'btn-cave border-borderC'}`} disabled={!canAfford} onClick={() => { s.startWandering(data.id, val); s.closeModal(); }}>启程</button>
        </div>
    );

    return (
        <ModalLayout title="云游预备" footer={footer}>
            <div className="text-center text-sm font-bold text-spirit mb-1">目标: {data.name}</div>
            <p className="text-xs text-gray-500 mb-1 leading-relaxed">
                请设定云游的时长。云游期间，历练途中将自动带回天材地宝，也可随时结束云游提前结算。<br/>
                <span className="text-danger">（提示：本界最低需探索 {data.minHours} 小时）</span>
            </p>
            <div className="flex flex-col items-center mt-2">
                <div className="text-3xl font-bold text-stone mb-4">{val} <span className="text-sm font-normal text-gray-500">小时</span></div>
                <input type="range" min={data.minHours} max={46} value={val} onInput={(e) => setVal(parseInt(e.currentTarget.value))} className="w-full accent-btnBg mb-2" />
            </div>
        </ModalLayout>
    );
}

interface WanderingResultData {
    locName: string;
    hours: number;
    progressGain: number;
    drops: Record<string, number>;
    overflow: boolean;
}

export function WanderingResultModal({ data }: { data: WanderingResultData }) {
    if (!data) return null;

    return (
        <ModalLayout title="云游归来" titleClass="text-spirit" showDefaultClose>
            <p className="text-xs text-gray-500 text-center mb-0">本次在【{data.locName}】游历了 <span className="font-bold text-stone">{data.hours}</span> 小时</p>
            <div className="bg-paper p-2 rounded border border-dashed border-borderC text-center">
                <span className="text-xs font-bold text-blue">获得地图探索度: +{data.progressGain}%</span>
            </div>

            <div className="font-bold text-sm border-l-4 border-mortal pl-2 mt-1">搜集到的奇珍异宝:</div>
            {Object.keys(data.drops).length === 0 ? (
                <p className="text-center text-gray-400 py-4 text-xs">运气不佳，或者是游历未满一个时辰空手而归...</p>
            ) : (
                Object.entries(data.drops).map(([key, qty]) => {
                    let name = '', color = '';
                    if (key.includes('_') && key.split('_').length === 3) {
                        const parts = key.split('_');
                        const baseId = parts[0] + '_' + parts[1];
                        const quality = parts[2];
                        if (PLANT_DEFS.some(p => p.id === baseId)) {
                            const d = PLANT_DEFS.find(p => p.id === baseId)!;
                            name = `${d.name} (${quality}品)`; color = d.color;
                        } else if (PILL_DEFS[baseId]) {
                            const d = PILL_DEFS[baseId];
                            name = `【${d.name}】 (${quality}品)`; color = d.color;
                        }
                    } else {
                        if (PLANT_DEFS.some(p => p.id === key)) {
                            const d = PLANT_DEFS.find(p => p.id === key)!;
                            name = `${d.name}种子`; color = d.color;
                        } else if (MATERIALS[key]) {
                            name = MATERIALS[key].name; color = MATERIALS[key].color;
                        } else if (ITEMS[key]) {
                            name = ITEMS[key].name; color = ITEMS[key].color;
                        }
                    }
                    return (
                        <div key={key} className="flex justify-between text-sm bg-black/5 px-2 py-1.5 rounded mb-1">
                            <span className={`${color} font-bold`}>{name}</span>
                            <span className="text-gray-600 font-bold">x{qty}</span>
                        </div>
                    );
                })
            )}
            {data.overflow && <p className="text-[10px] text-danger mt-1 text-center">部分物品已溢出至临时储物袋</p>}
        </ModalLayout>
    );
}
