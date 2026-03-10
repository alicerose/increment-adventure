import type { Grade, RandomOpKey, Skill, StatKey } from './types';

export const SAVE_KEY = 'increment-adventure-save-v1';
export const GAME_VERSION = 1;

export const TICK_MS = 100;
export const RENDER_MS = 250;
export const AUTO_SAVE_MS = 10000;

export const ENHANCE_MAX = 99;
export const ENHANCE_FAIL_INCREASE_PER_LEVEL = 0.25;
export const ENHANCE_BASE_COST = 20;

export const GRADES: Grade[] = ['Common', 'Magic', 'Rare', 'Epic', 'Legendary'];
export const GRADE_WEIGHTS = [50, 28, 14, 6, 2];
export const GRADE_OP_COUNT: Record<Grade, number> = {
  Common: 0,
  Magic: 1,
  Rare: 2,
  Epic: 3,
  Legendary: 4,
};

export const SLOT_BASE_STATS: Record<string, Partial<Record<StatKey, number>>> = {
  weapon: { atk: 12 },
  armor: { hp: 120, def: 8 },
  accessory1: { atk: 4, critRate: 0.03 },
  accessory2: { hp: 40, spd: 0.04 },
};

export const GRADE_MULTIPLIER: Record<Grade, number> = {
  Common: 1,
  Magic: 1.12,
  Rare: 1.28,
  Epic: 1.5,
  Legendary: 1.8,
};

export const RANDOM_OP_POOL: Record<RandomOpKey, { min: number; max: number }> = {
  atkPct: { min: 0.03, max: 0.15 },
  hpPct: { min: 0.03, max: 0.15 },
  defPct: { min: 0.03, max: 0.15 },
  spdPct: { min: 0.02, max: 0.12 },
  critRate: { min: 0.01, max: 0.08 },
  critDamage: { min: 0.05, max: 0.35 },
  goldPct: { min: 0.04, max: 0.3 },
  dropRatePct: { min: 0.03, max: 0.2 },
  bossDamagePct: { min: 0.04, max: 0.3 },
  aoeDamagePct: { min: 0.04, max: 0.3 },
};

export const SKILLS: Skill[] = [
  { id: 'normal', name: '通常攻撃', baseCt: 1.0, hits: 1, multiplier: 1.0, target: 'single' },
  { id: 'double', name: '連続攻撃', baseCt: 3.0, hits: 2, multiplier: 0.7, target: 'single' },
  { id: 'aoe', name: '全体攻撃', baseCt: 2.5, hits: 1, multiplier: 0.65, target: 'all' },
];

export const BASE_PLAYER = {
  hp: 180,
  atk: 16,
  def: 6,
  spd: 0,
  critRate: 0.05,
  critDamage: 1.5,
};
