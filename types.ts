export interface DayPlan {
  day: string;
  activity: string;
  duration: string;
  intensity: string;
  estimatedCaloriesBurned: number;
  notes: string;
  completed: boolean;
}

export interface WeekPlan {
  week: number;
  summary: string;
  days: DayPlan[];
}

export interface BonusWorkout {
  title: string;
  description: string;
  duration: string;
}

export interface WorkoutPlanResponse {
  introduction: string;
  weeklyBreakdown: WeekPlan[];
  nutritionalAdvice: string;
  bonusWorkouts: BonusWorkout[];
  disclaimer: string;
  goalProjection: string;
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface UserPreferences {
    fitnessLevel: 'Beginner' | 'Intermediate' | 'Advanced';
    workoutDays: string[];
    workoutTime: 'Morning' | 'Afternoon' | 'Evening';
    notes: string;
    age: number;
    weight: number;
    height: number;
    gender: 'Male' | 'Female' | 'Prefer not to say';
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  achieved: boolean;
  dateAchieved: string | null;
}
