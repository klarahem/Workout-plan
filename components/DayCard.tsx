import React from 'react';
import type { DayPlan } from '../types';
import { RunIcon, WalkIcon, RestIcon, FlameIcon, ClockIcon, CheckIcon } from './icons';

interface DayCardProps {
  dayPlan: DayPlan;
  weekNumber: number;
  onToggleComplete: (week: number, day: string) => void;
}

const getActivityIcon = (activity: string) => {
  const lowerActivity = activity.toLowerCase();
  if (lowerActivity.includes('run')) return <RunIcon className="w-6 h-6 text-cyan-400" />;
  if (lowerActivity.includes('walk')) return <WalkIcon className="w-6 h-6 text-cyan-400" />;
  if (lowerActivity.includes('rest')) return <RestIcon className="w-6 h-6 text-slate-400" />;
  return <WalkIcon className="w-6 h-6 text-cyan-400" />;
};

const DayCard: React.FC<DayCardProps> = ({ dayPlan, weekNumber, onToggleComplete }) => {
  const isRestDay = dayPlan.activity.toLowerCase() === 'rest';

  const cardClasses = `
    p-5 rounded-xl border transition-all duration-300 h-full flex flex-col group relative overflow-hidden
    ${isRestDay 
      ? 'bg-slate-800 border-slate-700' 
      : 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 hover:border-cyan-500 hover:shadow-lg hover:shadow-cyan-500/10'
    }
    ${dayPlan.completed ? 'border-green-600/50 bg-slate-800/50' : ''}
  `;

  const handleToggle = () => {
    onToggleComplete(weekNumber, dayPlan.day);
  };

  return (
    <div className={cardClasses}>
        {dayPlan.completed && (
            <div className="absolute inset-0 bg-green-900/20 backdrop-blur-sm z-0"></div>
        )}
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-3">
            <div>
            <h4 className={`font-bold text-lg transition-colors ${dayPlan.completed ? 'text-slate-400 line-through' : (isRestDay ? 'text-slate-400' : 'text-white')}`}>
                {dayPlan.day}
            </h4>
            <p className={`text-sm font-semibold transition-colors ${dayPlan.completed ? 'text-green-400' : (isRestDay ? 'text-slate-500' : 'text-cyan-400')}`}>
                {dayPlan.completed ? 'Completed!' : dayPlan.activity}
            </p>
            </div>
            {!isRestDay && (
                <button 
                    onClick={handleToggle}
                    aria-label={dayPlan.completed ? "Mark as incomplete" : "Mark as complete"}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg border transition-all duration-200 ${
                        dayPlan.completed 
                        ? 'bg-green-500 border-green-400 text-white' 
                        : 'bg-slate-900 border-slate-700 text-slate-500 group-hover:border-cyan-500 group-hover:text-cyan-400'
                    }`}
                >
                    <CheckIcon className="w-5 h-5" />
                </button>
            )}
        </div>

        {isRestDay ? (
            <div className="flex-grow flex items-center justify-center">
                <p className="text-slate-400 text-center">{dayPlan.notes}</p>
            </div>
        ) : (
            <div className={`space-y-4 flex-grow flex flex-col justify-between transition-opacity ${dayPlan.completed ? 'opacity-50' : ''}`}>
            <div>
                <p className="text-slate-300 text-sm">
                    <span className="font-semibold text-slate-400">Intensity:</span> {dayPlan.intensity}
                </p>
                {dayPlan.notes && <p className="text-xs text-slate-400 mt-2 italic">Note: {dayPlan.notes}</p>}
            </div>
            <div className="flex justify-between items-center text-sm pt-4 border-t border-slate-700">
                <div className="flex items-center space-x-1.5 text-slate-300">
                    <ClockIcon className="w-4 h-4 text-slate-400" />
                    <span>{dayPlan.duration}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-300">
                    <FlameIcon className="w-4 h-4 text-slate-400" />
                    <span>~{dayPlan.estimatedCaloriesBurned} kcal</span>
                </div>
            </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default DayCard;
