import { GameState } from '../../types.js';
import { initialGameData } from '../initial.js';
import { createToast } from '../utils.js';
import { processTick } from '../../engine/tick.js';
import { PLANT_DEFS, GONGFA_DEFS } from '../../config.js';

export const createSystemSlice = (set: any, get: any) => ({
    set: (partial: any) => set(partial),
    addToast: (msg: string) => set((s: GameState) => createToast(s, msg)),
    removeToast: (id: number) => set((s: GameState) => ({ toasts: (s.toasts || []).filter(t => t.id !== id) })),
    openModal: (type: string, data: any) => set({ ui: { modal: type, modalData: data } }),
    closeModal: () => set({ ui: { modal: null, modalData: null } }),

    selectSlot: (slot: number) => set((s: GameState) => {
        if (s.activeSlot === slot) return {};
        const newSlots = { ...s.slots };
        if (s.activeSlot > 0 && s.playerName) {
            const snap = { ...s } as any; delete snap.slots; delete snap.activeSlot; delete snap.toasts;
            newSlots[s.activeSlot] = snap;
        }
        const nextData = newSlots[slot];
        if (nextData) { return { ...nextData, activeSlot: slot, slots: newSlots, toasts: [] }; }

        const fresh: any = JSON.parse(JSON.stringify(initialGameData));
        PLANT_DEFS.forEach(p => { fresh.market[p.id] = { currentMultiplier: 1, history: new Array(30).fill(1), playerImpact: 0 }; });
        GONGFA_DEFS.forEach(g => { fresh.gongfa[g.id] = { level: 0, quality: g.baseQuality, fragments: 0 }; fresh.market[g.id] = { currentMultiplier: 1, history: new Array(30).fill(1), playerImpact: 0 }; });
        return { ...fresh, activeSlot: slot, slots: newSlots, lastSaveTime: Date.now(), toasts: [] };
    }),

    deleteSlot: (slot: number) => set((s: GameState) => {
        const newSlots = { ...s.slots }; delete newSlots[slot];
        if (s.activeSlot === slot) return { activeSlot: 0, playerName: '', slots: newSlots };
        return { slots: newSlots };
    }),

    saveGame: () => set((s: GameState) => {
        if (s.activeSlot > 0 && s.playerName) {
            const snap = { ...s } as any; delete snap.slots; delete snap.activeSlot; delete snap.toasts;
            return { slots: { ...s.slots, [s.activeSlot]: snap } };
        }
        return {};
    }),

    initGame: (name: string, gender: string, artifact: string) => set({ playerName: name, gender, artifact, lastSaveTime: Date.now() }),

    tickEngine: (dt: number, isOffline = false) => set((s: GameState) => {
        if (s.activeSlot === 0 || !s.playerName) return {};
        const { updates, newToasts } = processTick(s, dt, isOffline);
        if (newToasts.length > 0) {
            const appended = newToasts.map(msg => {
                const { toasts } = createToast(s, msg);
                return toasts[toasts.length - 1];
            });
            updates.toasts = s.toasts ? [...s.toasts, ...appended] : appended;
        }
        return updates;
    })
});