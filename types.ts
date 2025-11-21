export enum TaskType {
  DAILY = 'daily',
  ONE_TIME = 'one_time'
}

export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  MISSED = 'missed',
  FAILED = 'failed' // Manually marked as failed
}

export interface Task {
  id: string;
  title: string;
  icon: string; // Lucide icon name
  type: TaskType;
  points: number;
  scheduleTime?: string; // "08:00"
  streak: number; // Current streak days
  totalCompleted: number; // Total times completed
  lastCompletedDate?: string; // ISO Date string YYYY-MM-DD
  targetDays: number; // Default 30
  active: boolean;
}

export interface Reward {
  id: string;
  name: string;
  cost: number;
  isRandom: boolean; // If true, it's part of the wheel
  probability?: number; // 1-100 for wheel
  icon?: string;
}

export interface AppState {
  points: number;
  tasks: Task[];
  rewards: Reward[];
  history: TaskLog[];
  userName: string;
  isParentMode: boolean;
}

export interface TaskLog {
  id: string;
  taskId: string;
  taskTitle: string;
  timestamp: number;
  status: TaskStatus;
  pointsEarned: number;
}

export const ICONS_MAP = [
  'Sun', 'Moon', 'Utensils', 'Smile', 'Book', 'Zap', 'Droplet', 
  'Activity', 'Music', 'Gamepad', 'Star', 'Heart', 'Trophy', 'Bath', 'Bed'
];