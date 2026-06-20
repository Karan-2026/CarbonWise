/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import DOMPurify from 'dompurify';
import { CarbonFootprint, EcoChallenge, ActiveChallenge, AchievementBadge, ChatMessage } from '../types';

// Default mock challenge bank
export const DEFAULT_CHALLENGES: EcoChallenge[] = [
  {
    id: 'ch-1',
    title: 'Veg Out',
    category: 'food',
    description: 'Switch to vegetarian meals for 5 out of 7 days this week.',
    impactValue: 24.5, // saved kg CO2e per week
    difficulty: 'Easy',
    durationWeeks: 1,
  },
  {
    id: 'ch-2',
    title: 'Carpool Karaoke',
    category: 'transportation',
    description: 'Carpool, bike, or walk to work/school at least 3 times this week.',
    impactValue: 35.0,
    difficulty: 'Medium',
    durationWeeks: 2,
  },
  {
    id: 'ch-3',
    title: 'Unplugged Habits',
    category: 'energy',
    description: 'Turn off and unplug standby chargers, systems, and TV boxes at night.',
    impactValue: 12.0,
    difficulty: 'Easy',
    durationWeeks: 1,
  },
  {
    id: 'ch-4',
    title: 'Cold Wash Cycle',
    category: 'energy',
    description: 'Do all laundry with cold water instead of warm or hot wash cycles.',
    impactValue: 8.5,
    difficulty: 'Easy',
    durationWeeks: 2,
  },
  {
    id: 'ch-5',
    title: 'Zero New Clothes',
    category: 'shopping',
    description: 'Commit to purchasing no new clothing items or fast fashion for 30 days.',
    impactValue: 40.0,
    difficulty: 'Hard',
    durationWeeks: 4,
  },
  {
    id: 'ch-6',
    title: 'Zero Waste Week',
    category: 'waste',
    description: 'Refuse single-use plastics, and compost 100% of organic waste.',
    impactValue: 18.0,
    difficulty: 'Medium',
    durationWeeks: 1,
  }
];

export const DEFAULT_BADGES: AchievementBadge[] = [
  {
    id: 'b-1',
    title: 'Conscious First Step',
    description: 'Calculate your carbon footprint for the first time.',
    iconName: 'Calculator',
    criteria: 'Complete the calculator',
    category: 'Calculation',
    progressMax: 1,
    progressCurrent: 1,
    unlockedAt: '2026-06-15'
  },
  {
    id: 'b-2',
    title: 'Green Rider',
    description: 'Reduce transportation footprint below country averages.',
    iconName: 'Bike',
    criteria: 'Transportation total < 4000 kg CO2e',
    category: 'Transportation',
    progressMax: 1,
    progressCurrent: 0,
  },
  {
    id: 'b-3',
    title: 'Kilowatt Saver',
    description: 'Apply renewable green electricity or reduce energy bill by 30%.',
    iconName: 'Zap',
    criteria: 'Energy savings config applied',
    category: 'Energy',
    progressMax: 1,
    progressCurrent: 1,
    unlockedAt: '2026-06-18'
  },
  {
    id: 'b-4',
    title: 'Eco Warrior',
    description: 'Complete 3 sustainable dynamic challenges successfully.',
    iconName: 'Award',
    criteria: '3 challenges marked complete',
    category: 'Challenges',
    progressMax: 3,
    progressCurrent: 1,
  },
  {
    id: 'b-5',
    title: 'Plant Lover',
    description: 'Convert to a low-impact vegetarian or vegan diet lifestyle.',
    iconName: 'Leaf',
    criteria: 'Diet is vegetarian or vegan',
    category: 'Diet',
    progressMax: 1,
    progressCurrent: 0,
  }
];

