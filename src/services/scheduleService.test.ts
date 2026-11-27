import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getScheduleForDate,
  isScheduledDate,
  getScheduledDates,
} from "./scheduleService";
import { saveAppData } from "./storageService";

let storage: Record<string, string>;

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

describe("scheduleService", () => {
  it("毎日の習慣は毎日実施予定になる", () => {
    saveAppData({
      habits: [],
      schedules: [
        {
          id: "schedule-1",
          habitId: "habit-1",
          frequency: "daily",
          weekdays: [],
          effectiveFrom: "2026-11-01",
        },
      ],
      records: [],
    });

    expect(isScheduledDate("habit-1", "2026-11-27")).toBe(true);
  });

  it("曜日指定の習慣は指定曜日だけ実施予定になる", () => {
    saveAppData({
      habits: [],
      schedules: [
        {
          id: "schedule-1",
          habitId: "habit-1",
          frequency: "weekly",
          weekdays: [1, 3, 5],
          effectiveFrom: "2026-11-01",
        },
      ],
      records: [],
    });

    // 2026年11月27日は金曜日
    expect(isScheduledDate("habit-1", "2026-11-27")).toBe(true);

    // 2026年11月28日は土曜日
    expect(isScheduledDate("habit-1", "2026-11-28")).toBe(false);
  });

  it("設定開始日前は実施予定にならない", () => {
    saveAppData({
      habits: [],
      schedules: [
        {
          id: "schedule-1",
          habitId: "habit-1",
          frequency: "daily",
          weekdays: [],
          effectiveFrom: "2026-11-15",
        },
      ],
      records: [],
    });

    expect(isScheduledDate("habit-1", "2026-11-14")).toBe(false);
  });

  it("日付に応じた最新のスケジュールを取得できる", () => {
    saveAppData({
      habits: [],
      schedules: [
        {
          id: "schedule-1",
          habitId: "habit-1",
          frequency: "weekly",
          weekdays: [1, 3, 5],
          effectiveFrom: "2026-11-01",
        },
        {
          id: "schedule-2",
          habitId: "habit-1",
          frequency: "daily",
          weekdays: [],
          effectiveFrom: "2026-11-15",
        },
      ],
      records: [],
    });

    expect(
      getScheduleForDate("habit-1", "2026-11-10")?.frequency,
    ).toBe("weekly");

    expect(
      getScheduleForDate("habit-1", "2026-11-20")?.frequency,
    ).toBe("daily");
  });

  it("スケジュール変更前後の実施予定日を正しく取得できる", () => {
    saveAppData({
      habits: [],
      schedules: [
        {
          id: "schedule-1",
          habitId: "habit-1",
          frequency: "weekly",
          weekdays: [1, 3, 5],
          effectiveFrom: "2026-11-01",
        },
        {
          id: "schedule-2",
          habitId: "habit-1",
          frequency: "daily",
          weekdays: [],
          effectiveFrom: "2026-11-15",
        },
      ],
      records: [],
    });

    expect(
      getScheduledDates(
        "habit-1",
        "2026-11-13",
        "2026-11-17",
      ),
    ).toEqual([
      "2026-11-13",
      "2026-11-15",
      "2026-11-16",
      "2026-11-17",
    ]);
  });

  it("該当するスケジュールがない場合は空配列を返す", () => {
    saveAppData({
      habits: [],
      schedules: [],
      records: [],
    });

    expect(
      getScheduledDates(
        "habit-1",
        "2026-11-01",
        "2026-11-07",
      ),
    ).toEqual([]);
  });
});