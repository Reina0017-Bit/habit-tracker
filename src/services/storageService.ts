import type { Habit, HabitSchedule, HabitRecord } from "../types/habit";

// アプリ全体の保存データの型
export type AppData = {
  habits: Habit[];
  schedules: HabitSchedule[];
  records: HabitRecord[];
};

// localStorageで使用するキー
const STORAGE_KEY = "habit-tracker-data";

// 空のデータを作成する
function createEmptyData(): AppData {
  return {
    habits: [],
    schedules: [],
    records: [],
  };
}

// オブジェクトかどうかを判定する
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Habitのデータが正しいか判定する
function isHabit(value: unknown): value is Habit {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.createdAt === "string"
  );
}

// HabitScheduleのデータが正しいか判定する
function isHabitSchedule(value: unknown): value is HabitSchedule {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.habitId === "string" &&
    (value.frequency === "daily" || value.frequency === "weekly") &&
    Array.isArray(value.weekdays) &&
    value.weekdays.every(
      (day) =>
        typeof day === "number" &&
        Number.isInteger(day) &&
        day >= 0 &&
        day <= 6,
    ) &&
    typeof value.effectiveFrom === "string"
  );
}

// HabitRecordのデータが正しいか判定する
function isHabitRecord(value: unknown): value is HabitRecord {
  return (
    isObject(value) &&
    typeof value.habitId === "string" &&
    typeof value.date === "string" &&
    typeof value.completed === "boolean"
  );
}

// 保存データ全体が正しいか判定する
function isAppData(value: unknown): value is AppData {
  return (
    isObject(value) &&
    Array.isArray(value.habits) &&
    value.habits.every(isHabit) &&
    Array.isArray(value.schedules) &&
    value.schedules.every(isHabitSchedule) &&
    Array.isArray(value.records) &&
    value.records.every(isHabitRecord)
  );
}

// データを読み込む
export function loadAppData(): AppData {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData === null) {
      return createEmptyData();
    }

    const parsedData: unknown = JSON.parse(savedData);

    if (!isAppData(parsedData)) {
      throw new Error("保存データの形式が正しくありません。");
    }

    return parsedData;
    } catch (error) {
    console.error("データの読み込みに失敗しました。", error);
    throw new Error("保存データを読み込めませんでした。", {
        cause: error,
    });
    }
}

// データを保存する
export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
    console.error("データの読み込みに失敗しました。", error);
    throw new Error("保存データを読み込めませんでした。", {
        cause: error,
    });
    }
}
