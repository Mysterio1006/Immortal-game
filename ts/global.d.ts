// ts/global.d.ts

declare interface Window {
    AppNative?: {
        // --- 1. 高级文件与目录系统 ---
        saveFile(path: string, content: string): boolean;
        saveBinaryFile(path: string, base64String: string): boolean;
        readFile(path: string): string;
        deleteDir(dirName: string): void;
        
        // --- 2. 防清理 KV 数据持久化存储 ---
        setString(key: string, value: string): void;
        getString(key: string, def: string): string;
        clearStorage(): void;
        
        // --- 3. 硬件及系统交互 ---
        isNetworkConnected(): boolean;
        showToast(msg: string, isLong: boolean): void;
        getDeviceInfo(): string; 
        copyToClipboard(text: string): boolean;
        vibrate(ms: number): void;
        setKeepScreenOn(keep: boolean): void;
        getBatteryLevel(): number; 
        openBrowser(url: string): void;
        openAppSettings(): void;

        // --- 4. 🌟 原生大模型 (LLM) 推理桥接 ---
        /**
         * 唤醒底层大模型进行流式对话
         * @param prompt 包含角色设定的系统提示词和玩家的话
         * @param callbackName 挂载在 window 上的全局函数名，底层每算出一个字就会调它一次
         */
        invokeLLM(prompt: string, callbackName: string): void;
        
        /**
         * 强行打断大模型的思考（释放手机算力）
         */
        stopLLM(): void;
    };
    
    // 调试宏控制台注册
    GameDebug?: {
        addSnippet(name: string, desc: string, fn: () => void): void;
    };
}