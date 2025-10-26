import {
  FirstWorkoutBadgeIcon,
  FirstWeekBadgeIcon,
  MilestoneBadgeIcon,
  CompletionistBadgeIcon,
} from '../components/icons';
import type { Badge } from '../types';

export const initializeBadges = (): Badge[] => [
  {
    id: 'first-workout',
    name: 'First Step',
    description: 'Complete your first workout.',
    achieved: false,
    dateAchieved: null,
  },
  {
    id: 'first-week',
    name: 'Week Warrior',
    description: 'Complete all workouts in Week 1.',
    achieved: false,
    dateAchieved: null,
  },
  {
    id: 'milestone-2kg',
    name: 'Milestone',
    description: 'Lose your first 2 kilograms.',
    achieved: false,
    dateAchieved: null,
  },
  {
    id: 'completionist',
    name: 'Completionist',
    description: 'Complete the entire 8-week plan.',
    achieved: false,
    dateAchieved: null,
  },
];

export const badgeIconMap: { [key: string]: React.FC<{className?: string}> } = {
  'first-workout': FirstWorkoutBadgeIcon,
  'first-week': FirstWeekBadgeIcon,
  'milestone-2kg': MilestoneBadgeIcon,
  'completionist': CompletionistBadgeIcon,
};
