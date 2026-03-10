export type StatKey = 'hp' | 'atk' | 'def' | 'spd' | 'critRate' | 'critDamage';

export type EquipSlot = 'weapon' | 'armor' | 'accessory1' | 'accessory2';

export type Grade = 'Common' | 'Magic' | 'Rare' | 'Epic' | 'Legendary';

export type RandomOpKey =
  | 'atkPct'
  | 'hpPct'
  | 'defPct'
  | 'spdPct'
  | 'critRate'
  | 'critDamage'
  | 'goldPct'
  | 'dropRatePct'
  | 'bossDamagePct'
  | 'aoeDamagePct';

export interface RandomOp {
  key: RandomOpKey;
  value: number;
}

export interface Equipment {
  id: string;
  slot: EquipSlot;
  name: string;
  grade: Grade;
  quality: number;
  enhance: number;
  baseStats: Partial<Record<StatKey, number>>;
  randomOps: RandomOp[];
}

export interface DerivedStats {
  hp: number;
  atk: number;
  def: number;
  speedRate: number;
  critRate: number;
  critDamage: number;
  goldRate: number;
  dropRate: number;
  bossDamageRate: number;
  aoeDamageRate: number;
}

export interface Unit {
  name: string;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
}

export interface Enemy extends Unit {
  level: number;
  goldReward: number;
  dropRate: number;
}

export interface Skill {
  id: string;
  name: string;
  baseCt: number;
  hits: number;
  multiplier: number;
  target: 'single' | 'all';
}

export interface SkillState {
  id: string;
  remainCt: number;
}

export interface GameState {
  version: number;
  gold: number;
  playerHp: number;
  deadUntil: number;
  elapsedSec: number;
  enemyAttackRemain: number;
  enemy: Enemy;
  inventory: Equipment[];
  equipment: Record<EquipSlot, Equipment | null>;
  logs: string[];
  skillStates: SkillState[];
  lastSaveAt: number;
}
