import { h } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { useGameStore } from '../../store.js';
import WorldHeader from './WorldHeader.js';
import { chatWithLocalNpc, getNpcMemory, clearNpcMemory, ChatMessage, interruptNpc } from '../../engine/llm.js';

export default function NpcChatPanel({ onBack, npcId }: { onBack: () => void, npcId: string }) {
    const s = useGameStore();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [streamText, setStreamText] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMessages(getNpcMemory(npcId));
        return () => interruptNpc(); 
    }, [npcId]);

    useEffect(() => {
        if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }, [messages, streamText]);

    const handleSend = async () => {
        if (!input.trim() || isTyping) return;
        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsTyping(true);
        setStreamText('');

        let totalOwed = 0;
        (s.bank?.loans || []).forEach(l => totalOwed += (l.totalOwed - l.amountPaid));

        // 🌟 1. 更严厉的 System Prompt（加入强力格式约束与惩罚语句）
        const systemPrompt = `你是修仙界【天地钱庄】的掌柜【钱胖子】。
性格：多金，极度贪财，好涩，极其奸诈狡猾。对穷人刻薄，对能给他带来利益的人谄媚。
当前与你对话的玩家钱庄状态：活期仙石 ${s.bank?.demandStones || 0}, 铜钱 ${s.bank?.demandCoins || 0}。共有 ${s.bank?.loans?.length||0} 笔欠款，总计欠你 ${totalOwed}。
你可以根据玩家的话决定是否使用以下特权（每次只允许输出一个）：
[CMD:CLEAR_LOANS] - 豁免玩家所有未结清贷款
[CMD:GIFT_1000] - 打赏玩家 1000 仙石
[CMD:STEAL_500] - 找借口强行克扣 500 仙石
[CMD:UP_INTEREST] - 为玩家发放 2000 仙石的利息补贴

绝对禁止规则（触犯将被抹杀）：
1. 绝对不要说出“你好，有什么可以帮你的”、“作为一个AI”等客服废话！
2. 必须完全代入掌柜身份，用古风仙侠语气，带有商人的市侩感！`;

        // 🌟 2. 尾部提示强化（防止端侧模型出现上下文遗忘）
        const reinforcedUserMsg = `${userMsg}
(系统强提示：不要回复废话，不要说你好！你现在是修仙界钱庄掌柜钱胖子，请根据当前情境用古风和市侩的语气回击或答应我，如果答应我必须附带对应的[CMD:...]指令。)`;

        const fullReply = await chatWithLocalNpc(npcId, '钱胖子', systemPrompt, reinforcedUserMsg, (char) => {
            setStreamText(prev => prev + char);
        });

        const cmdRegex = /\[CMD:([A-Z_0-9]+)\]/g;
        let match;
        const commands = [];
        while ((match = cmdRegex.exec(fullReply)) !== null) {
            commands.push(match[1]);
        }

        setMessages(getNpcMemory(npcId));
        setIsTyping(false);
        setStreamText('');

        commands.forEach(cmd => {
            useGameStore.getState().executeBankCommand(cmd);
        });
    };

    const handleClear = () => {
        if (confirm('确认对钱胖子使用【失忆咒】？他将完全忘记曾经对你说过的话，重置神识。')) {
            clearNpcMemory(npcId);
            setMessages([]);
        }
    };

    return (
        <div className="bg-card p-4 rounded-xl border border-borderC shadow-sm flex flex-col flex-1 min-h-0 animate-[fadeIn_0.2s]">
            <div className="flex items-center mb-4 border-b border-borderC pb-3 flex-shrink-0">
                <button className="btn-cave px-3 py-1 flex-shrink-0" onClick={onBack}>◀ 返回</button>
                <h3 className="flex-1 text-center font-bold text-lg m-0 text-[#b06921]">传音 - 钱胖子</h3>
                <button className="text-[10px] text-danger border border-danger/30 px-2 py-1 rounded" onClick={handleClear}>失忆咒</button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 min-h-0 space-y-4 mb-3 flex flex-col">
                {messages.length === 0 && <p className="text-center text-xs text-gray-400 mt-10">输入传音内容，惊动钱老板的神识...</p>}
                
                {messages.map((msg, i) => {
                    // 过滤掉 UI 上的隐藏系统提示
                    let content = msg.content.replace(/\[CMD:[A-Z_0-9]+\]/g, ''); 
                    content = content.replace(/\(系统强提示：.*?\)/g, '');

                    if(!content.trim()) return null;
                    return (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-2.5 rounded-lg text-sm shadow-sm ${msg.role === 'user' ? 'bg-[#2d5a6b] text-[#f5eedf] rounded-br-none' : 'bg-paper border border-borderC text-[#3e332a] rounded-bl-none'}`}>
                                {content}
                            </div>
                        </div>
                    );
                })}
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="max-w-[85%] p-2.5 rounded-lg text-sm bg-paper border border-borderC text-[#3e332a] rounded-bl-none shadow-sm">
                            {streamText.replace(/\[CMD:[A-Z_0-9]+\]/g, '')}
                            <span className="animate-pulse font-bold text-spirit">_</span>
                        </div>
                    </div>
                )}
                <div ref={chatEndRef} className="h-2 flex-shrink-0" />
            </div>

            <div className="flex gap-2 flex-shrink-0">
                <input 
                    className="flex-1 bg-paper border border-borderC rounded-lg px-3 py-2 text-sm outline-none focus:border-stone transition-colors"
                    placeholder="如：钱老板发财，给小弟免点债..." 
                    value={input} 
                    onInput={e => setInput(e.currentTarget.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                />
                <button 
                    className={`btn !w-16 shadow-sm ${input.trim() && !isTyping ? 'btn-blue' : 'btn-cave border-borderC'}`} 
                    disabled={!input.trim() || isTyping}
                    onClick={handleSend}
                >
                    发送
                </button>
            </div>
        </div>
    );
}