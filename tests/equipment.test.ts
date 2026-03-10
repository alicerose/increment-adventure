import { describe, expect, it, vi } from 'vitest';
import { createEquipment, qualityMultiplier, rebirthEquipment, tryEnhance } from '../src/equipment';

describe('equipment generation', () => {
  it('grade controls random op count', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const eq = createEquipment('weapon');
    expect(eq.grade).toBe('Legendary');
    expect(eq.randomOps).toHaveLength(4);
    vi.restoreAllMocks();
  });

  it('quality multiplier in expected range', () => {
    expect(qualityMultiplier(1)).toBeCloseTo(0.75);
    expect(qualityMultiplier(50)).toBeCloseTo(0.9975, 3);
    expect(qualityMultiplier(100)).toBeCloseTo(1.25);
  });

  it('enhance failure does not mutate equipment', () => {
    const eq = createEquipment('weapon');
    eq.enhance = 90;
    vi.spyOn(Math, 'random').mockReturnValue(0.9999);
    const res = tryEnhance(eq, 999999);
    expect(res.success).toBe(false);
    expect(res.equip.enhance).toBe(90);
    vi.restoreAllMocks();
  });

  it('rebirth keeps grade and ops', () => {
    const eq = createEquipment('armor');
    eq.enhance = 99;
    const ops = eq.randomOps;
    const grade = eq.grade;
    const reborn = rebirthEquipment(eq);
    expect(reborn.grade).toBe(grade);
    expect(reborn.randomOps).toEqual(ops);
    expect(reborn.enhance).toBe(1);
    expect(reborn.quality).toBeGreaterThanOrEqual(eq.quality);
  });
});
