import { h } from 'preact';
import { useGameStore, helpers } from '../../store.js';
import { PLANT_DEFS } from '../../config.js';
import ModalLayout from './ModalLayout.js';

interface PlantModalData {
    indices: number[] | 'ALL';
}

export default function PlantModal({ data }: { data: PlantModalData }) {
    const s = useGameStore();
    const seedDefs = PLANT_DEFS.filter(def => helpers.getItemCount('seed', def.id) > 0);

    return (
        <ModalLayout title={data.indices === 'ALL' ? '一键播种 (全空闲)' : `选中地块播种 (${data.indices.length}块)`} showDefaultClose>
            {seedDefs.length > 0 ? seedDefs.map(def => {
                const qty = helpers.getItemCount('seed', def.id);
                return (
                    <div key={def.id} className="flex justify-between items-center p-2 border border-dashed border-borderC rounded gap-2 flex-shrink-0">
                        <span className={`${def.color} font-bold text-sm flex-1 min-w-0 truncate`}>{def.name} (余 {qty})</span>
                        <button className="btn btn-green w-16 py-1.5 flex-shrink-0" onClick={() => { s.plantSeed(data.indices, def.id); s.closeModal(); }}>
                            {data.indices === 'ALL' ? '全种' : '播种'}
                        </button>
                    </div>
                );
            }) : <p className="text-center text-gray-500 text-sm py-4 m-0">背包中暂无种子</p>}
        </ModalLayout>
    );
}
