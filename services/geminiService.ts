import { GoogleGenAI, Type } from "@google/genai";
import type { WorkoutPlanResponse, UserPreferences } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const createPrompt = (preferences: UserPreferences) => `
  You are an expert fitness and nutrition coach with a deep understanding of exercise science and human physiology. A user wants a hyper-personalized 8-week fitness plan to achieve a specific weight loss goal.

  **USER'S BIOMETRIC DATA & PREFERENCES:**
  - **Age:** ${preferences.age}
  - **Gender:** ${preferences.gender}
  - **Current Weight:** ${preferences.weight} kg
  - **Height:** ${preferences.height} cm
  - **Primary Goal:** Lose 0.8 kg per week.
  - **Fitness Level:** ${preferences.fitnessLevel}. This is a critical factor. A 'Beginner' needs a gentle start with gradual progression. An 'Advanced' user can handle higher intensity and volume from week 1.
  - **Primary Activities:** Walking and Running.
  - **Desired Workout Days:** ${preferences.workoutDays.join(', ')}. The other days MUST be designated as 'Rest' days in the plan.
  - **Preferred Workout Time:** ${preferences.workoutTime}.
  - **Dietary Notes:** The user is cutting sugar, snacks, and avoiding bread.
  - **Additional Notes from User:** ${preferences.notes || 'None'}.

  **YOUR TASK:**
  1.  **Analyze Biometrics:** Use the user's age, weight, height, and gender to estimate their Basal Metabolic Rate (BMR) and Total Daily Energy Expenditure (TDEE). This is essential for accurate calculations.
  2.  **Calculate Exercise Deficit:** To lose 0.8 kg per week (approx. 6160 calories), determine the required calorie deficit. A portion of this will come from diet, but you must calculate the specific calorie burn target for each workout day to contribute significantly to this goal.
  3.  **Create a Progressive 8-Week Plan:** Design a detailed, day-by-day plan for all 8 weeks.
      -   The plan must cover all 7 days of the week (Monday to Sunday).
      // FIX: Replaced invalid template literal placeholders with backticked strings as they are meant to be part of the prompt text for the AI, not JavaScript variables.
      -   For workout days, specify the \`activity\` (e.g., 'Brisk Walk', 'Interval Run', 'Walk/Run Combo'), \`duration\`, \`intensity\` (e.g., 'Low', 'Moderate', 'Vigorous', or specific instructions like '60% max heart rate'), and your calculated \`estimatedCaloriesBurned\`.
      -   For non-workout days, the activity MUST be 'Rest'.
      -   The plan MUST be progressive. Each week should build upon the last, increasing duration, intensity, or frequency to avoid plateaus and ensure continuous improvement.
  4.  **Provide Summaries & Advice:**
      -   Write a short summary for each week outlining its focus.
      -   Write a motivational \`introduction\`.
      -   Provide actionable \`nutritionalAdvice\` that complements their stated dietary changes.
      -   Create a \`goalProjection\` text (2-3 sentences) explaining what the user can expect if they stick to the plan, based on their goal.
      -   Add 2-3 optional \`bonusWorkouts\` (core strength, flexibility, etc.).
      -   Include a standard \`disclaimer\`.

  **OUTPUT FORMAT:**
  You MUST return a valid JSON object that strictly adheres to the provided schema. Do not include any markdown formatting like \`\`\`json. The 'days' array for each week must contain exactly 7 items, sorted from Monday to Sunday.
`;

const schema = {
  type: Type.OBJECT,
  properties: {
    introduction: { type: Type.STRING, description: "A brief, motivational introduction to the 8-week plan." },
    goalProjection: { type: Type.STRING, description: "A short projection of what the user can achieve by following the plan." },
    weeklyBreakdown: {
      type: Type.ARRAY,
      description: "An array of 8 objects, each representing one week of the plan.",
      items: {
        type: Type.OBJECT,
        properties: {
          week: { type: Type.INTEGER, description: "The week number (1-8)." },
          summary: { type: Type.STRING, description: "A short summary of the goal for this week." },
          days: {
            type: Type.ARRAY,
            description: "An array of 7 daily plans for the week (Monday-Sunday).",
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING, description: "The day of the week (e.g., 'Monday')." },
                activity: { type: Type.STRING, description: "The planned activity. Should be 'Rest' on non-workout days." },
                duration: { type: Type.STRING, description: "The duration of the activity." },
                intensity: { type: Type.STRING, description: "The intensity level of the workout." },
                estimatedCaloriesBurned: { type: Type.INTEGER, description: "Estimated calories burned. Should be 0 for rest days." },
                notes: { type: Type.STRING, description: "Any extra notes or tips for the day." },
              },
              required: ["day", "activity", "duration", "intensity", "estimatedCaloriesBurned", "notes"],
            },
          },
        },
        required: ["week", "summary", "days"],
      },
    },
    nutritionalAdvice: { type: Type.STRING, description: "General nutritional advice." },
    bonusWorkouts: {
        type: Type.ARRAY,
        description: "An array of optional bonus workouts.",
        items: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING }, description: { type: Type.STRING }, duration: { type: Type.STRING },
            },
            required: ["title", "description", "duration"],
        }
    },
    disclaimer: { type: Type.STRING, description: "A standard disclaimer about consulting with a healthcare professional." },
  },
  required: ["introduction", "goalProjection", "weeklyBreakdown", "nutritionalAdvice", "bonusWorkouts", "disclaimer"],
};


export const generateWorkoutPlan = async (preferences: UserPreferences): Promise<WorkoutPlanResponse> => {
  try {
    const prompt = createPrompt(preferences);
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.6,
      },
    });

    const jsonText = response.text.trim();
    let plan = JSON.parse(jsonText);
    
    plan.weeklyBreakdown.forEach((week: any) => {
        const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        week.days.sort((a: any, b: any) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));
        week.days.forEach((day: any) => {
            day.completed = false;
        });
    });

    return plan as WorkoutPlanResponse;

  } catch (error) {
    console.error("Error generating workout plan:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error("The AI returned an invalid response format. Please try again.");
    }
    throw new Error("Failed to generate plan from AI.");
  }
};