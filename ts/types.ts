export type Quality = '劣' | '良' | '优' | '佳' | '极';
export type GongfaQuality = '黄' | '玄' | '地' | '天';
export type PlantTier = '凡品' | '灵品' | '极品' | '仙品';
export type ArtifactType = 'wealth' | 'power' | 'nature';
export type Gender = 'male' | 'female';
export type ItemType = 'seed' | 'plant' | 'pill' | 'material' | 'item' | 'gongfa';
export type GongfaType = 'passive_exp' | 'sell_bonus' | 'plant_speed' | 'buy_discount' | 'pill_success' | 'stones_bonus' | 'overflow_stones';
export type TradeDirection = 'buy' | 'sell';
export type FacilityId = 'array' | 'soil' | 'cauldron';

export type ModalType = 'WANDERING_SETUP' | 'WANDERING_RESULT' | 'PLANT' | 'TEMP_BAG' | 'TRADE' | 'ALCHEMY_CRAFT' | 'CONSUME' | 'UNLOCK' | 'WISHLIST' | 'OFFLINE' | 'GACHA_RESULT' | 'BUY_BLUEPRINT' | 'BUY_TOKENS' | 'EXCHANGE_CURRENCY';

export interface PlantDef { id: string; name: string; quality: PlantTier; color: string; baseSeedPrice: number; baseSellPrice: number; growthTime: number; expCap: number; }
export interface PillDef { name: string; cost: number; exp: number; price: number; color: string; baseTime: number; bpPrice: number; matId: string; matCost: number; }
export interface MaterialDef { name: string; price: number; color: string; desc: string; }
export interface ItemDef { name: string; price: number; color: string; desc: string; }
export interface GongfaDef { id: string; name: string; desc: string; baseQuality: GongfaQuality; type: GongfaType; val: number; price: number; }

export type InvCategoryKey = 'seeds' | 'plants' | 'pills' | 'materials' | 'items';
export interface InventoryData { seeds: Record<string, number>; plants: Record<string, number>; pills: Record<string, number>; materials: Record<string, number>; items: Record<string, number>; }

export interface FieldPlot { plantId: string; timeLeft: number; }
export interface TempBagItem { id: string; type: ItemType; quality?: Quality; qty: number; }
export interface MarketEntry { currentMultiplier: number; history: number[]; playerImpact: number; momentum: number; }
export interface MarketEvent { id: string; name: string; desc: string; targets: string[]; effect: number; expireAt: number; }
export interface ExchangeRate { currentRate: number; history: number[]; momentum: number; }
export interface BlackMarketItem { id: string; type: ItemType; quality?: Quality; qty: number; priceStones: number; bought: boolean; }
export interface BlackMarket { active: boolean; expireAt: number; items: BlackMarketItem[]; }

export interface TimeDeposit { id: string; amount: number; currency: 'stones' | 'coins'; daysTotal: number; daysPassed: number; interestRate: number; }
export interface Loan { id: string; principal: number; currency: 'stones' | 'coins'; totalOwed: number; amountPaid: number; daysTotal: number; daysPassed: number; dailyInstallment: number; }
export interface BankState { demandStones: number; demandCoins: number; timeDeposits: TimeDeposit[]; loans: Loan[]; }

export interface GongfaData { level: number; quality: GongfaQuality; fragments: number; }
export interface AlchemyTask { pillId: string; baseQuality: Quality; matId: string; qty: number; timeLeft: number; totalTime: number; }
export interface AlchemyState { level: number; exp: number; activeTask: AlchemyTask | null; }

export interface OrderReq { type: ItemType; id: string; quality?: Quality; qty: number; }
export interface OrderReward { stones?: number; tokens?: number; item?: ItemAdd; }
export interface ItemAdd { id: string; type: ItemType; quality?: Quality; qty: number; }

