/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CarbonFootprintInputs {
  // Transportation
  carDistance: number; // miles per week
  carType: 'active' | 'hybrid' | 'electric' | 'diesel' | 'none';
  publicTransitDistance: number; // miles per week
  flightsPerYear: number; // short + long haul flights

  // Electricity / Energy
  electricityBill: number; // USD per month
  heatingFuel: 'natural-gas' | 'electricity' | 'oil' | 'propane' | 'none';
  heatingBill: number; // USD per month
  renewableEnergyPercentage: number; // 0 to 100

  // Food
  dietType: 'meat-heavy' | 'balanced' | 'vegetarian' | 'vegan';
  localFoodPercentage: number; // 0 to 100
  foodWasteLevel: 'high' | 'medium' | 'low';

  // Shopping / Consumption
  clothingPurchases: number; // items per month
  electronicsPurchases: number; // items per year
  otherGoodsSpent: number; // USD spent per month on other goods

  // Waste
  recyclingHabits: 'full' | 'partial' | 'none';
  composting: boolean;
}

export interface CarbonFootprint {
  id: string;
  date: string; // ISO String (Date represented as YYYY-MM-DD)
  total: number; // kg CO2e per year or month
  transportation: number;
  electricity: number;
  food: number;
  shopping: number;
  waste: number;
  inputs: CarbonFootprintInputs;
}

export interface EcoChallenge {
  id: string;
  title: string;
  category: 'transportation' | 'energy' | 'food' | 'shopping' | 'waste';
  description: string;
  impactValue: number; // kg CO2e saved per week
  difficulty: 'Easy' | 'Medium' | 'Hard';
  durationWeeks: number;
  isCustom?: boolean;
}

export interface ActiveChallenge {
  challengeId: string;
  startDate: string;
  progress: number; // 0 to 100
  completed: boolean;
  completedAt?: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  criteria: string;
  category: string;
  unlockedAt?: string;
  progressMax?: number;
  progressCurrent?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIRecommendation {
  category: 'transportation' | 'electricity' | 'food' | 'shopping' | 'waste';
  title: string;
  description: string;
  impactPotential: number; // kg CO2e saved per year
  difficulty: 'Easy' | 'Medium' | 'Hard';
  actionSteps: string[];
}
