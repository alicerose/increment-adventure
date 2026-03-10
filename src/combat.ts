import { SKILLS } from './data';
import { createEquipment, deriveStats } from './equipment';
import type { Enemy, GameState, SkillState } from './types';

const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

export const createEnemy = (elapsedSec: number): Enemy => {
  const level = Math.max(1, Math.floor(elapsedSec / 25) + 1);
  const hp = Math.floor(65 + level * 18 + Math.random() * (25 + level * 3));
  return {
    name: `Enemy Lv.${level}`,
    level,
    maxHp: hp,
    hp,
    atk: Math.floor(8 + level * 2.5),
    def: Math.floor(2 + level * 1.6),
    goldReward: Math.floor(12 + level * 4),
    dropRate: clamp(0.2 + level * 0.002, 0.2, 0.55),
  };
};

const calcHitDamage = (atk: number, def: number, multiplier: number, critRate: number, critDamage: number): number => {
  const base = atk * multiplier;
  const reduced = base * (100 / (100 + def * 3));
  const crit = Math.random() < critRate;
  return Math.max(1, Math.floor(reduced * (crit ? critDamage : 1)));
};

const createSkillStates = (): SkillState[] => SKILLS.map((s) => ({ id: s.id, remainCt: 0 }));

export const createInitialSkills = (): SkillState[] => createSkillStates();

export const updateBattle = (state: GameState, dtSec: number): void => {
  if (Date.now() < state.deadUntil) return;

  const stats = deriveStats(state.equipment);

  state.skillStates.forEach((s) => {
    s.remainCt = Math.max(0, s.remainCt - dtSec * (1 + stats.speedRate));
    if (s.remainCt > 0) return;
    const skill = SKILLS.find((v) => v.id === s.id);
    if (!skill) return;
    for (let i = 0; i < skill.hits; i += 1) {
      const extra = skill.target === 'all' ? 1 + stats.aoeDamageRate : 1;
      const dmg = calcHitDamage(stats.atk, state.enemy.def, skill.multiplier * extra, stats.critRate, stats.critDamage);
      state.enemy.hp -= dmg;
      state.logs.unshift(`${skill.name}で${dmg}ダメージ`);
      if (state.enemy.hp <= 0) {
        break;
      }
    }
    s.remainCt = skill.baseCt;
  });

  state.elapsedSec += dtSec;
  state.enemyAttackRemain -= dtSec * (1 + stats.speedRate * 0.2);
  if (state.enemyAttackRemain <= 0) {
    state.enemyAttackRemain = 1.5;
    const enemyDmg = calcHitDamage(state.enemy.atk, stats.def, 1, 0.02, 1.4);
    state.playerHp -= enemyDmg;
    state.logs.unshift(`被弾 ${enemyDmg}`);
  }

  if (state.enemy.hp <= 0) {
    const gained = Math.floor(state.enemy.goldReward * (1 + stats.goldRate));
    state.gold += gained;
    state.logs.unshift(`${state.enemy.name}撃破 +${gained}G`);
    if (Math.random() < state.enemy.dropRate * (1 + stats.dropRate)) {
      const slots = ['weapon', 'armor', 'accessory1', 'accessory2'] as const;
      const drop = createEquipment(slots[Math.floor(Math.random() * slots.length)]);
      state.inventory.unshift(drop);
      state.logs.unshift(`装備ドロップ: ${drop.name} Q${drop.quality}`);
    }
    state.enemy = createEnemy(state.elapsedSec);
  }

  if (state.playerHp <= 0) {
    state.logs.unshift('戦闘不能… 3秒で復帰');
    state.deadUntil = Date.now() + 3000;
    state.playerHp = Math.floor(stats.hp * 0.5);
  }

  state.logs = state.logs.slice(0, 120);
};
