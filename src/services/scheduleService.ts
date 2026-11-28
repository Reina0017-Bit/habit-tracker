import type { HabitSchedule } from "../types/habit";
import { addDays, getDayOfWeek, getToday } from "../utils/date";
import { loadAppData, saveAppData } from "./storageService";

// 指定日に有効なスケジュールを取得する
export function getScheduleForDate(
  habitId: string,
  date: string,
): HabitSchedule | undefined {
  const data = loadAppData();

  // 指定日以前に開始したスケジュールを取得
  const schedules = data.schedules
    .filter(
      (schedule) =>
        schedule.habitId === habitId &&
        schedule.effectiveFrom <= date,
    )
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));

  // 最も新しい設定を返す
  return schedules[0];
}

// 指定日に習慣の実施予定があるか判定する
export function isScheduledDate(
  habitId: string,
  date: string,
): boolean {
  const schedule = getScheduleForDate(habitId, date);

  if (!schedule) {
    return false;
  }

  // 毎日設定なら常に実施予定
  if (schedule.frequency === "daily") {
    return true;
  }

  // 曜日指定なら、その曜日が設定されているか確認
  const dayOfWeek = getDayOfWeek(date);

  return schedule.weekdays.includes(dayOfWeek);
}

// 指定期間内の実施予定日を取得する
export function getScheduledDates(
  habitId: string,
  startDate: string,
  endDate: string,
): string[] {
  if (startDate > endDate) {
    return [];
  }

  const data = loadAppData();

  const schedules = data.schedules
    .filter((schedule) => schedule.habitId === habitId)
    .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));

  const result: string[] = [];

  let currentDate = startDate;

  while (currentDate <= endDate) {
    // その日までに適用される最新の設定を探す
    const schedule = [...schedules]
      .reverse()
      .find((item) => item.effectiveFrom <= currentDate);

    if (schedule) {
      const isScheduled =
        schedule.frequency === "daily" ||
        schedule.weekdays.includes(getDayOfWeek(currentDate));

      if (isScheduled) {
        result.push(currentDate);
      }
    }

    currentDate = addDays(currentDate, 1);
  }

  return result;
}


// 習慣の実施頻度を変更する
export function updateSchedule(
  habitId: string,
  frequency: "daily" | "weekly",
  weekdays: number[] = [],
): HabitSchedule {
  const data = loadAppData();

  // 習慣が存在するか確認
  const habitExists = data.habits.some(
    (habit) => habit.id === habitId,
  );

  if (!habitExists) {
    throw new Error("指定された習慣が見つかりません。");
  }

  // 曜日設定のバリデーション
  if (
    frequency === "weekly" &&
    (weekdays.length === 0 ||
      weekdays.some(
        (day) => !Number.isInteger(day) || day < 0 || day > 6,
      ))
  ) {
    throw new Error("曜日を正しく設定してください。");
  }

  const today = getToday();

  const newSchedule: HabitSchedule = {
    id: crypto.randomUUID(),
    habitId,
    frequency,
    weekdays:
      frequency === "daily" ? [] : [...new Set(weekdays)],
    effectiveFrom: today,
  };

  // 同じ日に複数回変更した場合は、その日の設定を上書き
  const existingIndex = data.schedules.findIndex(
    (schedule) =>
      schedule.habitId === habitId &&
      schedule.effectiveFrom === today,
  );

  if (existingIndex >= 0) {
    data.schedules[existingIndex] = newSchedule;
  } else {
    data.schedules.push(newSchedule);
  }

  saveAppData(data);

  return newSchedule;
}

// 指定したデータ内から実施予定か判定する
export function isScheduledDateFromData(
  schedules: HabitSchedule[],
  habitId: string,
  date: string,
): boolean {
  const schedule = schedules
    .filter(
      (item) =>
        item.habitId === habitId &&
        item.effectiveFrom <= date,
    )
    .sort((a, b) =>
      b.effectiveFrom.localeCompare(a.effectiveFrom),
    )[0];

  if (!schedule) {
    return false;
  }

  if (schedule.frequency === "daily") {
    return true;
  }

  return schedule.weekdays.includes(getDayOfWeek(date));
}
