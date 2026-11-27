
import { useEffect, useState } from "react";
import type { Habit, HabitSchedule, HabitRecord } from "../types/habit";
import { loadAppData, saveAppData } from "../services/storageService";

type AppData = {
  habits: Habit[];
  schedules: HabitSchedule[];
  records: HabitRecord[];
};

export function useHabits() {
  const [data, setData] = useState<AppData>(() => loadAppData());

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  return {
    data,
    setData,
  };
}
