import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  loadAppData,
  saveAppData,
  type AppData,
} from "./storageService";

const STORAGE_KEY = "habit-tracker-data";

// テスト用の保存領域
let storage: Record<string, string>;

beforeEach(() => {
  storage = {};

  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage[key] ?? null,
    setItem: (key: string, value: string) => {
      storage[key] = value;
    },
    removeItem: (key: string) => {
      delete storage[key];
    },
    clear: () => {
      storage = {};
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("storageService", () => {
  it("保存データがない場合は空のデータを返す", () => {
    expect(loadAppData()).toEqual({
      habits: [],
      schedules: [],
      records: [],
    });
  });

  it("データを保存して読み込める", () => {
    const data: AppData = {
      habits: [
        {
          id: "habit-1",
          name: "読書",
          description: "毎日30分読む",
          createdAt: "2026-11-27",
        },
      ],
      schedules: [],
      records: [],
    };

    saveAppData(data);

    expect(loadAppData()).toEqual(data);
  });

  it("不正なJSONの場合はエラーを返す", () => {
    storage[STORAGE_KEY] = "{invalid json";

    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => loadAppData()).toThrow(
      "保存データを読み込めませんでした。",
    );
  });

  it("データの形式が不正な場合はエラーを返す", () => {
    storage[STORAGE_KEY] = JSON.stringify({
      habits: "これは配列ではない",
      schedules: [],
      records: [],
    });

    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => loadAppData()).toThrow(
      "保存データを読み込めませんでした。",
    );
  });
});