// Seed initial history tracking data (approx 5 months in the past to demonstrate trend regression)
const SEED_HISTORY: CarbonFootprint[] = [
  {
    id: 'h-1',
    date: '2026-01-15',
    total: 18450.0,
    transportation: 8400.0,
    electricity: 5200.0,
    food: 2800.0,
    shopping: 1450.0,
    waste: 600.0,
    inputs: {
      carDistance: 350,
      carType: 'active',
      publicTransitDistance: 10,
      flightsPerYear: 3,
      electricityBill: 160,
      heatingFuel: 'natural-gas',
      heatingBill: 90,
      renewableEnergyPercentage: 0,
      dietType: 'meat-heavy',
      localFoodPercentage: 10,
      foodWasteLevel: 'high',
      clothingPurchases: 6,
      electronicsPurchases: 3,
      otherGoodsSpent: 200,
      recyclingHabits: 'none',
      composting: false
    }
  },
  {
    id: 'h-2',
    date: '2026-02-15',
    total: 15320.0,
    transportation: 6500.0,
    electricity: 4500.0,
    food: 2300.0,
    shopping: 1420.0,
    waste: 600.0,
    inputs: {
      carDistance: 280,
      carType: 'active',
      publicTransitDistance: 30,
      flightsPerYear: 2,
      electricityBill: 140,
      heatingFuel: 'natural-gas',
      heatingBill: 80,
      renewableEnergyPercentage: 10,
      dietType: 'balanced',
      localFoodPercentage: 20,
      foodWasteLevel: 'medium',
      clothingPurchases: 5,
      electronicsPurchases: 2,
      otherGoodsSpent: 180,
      recyclingHabits: 'partial',
      composting: false
    }
  },
  {
    id: 'h-3',
    date: '2026-03-20',
    total: 12480.0,
    transportation: 4200.0,
    electricity: 3800.0,
    food: 2100.0,
    shopping: 1820.0,
    waste: 560.0,
    inputs: {
      carDistance: 180,
      carType: 'hybrid',
      publicTransitDistance: 50,
      flightsPerYear: 1,
      electricityBill: 110,
      heatingFuel: 'natural-gas',
      heatingBill: 70,
      renewableEnergyPercentage: 30,
      dietType: 'balanced',
      localFoodPercentage: 30,
      foodWasteLevel: 'medium',
      clothingPurchases: 4,
      electronicsPurchases: 1,
      otherGoodsSpent: 150,
      recyclingHabits: 'partial',
      composting: false
    }
  },
  {
    id: 'h-4',
    date: '2026-04-18',
    total: 10120.0,
    transportation: 3100.0,
    electricity: 3100.0,
    food: 1900.0,
    shopping: 1560.0,
    waste: 460.0,
    inputs: {
      carDistance: 120,
      carType: 'hybrid',
      publicTransitDistance: 60,
      flightsPerYear: 1,
      electricityBill: 90,
      heatingFuel: 'electricity',
      heatingBill: 50,
      renewableEnergyPercentage: 50,
      dietType: 'vegetarian',
      localFoodPercentage: 40,
      foodWasteLevel: 'low',
      clothingPurchases: 2,
      electronicsPurchases: 1,
      otherGoodsSpent: 100,
      recyclingHabits: 'full',
      composting: true
    }
  },
  {
    id: 'h-5',
    date: '2026-05-22',
    total: 7980.0,
    transportation: 1850.0,
    electricity: 2100.0,
    food: 1720.0,
    shopping: 1880.0,
    waste: 430.0,
    inputs: {
      carDistance: 50,
      carType: 'electric',
      publicTransitDistance: 80,
      flightsPerYear: 0,
      electricityBill: 75,
      heatingFuel: 'electricity',
      heatingBill: 40,
      renewableEnergyPercentage: 80,
      dietType: 'vegetarian',
      localFoodPercentage: 60,
      foodWasteLevel: 'low',
      clothingPurchases: 2,
      electronicsPurchases: 1,
      otherGoodsSpent: 80,
      recyclingHabits: 'full',
      composting: true
    }
  },
  {
    id: 'h-6',
    date: '2026-06-18',
    total: 5120.0,
    transportation: 980.0,
    electricity: 1450.0,
    food: 1100.0,
    shopping: 1190.0,
    waste: 400.0,
    inputs: {
      carDistance: 20,
      carType: 'electric',
      publicTransitDistance: 120,
      flightsPerYear: 0,
      electricityBill: 50,
      heatingFuel: 'electricity',
      heatingBill: 30,
      renewableEnergyPercentage: 100,
      dietType: 'vegan',
      localFoodPercentage: 80,
      foodWasteLevel: 'low',
      clothingPurchases: 1,
      electronicsPurchases: 0,
      otherGoodsSpent: 50,
      recyclingHabits: 'full',
      composting: true
    }
  }
];

const STORAGE_KEYS = {
  HISTORY: 'carbon_wise_history',
  CHALLENGES: 'carbon_wise_challenges',
  ACTIVE_CHALLENGES: 'carbon_wise_active_challenges',
  BADGES: 'carbon_wise_badges',
  STREAK: 'carbon_wise_streak',
  CHAT_SESSION: 'carbon_wise_chats'
};

