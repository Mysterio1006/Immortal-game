import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import ModalLayout from './ModalLayout.js';

export default function ExchangeCurrencyModal({ data }: { data: { type: 'buy' | 'sell' } }) {
    const s = useGameStore();
    const [qty, setQty] = useState<number | ''>(1);
    
    if (!data) return null;
    const isBuy = data.type === 'buy'; 
    const rate = s.exchange.currentRate;
    const displayQty = typeof qty === 'number' ? qty : 1;
    
    let max = 0;
    if (isBuy) max = Math.floor(s.copperCoins / (rate * 1.02));
    else max = s.spiritStones;
    
    const handleConfirm = () => { if (displayQty < 1 || displayQty > Math.max(1, max)) return; s.exchangeCurrency(data.type, displayQty); s.closeModal(); };

    const footer = (
        <div className="flex gap-3 mt-3 flex-shrink-0 w-full">
            <button className="btn bg-[#e6dac6] text-[#3e332a] border-transparent shadow-sm flex-1 hover:bg-[#d8cebc]" onClick={s.closeModal}>取消</button>
            <button className={`btn flex-1 ${isBuy ? 'bg-[#e54d42] text-white hover:bg-[#cc4237]' : 'bg-[#00b464] text-white hover:bg-[#009c55]'}`} disabled={max < 1} onClick={handleConfirm}>
                {isBuy ? '确认买入仙石' : '确认卖出换钱'}
            </button>
        </div>
    );

    return (
        <ModalLayout title={isBuy ? "购入仙石" : "抛售仙石"} footer={footer}>
            <div className="text-center mt-1 mb-2">
                <p className="text-[13px] text-gray-500 mb-2">当前挂牌价: 1仙石 = {Math.floor(rate)}铜钱</p>
                <div className="bg-paper border border-dashed border-borderC p-2 rounded text-xs text-gray-600">
                    {isBuy ? <span>预计花费: <span className="font-bold text-[#b06921]">{Math.floor(displayQty * rate * 1.02)} 铜钱</span> (含2%手续费)</span> : <span>预计获得: <span className="font-bold text-[#b06921]">{Math.floor(displayQty * rate * 0.98)} 铜钱</span> (扣除2%手续费)</span>}
                </div>
            </div>
            
            <div className="flex justify-between text-sm flex-shrink-0 w-full mb-1 mt-1">
                <span>你的{isBuy ? '铜钱' : '仙石'}: <span className="font-bold text-stone">{isBuy ? s.copperCoins : s.spiritStones}</span></span>
                <span>目标仙石数: <span className="font-bold text-spirit">{displayQty}</span></span>
            </div>

            <div className="flex flex-col items-center flex-shrink-0 w-full mt-2 relative">
                <input type="number" min="1" max={Math.max(1, max)} value={qty} onInput={e => { const val = e.currentTarget.value; if (val === '') { setQty(''); return; } const v = parseInt(val); if (!isNaN(v)) setQty(Math.min(Math.max(1, max), v)); }} onBlur={() => { if (qty === '' || qty < 1) setQty(1); }} className="w-20 bg-transparent border-b-2 border-borderC text-center text-xl font-bold text-stone outline-none focus:border-stone transition-colors mb-3 pb-0.5" />
                <div className="flex items-center gap-3 w-full">
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper flex items-center justify-center shadow-sm" onClick={() => setQty(Math.max(1, displayQty - 1))}>-</button>
                    <input type="range" min="1" max={Math.max(1, max)} value={displayQty} onInput={e => setQty(parseInt(e.currentTarget.value))} className="flex-1 accent-btnBg min-w-0" disabled={max < 1} />
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper flex items-center justify-center shadow-sm" onClick={() => setQty(Math.min(Math.max(1, max), displayQty + 1))}>+</button>
                </div>
            </div>
        </ModalLayout>
    );
}