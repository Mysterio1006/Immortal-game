import { h } from 'preact';
import { useGameStore } from '../../store.js';
import { GONGFA_DEFS, QUALITY_COLORS } from '../../config.js';
import ModalLayout from './ModalLayout.js';

export default function WishlistModal() {
    const s = useGameStore();
    return (
        <ModalLayout title="设定心愿" showDefaultClose>
            <div className="bg-paper p-2.5 border border-borderC rounded flex justify-between items-center gap-2 flex-shrink-0 mt-1">
                <span className="text-sm font-bold text-gray-500 flex-1 min-w-0">暂不设定</span>
                <button className="btn-cave w-16 py-1 flex-shrink-0 border-borderC" onClick={() => { s.set({ gacha: { ...s.gacha, wishlist: null } }); s.closeModal(); }}>选择</button>
            </div>
            {GONGFA_DEFS.map(def => (
                <div key={def.id} className="bg-paper p-2.5 border border-borderC rounded flex justify-between items-center gap-2 flex-shrink-0">
                    <div className={`${QUALITY_COLORS[def.baseQuality]} text-sm font-bold flex-1 min-w-0 truncate`}>
                        {def.name} <span className="text-[10px] text-gray-500 font-normal">({def.baseQuality}阶)</span>
                    </div>
                    <button className="btn-cave w-16 py-1 flex-shrink-0 border-borderC" onClick={() => { s.set({ gacha: { ...s.gacha, wishlist: def.id } }); s.closeModal(); }}>许愿</button>
                </div>
            ))}
        </ModalLayout>
    );
}