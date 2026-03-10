import {
  BASE_PLAYER,
  ENHANCE_BASE_COST,
  ENHANCE_FAIL_INCREASE_PER_LEVEL,
  ENHANCE_MAX,
  GRADE_MULTIPLIER,
  GRADE_OP_COUNT,
  GRADES,
  GRADE_WEIGHTS,
  RANDOM_OP_POOL,
  SLOT_BASE_STATS,
} from './data';
import type { DerivedStats, Equipment, EquipSlot, Grade, RandomOp, RandomOpKey, StatKey } from './types';

const OP_KEYS = Object.keys(RANDOM_OP_POOL) as RandomOpKey[];

export const qualityMultiplier = (quality: number): number => 0.75 + (quality - 1) * (0.5 / 99);

const weightedPick = <T>(items: T[], weights: number[]): T => {
  const sum = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * sum;
  for (let i = 0; i < items.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
};

const randomRange = (min: number, max: number): number => min + Math.random() * (max - min);

const pickOps = (count: number): RandomOp[] => {
  const pool = [...OP_KEYS];
  const ops: RandomOp[] = [];
  for (let i = 0; i < count && pool.length > 0; i += 1) {
    const idx = Math.floor(Math.random() * pool.length);
    const key = pool.splice(idx, 1)[0];
    const range = RANDOM_OP_POOL[key];
    ops.push({ key, value: Number(randomRange(range.min, range.max).toFixed(4)) });
  }
  return ops;
};

export const createEquipment = (slot: EquipSlot): Equipment => {
  const grade = weightedPick<Grade>(GRADES, GRADE_WEIGHTS);
  const quality = Math.floor(Math.random() * 100) + 1;
  const qMul = qualityMultiplier(quality);
  const gMul = GRADE_MULTIPLIER[grade];
  const baseRaw = SLOT_BASE_STATS[slot];
  const baseStats = Object.fromEntries(
    Object.entries(baseRaw).map(([k, v]) => [k, Number((v * qMul * gMul).toFixed(3))]),
  ) as Partial<Record<StatKey, number>>;

  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    slot,
    name: `${grade} ${slot}`,
    grade,
    quality,
    enhance: 0,
    baseStats,
    randomOps: pickOps(GRADE_OP_COUNT[grade]),
  };
};

export const calcEnhanceCost = (enhance: number): number => Math.floor(ENHANCE_BASE_COST * (1 + enhance * 0.35));

export const calcEnhanceSuccessRate = (enhance: number): number =>
  Math.max(0, 100 - enhance * ENHANCE_FAIL_INCREASE_PER_LEVEL);

export const tryEnhance = (equip: Equipment, gold: number): { equip: Equipment; gold: number; success: boolean; message: string } => {
  if (equip.enhance >= ENHANCE_MAX) return { equip, gold, success: false, message: 'これ以上強化できません。' };
  const cost = calcEnhanceCost(equip.enhance);
  if (gold < cost) return { equip, gold, success: false, message: 'ゴールド不足です。' };
  const rate = calcEnhanceSuccessRate(equip.enhance);
  const success = Math.random() * 100 < rate;
  if (!success) return { equip, gold: gold - cost, success, message: `強化失敗 (${rate.toFixed(2)}%)` };
  return {
    equip: { ...equip, enhance: equip.enhance + 1 },
    gold: gold - cost,
    success,
    message: `強化成功 +${equip.enhance + 1}`,
  };
};

export const canRebirth = (equip: Equipment): boolean => equip.enhance >= ENHANCE_MAX;

export const rebirthEquipment = (equip: Equipment): Equipment => {
  const up = Math.floor(Math.random() * 5) + 1;
  return {
    ...equip,
    quality: Math.min(100, equip.quality + up),
    enhance: 1,
  };
};

export const deriveStats = (equipped: Record<EquipSlot, Equipment | null>): DerivedStats => {
  const stats: DerivedStats = {
    hp: BASE_PLAYER.hp,
    atk: BASE_PLAYER.atk,
    def: BASE_PLAYER.def,
    speedRate: BASE_PLAYER.spd,
    critRate: BASE_PLAYER.critRate,
    critDamage: BASE_PLAYER.critDamage,
    goldRate: 0,
    dropRate: 0,
    bossDamageRate: 0,
    aoeDamageRate: 0,
  };

  Object.values(equipped).forEach((eq) => {
    if (!eq) return;
    const enhanceMul = 1 + eq.enhance * 0.03;
    (Object.entries(eq.baseStats) as Array<[StatKey, number]>).forEach(([k, v]) => {
      const scaled = v * enhanceMul;
      if (k === 'spd') stats.speedRate += scaled;
      else if (k === 'critRate') stats.critRate += scaled;
      else if (k === 'critDamage') stats.critDamage += scaled;
      else stats[k] += scaled;
    });
    eq.randomOps.forEach((op) => {
      if (op.key === 'atkPct') stats.atk *= 1 + op.value;
      if (op.key === 'hpPct') stats.hp *= 1 + op.value;
      if (op.key === 'defPct') stats.def *= 1 + op.value;
      if (op.key === 'spdPct') stats.speedRate += op.value;
      if (op.key === 'critRate') stats.critRate += op.value;
      if (op.key === 'critDamage') stats.critDamage += op.value;
      if (op.key === 'goldPct') stats.goldRate += op.value;
      if (op.key === 'dropRatePct') stats.dropRate += op.value;
      if (op.key === 'bossDamagePct') stats.bossDamageRate += op.value;
      if (op.key === 'aoeDamagePct') stats.aoeDamageRate += op.value;
    });
  });

  return {
    ...stats,
    hp: Math.round(stats.hp),
    atk: Number(stats.atk.toFixed(2)),
    def: Number(stats.def.toFixed(2)),
    speedRate: Number(stats.speedRate.toFixed(4)),
    critRate: Math.min(0.95, Number(stats.critRate.toFixed(4))),
    critDamage: Number(stats.critDamage.toFixed(4)),
  };
};
