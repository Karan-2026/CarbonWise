import { describe, it, expect } from 'vitest';

// Establish environment-agnostic mock interfaces for localStorage and window safely before initializing modules
if (typeof global !== 'undefined' && !('localStorage' in global)) {
  const store: Record<string, string> = {};
  (global as any).localStorage = {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const k in store) delete store[k]; },
    length: 0,
    key: () => null,
  };
}
if (typeof global !== 'undefined' && !('window' in global)) {
  (global as any).window = {
    location: { reload: () => {} }
  };
}

import { calculateFootprint, calculateCarbonScore, getCarbonGrade } from '../utils/footprintCalc';
import { SecureStorage } from '../utils/storage';

describe('Carbon Footprint Calculator Unit Tests', () => {
  it('correctly calculates average standard baseline parameters', () => {
    const inputs = {
      carDistance: 100, // 100 miles * 52 weeks = 5200 miles
      carType: 'active' as const, // factor 0.404 -> 2100.8 kg CO2e
      publicTransitDistance: 50, // 50 * 52 * 0.14 = 364
      flightsPerYear: 2, // 2 * 350 = 700
      electricityBill: 100, // USD per month -> $1200 / 0.16 * 0.380 = 2850
      heatingFuel: 'none' as const,
      heatingBill: 0,
      renewableEnergyPercentage: 0,
      dietType: 'balanced' as const, // 1900
      localFoodPercentage: 0,
      foodWasteLevel: 'medium' as const, // 50
      clothingPurchases: 2, // 2 * 12 * 14.2 = 340.8
      electronicsPurchases: 1, // 1 * 85 = 85
      otherGoodsSpent: 100, // 100 * 12 * 0.12 = 144
      recyclingHabits: 'none' as const, // waste baseline = 460
      composting: false
    };

    const result = calculateFootprint(inputs);

    // Verify transportation sector
    const expectedCar = 100 * 52 * 0.404;
    const expectedTransit = 50 * 52 * 0.140;
    const expectedFlight = 2 * 350;
    expect(result.transportation).toBeCloseTo(expectedCar + expectedTransit + expectedFlight, 1);

    // Verify electricity
    const expectedElectric = (100 * 12 / 0.16) * 0.380;
    expect(result.electricity).toBeCloseTo(expectedElectric, 1);

    // Verify overall total is a positive number
    expect(result.total).toBeGreaterThan(5000);
  });

  it('correctly incorporates renewable energy discounts', () => {
    const inputsWithRenewables = {
      carDistance: 0,
      carType: 'none' as const,
      publicTransitDistance: 0,
      flightsPerYear: 0,
      electricityBill: 100,
      heatingFuel: 'none' as const,
      heatingBill: 0,
      renewableEnergyPercentage: 100, // 100% renewable power offset
      dietType: 'vegan' as const,
      localFoodPercentage: 100,
      foodWasteLevel: 'low' as const,
      clothingPurchases: 0,
      electronicsPurchases: 0,
      otherGoodsSpent: 0,
      recyclingHabits: 'full' as const,
      composting: true
    };

    const result = calculateFootprint(inputsWithRenewables);

    // Since green energy is 100%, electricity emissions must be 0
    expect(result.electricity).toBe(0);

    // Recycling full decreases waste footprint
    expect(result.waste).toBe(260); // 460 - 140 (recycling) - 60 (composting) = 260
  });

  it('correctly maps various carbon sums to credit range scores', () => {
    // 2000 kg and below yields score 100
    expect(calculateCarbonScore(1500)).toBe(100);
    expect(calculateCarbonScore(2000)).toBe(100);

    // Extreme high value (22000 kg and above) yields score 10
    expect(calculateCarbonScore(23000)).toBe(10);
    expect(calculateCarbonScore(22000)).toBe(10);

    // Intermediate scale: 12000 kg (midway between 2000 and 22000)
    const score = calculateCarbonScore(12000);
    expect(score).toBeGreaterThan(10);
    expect(score).toBeLessThan(100);
    expect(score).toBe(55); // (100 - (10000/20000 * 90)) = 55
  });

  it('properly structures carbon credit letter grades', () => {
    expect(getCarbonGrade(95).grade).toBe('A+');
    expect(getCarbonGrade(80).grade).toBe('B');
    expect(getCarbonGrade(60).grade).toBe('C');
    expect(getCarbonGrade(45).grade).toBe('D');
    expect(getCarbonGrade(15).grade).toBe('F');
  });
});

describe('SecureStorage XSS Sanitization Unit Tests', () => {
  it('correctly escapes HTML script vectors from persistent messages', () => {
    const maliciousPayload = '<script>alert(1)</script><em>Hello</em>';
    const cleaned = SecureStorage.safeString(maliciousPayload);
    expect(cleaned).not.toContain('<script>');
    expect(cleaned).toContain('Hello');
  });
});
