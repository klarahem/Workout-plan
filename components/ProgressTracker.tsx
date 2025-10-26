import React, { useState, useMemo } from 'react';
import type { WeekPlan, WeightEntry } from '../types';
import { WeightIcon, PlusIcon } from './icons';
import WeightChart from './WeightChart';

interface ProgressTrackerProps {
    activeWeekData: WeekPlan;
    weightHistory: WeightEntry[];
    onAddWeight: (weight: number) => void;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ activeWeekData, weightHistory, onAddWeight }) => {
    const [weightInput, setWeightInput] = useState('');

    const { completedDays, totalActiveDays, progressPercentage } = useMemo(() => {
        const activeDays = activeWeekData.days.filter(d => d.activity.toLowerCase() !== 'rest');
        const completed = activeDays.filter(d => d.completed).length;
        const total = activeDays.length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { completedDays: completed, totalActiveDays: total, progressPercentage: percentage };
    }, [activeWeekData]);

    const handleWeightSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const weight = parseFloat(weightInput);
        if (weight > 20 && weight < 300) { // Basic validation
            onAddWeight(weight);
            setWeightInput('');
        }
    };
    
    const latestWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1] : null;

    return (
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Weight Journey</h3>
                <div className="h-48">
                    {weightHistory.length > 1 ? (
                        <WeightChart data={weightHistory} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-500">
                            <p>Log your weight to see your progress chart!</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="lg:col-span-2 grid grid-rows-2 gap-6">
                 {/* Weekly Progress */}
                <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                    <h3 className="text-lg font-bold text-white mb-2">Week {activeWeekData.week} Progress</h3>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                        <div 
                            className="bg-cyan-500 h-3 rounded-full transition-all duration-500 ease-out" 
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                    <div className="flex justify-between items-center mt-2 text-xs">
                        <span className="text-slate-400">
                            {completedDays} of {totalActiveDays} workouts done
                        </span>
                        <span className="font-bold text-cyan-300">{progressPercentage}%</span>
                    </div>
                </div>

                {/* Weight Check-in */}
                <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 flex flex-col justify-between">
                    <h3 className="text-lg font-bold text-white mb-2 flex items-center space-x-2">
                        <WeightIcon className="w-5 h-5" />
                        <span>Weight Check-in</span>
                    </h3>
                    <form onSubmit={handleWeightSubmit} className="flex items-center space-x-2">
                        <input 
                            type="number"
                            step="0.1"
                            placeholder="Enter kg"
                            value={weightInput}
                            onChange={(e) => setWeightInput(e.target.value)}
                            className="bg-slate-900 border border-slate-600 rounded-md py-2 px-3 w-full focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                            aria-label="Enter your current weight in kilograms"
                        />
                        <button 
                            type="submit"
                            className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold p-2.5 rounded-md transition-colors"
                            aria-label="Log new weight"
                        >
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </form>
                    {latestWeight && (
                        <p className="text-xs text-slate-400 mt-2 text-center">
                            Latest: <span className="font-bold text-white">{latestWeight.weight} kg</span> on {new Date(latestWeight.date).toLocaleDateString()}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}

export default ProgressTracker;
