import { GameState } from '../types.js';

export const initialGameData: GameState = {
    activeSlot: 0, slots: {}, lastSaveTime: 0, timeSecs: 0, playerName: '', gender: 'male', artifact: null, 
    playerLevel: 1, playerExp: 0, 
    spiritStones: 200, copperCoins: 5000, tokens: 0, 
    rootLevel: 0, rootQuality: 0, passiveExp: 0, realm: 0, level: 1, exp: 0, maxFields: 4, fields: new Array(64).fill(null), bagSize: 80, tempBagUnlocked: false, tempBag: [], blueprints: ['f_ninglu'],
    inventory: { seeds: {}, plants: {}, pills: {}, materials: {}, items: {} }, 
    plantExp: {}, 
    market: {}, exchange: { currentRate: 100, history: new Array(30).fill(100), momentum: 0 }, blackMarket: { active: false, expireAt: 0, items: [] }, marketEvent: null, gongfa: {}, facilities: { array: 0, soil: 0, cauldron: 0 }, alchemy: { level: 1, exp: 0, activeTask: null }, orders: { daily: [], weeklyChoices: [], activeWeekly: null, wandering: [] }, wandering: { activeTask: null, exploration: {} }, gacha: { totalDraws: 0, wishlist: null, boughtThisMonth: 0, lastResetMonth: 0 }, checkIn: { lastMonth: '', checkedDays: 0, lastDay: '' },
    tasks: { dailyDate: '', weeklyDate: '', dailyActivity: 0, weeklyActivity: 0, dailyClaimed: [], weeklyClaimed: [], dailyTaskClaimed: [], weeklyTaskClaimed: [], objClaimed: [] },
    stats: { daily: { login: 0, harvested: 0, crafted: 0, marketBuy: 0, gacha: 0 }, weekly: { harvested: 0, crafted: 0, stonesSpent: 0, gacha: 0, activity: 0 }, total: {} }, ui: { modal: null, modalData: null }, offlineReport: null, toasts: [],
    bank: { demandStones: 0, demandCoins: 0, timeDeposits: [], loans: [] } // 🌟 钱庄账户归零初始化
};