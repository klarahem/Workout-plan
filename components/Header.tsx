import React from 'react';
import { RunIcon, TrashIcon, ProfileIcon } from './icons';

interface HeaderProps {
    onReset: () => void;
    onOpenProfile: () => void;
    hasPlan: boolean;
}

const Header: React.FC<HeaderProps> = ({ onReset, onOpenProfile, hasPlan }) => {
  return (
    <header className="bg-slate-900/60 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-800">
      <div className="container mx-auto px-4 py-4 max-w-6xl flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <RunIcon className="w-8 h-8 text-cyan-400"/>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            AI Fitness Planner
          </h1>
        </div>
        {hasPlan && (
            <div className="flex items-center space-x-3">
                <button
                    onClick={onOpenProfile}
                    className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm py-2 px-4 rounded-lg border border-slate-600 transition-colors"
                    aria-label="Open profile and achievements"
                >
                    <ProfileIcon className="w-4 h-4" />
                    <span>Profile</span>
                </button>
                 <button
                    onClick={onReset}
                    className="flex items-center space-x-2 bg-red-900/50 hover:bg-red-800/70 text-red-300 font-semibold text-sm py-2 px-4 rounded-lg border border-red-700 transition-colors"
                    aria-label="Start a new plan"
                >
                    <TrashIcon className="w-4 h-4" />
                    <span>New Plan</span>
                </button>
            </div>
        )}
      </div>
    </header>
  );
};

export default Header;
