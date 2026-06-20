/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();
import { z } from 'zod';

// Define robust type schemas for absolute data validation boundaries
const FootprintInputsSchema = z.object({
  carDistance: z.number().min(0).max(10000).optional().default(0),
  carType: z.enum(['active', 'hybrid', 'electric', 'diesel', 'none']).optional().default('none'),
  publicTransitDistance: z.number().min(0).max(10000).optional().default(0),
  flightsPerYear: z.number().min(0).max(500).optional().default(0),
  electricityBill: z.number().min(0).max(100000).optional().default(0),
  heatingFuel: z.enum(['natural-gas', 'electricity', 'oil', 'propane', 'none']).optional().default('none'),
  heatingBill: z.number().min(0).max(100000).optional().default(0),
  renewableEnergyPercentage: z.number().min(0).max(100).optional().default(0),
  dietType: z.enum(['meat-heavy', 'balanced', 'vegetarian', 'vegan']).optional().default('balanced'),
  localFoodPercentage: z.number().min(0).max(100).optional().default(0),
  foodWasteLevel: z.enum(['high', 'medium', 'low']).optional().default('medium'),
  clothingPurchases: z.number().min(0).max(1000).optional().default(0),
  electronicsPurchases: z.number().min(0).max(500).optional().default(0),
  otherGoodsSpent: z.number().min(0).max(1000000).optional().default(0),
  recyclingHabits: z.enum(['full', 'partial', 'none']).optional().default('none'),
  composting: z.boolean().optional().default(false),
});

const InsightsValidationSchema = z.object({
  total: z.number().min(0).max(10000000),
  transportation: z.number().min(0).max(1000000),
  electricity: z.number().min(0).max(1000000),
  food: z.number().min(0).max(1000000),
  shopping: z.number().min(0).max(1000000),
  waste: z.number().min(0).max(1000000),
  inputs: FootprintInputsSchema.optional()
});

const CoachValidationSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().min(1).max(3000) // mitigates prompt injection size limits
  })).min(1).max(50),
  currentFootprint: InsightsValidationSchema.nullable().optional()
});

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily, to ensure we don't crash on boot if GEMINI_API_KEY is not defined.
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// -------------------------------------------------------------
// SECURE BACKEND API ENDPOINTS
// -------------------------------------------------------------

/**
 * Endpoint: /api/insights
 * Generates personalized, high-precision carbon-saving recommendations based on user calculations.
 */
