// ts/engine/audio.ts

let bgmAudio: HTMLAudioElement | null = null;
let clickAudio: HTMLAudioElement | null = null;
let isBgmPlaying = false;

function initBGM() {
    if (bgmAudio) return;
    
    bgmAudio = new Audio('./assets/audio/background.mp3');
    bgmAudio.loop = true;
    bgmAudio.volume = 0.6; // 默认音量控制在 60%
    
    // 🌟 核心修复 1：移动端 WebView 必须显式调用 load()，强制拉取 HTTP 206 缓冲流
    bgmAudio.load();
    
    // 处理生命周期：切后台/息屏自动暂停，切回前台自动恢复
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (isBgmPlaying && bgmAudio) {
                bgmAudio.pause();
            }
        } else {
            if (isBgmPlaying && bgmAudio) {
                bgmAudio.play().catch(() => {});
            }
        }
    });
}

function initClickSound() {
    if (clickAudio) return;
    clickAudio = new Audio('./assets/audio/click.mp3'); 
    clickAudio.volume = 0.8;
    clickAudio.load();
}

export const playClickSound = () => {
    if (!clickAudio) initClickSound();
    if (!clickAudio) return;
    
    // 允许快速连续点击
    clickAudio.currentTime = 0;
    const p = clickAudio.play();
    if (p !== undefined) {
        p.catch(() => {}); // 忽略找不到文件的报错，防刷屏
    }
};

export const startZenBGM = () => {
    if (!bgmAudio) initBGM();
    if (isBgmPlaying || !bgmAudio) return;
    
    const p = bgmAudio.play();
    if (p !== undefined) {
        p.then(() => {
            isBgmPlaying = true;
        }).catch(e => {
            console.warn("【音频拦截】等待真实的触屏动作解锁 BGM...", e);
        });
    }
};

export const stopZenBGM = () => {
    isBgmPlaying = false;
    if (bgmAudio) {
        bgmAudio.pause();
    }
};

// 🌟 核心修复 2：独立静默解锁机制
// 只要玩家手指接触屏幕（系统绝对信任的触屏事件），就强制解除音频锁定
const unlockAudio = () => {
    if (!isBgmPlaying) {
        startZenBGM();
    }
};

document.addEventListener('click', unlockAudio, { capture: true });
document.addEventListener('touchstart', unlockAudio, { capture: true });