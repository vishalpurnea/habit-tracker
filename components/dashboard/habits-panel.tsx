"use client";

import { useState } from "react";
import { AddHabitForm } from "@/components/dashboard/add-habit-form";
import { HabitList } from "@/components/dashboard/habit-list";
import type { Habit } from "@/lib/types";

type HabitsPanelProps = {
  initialHabits: Habit[];
  userId: string;
};

export function HabitsPanel({ initialHabits, userId }: HabitsPanelProps) {
  const [habits, setHabits] = useState<Habit[]>(initialHabits);

  function handleHabitAdded(habit: Habit) {
    setHabits((prev) =>
      [...prev, habit].sort((a, b) => a.name.localeCompare(b.name)),
    );
  }

  return (
    <div className="space-y-6">
      <AddHabitForm userId={userId} onHabitAdded={handleHabitAdded} />
      <HabitList habits={habits} onHabitsChange={setHabits} />
    </div>
  );
}
