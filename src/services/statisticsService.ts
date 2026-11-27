import { addDays, getDayOfWeek, getDaysInMonth, getToday } from "../utils/date";
import { loadAppData } from "./storageService";
import { getScheduledDates } from "./scheduleService";

// 達成率の集計結果
export type RateSummary = {
  completed: number;
  total: number;
  rate: number | null;
};

// 指定期間の達成率を計算する共通処理
function calculateRate(
  startDate: string,
  endDate: string,
  habitIds?: string[],
): RateSummary {
  const today = getToday();

  // 未来の日付は集計対象にしない
  const effectiveEnd = endDate > today ? today : endDate;

  if (startDate > effectiveEnd) {
    return {
      completed: 0,
      total: 0,
      rate: null,
    };
  }

  const data = loadAppData();

  const habits = data.habits.filter(
    (habit) => !habitIds || habitIds.includes(habit.id),
  );

  let total = 0;
  let completed = 0;

  for (const habit of habits) {
    // 期間内の実施予定日を取得
    const scheduledDates = getScheduledDates(
      habit.id,
      startDate,
      effectiveEnd,
    );

    const completedDates = new Set(
      data.records
        .filter(
          (record) =>
            record.habitId === habit.id && record.completed,
        )
        .map((record) => record.date),
    );

    for (const date of scheduledDates) {
      total++;

      if (completedDates.has(date)) {
        completed++;
      }
    }
  }

  return {
    completed,
    total,
    rate: total === 0 ? null : Math.round((completed / total) * 100),
  };
}

// 1日の達成率
export function calculateDailyRate(
  date: string,
  habitIds?: string[],
): RateSummary {
  return calculateRate(date, date, habitIds);
}

// 週間達成率（月曜日〜日曜日）
export function calculateWeeklyRate(
  date: string,
  habitIds?: string[],
): RateSummary {
  const dayOfWeek = getDayOfWeek(date);

  // 月曜日を週の開始日にする
  const monday = addDays(date, -((dayOfWeek + 6) % 7));
  const sunday = addDays(monday, 6);

  return calculateRate(monday, sunday, habitIds);
}

// 月間達成率
export function calculateMonthlyRate(
  year: number,
  month: number,
  habitIds?: string[],
): RateSummary {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    throw new Error("年月が正しくありません。");
  }

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate =
    `${year}-${String(month).padStart(2, "0")}-` +
    `${getDaysInMonth(year, month)}`;

  return calculateRate(startDate, endDate, habitIds);
}

// 特定の習慣の期間達成率
export function calculateHabitRate(
  habitId: string,
  startDate: string,
  endDate: string,
): RateSummary {
  return calculateRate(startDate, endDate, [habitId]);
}

// 習慣ごとの連続達成日数
export function calculateStreak(
  habitId: string,
  date: string = getToday(),
): number {
  const data = loadAppData();

  const habit = data.habits.find((item) => item.id === habitId);

  if (!habit) {
    return 0;
  }

  // 未来の日付を基準にしない
  const today = getToday();
  const endDate = date > today ? today : date;

  if (endDate < habit.createdAt) {
    return 0;
  }

  // 登録日から基準日までの実施予定日を取得
  const scheduledDates = getScheduledDates(
    habitId,
    habit.createdAt,
    endDate,
  );

  // 新しい日付から順番に確認する
  scheduledDates.reverse();

  const completedDates = new Set(
    data.records
      .filter(
        (record) =>
          record.habitId === habitId && record.completed,
      )
      .map((record) => record.date),
  );

  let streak = 0;

  for (const scheduledDate of scheduledDates) {
    if (!completedDates.has(scheduledDate)) {
      break;
    }

    streak++;
  }

  return streak;
}