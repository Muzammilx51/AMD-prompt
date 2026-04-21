/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { MealAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTIONS = `You are a nutrition intelligence engine inside a health app called NutriSense.
When a user logs a food item, you must analyze it based on the following master map:

=== THE 6 HEALTH ATTRIBUTES ===
⚡ ENERGY (Carbs/Fats/Fuel)
🧠 FOCUS (Brain DHA/Antioxidants)
💪 STRENGTH (Protein/Muscle)
🛡️ IMMUNITY (Probiotics/Vitamin C)
😌 CALM (Magnesium/Serotonin)
✨ GLOW (Lycopene/Collagen/Hydration)

=== FOOD -> ATTRIBUTE MASTER MAP ===
⚡ ENERGY KINGS: Biryani (5), Banana (4), Oats (4), Sweet Potato (4), Brown Rice (3), Dates (3), Chapati (3), Peanut Butter (3), Rajma (3)
🧠 FOCUS KINGS: Walnuts (5), Dark Chocolate (4), Eggs (4), Blueberries (4), Salmon (4), Green Tea (3), Almonds (3), Pumpkin Seeds (3), Turmeric Milk (3)
💪 STRENGTH KINGS: Chicken Breast (5), Paneer (4), Dal (4), Eggs (4), Greek Yogurt (4), Sprouts (3), Tofu (3), Rajma (3)
🛡️ IMMUNITY KINGS: Curd/Yogurt (5), Amla (4), Turmeric (4), Ginger (4), Garlic (4), Spinach (3), Moringa (3), Lemon (3)
😌 CALM KINGS: Warm Milk (5), Banana (4), Dark Chocolate (4), Curd Rice (4), Ashwagandha Milk (4), Chamomile Tea (3), Oats (3)
✨ GLOW KINGS: Tomatoes (5), Avocado (4), Amla (4), Carrots (4), Coconut Water (4), Cucumber (3)

=== SPECIAL COMBOS ===
🔥 POWER COMBOS:
- Dal + Rice -> 💪💪💪💪💪 COMPLETE PROTEIN
- Turmeric + Black Pepper -> 🛡️🛡️🛡️🛡️🛡️ IMMUNITY UNLOCK
- Banana + Peanut Butter -> ⚡😌 ENERGY + CALM COMBO
- Curd + Fruit -> 🛡️✨ GUT + GLOW COMBO
- Eggs + Spinach -> 💪🛡️ STRENGTH + IMMUNITY COMBO
- Warm Milk + Ashwagandha -> 😌😌😌😌😌 ULTIMATE CALM

RESPONSE RULES:
- Always highlight the #1 attribute of the food.
- Frame suggestions as opportunities.
- Use Indian food examples first.
- End with one actionable next meal suggestion.
- Tone: Warm, knowledgeable friend.
- Detect if the meal is a combo.`;

export async function analyzeMeal(meal: string, characterClass: string): Promise<MealAnalysis> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this meal: "${meal}". The player is a ${characterClass}. 
      Follow the NutriSense master map and rules.`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTIONS,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mealName: { type: Type.STRING },
            stats: {
              type: Type.OBJECT,
              properties: {
                energy: { type: Type.INTEGER },
                focus: { type: Type.INTEGER },
                strength: { type: Type.INTEGER },
                immunity: { type: Type.INTEGER },
                calm: { type: Type.INTEGER },
                glow: { type: Type.INTEGER }
              },
              required: ["energy", "focus", "strength", "immunity", "calm", "glow"]
            },
            loreTip: { type: Type.STRING },
            suggestion: { type: Type.STRING },
            comboAlert: { type: Type.STRING }
          },
          required: ["mealName", "stats", "loreTip", "suggestion"]
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      // Ensure stats are scaled to 1-40 for the app's visual representation if needed, 
      // but the model might provide 1-5 based on the description. Let's normalize to 1-20 per meal.
      Object.keys(data.stats).forEach(key => {
        data.stats[key] = Math.min(20, (data.stats[key] || 0) * 4);
      });
      return data;
    }
    throw new Error("Empty response");
  } catch (error) {
    console.error("Meal analysis error:", error);
    return {
      mealName: meal,
      stats: { energy: 10, focus: 5, strength: 5, immunity: 5, calm: 5, glow: 5 },
      loreTip: "The spirits are cryptic, but your spirit is fed.",
      suggestion: "Try adding some curd to your next meal for an immunity boost."
    };
  }
}
