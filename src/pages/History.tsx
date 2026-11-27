
import { useState } from "react";

import type { Dispatch, SetStateAction } from "react";
import type { AppData } from "../services/storageService";
import { getToday, getDayOfWeek, getDaysInMonth } from "../utils/date";
import { isScheduledDate } from "../services/scheduleService";
import { setRecord } from "../services/recordService";
import { loadAppData } from "../services/storageService";

type HistoryProps = {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
};

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

function History({ data, setData }: HistoryProps) {

  const today = getToday();

  const [currentMonth, setCurrentMonth] = useState(today.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedHabitId, setSelectedHabitId] = useState("all");
  const [error, setError] = useState<string | null>(null);

  const [year, month] = currentMonth.split("-").map(Number);

  const daysInMonth = getDaysInMonth(year, month);

  // 月初の曜日（月曜始まり）
  const firstDay = `${currentMonth}-01`;
  const startOffset = (getDayOfWeek(firstDay) + 6) % 7;

  // カレンダーの日付
  const calendarDays: (number | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  // 習慣の表示対象を取得
  const targetHabits =
    selectedHabitId === "all"
      ? data.habits
      : data.habits.filter((habit) => habit.id === selectedHabitId);

  // 指定日の実施予定習慣
  const getScheduledHabits = (date: string) => {
    return targetHabits.filter(
      (habit) =>
        habit.createdAt <= date &&
        isScheduledDate(habit.id, date),
    );
  };

  // カレンダーの日付の状態を取得
  const getDayStatus = (date: string) => {
    if (date > today) return "future";

    const scheduledHabits = getScheduledHabits(date);

    if (scheduledHabits.length === 0) return "none";

    const completedCount = scheduledHabits.filter((habit) =>
      data.records.some(
        (record) =>
          record.habitId === habit.id &&
          record.date === date &&
          record.completed,
      ),
    ).length;

    if (completedCount === scheduledHabits.length) {
      return "complete";
    }

    if (completedCount > 0) {
      return "partial";
    }

    return "incomplete";
  };

  // 前月・翌月へ移動
  const changeMonth = (amount: number) => {
    const date = new Date(year, month - 1 + amount, 1);

    const nextYear = date.getFullYear();
    const nextMonth = String(date.getMonth() + 1).padStart(2, "0");

    setCurrentMonth(`${nextYear}-${nextMonth}`);
  };

  // 日付を選択
  const handleSelectDate = (day: number) => {
    const date = `${currentMonth}-${String(day).padStart(2, "0")}`;

    if (date > today) return;

    if (getScheduledHabits(date).length === 0) return;

    setSelectedDate(date);
    setError(null);
  };

  // 達成状況を変更
  const handleToggle = (
    habitId: string,
    completed: boolean,
  ) => {
    try {
      setError(null);

      setRecord(habitId, selectedDate, completed);

      setData(loadAppData());
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "記録の更新に失敗しました。",
      );
    }
  };

  // 選択日の実施予定習慣
  const selectedHabits = getScheduledHabits(selectedDate);

  // 月表示用
  const monthLabel = `${year}年${month}月`;

  return (
    <div className="history-page">
      <header className="page-header">
        <h1>習慣の履歴</h1>
        <p>過去の達成状況を振り返りましょう。</p>
      </header>

      <section className="history-calendar-section">
        <div className="history-calendar-header">
          <h2>{monthLabel}</h2>

          <div className="calendar-navigation">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="前月"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={currentMonth >= today.slice(0, 7)}
              aria-label="翌月"
            >
              ›
            </button>
          </div>
        </div>

        <div className="history-calendar">
          {WEEKDAYS.map((day) => (
            <div key={day} className="calendar-weekday">
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return (
                <div
                  key={`empty-${index}`}
                  className="calendar-empty"
                />
              );
            }

            const date = `${currentMonth}-${String(day).padStart(2, "0")}`;
            const status = getDayStatus(date);
            const isSelected = selectedDate === date;
            const isToday = today === date;

            const isDisabled =
              date > today || status === "none";

            return (
              <button
                key={date}
                type="button"
                className={[
                  "calendar-day",
                  `status-${status}`,
                  isSelected ? "selected" : "",
                  isToday ? "today" : "",
                ].join(" ")}
                onClick={() => handleSelectDate(day)}
                disabled={isDisabled}
                aria-label={`${date} ${status}`}
              >
                {day}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span><i className="legend-complete" /> 全達成</span>
          <span><i className="legend-partial" /> 一部達成</span>
          <span><i className="legend-incomplete" /> 未達成</span>
        </div>
      </section>

      <section className="history-record-section">
        <div className="history-record-header">
          <div>
            <h2>達成記録</h2>
            <p>{selectedDate}</p>
          </div>

          <select
            value={selectedHabitId}
            onChange={(event) => {
              setSelectedHabitId(event.target.value);
              setError(null);
            }}
            aria-label="表示する習慣"
          >
            <option value="all">すべての習慣</option>

            {data.habits.map((habit) => (
              <option key={habit.id} value={habit.id}>
                {habit.name}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="error-message">{error}</p>}

        {selectedDate > today ? (
          <p className="empty-message">
            未来の日付は確認・編集できません。
          </p>
        ) : selectedHabits.length === 0 ? (
          <p className="empty-message">
            この日に実施予定の習慣はありません。
          </p>
        ) : (
          <div className="history-record-list">
            {selectedHabits.map((habit) => {
              const record = data.records.find(
                (item) =>
                  item.habitId === habit.id &&
                  item.date === selectedDate,
              );

              const completed = record?.completed ?? false;

              return (
                <label
                  key={habit.id}
                  className={`history-record-card ${
                    completed ? "completed" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={completed}
                    onChange={(event) =>
                      handleToggle(
                        habit.id,
                        event.target.checked,
                      )
                    }
                  />

                  <span className="history-habit-name">
                    {habit.name}
                  </span>

                  <span className="history-status">
                    {completed ? "達成" : "未達成"}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default History;
