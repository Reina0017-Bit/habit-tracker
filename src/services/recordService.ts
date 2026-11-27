import type { HabitRecord } from "../types/habit";
import { getToday } from "../utils/date";
import { loadAppData, saveAppData } from "./storageService";
import { isScheduledDate } from "./scheduleService";

// 日付が正しい形式・実在する日付か確認する
function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === Number(date.slice(0, 4)) &&
    parsed.getMonth() + 1 === Number(date.slice(5, 7)) &&
    parsed.getDate() === Number(date.slice(8, 10))
  );
}

// 達成・未達成を記録する
export function setRecord(
  habitId: string,
  date: string,
  completed: boolean,
): HabitRecord {
  if (!isValidDate(date)) {
    throw new Error("日付が正しくありません。");
  }

  if (date > getToday()) {
    throw new Error("未来の日付は記録できません。");
  }

  const data = loadAppData();

  const habit = data.habits.find((item) => item.id === habitId);

  if (!habit) {
    throw new Error("指定された習慣が見つかりません。");
  }

  if (date < habit.createdAt) {
    throw new Error("習慣の登録日より前は記録できません。");
  }

  if (!isScheduledDate(habitId, date)) {
    throw new Error("実施予定のない日は記録できません。");
  }

  // 既存の記録があれば更新する
  const existingRecord = data.records.find(
    (record) => record.habitId === habitId && record.date === date,
  );

  if (existingRecord) {
    existingRecord.completed = completed;
    saveAppData(data);
    return existingRecord;
  }

  // 記録がなければ新規作成する
  const newRecord: HabitRecord = {
    habitId,
    date,
    completed,
  };

  data.records.push(newRecord);
  saveAppData(data);

  return newRecord;
}

// 特定の習慣・日付の記録を取得する
export function getRecord(
  habitId: string,
  date: string,
): HabitRecord | undefined {
  const data = loadAppData();

  return data.records.find(
    (record) => record.habitId === habitId && record.date === date,
  );
}

// 指定日の全記録を取得する
export function getRecordsByDate(date: string): HabitRecord[] {
  const data = loadAppData();

  return data.records.filter((record) => record.date === date);
}

// 特定の習慣の記録一覧を取得する
export function getRecordsByHabit(habitId: string): HabitRecord[] {
  const data = loadAppData();

  return data.records
    .filter((record) => record.habitId === habitId)
    .sort((a, b) => a.date.localeCompare(b.date));
}