app.post('/api/insights', async (req, res) => {
  try {
    // Rigid validation of the input payload using Zod schemas
    const parsed = InsightsValidationSchema.safeParse(req.body);
    if (!parsed.success) {
       return res.status(400).json({ error: 'Invalid or out-of-bounds metrics. Details: ' + parsed.error.message });
    }
    const { total, transportation, electricity, food, shopping, waste, inputs } = parsed.data;

    const aiClient = getGeminiClient();

    if (!aiClient) {
      // Elegant High-Quality Fallback (Mock/Rule-based Engine)
      // Generates tailored recommendations if the API key is not ready yet.
      console.log('Gemini API key is not configured. Returning rich simulated insights.');
      
      const simulatedInsights = [
        {
          category: 'transportation',
          title: 'Optimize Daily Commutes',
          description: `Given your weekly car usage of ${inputs?.carDistance || 100} miles with a ${inputs?.carType || 'gasoline'} engine, switching to public transit or carpooling can substantially lower your carbon footprint.`,
          impactPotential: Math.round((inputs?.carDistance || 100) * 52 * 0.20),
          difficulty: 'Medium',
          actionSteps: [
            'Utilize public transportation (train/bus) for 2 commutes per week',
            'Connect with 2 colleagues to form an office carpool network',
            'Perform bi-weekly tire inflation and clean air filter replacements to boost MPG'
          ]
        },
        {
          category: 'electricity',
          title: 'Household Energy Audit & Heating',
          description: `Your monthly electricity and heating cost is $${(inputs?.electricityBill || 0) + (inputs?.heatingBill || 0)}. Standard lighting conversions and a smart thermostat are rapid-wins.`,
          impactPotential: Math.round(((inputs?.electricityBill || 0) * 12 * 0.15) + 300),
          difficulty: 'Easy',
          actionSteps: [
            'Install smart/programmable thermostat and lower target heat by 2 degrees at night',
            'Upgrade remaining incandescent lightbulbs to high-efficiency custom LEDs',
            'Contact utility provider to request a Green renewable plan sign-up'
          ]
        },
        {
          category: 'food',
          title: 'Dietary Shift towards Low-Emission Foods',
          description: `Your dietary footprint (style: ${inputs?.dietType || 'balanced'}) forms a major segment. High food waste adds compounding emissions.`,
          impactPotential: inputs?.dietType === 'meat-heavy' ? 800 : 350,
          difficulty: 'Medium',
          actionSteps: [
            'Incorporate "Meatless Mondays" and swap red meat for poultry or plant-proteins twice weekly',
            'Pre-plan food shopping checklists to reduce food spoilage by 80%',
            'Equip a countertop bin and start composting organic fruit/vegetable scraps'
          ]
        },
        {
          category: 'shopping',
          title: 'Circular Fashion & Thoughtful Shopping',
          description: `You are purchasing around ${inputs?.clothingPurchases || 2} new clothing items per month. Fast fashion has exceptionally high production water-use and transport footprints.`,
          impactPotential: Math.round((inputs?.clothingPurchases || 2) * 12 * 14.2 * 0.5),
          difficulty: 'Hard',
          actionSteps: [
            'Adopt the "One-In, One-Out" rule: purchase a new item only to replace a retired item',
            'Shop at vintage stores, clothing swaps, or rent outfits for formal ceremonies',
            'Commit to buying exclusively high-quality, durable garments built for long lifespans'
          ]
        }
      ];
      
      return res.json({ recommendations: simulatedInsights, mode: 'simulation' });
    }

    // Prepare content prompt message
    const prompt = `
      You are CarbonWise AI, an expert structural sustainability scientist.
      Analyze the user's annual carbon footprint profile:
      - Grand Total: ${total} kg CO2e
      - Transportation: ${transportation} kg CO2e (Inputs: ${inputs?.carDistance} miles/week in a ${inputs?.carType} vehicle, ${inputs?.publicTransitDistance} transit miles/week, ${inputs?.flightsPerYear} flights/year)
      - Utilities/Electricity: ${electricity} kg CO2e (Inputs: $${inputs?.electricityBill} electric bill/month, Heating: ${inputs?.heatingFuel} at $${inputs?.heatingBill}/month, Renewable power: ${inputs?.renewableEnergyPercentage}%)
      - Food Profile: ${food} kg CO2e (Inputs: ${inputs?.dietType} diet, Local percentage: ${inputs?.localFoodPercentage}%, Waste level: ${inputs?.foodWasteLevel})
      - Consumption / Shopping: ${shopping} kg CO2e (Inputs: ${inputs?.clothingPurchases} clothes/month, ${inputs?.electronicsPurchases} devices/year, $${inputs?.otherGoodsSpent} misc spending/month)
      - Waste profile: ${waste} kg CO2e (Inputs: Recycling habits: ${inputs?.recyclingHabits}, Composting: ${inputs?.composting})

      Generate exactly 4 highly-impactful, personalized, scientifically accurate recommendations to help this user reduce their biggest carbon categories. For each card item, compute customized, realistic impactPotential (kg CO2e saved annually) based on their actual mileage/spending/bills, provide a friendly title, a localized description explaining the "why", and 3 concrete, distinct actionable steps.
    `;

    // Direct schema-driven JSON output
    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are an objective sustainability auditor. Return a precise JSON payload. Values must directly correspond with physical reality.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, description: "One of: transportation, electricity, food, shopping, waste" },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  impactPotential: { type: Type.NUMBER, description: "Estimated annualized savings of CO2e in kg" },
                  difficulty: { type: Type.STRING, description: "One of: Easy, Medium, Hard" },
                  actionSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 highly direct action steps"
                  }
                },
                required: ['category', 'title', 'description', 'impactPotential', 'difficulty', 'actionSteps']
              }
            }
          },
          required: ['recommendations']
        }
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    return res.json({ recommendations: parsedData.recommendations, mode: 'premium' });

  } catch (err: unknown) {
    console.error('CarbonWise AI insights error:', err);
    const errMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: 'Failed to synthesize sustainability insights. ' + errMsg });
  }
});

