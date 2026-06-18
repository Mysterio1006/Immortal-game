import { GameState, Toast } from '../types.js';

export let toastIdCounter = 0;

export const createToast = (s: GameState, msg: string): { toasts: Toast[] } => {
    toastIdCounter++;
    return { toasts: [...(s.toasts || []), { id: toastIdCounter, msg }] };
};

// 🌟 新增：角色经验添加与自动升级计算器（最大经验值为 级别 * 100）
export const addPlayerExp = (currentLevel: number, currentExp: number, expToAdd: number) => {
    let exp = currentExp + expToAdd;
    let level = currentLevel;
    let maxExp = level * 100;
    while (exp >= maxExp) {
        exp -= maxExp;
        level++;
        maxExp = level * 100;
    }
    return { playerLevel: level, playerExp: exp };
};