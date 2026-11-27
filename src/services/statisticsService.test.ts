import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  calculateDailyRate,
  calculateWeeklyRate,
  calculateMonthlyRate,
  calculateHabitRate,
  calculateStreak,
} from "./statisticsService";
import { getToday, addDays, getDayOfWeek } from "../utils/date";
import { getScheduledDates } from "./scheduleService";
import { saveAppData, loadAppData } from "./storageService";

let storage: Record<string, string>;

const today = getToday();
const habitId = "habit-1";
const anotherHabitId = "habit-2";

beforeEach(() => {
  storage = {};

  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage[key] ?? null,
    setItem: (key: string, value: string) => {
      storage[key] = value;
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// テスト用の習慣データを作成する
function setupDailyHabit() {
  saveAppData({
    habits: [
      {
        id: habitId,
        name: "読書",
        description: "",
        createdAt: "2020-01-01",
      },
      {
        id: anotherHabitId,
        name: "筋トレ",
        description: "",
        createdAt: "2020-01-01",
      },
    ],
    schedules: [
      {
        id: "schedule-1",
        habitId,
        frequency: "daily",
        weekdays: [],
        effectiveFrom: "2020-01-01",
      },
      {
        id: "schedule-2",
        habitId: anotherHabitId,
        frequency: "daily",
        weekdays: [],
        effectiveFrom: "2020-01-01",
      },
    ],
    records: [],
  });
}

describe("statisticsService", () => {
  it("今日の達成率を計算できる", () => {
    setupDailyHabit();

    const data = loadAppData();

    data.records.push({
      habitId,
      date: today,
      completed: true,
    });

    saveAppData(data);

    const result = calculateDailyRate(today);

    expect(result.completed).toBe(1);
    expect(result.total).toBe(2);
    expect(result.rate).toBe(50);
  });

  it("未記録は未達成として集計する", () => {
    setupDailyHabit();

    const result = calculateDailyRate(today);

    expect(result.completed).toBe(0);
    expect(result.total).toBe(2);
    expect(result.rate).toBe(0);
  });

  it("実施予定がない日はnullを返す", () => {
    saveAppData({
      habits: [],
      schedules: [],
      records: [],
    });

    const result = calculateDailyRate(today);

    expect(result.completed).toBe(0);
    expect(result.total).toBe(0);
    expect(result.rate).toBeNull();
  });

  it("週間達成率を月曜日から計算できる", () => {
    setupDailyHabit();

    const monday = addDays(today, -((getDayOfWeek(today) + 6) % 7));

    const elapsedDays =
      Math.floor(
        (new Date(`${today}T00:00:00`).getTime() -
          new Date(`${monday}T00:00:00`).getTime()) /
          86400000,
      ) + 1;

    const data = loadAppData();

    // 今週の今日までの記録をすべて達成にする
    for (let i = 0; i < elapsedDays; i++) {
      data.records.push({
        habitId,
        date: addDays(monday, i),
        completed: true,
      });
    }

    saveAppData(data);

    const result = calculateWeeklyRate(today);

    expect(result.completed).toBe(elapsedDays);
    expect(result.total).toBe(elapsedDays * 2);
    expect(result.rate).toBe(50);
  });

  it("月間達成率を計算できる", () => {
    setupDailyHabit();

    const year = Number(today.slice(0, 4));
    const month = Number(today.slice(5, 7));
    const elapsedDays = Number(today.slice(8, 10));

    const data = loadAppData();

    for (let i = 1; i <= elapsedDays; i++) {
      data.records.push({
        habitId,
        date: `${today.slice(0, 7)}-${String(i).padStart(2, "0")}`,
        completed: true,
      });
    }

    saveAppData(data);

    const result = calculateMonthlyRate(year, month);

    expect(result.completed).toBe(elapsedDays);
    expect(result.total).toBe(elapsedDays * 2);
    expect(result.rate).toBe(50);
  });

  it("特定の習慣だけの達成率を計算できる", () => {
    setupDailyHabit();

    const data = loadAppData();

    data.records.push({
      habitId,
      date: today,
      completed: true,
    });

    saveAppData(data);

    const result = calculateHabitRate(habitId, today, today);

    expect(result.completed).toBe(1);
    expect(result.total).toBe(1);
    expect(result.rate).toBe(100);
  });

  it("連続達成日数を計算できる", () => {
    setupDailyHabit();

    const dates = getScheduledDates(
      habitId,
      addDays(today, -4),
      today,
    );

    const data = loadAppData();

    for (const date of dates) {
      data.records.push({
        habitId,
        date,
        completed: true,
      });
    }

    saveAppData(data);

    expect(calculateStreak(habitId)).toBe(dates.length);
  });

  it("未達成の日があると連続達成日数が途切れる", () => {
    setupDailyHabit();

    const dates = getScheduledDates(
      habitId,
      addDays(today, -4),
      today,
    );

    const data = loadAppData();

    // 今日だけ未達成にする
    for (const date of dates) {
      data.records.push({
        habitId,
        date,
        completed: date !== today,
      });
    }

    saveAppData(data);

    expect(calculateStreak(habitId)).toBe(0);
  });

  it("存在しない習慣の連続達成日数は0になる", () => {
    setupDailyHabit();

    expect(calculateStreak("unknown")).toBe(0);
  });
});