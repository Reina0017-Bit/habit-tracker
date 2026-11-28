
import { useState } from "react";

import type { Dispatch, SetStateAction } from "react";
import type { AppData } from "../services/storageService";
import { getToday } from "../utils/date";
import { isScheduledDateFromData } from "../services/scheduleService";
import { setRecord } from "../services/recordService";
import { loadAppData } from "../services/storageService";
import {
  calculateDailyRate,
  calculateWeeklyRate,
  calculateMonthlyRate,
  calculateStreak,
} from "../services/statisticsService";

type DashboardProps = {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
};

function Dashboard({ data, setData }: DashboardProps) {
  const [error, setError] = useState<string | null>(null);

  const today = getToday();

  // 今日実施する習慣だけを抽出
  const todayHabits = data.habits.filter((habit) =>
    isScheduledDateFromData(data.schedules, habit.id, today),
  );

  // 今日の達成状況
  const dailyRate = calculateDailyRate(today);

  // 習慣の達成状況を切り替える
  const handleToggle = (habitId: string, completed: boolean) => {
    try {
      setError(null);

      setRecord(habitId, today, completed);

      // localStorageの最新データをReactに反映
      setData(loadAppData());
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "記録の更新に失敗しました。",
      );
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>おかえりなさい！</h1>
          <p>今日も少しずつ習慣を積み重ねていきましょう。</p>
        </div>
      </header>

      <section className="summary-section">
        <div className="summary-card">
          <p>今日の達成率</p>
          <strong>
            {dailyRate.rate === null ? "—" : `${dailyRate.rate}%`}
          </strong>
        </div>

        <div className="summary-card">
          <p>今日の達成数</p>
          <strong>
            {dailyRate.completed} / {dailyRate.total}
          </strong>
        </div>
      </section>

      <section className="today-section">
        <div className="section-heading">
          <h2>今日の習慣</h2>
          <span>{todayHabits.length}件</span>
        </div>

        {error && <p className="error-message">{error}</p>}

        {todayHabits.length === 0 ? (
          <p className="empty-message">
            今日の習慣はまだありません。
            習慣管理から登録してみましょう！
          </p>
        ) : (
          <div className="habit-list">
            {todayHabits.map((habit) => {
              const record = data.records.find(
                (item) =>
                  item.habitId === habit.id &&
                  item.date === today,
              );

              const completed = record?.completed ?? false;

              return (
                <label
                  key={habit.id}
                  className={`today-habit-card ${
                    completed ? "completed" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={completed}
                    onChange={(event) =>
                      handleToggle(habit.id, event.target.checked)
                    }
                  />

                  <div className="habit-info">
                    <span className="habit-name">{habit.name}</span>

                    {habit.description && (
                      <span className="habit-description">
                        {habit.description}
                      </span>
                    )}
                  </div>

                  <span className="habit-status">
                    {completed ? "達成！" : "未達成"}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </section>
      
      <section className="analytics-section">
        <div className="section-heading">
          <h2>習慣別の分析</h2>
        </div>

        {data.habits.length === 0 ? (
          <p className="empty-message">
            分析できる習慣がまだありません。
          </p>
        ) : (
          <div className="analytics-list">
            {data.habits.map((habit) => {
              const weeklyRate = calculateWeeklyRate(today, [habit.id]);

              const [year, month] = today.split("-").map(Number);

              const monthlyRate = calculateMonthlyRate(
                year,
                month,
                [habit.id],
              );

              const streak = calculateStreak(habit.id, today);

              return (
                <article
                  key={habit.id}
                  className="analytics-card"
                >
                  <h3>{habit.name}</h3>

                  <div className="analytics-stats">
                    <div>
                      <span>週間達成率</span>
                      <strong>
                        {weeklyRate.rate === null
                          ? "—"
                          : `${weeklyRate.rate}%`}
                      </strong>
                    </div>

                    <div>
                      <span>月間達成率</span>
                      <strong>
                        {monthlyRate.rate === null
                          ? "—"
                          : `${monthlyRate.rate}%`}
                      </strong>
                    </div>

                    <div>
                      <span>連続達成</span>
                      <strong>{streak}日</strong>
                    </div>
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

export default Dashboard;
