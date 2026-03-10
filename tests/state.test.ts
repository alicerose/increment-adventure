import { describe, expect, it } from 'vitest';
import { createInitialState, equipItem, unequipItem } from '../src/state';

describe('state equipment operations', () => {
  it('unequip moves equipped item into inventory and clears slot', () => {
    const state = createInitialState();
    const equippedWeapon = state.equipment.weapon;
    expect(equippedWeapon).toBeTruthy();

    unequipItem(state, 'weapon');

    expect(state.equipment.weapon).toBeNull();
    expect(state.inventory[0]?.id).toBe(equippedWeapon?.id);
  });

  it('equip swaps same-slot item with inventory', () => {
    const state = createInitialState();
    const initialWeapon = state.equipment.weapon;
    const accessory = state.inventory.find((item) => item.slot === 'accessory1');
    expect(accessory).toBeTruthy();

    if (!accessory) return;
    equipItem(state, accessory.id);

    expect(state.equipment.accessory1?.id).toBe(accessory.id);
    expect(state.equipment.weapon?.id).toBe(initialWeapon?.id);
  });
});