export interface DailyOrder { id: string; name: string; desc: string; req: OrderReq; reward: OrderReward; uid: string; finished: boolean; }
export interface WeeklyOrder { id: string; name: string; desc: string; req: OrderReq; reward: OrderReward; uid: string; finished?: boolean; }
export interface WanderingOrder { id: string; name: string; desc: string; req: OrderReq; reward: OrderReward; uid: string; timeLimit: number; expireAt: number; }
export interface OrdersState { daily: DailyOrder[]; weeklyChoices: WeeklyOrder[]; activeWeekly: WeeklyOrder | null; wandering: WanderingOrder[]; }

export interface WanderingTask { locId: string; startTime: number; targetHours: number; }
export interface WanderingState { activeTask: WanderingTask | null; exploration: Record<string, number>; }
export interface GachaState { totalDraws: number; wishlist: string | null; boughtThisMonth: number; lastResetMonth: number; }
export interface CheckInState { lastMonth: string; checkedDays: number; lastDay: string; }

export interface TaskState { dailyDate: string; weeklyDate: string; dailyActivity: number; weeklyActivity: number; dailyClaimed: number[]; weeklyClaimed: number[]; dailyTaskClaimed: string[]; weeklyTaskClaimed: string[]; objClaimed: string[]; }

export interface DailyStats { login: number; harvested: number; crafted: number; marketBuy: number; marketSell: number; gacha: number; orders: number; wandering: number; }
export interface WeeklyStats { harvested: number; crafted: number; stonesSpent: number; gacha: number; activity: number; marketBuy: number; marketSell: number; orders: number; wandering: number; }
export interface StatsState { daily: DailyStats; weekly: WeeklyStats; total: Record<string, number>; }

export interface Facilities { array: number; soil: number; cauldron: number; }

export type ModalDataMap = {
    WANDERING_SETUP: { locId: string; hours: number }; WANDERING_RESULT: { locName: string; hours: number; progressGain: number; drops: Record<string, number>; overflow: boolean }; PLANT: { indices: number[] | 'ALL' }; TEMP_BAG: undefined; TRADE: { type: string; itemType: ItemType; id: string; quality?: Quality; price?: number }; ALCHEMY_CRAFT: { pillId: string }; CONSUME: undefined; UNLOCK: undefined; WISHLIST: undefined; OFFLINE: OfflineReport; GACHA_RESULT: { def: GongfaDef; isNew: boolean; fragments: number }[]; BUY_BLUEPRINT: { pillId: string }; BUY_TOKENS: undefined; EXCHANGE_CURRENCY: { type: 'buy' | 'sell' };
};
export interface UIState { modal: ModalType | null; modalData: ModalDataMap[keyof ModalDataMap] | null; }

export interface OfflineReport { sec: number; exp: number; stones: number; harvested: number; }
export type SaveSlot = Omit<GameState, 'activeSlot' | 'slots' | 'toasts'>;
export interface Toast { id: number; msg: string; }

export interface GameState {
    activeSlot: number; slots: Record<number, SaveSlot>; lastSaveTime: number; timeSecs: number; playerName: string; gender: Gender; artifact: ArtifactType | null; 
    playerLevel: number; playerExp: number;
    spiritStones: number; copperCoins: number; tokens: number; 
    rootLevel: number; rootQuality: number; passiveExp: number; realm: number; level: number; exp: number; maxFields: number; fields: Array<FieldPlot | null>; bagSize: number; tempBagUnlocked: boolean; tempBag: TempBagItem[]; blueprints: string[];
    inventory: InventoryData; plantExp: Record<string, number>; 
    market: Record<string, MarketEntry>; exchange: ExchangeRate; blackMarket: BlackMarket; marketEvent: MarketEvent | null; gongfa: Record<string, GongfaData>; facilities: Facilities; alchemy: AlchemyState; orders: OrdersState; wandering: WanderingState; gacha: GachaState; checkIn: CheckInState; tasks: TaskState; stats: StatsState; ui: UIState; offlineReport: OfflineReport | null; toasts: Toast[];
    bank: BankState; 
    
    // 🌟 系统级动作
    divineMarket: () => Promise<void>; 
}