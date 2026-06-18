import { h } from 'preact';
import { useGameStore, helpers } from '../../store.js';
import { PILL_DEFS, QUALITIES, QUALITY_MULTIPLIERS, QUALITY_COLORS_MAP } from '../../config.js';
import ModalLayout from './ModalLayout.js';
import type { Quality } from '../../types.js';

interface PillEntry {
    id: string;
    def: typeof PILL_DEFS[string];
    quality: Quality;
    qty: number;
}

export default function ConsumeModal() {
    const s = useGameStore();
    const pillList: PillEntry[] = [];

    Object.entries(PILL_DEFS).forEach(([id, def]) => {
        QUALITIES.forEach(q => {
            const qty = helpers.getItemCount('pill', id, q);
            if (qty > 0) pillList.push({ id, def, quality: q, qty });
        });
    });

    return (
        <ModalLayout title="服用仙丹" showDefaultClose>
            {pillList.length > 0 && <div className="absolute top-0 right-1"><button className="btn btn-purple !py-1 !px-2 text-xs w-auto shadow-sm" onClick={() => s.consumeAllPills()}>一键吞服</button></div>}

            {pillList.length > 0 ? pillList.map(({ id, def, quality, qty }) => {
                const exp = Math.floor(def.exp * QUALITY_MULTIPLIERS[quality as Quality]);
                return (
                    <div key={`${id}_${quality}`} className="flex justify-between items-center p-2.5 bg-paper border border-dashed border-borderC rounded gap-2 flex-shrink-0">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-1">
                                <span className={`${def.color} font-bold text-[13px] truncate`}>【{def.name}】</span>
                                <span className={`text-[10px] font-bold ${QUALITY_COLORS_MAP[quality]} border border-gray-400/30 px-1 rounded`}>{quality}</span>
                            </div>
                            <div className="text-xs text-gray-500 truncate">余量: {qty} | 单个修为 +{exp}</div>
                        </div>
                        <div className="flex flex-col gap-1.5 flex-shrink-0">
                            <button className="btn btn-blue !py-1 w-14 text-[11px] shadow-sm" onClick={() => s.consumePill(id, quality, 1)}>服一颗</button>
                            <button className="btn btn-purple !py-1 w-14 text-[11px] shadow-sm" onClick={() => s.consumePill(id, quality, qty)}>全服</button>
                        </div>
                    </div>
                );
            }) : <p className="text-center text-gray-500 text-sm py-4 m-0">行囊中暂无仙丹</p>}
        </ModalLayout>
    );
}
