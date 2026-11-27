import type { Habit, HabitSchedule } from "../types/habit";
import { getToday } from "../utils/date";
import { loadAppData, saveAppData } from "./storageService";

// 習慣を新規登録する
export function createHabit(
  name: string,
  description: string,
  frequency: "daily" | "weekly",
  weekdays: number[] = [],
): Habit {
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("習慣名を入力してください。");
  }

  if (
    frequency === "weekly" &&
    (weekdays.length === 0 ||
      weekdays.some((day) => !Number.isInteger(day) || day < 0 || day > 6))
  ) {
    throw new Error("曜日を正しく設定してください。");
  }

  const data = loadAppData();

  const today = getToday();

  const newHabit: Habit = {
    id: crypto.randomUUID(),
    name: trimmedName,
    description: description.trim(),
    createdAt: today,
  };

  const newSchedule: HabitSchedule = {
    id: crypto.randomUUID(),
    habitId: newHabit.id,
    frequency,
    weekdays: frequency === "daily" ? [] : [...new Set(weekdays)],
    effectiveFrom: today,
  };

  data.habits.push(newHabit);
  data.schedules.push(newSchedule);

  saveAppData(data);

  return newHabit;
}

// 習慣名・説明を更新する
export function updateHabit(
  habitId: string,
  name: string,
  description: string,
): Habit {
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("習慣名を入力してください。");
  }

  const data = loadAppData();

  const habit = data.habits.find((item) => item.id === habitId);

  if (!habit) {
    throw new Error("指定された習慣が見つかりません。");
  }

  habit.name = trimmedName;
  habit.description = description.trim();

  saveAppData(data);

  return habit;
}

// 習慣を削除する
export function deleteHabit(habitId: string): void {
  const data = loadAppData();

  const exists = data.habits.some((habit) => habit.id === habitId);

  if (!exists) {
    throw new Error("指定された習慣が見つかりません。");
  }

  data.habits = data.habits.filter((habit) => habit.id !== habitId);

  // 関連するスケジュールも削除
  data.schedules = data.schedules.filter(
    (schedule) => schedule.habitId !== habitId,
  );

  // 関連する達成記録も削除
  data.records = data.records.filter(
    (record) => record.habitId !== habitId,
  );

  saveAppData(data);
}
