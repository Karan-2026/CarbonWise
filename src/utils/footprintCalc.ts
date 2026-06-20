/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CarbonFootprintInputs } from '../types';

/**
 * Calculates carbon footprint components in kg CO2e per year based on user inputs.
 * Consistent with EPA and IPCC standard reporting methods.
 */
export function calculateFootprint(inputs: CarbonFootprintInputs) {
  // 1. Transportation (Annualized)
  let carEmissions = 0;
  if (inputs.carType !== 'none') {
    const weeklyMiles = inputs.carDistance || 0;
    const annualMiles = weeklyMiles * 52;
    // Emissions factor in kg CO2e per mile
    let factor = 0.404; // average gasoline vehicle
    if (inputs.carType === 'hybrid') factor = 0.202;
    if (inputs.carType === 'electric') factor = 0.050; // Grid charging avg
    if (inputs.carType === 'diesel') factor = 0.415;
    carEmissions = annualMiles * factor;
  }

  const transitMilesAnnual = (inputs.publicTransitDistance || 0) * 52;
  const transitEmissions = transitMilesAnnual * 0.140; // avg train/bus (kg CO2e per mile)

  const flightEmissions = (inputs.flightsPerYear || 0) * 350; // avg short/medium flight footprint in kg CO2e

  const transportationTotal = carEmissions + transitEmissions + flightEmissions;

  // 2. Electricity & Energy (Annualized)
  // Average US electricity rate is ~0.16 USD per kWh
  // US grid average emissive factor is 0.380 kg CO2e per kWh
  const annualElectricitySpent = (inputs.electricityBill || 0) * 12;
  const estimatedKwh = annualElectricitySpent / 0.16;
  const rawElectricityEmissions = estimatedKwh * 0.380;
  // Apply credit for renewable energy
  const renewableRatio = (inputs.renewableEnergyPercentage || 0) / 100;
  const finalElectricityEmissions = rawElectricityEmissions * (1 - renewableRatio);

  // Heating Fuel Estimates
  const annualHeatingSpent = (inputs.heatingBill || 0) * 12;
  let heatingEmissions = 0;
  if (inputs.heatingFuel === 'natural-gas') {
    // ~$1.20 per therm. 1 therm = 5.3 kg CO2e emissions
    const therms = annualHeatingSpent / 1.20;
    heatingEmissions = therms * 5.3;
  } else if (inputs.heatingFuel === 'electricity') {
    // Average space heater emissions are higher, but tied to grid
    const heatKwh = annualHeatingSpent / 0.16;
    heatingEmissions = heatKwh * 0.380 * (1 - renewableRatio);
  } else if (inputs.heatingFuel === 'oil' || inputs.heatingFuel === 'propane') {
    // Expensive, high emission fuels
    heatingEmissions = annualHeatingSpent * 2.5; 
  }

  const electricityTotal = finalElectricityEmissions + heatingEmissions;

  // 3. Food (Annualized)
  let dietEmissionsBase = 1900; // Balanced (kg CO2e per person per year)
  if (inputs.dietType === 'meat-heavy') dietEmissionsBase = 2900;
  if (inputs.dietType === 'vegetarian') dietEmissionsBase = 1200;
  if (inputs.dietType === 'vegan') dietEmissionsBase = 700;

  // Waste loading
  let foodWasteAddition = 50;
  if (inputs.foodWasteLevel === 'high') foodWasteAddition = 150;
  if (inputs.foodWasteLevel === 'low') foodWasteAddition = 5;

  // Local savings discount up to 10%
  const localDiscountRatio = (inputs.localFoodPercentage || 0) / 100 * 0.10;
  const foodTotal = (dietEmissionsBase + foodWasteAddition) * (1 - localDiscountRatio);

  // 4. Shopping & Consumption (Annualized)
  const clothesEmissions = (inputs.clothingPurchases || 0) * 12 * 14.2; // 14.2 kg CO2e per average item
  const electronicsEmissions = (inputs.electronicsPurchases || 0) * 85.0; // 85 kg CO2e per item (manufacturing + usage)
  const miscSpendEmissions = (inputs.otherGoodsSpent || 0) * 12 * 0.12; // 0.12 kg CO2e per dollar spent

  const shoppingTotal = clothesEmissions + electronicsEmissions + miscSpendEmissions;

  // 5. Waste (Annualized)
  let wasteEmissionsBase = 460; // Standard individual baseline kg CO2e/year
  
  // Savings from recycling
  if (inputs.recyclingHabits === 'full') {
    wasteEmissionsBase -= 140;
  } else if (inputs.recyclingHabits === 'partial') {
    wasteEmissionsBase -= 50;
  }

  // Savings from composting
  if (inputs.composting) {
    wasteEmissionsBase -= 60;
  }

  const wasteTotal = Math.max(80, wasteEmissionsBase); // Minimum threshold

  // Grand Total in kg CO2e per year
  const rawGrandTotal = transportationTotal + electricityTotal + foodTotal + shoppingTotal + wasteTotal;
  const total = parseFloat(rawGrandTotal.toFixed(1));

  return {
    total,
    transportation: parseFloat(transportationTotal.toFixed(1)),
    electricity: parseFloat(electricityTotal.toFixed(1)),
    food: parseFloat(foodTotal.toFixed(1)),
    shopping: parseFloat(shoppingTotal.toFixed(1)),
    waste: parseFloat(wasteTotal.toFixed(1)),
  };
}

/**
 * Maps footprint status score. Lower carbon means a higher CarbonWise score (like credit score).
 * 8000 kg CO2e/year is typical European/Sustainable budget target.
 * 16000 kg CO2e/year is average US resident footprint.
 * Score is 0 - 100 index.
 */
export function calculateCarbonScore(totalEmissions: number): number {
  if (totalEmissions <= 2000) return 100;
  if (totalEmissions >= 22000) return 10;
  // Linear scale between 2000 kg (score 100) and 22000 kg (score 10)
  const range = 22000 - 2000;
  const ratio = (totalEmissions - 2000) / range;
  const score = Math.round(100 - (ratio * 90));
  return Math.max(10, Math.min(100, score));
}

export function getCarbonGrade(score: number): { grade: string; color: string; label: string } {
  if (score >= 90) return { grade: 'A+', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', label: 'Eco Champion' };
  if (score >= 75) return { grade: 'B', color: 'text-green-600 bg-green-50 border-green-200', label: 'Carbon Conscious' };
  if (score >= 50) return { grade: 'C', color: 'text-yellow-600 bg-yellow-50 border-yellow-200', label: 'Developing Habit' };
  if (score >= 30) return { grade: 'D', color: 'text-orange-600 bg-orange-50 border-orange-200', label: 'Heavy Footprint' };
  return { grade: 'F', color: 'text-red-600 bg-red-50 border-red-200', label: 'Critical Action Needed' };
}
