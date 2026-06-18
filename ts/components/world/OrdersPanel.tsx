import { h } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore, helpers } from '../../store.js';
import { PLANT_DEFS, PILL_DEFS, MATERIALS, ITEMS } from '../../config.js';
import WorldHeader from './WorldHeader.js';
import type { Quality, ItemType, DailyOrder, WeeklyOrder, WanderingOrder } from '../../types.js';

type OrderTab = 'daily' | 'weekly' | 'wandering';

export default function OrdersPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();
    const [orderTab, setOrderTab] = useState<OrderTab>('daily');

    const renderOrderItem = (order: DailyOrder | WeeklyOrder | WanderingOrder, type: OrderTab) => {
        const currentQty = helpers.getItemCount(order.req.type, order.req.id, order.req.quality);
        const hasReq = currentQty >= order.req.qty;

        const reqName = order.req.type === 'plant' ? PLANT_DEFS.find(p => p.id === order.req.id)?.name :
                        order.req.type === 'pill' ? '【' + PILL_DEFS[order.req.id]?.name + '】' :
                        order.req.type === 'material' ? MATERIALS[order.req.id]?.name : ITEMS[order.req.id]?.name;

        return (
            <div key={order.uid} className="bg-card border border-borderC rounded p-3 mb-2 flex flex-col gap-2 relative overflow-hidden">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="font-bold text-sm text-[#3e332a] mb-0.5">{order.name}</div>
                        <div className="text-[11px] text-gray-500 italic">"{order.desc}"</div>
                    </div>
                    {type === 'wandering' && <div className="text-[10px] text-danger font-bold border border-danger px-1 rounded animate-pulse">限时: {Math.max(0, Math.floor(((order as WanderingOrder).expireAt - s.timeSecs) / 60))}分</div>}
                    {type === 'weekly' && (order as WeeklyOrder).finished && <div className="text-[11px] text-mortal font-bold border border-mortal px-1 rounded">已完成</div>}
                </div>

                <div className="flex items-center justify-between mt-1 bg-paper p-1.5 rounded border border-dashed border-borderC">
                    <div className="text-[11px]">
                        需求: <span className="font-bold">{reqName}</span> {order.req.quality && <span className="text-gray-500">({order.req.quality}品)</span>} x{order.req.qty}
                        <br/>
                        <span className={hasReq ? "text-mortal" : "text-danger"}>拥有: {currentQty}</span>
                    </div>
                    <div className="text-[11px] text-right">
                        奖励:<br/>
                        {order.reward.stones && <span className="text-stone font-bold">{order.reward.stones}石 </span>}
                        {order.reward.tokens && <span className="text-spirit font-bold">{order.reward.tokens}令 </span>}
                        {order.reward.item && <span className="text-blue font-bold">附赠品</span>}
                    </div>
                </div>

                {!(order as WeeklyOrder).finished && (
                    <button className={`btn mt-1 !py-1.5 text-xs ${hasReq ? 'btn-green' : 'btn-cave border-borderC'}`} disabled={!hasReq} onClick={() => s.submitOrder(type, order.uid)}>交付委托</button>
                )}
            </div>
        );
    };

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="仙盟传书" onBack={onBack} />
            <div className="flex justify-around border-b border-borderC mb-3 flex-shrink-0">
                <div className={`nav-tab !py-2 !text-sm ${orderTab === 'daily' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setOrderTab('daily')}>常规委托</div>
                <div className={`nav-tab !py-2 !text-sm ${orderTab === 'weekly' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setOrderTab('weekly')}>周常大单</div>
                <div className={`nav-tab !py-2 !text-sm relative ${orderTab === 'wandering' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setOrderTab('wandering')}>
                    云游奇遇 {s.orders.wandering.length > 0 && <span className="absolute top-1 right-2 w-2 h-2 bg-danger rounded-full animate-ping"></span>}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 min-h-0">
                {orderTab === 'daily' && (s.orders.daily.length === 0 ? <p className="text-center text-gray-500 mt-10">今日委托已全部完成</p> : s.orders.daily.map((o) => renderOrderItem(o, 'daily')))}

                {orderTab === 'weekly' && (
                    s.orders.activeWeekly ? renderOrderItem(s.orders.activeWeekly, 'weekly') :
                    <div className="space-y-3">
                        <p className="text-xs text-gray-500 mb-2 text-center">每周只可接取一项大单，请谨慎选择。</p>
                        {s.orders.weeklyChoices.map((o) => (
                            <div key={o.uid} className="bg-paper border border-borderC rounded p-3 relative cursor-pointer active:scale-95 transition-transform" onClick={() => s.acceptWeeklyOrder(o.uid)}>
                                <div className="font-bold text-sm text-[#3e332a] mb-1">{o.name}</div>
                                <div className="text-[11px] text-gray-500 mb-2">{o.desc}</div>
                                <div className="text-[11px] font-bold text-spirit border-t border-dashed border-borderC pt-1">
                                    定金/奖励: {o.reward.stones ? o.reward.stones + '仙石 ' : ''}{o.reward.tokens ? o.reward.tokens + '造化令' : ''}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {orderTab === 'wandering' && (
                    s.orders.wandering.length === 0 ? <p className="text-center text-gray-500 mt-10">历练之中暂无奇遇传书...</p> :
                    s.orders.wandering.map((o) => renderOrderItem(o, 'wandering'))
                )}
            </div>
        </div>
    );
}
