import { h, Fragment } from 'preact';
import { useState } from 'preact/hooks';
import { useGameStore, helpers } from '../../store.js';
import { PLANT_DEFS, PILL_DEFS, QUALITY_COLORS_MAP } from '../../config.js';
import WorldHeader from './WorldHeader.js';

type MktCat = 'seed' | 'plant' | 'pill' | 'black';

export default function MarketPanel({ onBack }: { onBack: () => void }) {
    const s = useGameStore();
    const [mktCat, setMktCat] = useState<MktCat>('seed');
    const [isDivining, setIsDivining] = useState(false);

    const rSecs = 3600 - (s.timeSecs % 3600);
    const mStr = Math.floor(rSecs / 60);
    const secStr = rSecs % 60;

    const handleDivine = async () => {
        if (s.spiritStones < 500) { s.addToast('需 500 仙石'); return; }
        setIsDivining(true);
        await s.divineMarket();
        setIsDivining(false);
    };

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title={mktCat === 'black' ? '阴曹鬼市' : '仙药坊市'} onBack={onBack} />

            <div className="flex gap-1 mb-3 border-b-2 border-btnBg flex-shrink-0">
                {(['seed', 'plant', 'pill', 'black'] as const).map(c =>
                    <button key={c} className={`flex-1 py-1.5 rounded-t-md border border-b-0 border-borderC text-[13px] ${mktCat === c ? 'bg-btnBg text-btnText font-bold' : 'bg-[#e6dac6] text-[#a49784]'}`} onClick={() => setMktCat(c)}>
                        {c === 'seed' ? '种子' : c === 'plant' ? '灵植' : c === 'pill' ? '仙丹' : '鬼市'}
                    </button>
                )}
            </div>

            {mktCat !== 'black' && s.marketEvent && (
                <div className="bg-gradient-to-r from-card to-paper border border-mortal/50 p-2.5 rounded-lg mb-3 flex flex-col gap-1 shadow-sm flex-shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <span className="bg-mortal text-white text-[10px] px-1.5 py-0.5 rounded font-bold">传闻</span>
                            <span className="font-bold text-sm text-stone">{s.marketEvent.name}</span>
                        </div>
                    </div>
                    <div className="text-xs text-gray-600 leading-tight mt-0.5">{s.marketEvent.desc}</div>
                </div>
            )}

            {/* 🌟 核心：天机推演区域 */}
            <div className="flex justify-between items-center mb-2 flex-shrink-0 border-b border-dashed border-borderC pb-2">
                <div className="flex flex-col">
                    <span className="text-[12px] font-bold text-[#3e332a]">坊市大盘走势</span>
                    <span className="text-[10px] text-gray-500 mt-0.5">自然衍化: <span className="text-danger">{mStr.toString().padStart(2, '0')}分{secStr.toString().padStart(2, '0')}秒</span></span>
                </div>
                <button
                    className={`btn !w-auto px-3 py-1.5 text-xs shadow-sm ${isDivining ? 'bg-gray-400 text-white border-transparent' : 'btn-purple'}`}
                    disabled={isDivining}
                    onClick={handleDivine}
                >
                    {isDivining ? '天道算演中...' : '窥探天机 (500仙石)'}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 min-h-0">
                {mktCat === 'black' && (
                    <div className="flex flex-col gap-3">
                        {!s.blackMarket?.active ? (
                            <div className="text-center py-10">
                                <span className="text-4xl grayscale opacity-50 mb-3 block">🏮</span>
                                <p className="text-gray-500 font-bold">子时未到，鬼市暂未现世...</p>
                                <p className="text-[11px] text-gray-400 mt-2">点击上方【窥探天机】有几率强制令鬼市开启。</p>
                            </div>
                        ) : (
                            <Fragment>
                                <div className="bg-[#1a1423] text-gray-300 p-3 rounded text-center border border-[#4a3459] shadow-inner mb-2">
                                    <p className="text-[#8c52ff] font-bold text-sm mb-1">阴曹鬼市，童叟无欺</p>
                                    <p className="text-[11px]">本处只认仙石。货物有限，欲购从速。</p>
                                </div>
                                {s.blackMarket.items.map((it, idx) => {
                                    const def = it.type === 'seed' || it.type === 'plant' ? PLANT_DEFS.find(p=>p.id===it.id) : PILL_DEFS[it.id];
                                    return (
                                        <div key={idx} className="bg-paper border border-borderC rounded-lg p-2.5 flex justify-between items-center opacity-95">
                                            <div>
                                                <div className="font-bold text-[14px] text-[#3e332a]">
                                                    {it.type === 'seed' ? `${def?.name}种子` : it.type === 'pill' ? `【${def?.name}】` : def?.name}
                                                    {it.quality && <span className={`ml-1 text-[10px] border px-1 rounded ${QUALITY_COLORS_MAP[it.quality]}`}>{it.quality}</span>}
                                                    <span className="ml-1 text-gray-500 text-xs">x{it.qty}</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-1 items-end">
                                                <span className="text-[11px] text-stone font-bold">{it.priceStones} 仙石</span>
                                                <button className={`btn !w-16 !py-1 text-xs ${it.bought ? 'bg-gray-300 text-gray-500' : 'bg-spirit text-white'}`} disabled={it.bought} onClick={() => s.buyBlackMarketItem(idx)}>
                                                    {it.bought ? '已售空' : '抢购'}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </Fragment>
                        )}
                    </div>
                )}

                {mktCat !== 'black' && (
                    <div className="grid grid-cols-3 gap-2 content-start pb-4 mt-1">
                        {PLANT_DEFS.map(def => {
                            const price = helpers.getTradePrice('buy', mktCat, def.id);
                            const m = s.market[def.id] || { currentMultiplier: 1, history: [1] };
                            const lastPrice = m.history[m.history.length - 2] ?? 1;
                            const trend = m.currentMultiplier > lastPrice ? '▲' : m.currentMultiplier < lastPrice ? '▼' : '▬';
                            const tColor = m.currentMultiplier > lastPrice ? 'text-[#e54d42]' : m.currentMultiplier < lastPrice ? 'text-[#00b464]' : 'text-gray-500';

                            return (
                                <div key={def.id} className="bg-card border border-borderC rounded p-2 text-center flex flex-col items-center shadow-sm">
                                    <span className={`text-[13px] mb-2 truncate w-full ${mktCat === 'pill' ? PILL_DEFS[def.id].color : def.color}`}>{mktCat === 'seed' ? def.name + '种子' : mktCat === 'plant' ? def.name : `【${PILL_DEFS[def.id].name}】`}</span>
                                    <span className="text-[11px] text-gray-500 mb-2 flex items-center justify-center gap-0.5">
                                        <span className="text-[#b06921] font-bold">{price}钱</span>
                                        <span className={`${tColor} scale-90`}>{trend}</span>
                                    </span>
                                    <button className="btn btn-blue py-1 text-xs w-[90%] flex-shrink-0" onClick={() => s.openModal('TRADE', { type: 'buy', itemType: mktCat, id: def.id })}>进入盘口</button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}