import { h } from 'preact';
import { useGameStore } from '../../store.js';
import ModalLayout from './ModalLayout.js';

export default function UnlockModal() {
    const s = useGameStore();
    const currentFields = s.maxFields;
    const currentStones = s.spiritStones;
    const cost = Math.floor(10 * Math.pow(1.3, currentFields - 4));

    const footer = <button className="btn btn-green py-3 text-base w-full mt-2" onClick={() => {
        if (currentStones >= cost && currentFields < 64) {
            s.set({ spiritStones: currentStones - cost, maxFields: currentFields + 1, stats: { ...s.stats, total: { ...s.stats.total, stonesSpent: (s.stats.total.stonesSpent ?? 0) + cost, fieldsUnlocked: currentFields + 1 } } });
            s.closeModal();
        } else {
            s.addToast('灵石不足');
        }
    }}>确认开垦</button>;

    return (
        <ModalLayout title="开垦荒地" footer={footer}>
            <div className="flex flex-col items-center justify-center w-full py-4">
                <p className="text-sm text-gray-500 m-0">耗费 <span className="text-stone font-bold text-base">{cost}</span> 灵石开垦？</p>
            </div>
        </ModalLayout>
    );
}