import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  setRecord,
  getRecord,
  getRecordsByDate,
  getRecordsByHabit,
} from "./recordService";
import { getToday, addDays, getDayOfWeek } from "../utils/date";
import { saveAppData, loadAppData } from "./storageService";

let storage: Record<string, string>;

const habitId = "habit-1";
const today = getToday();
const yesterday = addDays(today, -1);

beforeEach(() => {
  storage = {};

  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage[key] ?? null,
    setItem: (key: string, value: string) => {
      storage[key] = value;
    },
  });

  // テスト用の習慣とスケジュールを登録
  saveAppData({
    habits: [
      {
        id: habitId,
        name: "読書",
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
    ],
    records: [],
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("recordService", () => {
  it("達成記録を新規登録できる", () => {
    const record = setRecord(habitId, today, true);

    expect(record.habitId).toBe(habitId);
    expect(record.date).toBe(today);
    expect(record.completed).toBe(true);

    expect(loadAppData().records).toHaveLength(1);
  });

  it("既存の記録を更新できる", () => {
    setRecord(habitId, today, true);
    setRecord(habitId, today, false);

    const data = loadAppData();

    expect(data.records).toHaveLength(1);
    expect(data.records[0].completed).toBe(false);
  });

  it("過去の日付も記録できる", () => {
    const record = setRecord(habitId, yesterday, true);

    expect(record.date).toBe(yesterday);
    expect(record.completed).toBe(true);
  });

  it("未来の日付は記録できない", () => {
    const tomorrow = addDays(today, 1);

    expect(() => setRecord(habitId, tomorrow, true)).toThrow(
      "未来の日付は記録できません。",
    );
  });

  it("不正な日付は記録できない", () => {
    expect(() => setRecord(habitId, "2026-02-30", true)).toThrow(
      "日付が正しくありません。",
    );
  });

  it("実施予定のない日は記録できない", () => {
    const data = loadAppData();

    data.schedules[0].frequency = "weekly";
    data.schedules[0].weekdays = [getDayOfWeek(today)];

    saveAppData(data);

    expect(() => setRecord(habitId, yesterday, true)).toThrow(
      "実施予定のない日は記録できません。",
    );
  });

  it("特定の日付の記録を取得できる", () => {
    setRecord(habitId, today, true);

    expect(getRecord(habitId, today)?.completed).toBe(true);
    expect(getRecord(habitId, yesterday)).toBeUndefined();
  });

  it("指定日の全記録を取得できる", () => {
    setRecord(habitId, today, true);

    const records = getRecordsByDate(today);

    expect(records).toHaveLength(1);
    expect(records[0].date).toBe(today);
  });

  it("習慣ごとの記録を日付順に取得できる", () => {
    const twoDaysAgo = addDays(today, -2);

    setRecord(habitId, today, true);
    setRecord(habitId, yesterday, false);
    setRecord(habitId, twoDaysAgo, true);

    const records = getRecordsByHabit(habitId);

    expect(records).toHaveLength(3);
    expect(records.map((record) => record.date)).toEqual([
      twoDaysAgo,
      yesterday,
      today,
    ]);
  });
});
