import { h } from 'preact';
import { useGameStore } from '../../store.js';
import { PLANT_DEFS, PILL_DEFS, MATERIALS, ITEMS, QUALITY_COLORS_MAP } from '../../config.js';
import ModalLayout from './ModalLayout.js';

export default function TempBagModal() {
    const s = useGameStore();
    const footer = <button className="btn btn-cave border-borderC mt-2 py-2 flex-shrink-0 w-full" onClick={s.closeModal}>关闭</button>;

    return (
        <ModalLayout title="临时储物袋" titleClass="text-spirit tracking-widest" footer={footer}>
            {!s.tempBagUnlocked ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                    <p className="text-sm text-gray-500 mb-6">因主背包已满，溢出的仙资法宝皆被封存于此。<br/><br/>需耗费 <span className="text-stone font-bold">1000 仙石</span> 方可破开封印取出物品。</p>
                    <button className="btn btn-purple py-3 px-8 text-base shadow-lg" onClick={s.unlockTempBag}>破除封印</button>
                </div>
            ) : (
                s.tempBag.length === 0 ? <p className="text-center text-gray-400 py-6 tracking-widest">空空如也</p> :
                    s.tempBag.map((it, idx) => {
                    let name = '';
                    if (it.type === 'seed') name = (PLANT_DEFS.find(p => p.id === it.id)?.name ?? '') + '种子';
                    else if (it.type === 'plant') name = PLANT_DEFS.find(p => p.id === it.id)?.name ?? '';
                    else if (it.type === 'pill') name = '【' + (PILL_DEFS[it.id]?.name ?? '') + '】';
                    else if (it.type === 'material') name = MATERIALS[it.id]?.name ?? '';
                    else if (it.type === 'item') name = ITEMS[it.id]?.name ?? '';

                    return (
                        <div key={idx} className="flex justify-between items-center p-2.5 border border-dashed border-borderC rounded-lg bg-paper flex-shrink-0">
                            <div className="flex-1 min-w-0 pr-2">
                                <div className="text-sm font-bold truncate">
                                    {name}
                                    {it.quality && <span className={`text-[10px] ml-1 border px-1 rounded ${QUALITY_COLORS_MAP[it.quality] || ''}`}>{it.quality}</span>}
                                </div>
                                <div className="text-[11px] text-gray-500 mt-0.5">余量: {it.qty}</div>
                            </div>
                            <button className="btn btn-blue !py-2 w-[60px] text-[12px] flex-shrink-0" onClick={() => s.withdrawTempBag(idx, it.qty)}>提取</button>
                        </div>
                    );
                    })
            )}
        </ModalLayout>
    );
}
