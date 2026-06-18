import { h } from 'preact';
import { useState, useRef, useEffect } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import WorldHeader from './WorldHeader.js';

type BankTab = 'deposit' | 'loan' | 'exchange';

export default function BankPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();
    const [tab, setTab] = useState<BankTab>('deposit');
    const [depAmount, setDepAmount] = useState<number | ''>('');
    const [depCurrency, setDepCurrency] = useState<'stones'|'coins'>('stones');
    
    const [loanAmount, setLoanAmount] = useState<number | ''>('');
    const [loanDays, setLoanDays] = useState<number>(7);

    const exCanvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        if (tab !== 'exchange' || !exCanvasRef.current) return;
        const ctx = exCanvasRef.current.getContext('2d')!;
        const dpr = window.devicePixelRatio || 1;
        const w = 320, h = 100;
        exCanvasRef.current.width = w * dpr; exCanvasRef.current.height = h * dpr;
        ctx.scale(dpr, dpr); ctx.clearRect(0,0,w,h);
        
        const history = s.exchange.history;
        if(history.length === 0) return;
        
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
    }, [tab, s.exchange.history]);

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="天地钱庄" onBack={onBack} />
            <div className="flex justify-around border-b border-borderC mb-3 flex-shrink-0">
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'deposit' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('deposit')}>存款结算</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'loan' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('loan')}>质押借贷</div>
                <div className={`nav-tab !py-2 !text-[13px] ${tab === 'exchange' ? '!text-main !border-btnBg border-b-2 font-bold' : ''}`} onClick={() => setTab('exchange')}>外汇牌价</div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-3">
                {tab === 'deposit' && (
                    <div className="space-y-4">
                        <div className="bg-paper p-3 border border-borderC rounded flex flex-col gap-2">
                            <h4 className="font-bold text-stone text-sm border-b border-dashed border-borderC pb-1 m-0">活期储蓄 (日息0.1%)</h4>
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>仙石余额: <span className="font-bold text-stone">{s.bank?.demandStones || 0}</span></span>
                                <span>铜钱余额: <span className="font-bold text-[#b06921]">{s.bank?.demandCoins || 0}</span></span>
                            </div>
                            <div className="flex gap-2 mt-1">
                                <input type="number" placeholder="金额" value={depAmount} onInput={e => setDepAmount(parseInt(e.currentTarget.value))} className="w-16 px-2 py-1 bg-transparent border-b border-borderC outline-none text-sm" />
                                <select value={depCurrency} onChange={e => setDepCurrency(e.currentTarget.value as 'stones'|'coins')} className="bg-transparent text-sm border-b border-borderC outline-none">
                                    <option value="stones">仙石</option><option value="coins">铜钱</option>
                                </select>
                                <button className="btn btn-blue flex-1 py-1 text-xs" onClick={() => s.depositBank(depCurrency, Number(depAmount), 'demand')}>存入</button>
                                <button className="btn btn-purple flex-1 py-1 text-xs" onClick={() => s.withdrawBank(depCurrency, Number(depAmount), 'demand')}>取出</button>
                            </div>
                        </div>

                        <div className="bg-paper p-3 border border-borderC rounded flex flex-col gap-2">
                            <h4 className="font-bold text-stone text-sm border-b border-dashed border-borderC pb-1 m-0">定存大额票号 (高息)</h4>
                            <div className="flex gap-2">
                                <button className="btn btn-cave flex-1 py-1 text-xs border-borderC" onClick={() => s.depositBank(depCurrency, Number(depAmount), 'time', 7)}>押7天(日0.5%)</button>
                                <button className="btn btn-cave flex-1 py-1 text-xs border-borderC" onClick={() => s.depositBank(depCurrency, Number(depAmount), 'time', 30)}>押30天(日1%)</button>
                            </div>
                            {s.bank?.timeDeposits.map(td => (
                                <div key={td.id} className="bg-card p-2 border border-borderC rounded mt-1 flex justify-between items-center">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-[11px] font-bold text-stone">{td.amount} {td.currency === 'stones' ? '仙石' : '铜钱'}</span>
                                        <span className="text-[10px] text-gray-500">周期: {td.daysPassed}/{td.daysTotal}天</span>
                                    </div>
                                    <button className={`btn !w-16 !py-1 text-xs ${td.daysPassed >= td.daysTotal ? 'btn-green' : 'btn-cave border-danger text-danger'}`} onClick={() => s.withdrawBank(td.currency, td.amount, 'time', td.id)}>{td.daysPassed >= td.daysTotal ? '提款' : '毁约强提'}</button>
                                </div>
                            ))}
                            {(!s.bank?.timeDeposits || s.bank.timeDeposits.length === 0) && <p className="text-center text-xs text-gray-400 my-2">尚无定存业务</p>}
                        </div>
                    </div>
                )}
                
                {tab === 'loan' && (
                    <div className="space-y-4">
                        <div className="bg-paper p-3 border border-borderC rounded">
                            <h4 className="font-bold text-danger text-sm border-b border-dashed border-borderC pb-1 m-0 mb-2">天道契约贷款 (日息2%)</h4>
                            <p className="text-[10px] text-gray-500 mb-2">贷款每日卯时自动从行囊扣款。若流转不利，将处以每日 <span className="text-danger font-bold">10% 的违约天罚</span>，并在行囊账面计入新债。</p>
                            <div className="flex gap-2 items-center mb-2">
                                <input type="number" placeholder="借钱数额" value={loanAmount} onInput={e => setLoanAmount(parseInt(e.currentTarget.value))} className="w-24 px-2 py-1 bg-transparent border-b border-borderC outline-none text-sm" />
                                <select value={depCurrency} onChange={e => setDepCurrency(e.currentTarget.value as 'stones'|'coins')} className="bg-transparent text-sm border-b border-borderC outline-none">
                                    <option value="stones">仙石</option><option value="coins">铜钱</option>
                                </select>
                            </div>
                            <div className="flex gap-2">
                                <button className={`btn flex-1 py-1.5 text-xs ${loanDays === 7 ? 'btn-blue' : 'btn-cave border-borderC'}`} onClick={() => setLoanDays(7)}>分7天结清</button>
                                <button className={`btn flex-1 py-1.5 text-xs ${loanDays === 14 ? 'btn-blue' : 'btn-cave border-borderC'}`} onClick={() => setLoanDays(14)}>分14天</button>
                                <button className={`btn flex-1 py-1.5 text-xs ${loanDays === 30 ? 'btn-blue' : 'btn-cave border-borderC'}`} onClick={() => setLoanDays(30)}>分30天</button>
                            </div>
                            <button className="btn btn-purple w-full mt-3 py-2" onClick={() => s.takeLoan(depCurrency, Number(loanAmount), loanDays)}>画押借款</button>
                        </div>
                        
                        <div className="space-y-2">
                            {s.bank?.loans.map(loan => (
                                <div key={loan.id} className="bg-paper border border-danger/30 rounded p-2.5 flex flex-col gap-1 relative overflow-hidden">
                                    <div className="absolute right-0 top-0 bg-danger/10 text-danger text-[10px] px-2 py-0.5 rounded-bl">背负契约中</div>
                                    <div className="font-bold text-sm text-stone">借出 {loan.principal} {loan.currency==='stones'?'仙石':'铜钱'}</div>
                                    <div className="text-[11px] text-gray-500 flex justify-between">
                                        <span>还款总账: <span className="font-bold text-danger">{loan.totalOwed}</span> (已缴 {loan.amountPaid})</span>
                                        <span>期限: {loan.daysPassed}/{loan.daysTotal}天</span>
                                    </div>
                                    <div className="text-[11px] text-gray-500 mb-1">每日须备账面流动: {loan.dailyInstallment} {loan.currency==='stones'?'仙石':'钱'}</div>
                                    <button className="btn btn-green w-full py-1.5 text-xs mt-1" onClick={() => s.repayLoan(loan.id)}>有钱了，全款结清撤销契约</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {tab === 'exchange' && (
                    <div className="flex flex-col gap-4 mt-2">
                        <div className="bg-paper p-3 rounded-lg border border-borderC text-center">
                            <p className="text-xs text-gray-500 mb-2">当前挂牌汇率 (仙石 ⇌ 铜钱)</p>
                            <div className="text-2xl font-bold text-stone">1 : {Math.floor(s.exchange.currentRate)}</div>
                            <div className="text-[11px] text-gray-400 mt-1">※ 钱庄结汇将收取 2% 手续费损耗</div>
                        </div>
                        <div className="bg-card p-2 rounded-lg border border-dashed border-borderC">
                            <canvas ref={exCanvasRef} className="w-full h-[100px] block" />
                        </div>
                        <div className="flex gap-3 mt-2">
                            <button className="btn bg-[#e54d42] text-white flex-1 shadow-md hover:bg-[#cc4237]" onClick={() => s.openModal('EXCHANGE_CURRENCY', { type: 'buy' })}>买入仙石</button>
                            <button className="btn bg-[#00b464] text-white flex-1 shadow-md hover:bg-[#009c55]" onClick={() => s.openModal('EXCHANGE_CURRENCY', { type: 'sell' })}>卖出换钱</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}