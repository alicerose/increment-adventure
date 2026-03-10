import { GAME_VERSION } from './data';
import { createEnemy, createInitialSkills } from './combat';
import { createEquipment, deriveStats, rebirthEquipment, tryEnhance, canRebirth } from './equipment';
import type { Equipment, EquipSlot, GameState } from './types';

export const createInitialState = (): GameState => {
  const weapon = createEquipment('weapon');
  const armor = createEquipment('armor');
  const enemy = createEnemy(0);
  const state: GameState = {
    version: GAME_VERSION,
    gold: 100,
    playerHp: 180,
    deadUntil: 0,
    elapsedSec: 0,
    enemyAttackRemain: 1.5,
    enemy,
    inventory: [createEquipment('accessory1'), createEquipment('accessory2')],
    equipment: {
      weapon,
      armor,
      accessory1: null,
      accessory2: null,
    },
    logs: ['ゲーム開始'],
    skillStates: createInitialSkills(),
    lastSaveAt: Date.now(),
  };
  state.playerHp = deriveStats(state.equipment).hp;
  return state;
};

export const sanitizeState = (state: GameState): GameState => {
  const base = createInitialState();
  return {
    ...base,
    ...state,
    equipment: {
      ...base.equipment,
      ...state.equipment,
    },
    inventory: Array.isArray(state.inventory) ? state.inventory : [],
    logs: Array.isArray(state.logs) ? state.logs.slice(0, 120) : base.logs,
  };
};

export const equipItem = (state: GameState, id: string): void => {
  const idx = state.inventory.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const item = state.inventory[idx];
  state.inventory.splice(idx, 1);
  const prev = state.equipment[item.slot as EquipSlot];
  if (prev) state.inventory.unshift(prev);
  state.equipment[item.slot as EquipSlot] = item;
  const stats = deriveStats(state.equipment);
  state.playerHp = Math.min(state.playerHp, stats.hp);
  state.logs.unshift(`装備変更: ${item.slot} <- ${item.name}`);
};


export const unequipItem = (state: GameState, slot: EquipSlot): void => {
  const eq = state.equipment[slot];
  if (!eq) return;
  state.inventory.unshift(eq);
  state.equipment[slot] = null;
  const stats = deriveStats(state.equipment);
  state.playerHp = Math.min(state.playerHp, stats.hp);
  state.logs.unshift(`装備解除: ${slot} -> ${eq.name}`);
};

export const enhanceEquipped = (state: GameState, slot: EquipSlot): void => {
  const eq = state.equipment[slot];
  if (!eq) return;
  const result = tryEnhance(eq, state.gold);
  state.gold = result.gold;
  state.equipment[slot] = result.equip;
  state.logs.unshift(`${slot} ${result.message}`);
};

export const rebirthEquipped = (state: GameState, slot: EquipSlot): void => {
  const eq = state.equipment[slot];
  if (!eq || !canRebirth(eq)) return;
  state.equipment[slot] = rebirthEquipment(eq);
  state.logs.unshift(`${slot}を転生。品質が向上しました。`);
};

export const getItemDelta = (current: Equipment | null, candidate: Equipment): string => {
  const currentAtk = current?.baseStats.atk ?? 0;
  const candAtk = candidate.baseStats.atk ?? 0;
  const diff = candAtk - currentAtk;
  return diff >= 0 ? `ATK +${diff.toFixed(1)}` : `ATK ${diff.toFixed(1)}`;
};
