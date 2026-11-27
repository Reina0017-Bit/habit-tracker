import { describe, expect, it } from "vitest";
import {
  getToday,
  getDayOfWeek,
  getDaysInMonth,
  addDays,
} from "./date";

describe("date utilities", () => {
  it("日付をYYYY-MM-DD形式で取得できる", () => {
    expect(getToday()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("曜日を取得できる（日曜=0）", () => {
    expect(getDayOfWeek("2026-11-27")).toBe(5);
  });

  it("月の日数を取得できる", () => {
    expect(getDaysInMonth(2026, 11)).toBe(30);
    expect(getDaysInMonth(2024, 2)).toBe(29);
  });

  it("日付を指定日数だけ進められる", () => {
    expect(addDays("2026-11-27", 1)).toBe("2026-11-28");
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
  });
});