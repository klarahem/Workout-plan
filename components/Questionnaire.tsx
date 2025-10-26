import React, { useState } from 'react';
import type { UserPreferences } from '../types';
import { TargetIcon, RunIcon, CalendarIcon, ClockIcon } from './icons';

interface QuestionnaireProps {
  onGenerate: (preferences: UserPreferences) => void;
}

const fitnessLevels = ['Beginner', 'Intermediate', 'Advanced'] as const;
const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const workoutTimes = ['Morning', 'Afternoon', 'Evening'] as const;
const genders = ['Male', 'Female', 'Prefer not to say'] as const;

const Questionnaire: React.FC<QuestionnaireProps> = ({ onGenerate }) => {
  const [preferences, setPreferences] = useState<Partial<UserPreferences>>({
    fitnessLevel: 'Beginner',
    workoutDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    workoutTime: 'Evening',
    gender: 'Prefer not to say',
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);

  const handleDayToggle = (day: string) => {
    setPreferences(prev => {
        const currentDays = prev.workoutDays || [];
        const newDays = currentDays.includes(day)
            ? currentDays.filter(d => d !== day)
            : [...currentDays, day];
        return { ...prev, workoutDays: newDays };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { age, weight, height, workoutDays } = preferences;
    if (!age || age < 13 || age > 100) {
        setError('Please enter a valid age (13-100).'); return;
    }
    if (!weight || weight < 30 || weight > 300) {
        setError('Please enter a valid weight (30-300 kg).'); return;
    }
    if (!height || height < 100 || height > 250) {
        setError('Please enter a valid height (100-250 cm).'); return;
    }
    if (!workoutDays || workoutDays.length === 0) {
        setError('Please select at least one workout day.'); return;
    }
    setError(null);
    onGenerate(preferences as UserPreferences);
  };
  
  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPreferences(p => ({ ...p, [name]: value === '' ? undefined : parseFloat(value) }));
  };


  return (
    <div className="text-center bg-slate-800/50 rounded-2xl p-8 border border-slate-700 shadow-lg max-w-3xl mx-auto">
      <TargetIcon className="w-20 h-20 mx-auto text-cyan-400 mb-4" />
      <h2 className="text-3xl font-bold text-white mb-2">Create Your Personalized Plan</h2>
      <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
        Answer these questions so the AI can tailor the perfect 8-week fitness plan for you.
      </p>

      <form onSubmit={handleSubmit} className="space-y-8 text-left">
        {/* Biometrics */}
        <div>
            <label className="text-lg font-semibold text-white mb-3 block">About You</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <input type="number" name="age" placeholder="Age" value={preferences.age || ''} onChange={handleNumericChange} className="bg-slate-900 border-2 border-slate-700 rounded-lg p-3 focus:border-cyan-500 outline-none" />
                <input type="number" name="weight" placeholder="Weight (kg)" step="0.1" value={preferences.weight || ''} onChange={handleNumericChange} className="bg-slate-900 border-2 border-slate-700 rounded-lg p-3 focus:border-cyan-500 outline-none" />
                <input type="number" name="height" placeholder="Height (cm)" value={preferences.height || ''} onChange={handleNumericChange} className="bg-slate-900 border-2 border-slate-700 rounded-lg p-3 focus:border-cyan-500 outline-none" />
                 <select name="gender" value={preferences.gender} onChange={(e) => setPreferences(p => ({ ...p, gender: e.target.value as UserPreferences['gender'] }))} className="bg-slate-900 border-2 border-slate-700 rounded-lg p-3 focus:border-cyan-500 outline-none appearance-none text-center">
                    {genders.map(g => <option key={g} value={g}>{g}</option>)}
                 </select>
            </div>
        </div>

        {/* Fitness Level */}
        <div>
          <label className="flex items-center space-x-2 text-lg font-semibold text-white mb-3">
            <RunIcon className="w-5 h-5 text-cyan-400" />
            <span>What is your current fitness level?</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            {fitnessLevels.map(level => (
              <button key={level} type="button" onClick={() => setPreferences(p => ({ ...p, fitnessLevel: level }))}
                className={`p-3 rounded-lg text-center font-semibold transition-all duration-200 border-2 ${preferences.fitnessLevel === level ? 'bg-cyan-500 border-cyan-400 text-slate-900' : 'bg-slate-900 border-slate-700 hover:border-cyan-600'}`}>
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Workout Days */}
        <div>
            <label className="flex items-center space-x-2 text-lg font-semibold text-white mb-3"><CalendarIcon className="w-5 h-5 text-cyan-400" /><span>Which days do you want to work out?</span></label>
            <div className="grid grid-cols-4 lg:grid-cols-7 gap-2">
                {weekDays.map(day => (
                    <button key={day} type="button" onClick={() => handleDayToggle(day)}
                        className={`p-3 rounded-lg text-center font-semibold transition-all duration-200 border-2 text-sm ${preferences.workoutDays?.includes(day) ? 'bg-cyan-500 border-cyan-400 text-slate-900' : 'bg-slate-900 border-slate-700 hover:border-cyan-600'}`}>
                        {day.substring(0,3)}
                    </button>
                ))}
            </div>
        </div>

        {/* Workout Time */}
        <div>
            <label className="flex items-center space-x-2 text-lg font-semibold text-white mb-3"><ClockIcon className="w-5 h-5 text-cyan-400" /><span>Preferred workout time?</span></label>
            <div className="grid grid-cols-3 gap-3">
                {workoutTimes.map(time => (
                <button key={time} type="button" onClick={() => setPreferences(p => ({ ...p, workoutTime: time }))}
                    className={`p-3 rounded-lg text-center font-semibold transition-all duration-200 border-2 ${preferences.workoutTime === time ? 'bg-cyan-500 border-cyan-400 text-slate-900' : 'bg-slate-900 border-slate-700 hover:border-cyan-600'}`}>
                    {time}
                </button>
                ))}
            </div>
        </div>

        {/* Additional Notes */}
         <div>
            <label htmlFor="notes" className="text-lg font-semibold text-white mb-3 block">Any additional notes for the AI coach?</label>
            <textarea id="notes" value={preferences.notes} onChange={e => setPreferences(p => ({ ...p, notes: e.target.value }))}
                placeholder="e.g., I have sensitive knees, I prefer longer walks over short runs, etc."
                className="w-full bg-slate-900 border-2 border-slate-700 rounded-lg p-3 focus:border-cyan-500 focus:ring-cyan-500/50 focus:ring-2 outline-none transition-colors" rows={3}></textarea>
        </div>

        {error && <p className="text-red-400 text-center font-semibold">{error}</p>}

        <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg shadow-cyan-500/20">
          Generate My Personalized Plan
        </button>
      </form>
    </div>
  );
};

export default Questionnaire;
