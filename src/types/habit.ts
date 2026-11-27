export type Habit = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
};

export type HabitSchedule = {
  id: string;
  habitId: string;
  frequency: "daily" | "weekly";
  weekdays: number[];
  effectiveFrom: string;
};

export type HabitRecord = {
  habitId: string;
  date: string;
  completed: boolean;
};