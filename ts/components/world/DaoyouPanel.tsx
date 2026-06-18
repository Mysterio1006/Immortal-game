import { h } from 'preact';
import WorldHeader from './WorldHeader.js';

export default function DaoyouPanel({ onBack, onChat }: { onBack: () => void, onChat: (id: string) => void }) {
    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <WorldHeader title="道友录" onBack={onBack} />
            <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-3">
                
                <p className="text-xs text-gray-500 mb-2">结交天下道友，可用传音玉简进行沟通联系。</p>
                
                {/* 默认大模型 NPC 角色：钱老板 */}
                <div className="bg-paper border border-borderC rounded p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#e5decb] border-2 border-[#b06921] flex items-center justify-center text-2xl">💰</div>
                        <div>
                            <div className="font-bold text-sm text-[#b06921]">钱胖子 <span className="text-[10px] bg-black/5 px-1 rounded text-gray-500 font-normal">天地钱庄大掌柜</span></div>
                            <div className="text-[11px] text-gray-500 mt-1">多金、贪财、好涩，手段奸诈无比如貔貅。</div>
                        </div>
                    </div>
                    <button className="btn btn-blue !py-1.5 !px-3 text-xs shadow-sm" onClick={() => onChat('npc_qian')}>传音</button>
                </div>
                
            </div>
        </div>
    );
}