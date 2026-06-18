import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { GameState, Quality, ItemType, AlchemyRates } from './types.js';
import { initialGameData } from './store/initial.js';
import { createSystemSlice } from './store/slices/systemSlice.js';
import { createCultivationSlice } from './store/slices/cultivationSlice.js';
import { createInventorySlice } from './store/slices/inventorySlice.js';
import { createMarketSlice } from './store/slices/marketSlice.js';
import { createWorldSlice } from './store/slices/worldSlice.js';

import { rollQuality, getItemCount, getTotalPassive } from './engine/inventory.js';
import { getAlchemyRates } from './engine/alchemy.js';
import { getTradePrice } from './engine/market.js';

export const helpers = {
    rollQuality,
    getAlchemyRates: (pillId: string, plantQuality: Quality, usedMatId: string): AlchemyRates => getAlchemyRates(useGameStore.getState(), pillId, plantQuality, usedMatId),
    getTradePrice: (type: 'buy' | 'sell', itemType: ItemType, id: string, quality: Quality = '良'): number => getTradePrice(useGameStore.getState(), type, itemType, id, quality),
    getTotalPassive: (): number => getTotalPassive(useGameStore.getState()),
    getItemCount: (type: ItemType, id: string, quality?: string): number => getItemCount(useGameStore.getState().inventory, type, id, quality),
};

export const useGameStore = create<GameState & Record<string, any>>()(
    persist(
        (set, get) => ({
            ...initialGameData,
            ...createSystemSlice(set, get),
            ...createCultivationSlice(set, get),
            ...createInventorySlice(set, get),
            ...createMarketSlice(set, get),
            ...createWorldSlice(set, get),
        }),
        {
            name: 'mortal_save_data_v6',
            storage: createJSONStorage(() => ({
                getItem: (k: string) => window.AppNative ? window.AppNative.getString(k, '') || null : localStorage.getItem(k),
                setItem: (k: string, v: string) => window.AppNative ? window.AppNative.setString(k, v) : localStorage.setItem(k, v),
                removeItem: (k: string) => window.AppNative ? window.AppNative.setString(k, '') : localStorage.removeItem(k),
            })),
            merge: (persistedState: any, currentState: GameState) => {
                const merged = { ...currentState, ...persistedState };
                if (merged.marketEvent === undefined) merged.marketEvent = null;
                if (!merged.checkIn) merged.checkIn = { lastMonth: '', checkedDays: 0, lastDay: '' };
                if ((merged.checkIn as any).lastDay === undefined) (merged.checkIn as any).lastDay = '';
                if (!merged.blueprints) merged.blueprints = ['f_ninglu'];
                
                if (merged.copperCoins === undefined) merged.copperCoins = 5000;
                if (!merged.exchange) merged.exchange = { currentRate: 100, history: new Array(30).fill(100), momentum: 0 };
                if (!merged.blackMarket) merged.blackMarket = { active: false, expireAt: 0, items: [] };

                if (!merged.plantExp) merged.plantExp = {};
                if (merged.playerLevel === undefined) { merged.playerLevel = 1; merged.playerExp = 0; }
                
                // 🌟 数据补丁：兼容并赋能独立的钱庄面板体系
                if (!merged.bank) merged.bank = { demandStones: 0, demandCoins: 0, timeDeposits: [], loans: [] };

                return merged as GameState;
            },
            onRehydrateStorage: () => (state) => {
                if (state && state.lastSaveTime && state.activeSlot > 0) {
                    const dtSec = Math.floor((Date.now() - state.lastSaveTime) / 1000);
                    if (dtSec > 60) state.tickEngine(dtSec, true);
                }
            },
        }
    )
);