import React, { useState, useCallback, useEffect } from 'react';
import { produce } from 'https://esm.sh/immer@10.1.1';
import { generateWorkoutPlan } from './services/geminiService';
import type { WorkoutPlanResponse, WeightEntry, UserPreferences, Badge } from './types';
import Header from './components/Header';
import WorkoutPlan from './components/WorkoutPlan';
import Questionnaire from './components/Questionnaire';
import LoadingSpinner from './components/LoadingSpinner';
import ProfileModal from './components/ProfileModal';
import { initializeBadges } from './utils/badgeUtils';

const App: React.FC = () => {
  const [plan, setPlan] = useState<WorkoutPlanResponse | null>(null);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  useEffect(() => {
    try {
        const savedData = localStorage.getItem('fitnessPlanDataV2');
        if (savedData) {
            const { plan, weightHistory, userPreferences, badges } = JSON.parse(savedData);
            if (plan) setPlan(plan);
            if (weightHistory) setWeightHistory(weightHistory);
            if (userPreferences) setUserPreferences(userPreferences);
            if (badges) setBadges(badges);
        }
    } catch (e) {
        console.error("Failed to parse saved data from localStorage", e);
        localStorage.removeItem('fitnessPlanDataV2');
    }
  }, []);

  const saveData = (data: { plan?: any; weightHistory?: any; userPreferences?: any; badges?: any; }) => {
    const currentState = { plan, weightHistory, userPreferences, badges };
    localStorage.setItem('fitnessPlanDataV2', JSON.stringify({ ...currentState, ...data }));
  };

  const checkAndAwardBadges = useCallback((updatedPlan: WorkoutPlanResponse, updatedWeightHistory: WeightEntry[], initialWeight: number) => {
    setBadges(
      produce(draft => {
        if (draft.length === 0) return; // Badges not initialized

        // 1. First Workout
        const firstWorkoutBadge = draft.find(b => b.id === 'first-workout');
        if (firstWorkoutBadge && !firstWorkoutBadge.achieved) {
            if (updatedPlan.weeklyBreakdown.some(w => w.days.some(d => d.completed))) {
                firstWorkoutBadge.achieved = true;
                firstWorkoutBadge.dateAchieved = new Date().toISOString();
            }
        }

        // 2. First Week
        const firstWeekBadge = draft.find(b => b.id === 'first-week');
        if (firstWeekBadge && !firstWeekBadge.achieved) {
            const week1 = updatedPlan.weeklyBreakdown[0];
            const week1ActiveDays = week1.days.filter(d => d.activity.toLowerCase() !== 'rest');
            if (week1ActiveDays.length > 0 && week1ActiveDays.every(d => d.completed)) {
                firstWeekBadge.achieved = true;
                firstWeekBadge.dateAchieved = new Date().toISOString();
            }
        }

        // 3. Milestone 2kg
        const milestoneBadge = draft.find(b => b.id === 'milestone-2kg');
        if (milestoneBadge && !milestoneBadge.achieved && updatedWeightHistory.length > 0) {
            const latestWeight = updatedWeightHistory[updatedWeightHistory.length - 1].weight;
            if (initialWeight - latestWeight >= 2) {
                milestoneBadge.achieved = true;
                milestoneBadge.dateAchieved = new Date().toISOString();
            }
        }
        
        // 4. Completionist
        const completionistBadge = draft.find(b => b.id === 'completionist');
        if (completionistBadge && !completionistBadge.achieved) {
             const allActiveDays = updatedPlan.weeklyBreakdown.flatMap(w => w.days).filter(d => d.activity.toLowerCase() !== 'rest');
             if (allActiveDays.length > 0 && allActiveDays.every(d => d.completed)) {
                 completionistBadge.achieved = true;
                 completionistBadge.dateAchieved = new Date().toISOString();
             }
        }
      })
    );
  }, []);

  useEffect(() => {
      saveData({ plan, weightHistory, userPreferences, badges });
  }, [plan, weightHistory, userPreferences, badges]);


  const handleGeneratePlan = useCallback(async (preferences: UserPreferences) => {
    setIsLoading(true);
    setError(null);
    setPlan(null);
    setWeightHistory([]);
    setUserPreferences(preferences);
    const initialBadges = initializeBadges();
    setBadges(initialBadges);
    localStorage.removeItem('fitnessPlanDataV2');
    
    try {
      const generatedPlan = await generateWorkoutPlan(preferences);
      setPlan(generatedPlan);
      // Add initial weight to history
      const initialWeightEntry = { date: new Date().toISOString().split('T')[0], weight: preferences.weight };
      setWeightHistory([initialWeightEntry]);

      saveData({ plan: generatedPlan, weightHistory: [initialWeightEntry], userPreferences: preferences, badges: initialBadges });
    } catch (err) {
      console.error(err);
      setError('Failed to generate the workout plan. The AI model might be busy or the request timed out. Please try again in a moment.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleToggleDayCompletion = useCallback((weekNumber: number, dayName: string) => {
    if (!plan || !userPreferences) return;
    const newPlan = produce(plan, draft => {
        const week = draft.weeklyBreakdown.find(w => w.week === weekNumber);
        if (week) {
          const day = week.days.find(d => d.day === dayName);
          if (day) {
            day.completed = !day.completed;
          }
        }
    });
    setPlan(newPlan);
    checkAndAwardBadges(newPlan, weightHistory, userPreferences.weight);
  }, [plan, weightHistory, userPreferences, checkAndAwardBadges]);

  const handleAddWeightEntry = useCallback((weight: number) => {
    if (!plan || !userPreferences) return;
    const newEntry: WeightEntry = {
        date: new Date().toISOString().split('T')[0],
        weight: weight
    };
    const newWeightHistory = produce(weightHistory, draft => {
        draft.push(newEntry);
        draft.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });
    setWeightHistory(newWeightHistory);
    checkAndAwardBadges(plan, newWeightHistory, userPreferences.weight);
  }, [plan, weightHistory, userPreferences, checkAndAwardBadges]);

  const handleReset = useCallback(() => {
    if(window.confirm("Are you sure you want to start a new plan? This will erase all your current progress.")){
        setPlan(null);
        setWeightHistory([]);
        setUserPreferences(null);
        setBadges([]);
        localStorage.removeItem('fitnessPlanDataV2');
    }
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-8">
          <LoadingSpinner />
          <p className="text-xl font-semibold mt-4 text-cyan-300">Generating your personalized plan...</p>
          <p className="text-slate-400 mt-2 max-w-md">The AI is crunching the numbers and crafting your unique schedule. This can take up to 30 seconds.</p>
        </div>
      );
    }

    if (error) {
       return (
         <div className="text-center bg-red-900/50 border border-red-700 rounded-lg p-6 max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-red-300 mb-2">An Error Occurred</h3>
          <p className="text-red-300">{error}</p>
          <button
            onClick={() => { setError(null); setPlan(null); }}
            className="mt-6 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold py-2 px-6 rounded-full transition-colors"
          >
            Try Again
          </button>
        </div>
      );
    }
    
    if (plan && userPreferences) {
        return (
            <WorkoutPlan 
                plan={plan} 
                weightHistory={weightHistory}
                onAddWeight={handleAddWeightEntry}
                onToggleDayCompletion={handleToggleDayCompletion}
            />
        );
    }
    
    return <Questionnaire onGenerate={handleGeneratePlan} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <Header onReset={handleReset} onOpenProfile={() => setShowProfileModal(true)} hasPlan={!!plan} />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {renderContent()}
      </main>
      <footer className="text-center py-6 text-slate-500 text-sm">
        <p>Powered by AI. Always consult a healthcare professional before starting a new fitness program.</p>
      </footer>
      {showProfileModal && userPreferences && (
        <ProfileModal 
            onClose={() => setShowProfileModal(false)}
            badges={badges}
            userPreferences={userPreferences}
        />
      )}
    </div>
  );
};

export default App;
