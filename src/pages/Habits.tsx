
import { useState } from "react";

import type { Dispatch, SetStateAction } from "react";
import type { AppData } from "../services/storageService";
import {
  createHabit,
  updateHabit,
  deleteHabit,
} from "../services/habitService";
import {
  getScheduleForDate,
  updateSchedule,
} from "../services/scheduleService";
import { loadAppData } from "../services/storageService";
import { getToday } from "../utils/date";

type HabitsProps = {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
};

const WEEKDAYS = [
  { label: "日", value: 0 },
  { label: "月", value: 1 },
  { label: "火", value: 2 },
  { label: "水", value: 3 },
  { label: "木", value: 4 },
  { label: "金", value: 5 },
  { label: "土", value: 6 },
];

function Habits({ data, setData }: HabitsProps) {

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
  const [weekdays, setWeekdays] = useState<number[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const today = getToday();

  // 習慣の追加・更新
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setError(null);

      if (editingId) {
        updateHabit(editingId, name, description);

        const currentSchedule = getScheduleForDate(editingId, today);

        const scheduleChanged =
          currentSchedule?.frequency !== frequency ||
          (frequency === "weekly" &&
            [...weekdays].sort().join(",") !==
              [...(currentSchedule?.weekdays ?? [])].sort().join(","));

        if (scheduleChanged) {
          updateSchedule(editingId, frequency, weekdays);
        }
      } else {
        createHabit(name, description, frequency, weekdays);
      }

      setData(loadAppData());
      resetForm();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "保存に失敗しました。",
      );
    }
  };

  // フォームを初期状態に戻す
  const resetForm = () => {
    setName("");
    setDescription("");
    setFrequency("daily");
    setWeekdays([]);
    setEditingId(null);
    setError(null);
  };

  // 編集開始
  const handleEdit = (habitId: string) => {
    const habit = data.habits.find((item) => item.id === habitId);

    if (!habit) return;

    const schedule = getScheduleForDate(habitId, today);

    setName(habit.name);
    setDescription(habit.description);
    setFrequency(schedule?.frequency ?? "daily");
    setWeekdays(schedule?.weekdays ?? []);
    setEditingId(habitId);
    setError(null);
  };

  // 習慣を削除
  const handleDelete = (habitId: string) => {
    const confirmed = window.confirm(
      "この習慣と関連する達成記録をすべて削除します。よろしいですか？",
    );

    if (!confirmed) return;

    try {
      deleteHabit(habitId);
      setData(loadAppData());

      if (editingId === habitId) {
        resetForm();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "削除に失敗しました。",
      );
    }
  };

  // 曜日の選択切り替え
  const toggleWeekday = (day: number) => {
    setWeekdays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day].sort(),
    );
  };

  return (
    <div className="habits-page">
      <header className="page-header">
        <h1>習慣管理</h1>
        <p>毎日の習慣を登録・編集しましょう。</p>
      </header>

      <section className="habit-form-section">
        <h2>{editingId ? "習慣を編集" : "新しい習慣を追加"}</h2>

        <form onSubmit={handleSubmit} className="habit-form">
          <div className="form-field">
            <label htmlFor="habit-name">習慣名 *</label>
            <input
              id="habit-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="例：読書、運動、英語学習"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="habit-description">説明</label>
            <textarea
              id="habit-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="習慣の内容を入力（任意）"
              rows={3}
            />
          </div>

          <div className="form-field">
            <label>実施頻度</label>

            <div className="frequency-options">
              <label>
                <input
                  type="radio"
                  name="frequency"
                  checked={frequency === "daily"}
                  onChange={() => setFrequency("daily")}
                />
                毎日
              </label>

              <label>
                <input
                  type="radio"
                  name="frequency"
                  checked={frequency === "weekly"}
                  onChange={() => setFrequency("weekly")}
                />
                曜日指定
              </label>
            </div>
          </div>

          {frequency === "weekly" && (
            <div className="form-field">
              <label>実施する曜日</label>

              <div className="weekday-options">
                {WEEKDAYS.map((day) => (
                  <label
                    key={day.value}
                    className={
                      weekdays.includes(day.value) ? "selected" : ""
                    }
                  >
                    <input
                      type="checkbox"
                      checked={weekdays.includes(day.value)}
                      onChange={() => toggleWeekday(day.value)}
                    />
                    {day.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {error && <p className="error-message">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="primary-button">
              {editingId ? "変更を保存" : "習慣を登録"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                キャンセル
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="registered-habits-section">
        <div className="section-heading">
          <h2>登録済みの習慣</h2>
          <span>{data.habits.length}件</span>
        </div>

        {data.habits.length === 0 ? (
          <p className="empty-message">
            まだ習慣が登録されていません。
          </p>
        ) : (
          <div className="registered-habits-list">
            {data.habits.map((habit) => {
              const schedule = getScheduleForDate(habit.id, today);

              const frequencyLabel =
                schedule?.frequency === "daily"
                  ? "毎日"
                  : (schedule?.weekdays ?? [])
                      .sort((a, b) => a - b)
                      .map(
                        (day) =>
                          WEEKDAYS.find((item) => item.value === day)?.label,
                      )
                      .join("・");

              return (
                <article key={habit.id} className="registered-habit-card">
                  <div className="registered-habit-info">
                    <h3>{habit.name}</h3>

                    {habit.description && (
                      <p>{habit.description}</p>
                    )}

                    <span className="frequency-label">
                      {frequencyLabel}
                    </span>
                  </div>

                  <div className="habit-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => handleEdit(habit.id)}
                    >
                      編集
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(habit.id)}
                    >
                      削除
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Habits;
