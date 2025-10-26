import React, { useState } from 'react';
import type { WorkoutPlanResponse, WeekPlan, WeightEntry, BonusWorkout } from '../types';
import DayCard from './DayCard';
import ProgressTracker from './ProgressTracker';
import { ClockIcon, TrophyIcon, TargetIcon } from './icons';

interface WorkoutPlanProps {
  plan: WorkoutPlanResponse;
  weightHistory: WeightEntry[];
  onAddWeight: (weight: number) => void;
  onToggleDayCompletion: (week: number, day: string) => void;
}

const WorkoutPlan: React.FC<WorkoutPlanProps> = ({ plan, weightHistory, onAddWeight, onToggleDayCompletion }) => {
  const [activeWeek, setActiveWeek] = useState(1);

  const activeWeekData = plan.weeklyBreakdown.find(w => w.week === activeWeek);

  return (
    <div className="space-y-12">
      <section className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
        <h2 className="text-3xl font-bold text-cyan-400 mb-3">Your 8-Week Journey Begins!</h2>
        <p className="text-slate-300 whitespace-pre-wrap">{plan.introduction}</p>
      </section>

      {activeWeekData && (
        <ProgressTracker 
            activeWeekData={activeWeekData}
            weightHistory={weightHistory}
            onAddWeight={onAddWeight}
        />
      )}
      
      <section className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <div className="flex items-start space-x-4">
            <TargetIcon className="w-8 h-8 text-cyan-400 mt-1 flex-shrink-0" />
            <div>
              <h2 className="text-2xl font-bold text-cyan-400 mb-2">Your Goal Projection</h2>
              <p className="text-slate-300 whitespace-pre-wrap">{plan.goalProjection}</p>
            </div>
          </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold text-white mb-6 text-center">Weekly Schedule</h2>
        
        <div className="flex justify-center mb-6 overflow-x-auto pb-2 -mx-4 px-4">
          <div className="flex space-x-2 p-1 bg-slate-800 rounded-full border border-slate-700">
            {plan.weeklyBreakdown.map((week) => (
              <button
                key={week.week}
                onClick={() => setActiveWeek(week.week)}
                className={`px-4 py-2 text-sm md:text-base font-semibold rounded-full transition-colors duration-300 ${
                  activeWeek === week.week
                    ? 'bg-cyan-500 text-slate-900'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                Week {week.week}
              </button>
            ))}
          </div>
        </div>

        {activeWeekData && (
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
             <h3 className="text-xl font-bold text-white mb-2">Focus for Week {activeWeekData.week}</h3>
             <p className="text-slate-400 mb-6">{activeWeekData.summary}</p>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
               {activeWeekData.days.map((day, index) => (
                 <DayCard 
                    key={index} 
                    dayPlan={day}
                    weekNumber={activeWeekData.week}
                    onToggleComplete={onToggleDayCompletion}
                />
               ))}
             </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
          <h2 className="text-2xl font-bold text-cyan-400 mb-3">Nutritional Advice</h2>
          <p className="text-slate-300 whitespace-pre-wrap">{plan.nutritionalAdvice}</p>
        </section>

         <section className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-cyan-400 mb-3 flex items-center space-x-2">
                <TrophyIcon className="w-6 h-6"/>
                <span>Bonus Workouts</span>
            </h2>
            <div className="space-y-4">
                {plan.bonusWorkouts.map((workout: BonusWorkout, index: number) => (
                    <div key={index} className="border-b border-slate-700 pb-3 last:border-b-0">
                        <h3 className="font-bold text-white">{workout.title}</h3>
                        <p className="text-sm text-slate-400 mb-1">{workout.description}</p>
                        <div className="flex items-center text-xs text-cyan-300 font-semibold space-x-1.5">
                            <ClockIcon className="w-3 h-3"/>
                            <span>{workout.duration}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
      </div>

       <section className="bg-yellow-900/30 rounded-2xl p-6 border border-yellow-700">
          <h2 className="text-2xl font-bold text-yellow-400 mb-3">Important Disclaimer</h2>
          <p className="text-yellow-200 whitespace-pre-wrap">{plan.disclaimer}</p>
        </section>
    </div>
  );
};

export default WorkoutPlan;
