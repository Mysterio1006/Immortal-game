import { h } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { useGameStore, helpers } from '../../store.js';
import { PLANT_DEFS, PILL_DEFS, MATERIALS, ITEMS, QUALITY_COLORS_MAP } from '../../config.js';
import ModalLayout from './ModalLayout.js';
import type { Quality, ItemType, TradeDirection } from '../../types.js';

interface TradeModalData {
    type: TradeDirection | 'buy_direct';
    itemType: ItemType;
    id: string;
    quality?: Quality;
    price?: number;
}

export default function TradeModal({ data }: { data: TradeModalData }) {
    const s = useGameStore();
    const [qty, setQty] = useState<number | ''>(1);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    if (!data) return null;

    const isDirect = data.type === 'buy_direct';
    const price = isDirect ? data.price! : helpers.getTradePrice(data.type as TradeDirection, data.itemType, data.id, data.quality);

    let max = 0;
    if (data.type === 'buy' || isDirect) max = Math.floor(s.copperCoins / price);
    else max = helpers.getItemCount(data.itemType, data.id, data.quality);

    const targetDef = isDirect && data.itemType === 'material' ? MATERIALS[data.id] :
                      isDirect && data.itemType === 'item' ? ITEMS[data.id] :
                      PLANT_DEFS.find(p => p.id === data.id)!;

    const history = s.market[data.id]?.history ?? [];
    let baseVal = 10;
    const pDef = PLANT_DEFS.find(p => p.id === data.id);
    if(pDef) baseVal = pDef.baseSellPrice;
    
    // 拉盘/砸盘耗费大量铜钱
    const manipulateCost = Math.floor(Math.max(2000, baseVal * 300));

    useEffect(() => {
        if (!canvasRef.current || isDirect || history.length === 0) return;
        const ctx = canvasRef.current.getContext('2d')!;
        const dpr = window.devicePixelRatio || 1;
        const w = 280, h = 70;

        canvasRef.current.width = w * dpr;
        canvasRef.current.height = h * dpr;

        ctx.scale(dpr, dpr); ctx.clearRect(0,0,w,h);
        let min = Math.min(...history), maxV = Math.max(...history), range = maxV - min;
        if(range === 0) range = 1;
        
        ctx.lineWidth = 2; ctx.lineJoin = 'round';
        for(let i = 1; i < history.length; i++) {
            const val = history[i]; const prev = history[i-1];
            const x1 = ((i - 1) / Math.max(1, history.length - 1)) * w;
            const y1 = 10 + (h - 20) - ((prev - min) / range) * (h - 20);
            const x2 = (i / Math.max(1, history.length - 1)) * w;
            const y2 = 10 + (h - 20) - ((val - min) / range) * (h - 20);
            
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
            ctx.strokeStyle = val >= prev ? '#e54d42' : '#00b464';
            ctx.stroke();
        }
    }, [history, data, isDirect]);

    const handleConfirm = () => {
        const finalQty = typeof qty === 'number' ? qty : 1;
        if(finalQty < 1 || finalQty > max) return;
        s.tradeItem(data.type, data.itemType, data.id, data.quality, finalQty, price);
        window.AppNative?.vibrate(20); s.closeModal();
    };

    const displayQty = typeof qty === 'number' ? qty : 1;
    const titleText = `${data.type==='buy'||isDirect?'买入':'卖出'}${data.itemType==='seed'?'种子':data.itemType==='plant'?'灵草':data.itemType==='pill'?'仙丹':data.itemType==='material'?'辅料':'物品'}`;

    const footer = (
        <div className="flex gap-3 mt-3 flex-shrink-0 w-full">
            <button className="btn bg-[#e6dac6] text-[#3e332a] border-transparent shadow-sm flex-1 hover:bg-[#d8cebc]" onClick={s.closeModal}>取消</button>
            <button className={`btn flex-1 ${data.type==='buy'||isDirect?'btn-blue':'btn-purple'}`} onClick={handleConfirm} disabled={max<1}>{data.type==='buy'||isDirect?'确认买入':'确认抛出'}</button>
        </div>
    );

    return (
        <ModalLayout title={titleText} footer={footer}>
            <div className="flex justify-center items-center gap-1.5 flex-shrink-0 mt-1">
                <span className="font-bold text-base text-stone truncate">{data.itemType==='pill'?`【${PILL_DEFS[data.id]?.name}】`:targetDef?.name}</span>
                {data.type==='sell' && data.itemType!=='seed' && <span className={`text-[11px] font-bold ${QUALITY_COLORS_MAP[data.quality ?? '良'] || ''} border border-gray-400/30 px-1 rounded`}>{data.quality}</span>}
                {data.type==='buy' && (data.itemType==='plant' || data.itemType==='pill') && <span className="text-[11px] text-gray-500 font-bold border border-gray-400/30 bg-gray-100 px-1 rounded">品质随机</span>}
            </div>

            {!isDirect && (
                <div className="bg-paper p-2 rounded border border-borderC flex-shrink-0 w-full relative">
                    <p className="text-xs text-gray-500 mb-1 text-center">近三十期K线走势</p>
                    <canvas ref={canvasRef} className="block mx-auto w-full max-w-[280px] h-[70px]"></canvas>
                </div>
            )}

            {!isDirect && (
                <div className="bg-paper p-2 rounded border border-dashed border-borderC flex-shrink-0 w-full">
                    <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs font-bold text-gray-500">主力干预 (人工操盘)</span>
                        <span className="text-[10px] text-gray-400">拉盘佣金: <span className="text-[#b06921] font-bold">{manipulateCost}</span>钱</span>
                    </div>
                    <div className="flex gap-2">
                        <button className="btn btn-cave !py-1 text-xs border-[#e54d42] text-[#e54d42] flex-1 bg-[#e54d42]/5 hover:bg-[#e54d42]/10" onClick={() => s.manipulateMarket(data.id, 'bull')}>造势利好 (拉盘)</button>
                        <button className="btn btn-cave !py-1 text-xs border-[#00b464] text-[#00b464] flex-1 bg-[#00b464]/5 hover:bg-[#00b464]/10" onClick={() => s.manipulateMarket(data.id, 'bear')}>散布利空 (砸盘)</button>
                    </div>
                </div>
            )}

            <div className="flex justify-between text-sm flex-shrink-0 w-full mb-1 mt-1">
                <span>单价: <span className="font-bold text-[#b06921]">{price}钱</span></span>
                <span>总计: <span className="font-bold text-danger">{price * displayQty}钱</span></span>
            </div>

            <div className="flex flex-col items-center flex-shrink-0 w-full mt-1 relative">
                <input
                    type="number"
                    min="1" max={Math.max(1, max)}
                    value={qty}
                    onInput={e => {
                        const val = e.currentTarget.value;
                        if (val === '') { setQty(''); return; }
                        const v = parseInt(val);
                        if (!isNaN(v)) setQty(Math.min(Math.max(1, max), v));
                    }}
                    onBlur={() => { if (qty === '' || qty < 1) setQty(1); }}
                    className="w-20 bg-transparent border-b-2 border-borderC text-center text-xl font-bold text-stone outline-none focus:border-stone transition-colors mb-3 pb-0.5"
                />
                <div className="flex items-center gap-3 w-full">
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper flex items-center justify-center shadow-sm" onClick={() => setQty(Math.max(1, displayQty - 1))}>-</button>
                    <input type="range" min="1" max={Math.max(1, max)} value={displayQty} onInput={e => setQty(parseInt(e.currentTarget.value))} className="flex-1 accent-btnBg min-w-0" disabled={max < 1} />
                    <button className="btn-cave w-10 py-1 font-bold text-xl border-borderC rounded-full bg-paper flex items-center justify-center shadow-sm" onClick={() => setQty(Math.min(Math.max(1, max), displayQty + 1))}>+</button>
                </div>
            </div>
        </ModalLayout>
    );
}