/**
 * Endpoint: /api/coach
 * Eco Coach chatbot handling conversations on energy savings, lifestyle, carbon math.
 */
app.post('/api/coach', async (req, res) => {
  try {
    // Strict schema-driven validation of conversational structures using Zod
    const parsed = CoachValidationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Conversation schema violation. Details: ' + parsed.error.message });
    }
    const { messages, currentFootprint } = parsed.data;

    const aiClient = getGeminiClient();

    // Context summary to inject into the system prompt
    let contextBio = 'The user has not logged any footprints yet.';
    if (currentFootprint) {
      contextBio = `
        Current carbon profile logged:
        - Total: ${currentFootprint.total} kg CO2e/year
        - Transportation: ${currentFootprint.transportation} kg CO2e
        - Electricity/Energy: ${currentFootprint.electricity} kg CO2e
        - Diet/Food: ${currentFootprint.food} kg CO2e
        - Shopping/Consumption: ${currentFootprint.shopping} kg CO2e
        - Waste: ${currentFootprint.waste} kg CO2e
        Car metrics: ${currentFootprint.inputs?.carDistance} miles/wk, Engine: ${currentFootprint.inputs?.carType}
        Diet style: ${currentFootprint.inputs?.dietType}
      `;
    }

    if (!aiClient) {
      // Local fallback chatbot rules engine if API Key is empty
      const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
      let replyContent = "I'm currently running in local simulator mode because my Gemini API key isn't provided yet. However, I can still analyze your profile! ";

      if (lastMessage.includes('car') || lastMessage.includes('drive') || lastMessage.includes('transit') || lastMessage.includes('flight')) {
        replyContent += `Looking at your transit, your transportation emissions represent ${currentFootprint?.transportation || 2500} kg CO2e. Switching to train transportation, carpooling, or keeping tires balanced can save up to 15-20% on gasoline costs!`;
      } else if (lastMessage.includes('eat') || lastMessage.includes('food') || lastMessage.includes('meat') || lastMessage.includes('vegetarian')) {
        replyContent += `Your diet style currently represents about ${currentFootprint?.food || 1800} kg CO2e. Swapping beef for beans or lentils on a few meals is one of the most cost-efficient environmental improvements an individual can do!`;
      } else if (lastMessage.includes('electric') || lastMessage.includes('bill') || lastMessage.includes('solar') || lastMessage.includes('energy')) {
        replyContent += `Electricity and heating comprise ${currentFootprint?.electricity || 2100} kg CO2e of your footprint. Unplugging standby "vampire loads" at night can trim up to 10% from standard electric bills immediately.`;
      } else {
        replyContent += "Based on your logged carbon grade, you're off to an excellent start! Try asking me targeted questions, like 'How do I reduce my food waste?' or 'What are high impact savings for electric heating?'";
      }

      return res.json({ reply: replyContent, mode: 'simulation' });
    }

    // Call Gemini with full system parameters and history
    const systemInstruction = `
      You are "Eco Coach", a highly skilled, compassionate, and scientifically precise conversational sustainability guide.
      Your goal is to help individuals optimize their daily lifestyles to cut carbon footprint scores, save money, and build ecofriendly habits.
      
      User Profile Context:
      ${contextBio}
      
      Keep answers focused, engaging, and action-oriented. Maximize Markdown syntax formatting (bolding, lists, code accents). Ensure recommendations do not use unsourced carbon math. Speak as a trusted mentor — helpful, cheerful, and clear.
    `;

    // Process history into correct format for SDK
    const contents: Array<{ role: 'model' | 'user'; parts: Array<{ text: string }> }> = [];
    
    // Pick the most recent 10 messages for token efficiency and rapid response
    const sliceMessages = messages.slice(-10);
    for (const msg of sliceMessages) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    }

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({ reply: response.text || "I was unable to formulate a response at the moment.", mode: 'premium' });

  } catch (err: unknown) {
    console.error('Eco Coach chat error:', err);
    const errMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: 'Failed to retrieve responses from Eco Coach. ' + errMsg });
  }
});


// -------------------------------------------------------------
// VITE AND STATIC ASSETS SERVING MIDDLEWARE
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CarbonWise AI custom server running on http://localhost:${PORT}`);
  });
}

startServer();
