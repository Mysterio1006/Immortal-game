import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import { getTokensCost } from '../../config.js';
import ModalLayout from './ModalLayout.js';

export default function BuyTokensModal() {
    const s = useGameStore();
    const [qty, setQty] = useState<number | ''>(1);
    
    const displayQty = typeof qty === 'number' ? qty : 1;
    const currentBought = s.gacha.boughtThisMonth || 0;
    const cost = getTokensCost(displayQty, currentBought);
    const max = Math.max(1, Math.floor(s.spiritStones / 50)); 
    
    const handleConfirm = () => { if (displayQty < 1) return; s.buyTokens(displayQty); s.closeModal(); };

    const footer = (
        <div className="flex gap-3 mt-3 flex-shrink-0 w-full">
            <button className="btn bg-[#e6dac6] text-[#3e332a] border-transparent shadow-sm flex-1 hover:bg-[#d8cebc]" onClick={s.closeModal}>取消</button>
            <button className={`btn flex-1 ${s.spiritStones >= cost ? 'btn-blue' : 'btn-cave border-borderC'}`} disabled={s.spiritStones < cost} onClick={handleConfirm}>确认兑换</button>
        </div>
    );

    return (
        <ModalLayout title="仙石兑换" footer={footer}>
            <div className="text-center mt-1 mb-2">
                <p className="text-[13px] text-gray-500 mb-3">批量兑换造化令，本月已购 <span className="text-stone font-bold">{currentBought}</span> 枚。</p>
            </div>
            
            <div className="flex justify-between text-sm flex-shrink-0 w-full mb-1 mt-1">
                <span>耗费仙石: <span className={s.spiritStones >= cost ? 'font-bold text-danger' : 'font-bold text-gray-400'}>{cost}</span></span>
                <span>兑换数量: <span className="font-bold text-spirit">{displayQty}</span> 令</span>
            </div>

            <div className="flex flex-col items-center flex-shrink-0 w-full mt-2 relative">
                <input type="number" min="1" max={Math.max(1, max)} value={qty} onInput={e => { const val = e.currentTarget.value; if (val === '') { setQty(''); return; } const v = parseInt(val); if (!isNaN(v)) setQty(Math.max(1, v)); }} onBlur={() => { if (qty === '' || qty < 1) setQty(1); }} className="w-20 bg-transparent border-b-2 border-borderC text-center text-xl font-bold text-stone outline-none focus:border-stone transition-colors mb-3 pb-0.5" />
                <div className="flex items-center gap-3 w-full">
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper shadow-sm" onClick={() => setQty(Math.max(1, displayQty - 1))}>-</button>
                    <input type="range" min="1" max={Math.max(1, 100)} value={displayQty} onInput={e => setQty(parseInt(e.currentTarget.value))} className="flex-1 accent-btnBg min-w-0" />
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper shadow-sm" onClick={() => setQty(displayQty + 1)}>+</button>
                </div>
            </div>
        </ModalLayout>
    );
}