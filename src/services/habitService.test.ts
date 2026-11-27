import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createHabit,
  updateHabit,
  deleteHabit,
} from "./habitService";
import { loadAppData, saveAppData } from "./storageService";

let storage: Record<string, string>;

beforeEach(() => {
  storage = {};

  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage[key] ?? null,
    setItem: (key: string, value: string) => {
      storage[key] = value;
    },
  });

  vi.stubGlobal("crypto", {
    randomUUID: vi
      .fn()
      .mockReturnValueOnce("habit-1")
      .mockReturnValueOnce("schedule-1")
      .mockReturnValueOnce("habit-2")
      .mockReturnValueOnce("schedule-2"),
  });
});

describe("habitService", () => {
  it("習慣を新規登録できる", () => {
    const habit = createHabit("読書", "毎日30分読む", "daily");

    expect(habit.name).toBe("読書");
    expect(habit.description).toBe("毎日30分読む");

    const data = loadAppData();

    expect(data.habits).toHaveLength(1);
    expect(data.schedules).toHaveLength(1);
    expect(data.schedules[0].frequency).toBe("daily");
  });

  it("空の習慣名は登録できない", () => {
    expect(() => createHabit("   ", "", "daily")).toThrow(
      "習慣名を入力してください。",
    );
  });

  it("曜日指定の習慣を登録できる", () => {
    const habit = createHabit("筋トレ", "", "weekly", [1, 3, 5]);

    const data = loadAppData();
    const schedule = data.schedules.find(
      (item) => item.habitId === habit.id,
    );

    expect(schedule?.frequency).toBe("weekly");
    expect(schedule?.weekdays).toEqual([1, 3, 5]);
  });

  it("習慣の名前と説明を更新できる", () => {
    const habit = createHabit("読書", "", "daily");

    const updated = updateHabit(habit.id, "英語学習", "単語を覚える");

    expect(updated.id).toBe(habit.id);
    expect(updated.name).toBe("英語学習");
    expect(updated.description).toBe("単語を覚える");
  });

  it("存在しない習慣は更新できない", () => {
    expect(() => updateHabit("unknown", "読書", "")).toThrow(
      "指定された習慣が見つかりません。",
    );
  });

  it("習慣を削除すると関連データも削除される", () => {
    const habit = createHabit("読書", "", "daily");
    const data = loadAppData();

    data.records.push({
      habitId: habit.id,
      date: "2026-11-27",
      completed: true,
    });

    saveAppData(data);

    deleteHabit(habit.id);

    const result = loadAppData();

    expect(result.habits).toHaveLength(0);
    expect(result.schedules).toHaveLength(0);
    expect(result.records).toHaveLength(0);
  });

  it("存在しない習慣は削除できない", () => {
    expect(() => deleteHabit("unknown")).toThrow(
      "指定された習慣が見つかりません。",
    );
  });
});