export class SecureStorage {
  /**
   * Sanitizes string output using DOMPurify for XSS injection vectors.
   * Leverages defense-in-depth fallback filters for test runner environment compatibility.
   */
  static safeString(dirty: string): string {
    if (!dirty) return '';
    try {
      // In ES modules under Node/Vitest, DOMPurify output may vary. We resolve it defensively.
      const dompurifyObj: any = DOMPurify;
      if (dompurifyObj && typeof dompurifyObj.sanitize === 'function') {
        return dompurifyObj.sanitize(dirty);
      }
      if (dompurifyObj && dompurifyObj.default && typeof dompurifyObj.default.sanitize === 'function') {
        return dompurifyObj.default.sanitize(dirty);
      }
      
      // Fallback rigorous client-side regex filter if DOMPurify isn't loaded (e.g. Node tests with no window context)
      return dirty
        .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
        .replace(/<iframe[^>]*>([\s\S]*?)<\/iframe>/gi, '')
        .replace(/<img[^>]*>/gi, '')
        .replace(/<embed[^>]*>/gi, '')
        .replace(/<object[^>]*>/gi, '')
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
        .replace(/on\w+\s*=\s*[^>\s]+/gi, '')
        .replace(/javascript:\s*[^"\'>\s]+/gi, '');
    } catch (e) {
      console.warn("DOMPurify sanitize failed, using custom regex backup filter:", e);
      return dirty.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '');
    }
  }

  /**
   * Reads data from localStorage, parses, and executes fallback initializes if null.
   */
  static get<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) {
        // Run seed or default setup
        this.set(key, defaultValue);
        return defaultValue;
      }
      return JSON.parse(data) as T;
    } catch (e) {
      console.error(`SecureStorage failed reading ${key}:`, e);
      return defaultValue;
    }
  }

  /**
   * Stores JSON safely in LocalStorage.
   */
  static set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`SecureStorage failed writing ${key}:`, e);
    }
  }

  /**
   * Retrieves and initializes history logs.
   */
  static getHistory(): CarbonFootprint[] {
    return this.get<CarbonFootprint[]>(STORAGE_KEYS.HISTORY, SEED_HISTORY);
  }

  static saveHistory(history: CarbonFootprint[]): void {
    this.set(STORAGE_KEYS.HISTORY, history);
  }

  /**
   * Gets available challenges. Includes default and custom ones.
   */
  static getChallenges(): EcoChallenge[] {
    return this.get<EcoChallenge[]>(STORAGE_KEYS.CHALLENGES, DEFAULT_CHALLENGES);
  }

  static saveChallenges(challenges: EcoChallenge[]): void {
    this.set(STORAGE_KEYS.CHALLENGES, challenges);
  }

  /**
   * Gets user active challenges.
   */
  static getActiveChallenges(): ActiveChallenge[] {
    const active = this.get<ActiveChallenge[]>(STORAGE_KEYS.ACTIVE_CHALLENGES, [
      {
        challengeId: 'ch-1',
        startDate: '2026-06-18',
        progress: 60,
        completed: false
      },
      {
        challengeId: 'ch-3',
        startDate: '2026-06-19',
        progress: 100,
        completed: true,
        completedAt: '2026-06-20'
      }
    ]);
    return active;
  }

  static saveActiveChallenges(actives: ActiveChallenge[]): void {
    this.set(STORAGE_KEYS.ACTIVE_CHALLENGES, actives);
  }

  /**
   * Badge and achievement states.
   */
  static getBadges(): AchievementBadge[] {
    return this.get<AchievementBadge[]>(STORAGE_KEYS.BADGES, DEFAULT_BADGES);
  }

  static saveBadges(badges: AchievementBadge[]): void {
    this.set(STORAGE_KEYS.BADGES, badges);
  }

  /**
   * Current continuous streak days.
   */
  static getStreakCount(): number {
    return this.get<number>(STORAGE_KEYS.STREAK, 7);
  }

  static saveStreakCount(streak: number): void {
    this.set(STORAGE_KEYS.STREAK, streak);
  }

  /**
   * Eco coach chat messages history.
   */
  static getChatMessages(): ChatMessage[] {
    return this.get<ChatMessage[]>(STORAGE_KEYS.CHAT_SESSION, [
      {
        id: 'msg-1',
        role: 'assistant',
        content: "Hello! I'm Eco Coach, your CarbonWise climate companion. I can help analyze your carbon calculation inputs, suggest quick ways to cut carbon from your daily routine, or guide you through current sustainability challenges. What can we do today?",
        timestamp: '2026-06-20T00:10:00Z'
      }
    ]);
  }

  static saveChatMessages(messages: ChatMessage[]): void {
    const sanitized = messages.map(msg => ({
      ...msg,
      content: this.safeString(msg.content)
    }));
    this.set(STORAGE_KEYS.CHAT_SESSION, sanitized);
  }

  /**
   * Clears everything back to baseline defaults.
   */
  static clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    localStorage.removeItem(STORAGE_KEYS.CHALLENGES);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_CHALLENGES);
    localStorage.removeItem(STORAGE_KEYS.BADGES);
    localStorage.removeItem(STORAGE_KEYS.STREAK);
    localStorage.removeItem(STORAGE_KEYS.CHAT_SESSION);
    window.location.reload();
  }
}
export { STORAGE_KEYS };
