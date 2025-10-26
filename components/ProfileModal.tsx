import React from 'react';
import type { Badge, UserPreferences } from '../types';
import { CloseIcon, ProfileIcon } from './icons';
import { badgeIconMap } from '../utils/badgeUtils';

interface ProfileModalProps {
    onClose: () => void;
    badges: Badge[];
    userPreferences: UserPreferences;
}

const StatCard: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
    <div className="bg-slate-800/50 rounded-lg p-3 text-center">
        <span className="text-xs text-slate-400 block">{label}</span>
        <span className="text-lg font-bold text-white">{value}</span>
    </div>
);

const BadgeCard: React.FC<{ badge: Badge }> = ({ badge }) => {
    const Icon = badgeIconMap[badge.id];
    const cardClasses = `
        p-4 rounded-lg border-2 flex flex-col items-center text-center transition-all duration-300
        ${badge.achieved 
            ? 'bg-gradient-to-br from-slate-700 to-slate-800 border-cyan-500/50 shadow-lg shadow-cyan-500/10' 
            : 'bg-slate-800 border-slate-700 opacity-50'
        }
    `;
    const iconClasses = `
        w-10 h-10 mb-2
        ${badge.achieved ? 'text-cyan-400' : 'text-slate-500'}
    `;

    return (
        <div className={cardClasses}>
            {Icon && <Icon className={iconClasses} />}
            <h4 className="font-bold text-sm text-white">{badge.name}</h4>
            <p className="text-xs text-slate-400">{badge.description}</p>
            {badge.achieved && badge.dateAchieved && (
                <p className="text-xs text-cyan-300 mt-2">
                    Unlocked: {new Date(badge.dateAchieved).toLocaleDateString()}
                </p>
            )}
        </div>
    );
};


const ProfileModal: React.FC<ProfileModalProps> = ({ onClose, badges, userPreferences }) => {
    return (
        <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
        >
            <div 
                className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl animate-fade-in"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
                    aria-label="Close profile"
                >
                    <CloseIcon className="w-6 h-6" />
                </button>
                
                <div className="flex items-center space-x-3 mb-6">
                    <ProfileIcon className="w-8 h-8 text-cyan-400"/>
                    <h2 id="profile-modal-title" className="text-2xl font-bold text-white">
                        Your Profile
                    </h2>
                </div>

                {/* Stats */}
                <section className="mb-6">
                    <h3 className="text-lg font-semibold text-cyan-400 mb-3">Starting Stats</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <StatCard label="Age" value={userPreferences.age} />
                        <StatCard label="Height" value={`${userPreferences.height} cm`} />
                        <StatCard label="Start Weight" value={`${userPreferences.weight} kg`} />
                        <StatCard label="Fitness Level" value={userPreferences.fitnessLevel} />
                    </div>
                </section>

                {/* Badges */}
                <section>
                    <h3 className="text-lg font-semibold text-cyan-400 mb-3">Achievements</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {badges.map(badge => (
                            <BadgeCard key={badge.id} badge={badge} />
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ProfileModal;
