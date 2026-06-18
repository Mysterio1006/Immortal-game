import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { useGameStore } from './store.js';
import BootScreen from './components/BootScreen.js';
import MainTabs from './components/MainTabs.js';
import Modals from './components/Modals.js';

interface ToastProps {
    toast: { id: number; msg: string };
}

function ToastItem({ toast }: ToastProps) {
    const removeToast = useGameStore(s => s.removeToast);
    
    useEffect(() => {
        const timer = setTimeout(() => removeToast(toast.id), 2500);
        return () => clearTimeout(timer);
    }, [toast.id, removeToast]);

    return (
        <div 
            className="bg-[#2e251c]/95 text-[#f5eedf] px-5 py-2.5 rounded-lg text-sm font-bold tracking-wide shadow-lg border border-[#7c6853] text-center animate-[toastIn_0.3s_ease-out] pointer-events-none" 
            dangerouslySetInnerHTML={{ __html: toast.msg }} 
        />
    );
}

function ToastContainer() {
    const toasts = useGameStore(s => s.toasts);
    
    if (toasts.length === 0) return null;
    
    return (
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 z-[10000] flex flex-col gap-2 w-[80%] max-w-[300px] pointer-events-none items-center">
            {toasts.map(t => <ToastItem key={t.id} toast={t} />)}
        </div>
    );
}

export default function App() {
    const activeSlot = useGameStore(s => s.activeSlot);
    const playerName = useGameStore(s => s.playerName);
    const [showSplash, setShowSplash] = useState(true);

    const isCreatingCharacter = showSplash || activeSlot === 0 || !playerName;

    return (
        <div className="w-full h-full relative flex flex-col overflow-hidden bg-paper">
            {isCreatingCharacter ? (
                <BootScreen onFinishSplash={() => setShowSplash(false)} />
            ) : (
                <div className="flex flex-col flex-1 min-h-0 w-full relative">
                    <MainTabs />
                    <Modals />
                </div>
            )}
            <ToastContainer />
        </div>
    );
}
