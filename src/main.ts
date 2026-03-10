import { AUTO_SAVE_MS, ENHANCE_MAX, RENDER_MS, SKILLS, TICK_MS } from './data';
import { updateBattle } from './combat';
import { calcEnhanceCost, calcEnhanceSuccessRate, deriveStats } from './equipment';
import { loadGame, saveGame } from './save';
import { enhanceEquipped, equipItem, getItemDelta, rebirthEquipped, unequipItem } from './state';
import type { EquipSlot, RandomOp } from './types';
import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('app root not found');

const state = loadGame();
const slots: EquipSlot[] = ['weapon', 'armor', 'accessory1', 'accessory2'];
let saveStatus = '未保存';

const fmtPct = (n: number): string => `${(n * 100).toFixed(1)}%`;
const fmtOps = (ops: RandomOp[]): string => ops.map((o) => `${o.key}:${fmtPct(o.value)}`).join(' / ') || 'OPなし';

const renderGauge = (label: string, value: number, max: number): string => {
  const safeMax = Math.max(1, max);
  const clampedValue = Math.max(0, Math.min(value, safeMax));
  const rate = (clampedValue / safeMax) * 100;
  return `<div class="gauge-wrap"><div class="gauge-label"><span>${label}</span><span>${Math.floor(clampedValue)} / ${Math.floor(safeMax)}</span></div><div class="gauge"><div class="gauge-fill" style="width:${rate.toFixed(2)}%"></div></div></div>`;
};

const render = (): void => {
  const inventoryScrollTop = app.querySelector<HTMLElement>('.inventory')?.scrollTop ?? 0;
  const stats = deriveStats(state.equipment);
  app.innerHTML = `
  <main>
    <h1>Increment Adventure</h1>
    <div class="bar">ゴールド: <b>${state.gold}</b> / セーブ: ${saveStatus}</div>
    <section class="grid">
      <article>
        <h2>プレイヤー</h2>
        ${renderGauge('HP', state.playerHp, stats.hp)}
        <p>ATK ${stats.atk} DEF ${stats.def}</p>
        <p>SPD ${fmtPct(stats.speedRate)} / CRIT ${fmtPct(stats.critRate)} / CRIT DMG x${stats.critDamage.toFixed(2)}</p>
        <p>Gold補正 ${fmtPct(stats.goldRate)} / Drop補正 ${fmtPct(stats.dropRate)}</p>
      </article>
      <article>
        <h2>敵</h2>
        <p>${state.enemy.name}</p>
        ${renderGauge('HP', state.enemy.hp, state.enemy.maxHp)}
        <p>ATK ${state.enemy.atk} DEF ${state.enemy.def}</p>
      </article>
      <article>
        <h2>スキルCT</h2>
        ${state.skillStates
          .map((s) => {
            const baseCt = SKILLS.find((skill) => skill.id === s.id)?.baseCt ?? 1;
            const ratio = 1 - s.remainCt / baseCt;
            const rate = Math.max(0, Math.min(1, ratio));
            return `<div class="skill-ct"><div class="gauge-label"><span>${s.id}</span><span>${s.remainCt.toFixed(2)}s</span></div><div class="gauge gauge-ct"><div class="gauge-fill gauge-fill-ct" style="width:${(rate * 100).toFixed(2)}%"></div></div></div>`;
          })
          .join('')}
      </article>
    </section>

    <section>
      <h2>装備中</h2>
      <div class="equip-grid">
        ${slots
          .map((slot) => {
            const eq = state.equipment[slot];
            if (!eq) return `<div class="card"><h3>${slot}</h3><p>なし</p></div>`;
            return `<div class="card"><h3>${slot}</h3>
              <p>${eq.name} +${eq.enhance} Q${eq.quality}</p>
              <p class="ops">${fmtOps(eq.randomOps)}</p>
              <p>成功率 ${calcEnhanceSuccessRate(eq.enhance).toFixed(2)}% / 費用 ${calcEnhanceCost(eq.enhance)}G</p>
              <button data-act="enhance" data-slot="${slot}">強化</button>
              <button data-act="rebirth" data-slot="${slot}" ${eq.enhance < ENHANCE_MAX ? 'disabled' : ''}>転生</button>
              <button data-act="unequip" data-slot="${slot}">外す</button>
            </div>`;
          })
          .join('')}
      </div>
    </section>

    <section>
      <h2>所持装備</h2>
      <div class="inventory">
      ${state.inventory
        .map((item) => {
          const delta = getItemDelta(state.equipment[item.slot], item);
          return `<div class="item"><p>${item.name} +${item.enhance} Q${item.quality} (${delta})</p><p class="ops">${fmtOps(item.randomOps)}</p>
            <button data-act="equip" data-id="${item.id}">装備</button></div>`;
        })
        .join('')}
      </div>
    </section>

    <section>
      <h2>戦闘ログ</h2>
      <div class="log">${state.logs.slice(0, 40).map((l) => `<p>${l}</p>`).join('')}</div>
    </section>

    <button data-act="save">手動セーブ</button>
  </main>`;
  const inventory = app.querySelector<HTMLElement>('.inventory');
  if (inventory) inventory.scrollTop = inventoryScrollTop;
};

app.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement;
  const act = target.dataset.act;
  if (!act) return;
  if (act === 'equip' && target.dataset.id) equipItem(state, target.dataset.id);
  if (act === 'enhance' && target.dataset.slot) enhanceEquipped(state, target.dataset.slot as EquipSlot);
  if (act === 'rebirth' && target.dataset.slot) rebirthEquipped(state, target.dataset.slot as EquipSlot);
  if (act === 'unequip' && target.dataset.slot) unequipItem(state, target.dataset.slot as EquipSlot);
  if (act === 'save') {
    saveStatus = saveGame(state) ? `手動保存 ${new Date().toLocaleTimeString()}` : '保存失敗';
  }
  render();
});

let prev = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = (now - prev) / 1000;
  prev = now;
  updateBattle(state, dt);
}, TICK_MS);

setInterval(() => {
  render();
}, RENDER_MS);

setInterval(() => {
  const ok = saveGame(state);
  saveStatus = ok ? `自動保存 ${new Date().toLocaleTimeString()}` : '自動保存失敗';
  state.lastSaveAt = Date.now();
}, AUTO_SAVE_MS);

render();
