import { useGameStore } from '../store.js';

let callbackCounter = 0;
let activeResolver: ((value: any) => void) | null = null;
let currentGeneratedText = "";

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

const MAX_HISTORY_LENGTH = 8; 

const getMemoryKey = (npcId: string) => {
    const slot = useGameStore.getState().activeSlot;
    return `mortal_llm_memory_slot${slot}_${npcId}`;
};

export const getNpcMemory = (npcId: string): ChatMessage[] => {
    const key = getMemoryKey(npcId);
    const data = window.AppNative ? window.AppNative.getString(key, '') : localStorage.getItem(key);
    if (!data) return [];
    try { return JSON.parse(data); } catch (e) { return []; }
};

export const saveNpcMemory = (npcId: string, history: ChatMessage[]) => {
    const key = getMemoryKey(npcId);
    const prunedHistory = history.slice(-MAX_HISTORY_LENGTH);
    const data = JSON.stringify(prunedHistory);
    if (window.AppNative) window.AppNative.setString(key, data);
    else localStorage.setItem(key, data);
};

export const clearNpcMemory = (npcId: string) => {
    const key = getMemoryKey(npcId);
    if (window.AppNative) window.AppNative.setString(key, '');
    else localStorage.removeItem(key);
};

export const chatWithLocalNpc = (
    npcId: string,          
    npcName: string,        
    playerMessage: string,  
    onToken: (char: string) => void
): Promise<string> => {
    return new Promise((resolve) => {
        if (activeResolver) { interruptNpc(); activeResolver(currentGeneratedText); }

        activeResolver = resolve;
        currentGeneratedText = "";

        const history = getNpcMemory(npcId);

        if (!window.AppNative) {
            const mockText = "道友所言极是。但我只是个前端测试幻影。";
            let i = 0;
            const timer = setInterval(() => {
                if (i < mockText.length) {
                    currentGeneratedText += mockText[i];
                    onToken(mockText[i]);
                    i++;
                } else {
                    clearInterval(timer);
                    if (activeResolver === resolve) activeResolver = null;
                    saveNpcMemory(npcId, [...history, { role: 'user', content: playerMessage }, { role: 'assistant', content: currentGeneratedText }]);
                    resolve(currentGeneratedText);
                }
            }, 80);
            return;
        }

        const callbackName = `__LLM_CB_${callbackCounter++}`;

        (window as any)[callbackName] = (char: string, isDone: boolean) => {
            if (isDone) {
                delete (window as any)[callbackName];
                if (activeResolver === resolve) activeResolver = null;
                saveNpcMemory(npcId, [...history, { role: 'user', content: playerMessage }, { role: 'assistant', content: currentGeneratedText }]);
                resolve(currentGeneratedText);
            } else {
                currentGeneratedText += char;
                onToken(char);
            }
        };

        let prompt = `<|im_start|>system\n你是修仙界钱庄的【${npcName}】。性格贪婪、精明，不苟言笑。\n【重要警告】你必须以第一人称（我）进行代入式对话！绝对禁止输出类似“- 为玩家发放xxx”的旁白或系统指令！严禁当复读机！<|im_end|>\n`;
        
        history.forEach(msg => { prompt += `<|im_start|>${msg.role}\n${msg.content}<|im_end|>\n`; });
        prompt += `<|im_start|>user\n${playerMessage}<|im_end|>\n<|im_start|>assistant\n`;

        window.AppNative.invokeLLM(prompt, callbackName);
    });
};

export const interruptNpc = () => {
    if (window.AppNative) window.AppNative.stopLLM();
    if (activeResolver) {
        activeResolver(currentGeneratedText);
        activeResolver = null;
    }
};

// 🌟 新增：天道推演系统（后台无感知处理大模型 JSON）
export const deduceMarketLLM = (): Promise<any> => {
    return new Promise((resolve) => {
        if (activeResolver) { interruptNpc(); activeResolver(currentGeneratedText); }
        
        activeResolver = resolve;
        currentGeneratedText = "";

        if (!window.AppNative) {
            setTimeout(() => {
                if (activeResolver === resolve) activeResolver = null;
                resolve({
                    rumorName: "Mock魔气复苏", rumorDesc: "灵草枯死，坊市动荡",
                    bullItems: ["l_huanxin", "f_shexian"], bearItems: ["f_ninglu"], openBlackMarket: true
                });
            }, 2000);
            return;
        }

        const cbName = `__LLM_CB_${callbackCounter++}`;
        (window as any)[cbName] = (char: string, isDone: boolean) => {
            if (isDone) {
                delete (window as any)[cbName];
                if (activeResolver === resolve) activeResolver = null;
                try {
                    // 强制补全我们在 Prompt 末尾预填充的 {
                    const fullJson = "{" + currentGeneratedText;
                    const match = fullJson.match(/\{[\s\S]*\}/);
                    if (match) resolve(JSON.parse(match[0]));
                    else resolve(null);
                } catch(e) {
                    console.error("【天道解析失败】", currentGeneratedText);
                    resolve(null);
                }
            } else {
                currentGeneratedText += char;
            }
        };

        // 🌟 核心：预填充技术迫使模型输出标准 JSON
        const prompt = `<|im_start|>system\n你是修仙界天道推演引擎。只能输出JSON，严禁包含任何多余文字。\n你要根据修仙界动态，生成一个传闻，并决定哪些灵草暴涨、暴跌，以及是否开启鬼市。\n灵草ID池: ["f_ninglu", "f_qingmu", "f_yinye", "f_shexian", "l_huanxin", "l_zisha", "l_bingxin", "l_chiyuan", "l_longxu", "l_biluo"]\n输出JSON格式:\n{\n  "rumorName": "传闻名称",\n  "rumorDesc": "传闻背景描述",\n  "bullItems": ["id1", "id2"],\n  "bearItems": ["id3", "id4"],\n  "openBlackMarket": true\n}\n<|im_end|>\n<|im_start|>user\n推演下一次坊市异变。<|im_end|>\n<|im_start|>assistant\n{`;

        window.AppNative.invokeLLM(prompt, cbName);
    });
};