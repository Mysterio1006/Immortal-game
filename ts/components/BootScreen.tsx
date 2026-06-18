// ts/components/BootScreen.tsx

import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { useGameStore } from '../store.js';
import { REALMS, getStageName } from '../config.js';
import type { ArtifactType, Gender } from '../types.js';

interface QuestionDef {
    q: string;
    a: { t: string; v: string }[];
}

const QUESTIONS: QuestionDef[] = [
    { q: "敢问阁下，本相为何？", a: [{ t: "男修", v: "male" }, { t: "女修", v: "female" }] },
    { q: "茫茫尘世，你欲成何种人？", a: [{ t: "掌控万物", v: "wealth" }, { t: "傲视群雄", v: "power" }, { t: "逍遥天地", v: "nature" }] },
    { q: "若得长生，最重为何？", a: [{ t: "仙石成山", v: "wealth" }, { t: "天下无敌", v: "power" }, { t: "采菊东篱", v: "nature" }] }
];

export default function BootScreen({ onFinishSplash }: { onFinishSplash: () => void }) {
    const s = useGameStore();
    const [phase, setPhase] = useState(0);
    const [skipped, setSkipped] = useState(false);

    const [qIdx, setQIdx] = useState(0);
    const [scores, setScores] = useState<Record<string, number>>({ wealth: 0, power: 0, nature: 0 });
    const [gender, setGender] = useState<Gender>('male');
    const [name, setName] = useState('');
    
    // 剧情状态控制
    const [storyStep, setStoryStep] = useState(0);
    const [displayedLen, setDisplayedLen] = useState(0);

    const s_slots = s.slots;
    const s_activeSlot = s.activeSlot;
    const s_playerName = s.playerName;

    const saves = [1, 2, 3].map(slot => s_slots[slot] || (s_activeSlot === slot && s_playerName ? s : null));
    const activeSavesCount = saves.filter(x => x).length;

    // 独立控制开屏画面的定时器（移除了原来的 phase === 5 自动跳转，改为点击驱动）
    useEffect(() => {
        let t1: number, t2: number;
        if (phase === 0) { t1 = window.setTimeout(() => { if (!skipped) setPhase(1); }, 2000); }
        if (phase === 1) { t2 = window.setTimeout(() => { if (!skipped) setPhase(2); }, 3000); }
        return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
    }, [phase, skipped]);

    const skipSplash = () => { if (phase < 2) { setSkipped(true); setPhase(2); } };

    const storyLines = [
        "…这里是地狱吗？\n(你没有了知觉，身体变得麻木)",
        "不…\n你原本是21世纪的人生大赢家，\n刚拿到农业硕士学位，即将订婚…\n却偏偏在这个时候穿越了！",
        `${gender === 'male' ? '师姐' : '师兄'}："${gender === 'male' ? '师弟' : '师妹'}，你终于醒了！练功时突然晕倒，可吓死我了。"\n\n${gender === 'male' ? '师姐' : '师兄'}："看你脸色不太对，莫非伤了神魂忘却了前尘？\n你还记得自己叫什么名字吗？"`,
        "INPUT_NAME", // 特殊标记位，用于呼出输入框
        `身为农业硕士的你，\n看着洞府外荒废的灵田，暗下决心：\n\n"既然来了，就在这修仙界靠种田偷偷发育吧！"\n\n至此，修仙界将迎来一个极其离谱的种田狂魔...`
    ];

    const currentLine = storyLines[storyStep] || "";
    const isInputStep = currentLine === "INPUT_NAME";
    
    // 打字机渲染动画 Effect
    useEffect(() => {
        if (phase !== 5 || isInputStep) return;
        setDisplayedLen(0);
        
        const timer = window.setInterval(() => {
            setDisplayedLen(prev => {
                if (prev >= currentLine.length) {
                    window.clearInterval(timer);
                    return prev;
                }
                return prev + 1;
            });
        }, 50); // 每个字的打字速度 (50ms)

        return () => window.clearInterval(timer);
    }, [storyStep, phase, currentLine, isInputStep]);

    if (phase === 0) return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black text-white cursor-pointer" onClick={skipSplash}>
            <h1 className="font-serif text-[26px] tracking-[3px] mb-2.5 m-0">Gemini × Chiye</h1>
            <p className="text-[13px] text-gray-400 tracking-[5px] m-0">联 合 呈 现</p>
        </div>
    );

    if (phase === 1) return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-black text-white px-5 cursor-pointer" onClick={skipSplash}>
            <h2 className="font-normal mb-10 tracking-[2px] text-[22px] m-0">健康游戏忠告</h2>
            <div className="text-base leading-[2] tracking-[2px] mb-14 text-gray-300 text-center">
                抵制不良游戏，拒绝盗版游戏。<br/>注意自我保护，谨防受骗上当。<br/>
                适度游戏益脑，沉迷游戏伤身。<br/>合理安排时间，享受健康生活。
            </div>
        </div>
    );

    if (phase === 2) return (
        <div className="w-full h-full flex flex-col items-center justify-center space-y-12 bg-paper relative overflow-hidden">
            <div className="absolute w-[350px] h-[350px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-[65%] pointer-events-none" style={{background: 'radial-gradient(circle, rgba(216, 206, 188, 0.6) 0%, rgba(246, 241, 227, 0) 70%)'}}></div>
            <div className="absolute top-[20%] left-[10%] w-6 text-[17px] text-[#b06921]/45 font-serif tracking-[6px] leading-[1.4] writing-vertical">顺为凡逆则仙</div>
            <div className="absolute top-[20%] right-[10%] w-6 text-[17px] text-[#b06921]/45 font-serif tracking-[6px] leading-[1.4] writing-vertical">只在心中一念间</div>

            <div className="z-10 flex flex-col items-center mb-8">
                <h1 className="text-[52px] font-bold font-serif text-stone mb-1 tracking-[2px] drop-shadow-lg m-0">凡人修仙传</h1>
                <p className="text-[#a49784] tracking-[1px] text-[13px] m-0">Mortal Cultivation Simulator</p>
            </div>

            <div className="z-10 flex flex-col gap-4">
                {activeSavesCount > 0 && (
                    <button className="btn btn-purple w-[220px] py-[14px] text-[18px] tracking-[4px] shadow-lg border-none" onClick={() => {
                        if (activeSavesCount === 1) {
                            const slot = saves.findIndex(x => x) + 1;
                            s.selectSlot(slot);
                            onFinishSplash();
                        } else {
                            setPhase(3);
                        }
                    }}>继续仙途</button>
                )}

                <button className={`btn w-[220px] py-[14px] text-[18px] tracking-[4px] shadow-md border ${activeSavesCount > 0 ? 'bg-transparent border-borderC text-stone' : 'bg-spirit text-btnText border-none shadow-lg'}`} onClick={() => {
                    const emptySlotIndex = saves.findIndex(x => !x);
                    if (emptySlotIndex !== -1) {
                        s.selectSlot(emptySlotIndex + 1);
                        setPhase(4);
                    } else {
                        s.addToast('轮回已满，请先点击「继续仙途」抹除旧存档');
                        setPhase(3);
                    }
                }}>{activeSavesCount > 0 ? '新的仙途' : '踏入仙途'}</button>
            </div>

            <div className="absolute bottom-8 text-[11px] text-[#a49784] z-10">当前版本：v1.0.6</div>
        </div>
    );

    if (phase === 3) return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-paper p-6 animate-[fadeIn_0.3s]">
            <div className="bg-card w-full max-w-[340px] p-6 rounded-xl border border-borderC shadow-xl flex flex-col gap-3">
                <h3 className="text-center text-main text-lg mb-2 mt-0">选择轮回转世点</h3>
                {[1, 2, 3].map(slot => {
                    const data = saves[slot - 1];
                    if (data) {
                        const realmStr = data.rootLevel < 100 ? `凡人 (淬体${data.rootLevel}%)` : `${REALMS[data.realm]} ${getStageName(data.level)}`;
                        const d = Math.floor(data.timeSecs / 86400);
                        const hrs = Math.floor((data.timeSecs % 86400) / 3600);
                        return (
                            <div key={slot} className="bg-card border border-borderC rounded-lg p-3 flex justify-between items-center gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="font-bold text-sm text-spirit mb-1">轮回槽 {slot}</div>
                                    <div className="text-xs text-gray-500 truncate">{realmStr} | 历练 {d}天{hrs}时</div>
                                </div>
                                <div className="flex flex-col gap-1.5 flex-shrink-0">
                                    <button className="btn btn-blue py-1.5 px-3 text-xs w-16" onClick={() => { s.selectSlot(slot); onFinishSplash(); }}>进入</button>
                                    <button className="btn btn-cave py-1 px-3 text-[11px] w-16 text-danger border-danger/30" onClick={() => { if(confirm('确认抹除该轮回？')) s.deleteSlot(slot); }}>抹除</button>
                                </div>
                            </div>
                        );
                    } else {
                        return (
                            <div key={slot} className="bg-transparent border border-dashed border-borderC rounded-lg py-4 px-3 flex justify-between items-center cursor-pointer active:scale-95 transition-transform" onClick={() => { s.selectSlot(slot); setPhase(4); }}>
                                <div className="font-bold text-sm text-gray-500">轮回槽 {slot}</div>
                                <div className="text-[13px] text-mortal font-bold">【 空位 - 开启新生 】</div>
                            </div>
                        );
                    }
                })}
                <button className="btn btn-cave mt-6 border-borderC" onClick={() => setPhase(2)}>返回尘世</button>
            </div>
        </div>
    );

    if (phase === 4) {
        const data = QUESTIONS[qIdx];
        const handleAnswer = (val: string) => {
            if (qIdx === 0) setGender(val as Gender);
            else setScores(prev => ({ ...prev, [val]: (prev[val] ?? 0) + 1 }));

            if (qIdx < QUESTIONS.length - 1) setQIdx(qIdx + 1);
            else setPhase(5);
        };

        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-[#0d1b2a] to-black text-[#e0e1dd]">
                <h2 className="text-xl tracking-[4px] mb-16 font-serif animate-pulse drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] text-center">{data.q}</h2>
                <div className="flex gap-10 h-64 justify-center items-center">
                    {data.a.map((ans, i) => (
                        <div key={ans.v} onClick={() => handleAnswer(ans.v)} className="writing-vertical text-[22px] tracking-[8px] text-white/60 hover:text-white transition-all active:scale-110 cursor-pointer h-full flex items-center font-serif drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" style={{animation: `floatFish 5s ease-in-out infinite alternate ${i}s`}}>
                            {ans.t}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (phase === 5) {
        const isTyping = displayedLen < currentLine.length;
        const displayedText = currentLine.slice(0, displayedLen);

        // 剧情推进控制
        const handleNext = () => {
            if (isInputStep) return; // 正在输入名字时拦截点击事件
            
            if (isTyping) {
                // 如果正在打字，点击则瞬间展示全部文字
                setDisplayedLen(currentLine.length);
            } else {
                if (storyStep === storyLines.length - 1) {
                    // 最后一步，完成初始化并进入游戏
                    let finalType: ArtifactType = 'power';
                    if (scores.wealth > Math.max(scores.power, scores.nature)) finalType = 'wealth';
                    else if (scores.nature > Math.max(scores.wealth, scores.power)) finalType = 'nature';
                    
                    s.initGame(name.trim() || '无名修士', gender, finalType);
                    onFinishSplash();
                } else {
                    // 进入下一句话
                    setStoryStep(step => step + 1);
                }
            }
        };

        return (
            <div 
                className="w-full h-full flex flex-col items-center justify-center p-8 bg-black text-[#e0e1dd] cursor-pointer" 
                onClick={handleNext}
            >
                <div className="w-full flex flex-col items-center justify-center min-h-[300px]">
                    {!isInputStep ? (
                        <div className="flex flex-col items-center relative w-full">
                            <div className="text-[15px] leading-[2.2] tracking-[1px] text-center whitespace-pre-wrap">
                                {displayedText}
                            </div>
                            {/* 打字完成后显示的闪烁向下指示箭头 */}
                            {!isTyping && (
                                <div className="absolute -bottom-16 animate-bounce text-gray-500">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                    </svg>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center animate-[fadeIn_1s] cursor-default w-full" onClick={e => e.stopPropagation()}>
                            <div className="text-[14px] leading-[2] tracking-[2px] mb-8 text-center text-white/70">
                                (留下你在现世的名字)
                            </div>
                            <input 
                                className="w-[180px] bg-transparent border-b border-gray-600 p-2 text-center text-white text-[16px] mb-8 outline-none focus:border-stone transition-colors placeholder:text-gray-700" 
                                placeholder="输入名字" 
                                value={name} 
                                onInput={e => setName(e.currentTarget.value)} 
                                maxLength={6} 
                            />
                            <button 
                                className="btn border border-gray-700 text-gray-400 hover:text-white hover:border-white tracking-[4px] w-[120px] py-2 bg-transparent transition-all" 
                                onClick={() => { if(name.trim()) setStoryStep(step => step + 1); }}
                            >
                                确认
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return null;
}