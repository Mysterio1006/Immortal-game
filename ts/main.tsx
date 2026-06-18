// ts/main.tsx

import { h, render, Component } from 'preact';
import App from './App.js';
import { useGameStore } from './store.js';

// 👉 新增：引入我们的物理合成声音引擎
import { playClickSound, startZenBGM } from './engine/audio.js';

class ErrorBoundary extends Component {
    state = { hasError: false, error: null, errorInfo: null };

    componentDidCatch(error: any, errorInfo: any) {
        console.error("【UI渲染崩溃】:", error, errorInfo);
        window.__GAME_CRASHED__ = true;
        this.setState({ hasError: true, error, errorInfo });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center w-full h-full p-6 bg-paper text-[#3e332a] z-[99999] absolute inset-0">
                    <div className="bg-card border border-danger p-5 rounded-xl shadow-lg w-full max-w-[340px]">
                        <h2 className="text-lg font-bold text-danger mb-3 border-b border-danger/30 pb-2">
                            系统运转异常 (渲染崩溃)
                        </h2>
                        <p className="text-sm font-bold mb-2 text-stone">{this.state.error?.toString()}</p>
                        <pre className="text-[10px] text-gray-500 overflow-auto max-h-[200px] bg-black/5 p-2 rounded whitespace-pre-wrap">
                            {this.state.errorInfo?.componentStack || 'No stack trace available'}
                        </pre>
                        <button 
                            className="btn bg-danger text-white font-bold mt-5 w-full py-3" 
                            onClick={() => window.location.reload()}
                        >
                            重新凝聚神识 (刷新)
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

const rootElement = document.getElementById('app');
if (rootElement) {
    render(
        <ErrorBoundary>
            <App />
        </ErrorBoundary>, 
        rootElement
    );
}

// 🌟 新增：全局交互与音频劫持系统
// 🌟 修复：将 pointerdown 改为 pointerup，规避安卓底层媒体拦截
document.addEventListener('pointerup', (e) => {
    // 1. 唤醒并持续播放背景 BGM
    startZenBGM();

    // 2. 智能探测点击目标是否是需要发声的交互控件
    const target = e.target as HTMLElement;
    const isClickable = target.closest('button') || target.closest('.btn') || target.closest('.nav-tab') || target.closest('.list-item');
    
    if (isClickable) {
        playClickSound();
    }
});

let lastTime = performance.now();
let accumulator = 0;

function loop(time: number) {
    if (window.__GAME_CRASHED__) return;

    const dt = time - lastTime;
    lastTime = time;
    accumulator += dt;

    // 🌟 修复：对底层 TickEngine 进行异常捕捉，防止某一帧错误导致 Loop 直接卡死
    try {
        if (accumulator >= 3000000) {
            const sec = Math.floor(accumulator / 1000);
            useGameStore.getState().tickEngine(sec, true);
            accumulator -= sec * 1000;
        } else if (accumulator >= 1000) {
            useGameStore.getState().tickEngine(1);
            accumulator -= 1000;
        }
    } catch (err: any) {
        console.error("【Tick Engine 崩溃】:", err);
        window.__GAME_CRASHED__ = true;
        const app = document.getElementById('app');
        if (app) {
            app.style.padding = '20px';
            app.innerHTML = '<div style="background:#fffbf0; border:1px solid #8b2b2b; padding:15px; border-radius:10px; color:#3e332a; position:absolute; z-index:99999; width:calc(100% - 40px); left:20px; top:20px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);"><h3 style="color:#8b2b2b; margin-top:0;">底层心跳受创 (引擎错误)</h3><p style="font-size:12px; font-weight:bold; overflow-wrap:break-word;">' + (err.message || err.toString()) + '</p><button style="width:100%; padding:10px; background:#8b2b2b; color:#fff; border-radius:5px; margin-top:10px; font-weight:bold; cursor:pointer;" onclick="location.reload()">重新凝聚神识 (刷新)</button></div>';
        }
    }
    
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (window.GameDebug) {
    window.GameDebug.addSnippet('赐福：天降灵石', '立刻获得 10000 灵石', () => {
        useGameStore.setState(s => ({ spiritStones: s.spiritStones + 10000 }));
        window.AppNative?.showToast('天道赐福', false);
    });
    
    window.GameDebug.addSnippet('清空数据', '抹除本设备的全部存档记录', () => {
        if (window.AppNative) {
            window.AppNative.setString('mortal_save_data_v6', '');
        } else {
            localStorage.removeItem('mortal_save_data_v6');
        }
        location.reload();
    });
}