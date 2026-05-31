"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Habit } from "@/lib/types";

type HabitListProps = {
  habits: Habit[];
  onHabitsChange: (habits: Habit[]) => void;
};

export function HabitList({ habits, onHabitsChange }: HabitListProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function handleToggle(habit: Habit) {
    const nextCompleted = !habit.is_completed;

    onHabitsChange(
      habits.map((h) =>
        h.id === habit.id ? { ...h, is_completed: nextCompleted } : h,
      ),
    );

    setTogglingId(habit.id);

    const supabase = createClient();
    const { error } = await supabase
      .from("habits")
      .update({ is_completed: nextCompleted })
      .eq("id", habit.id);

    setTogglingId(null);

    if (error) {
      onHabitsChange(
        habits.map((h) =>
          h.id === habit.id ? { ...h, is_completed: habit.is_completed } : h,
        ),
      );
    }
  }

  if (habits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-700/60 bg-zinc-900/40 px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800">
          <svg
            className="h-6 w-6 text-zinc-500"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-zinc-300">No habits yet</p>
        <p className="mt-1 text-sm text-zinc-500">
          Add your first habit above to get started.
        </p>
      </div>
    );
  }

  const completedCount = habits.filter((h) => h.is_completed).length;
  const progress = habits.length
    ? Math.round((completedCount / habits.length) * 100)
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-400">
          {completedCount} of {habits.length} completed
        </span>
        <span className="font-medium text-emerald-400">{progress}%</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="divide-y divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
        {habits.map((habit) => (
          <li
            key={habit.id}
            className="flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-800/40"
          >
            <label className="relative flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={habit.is_completed}
                disabled={togglingId === habit.id}
                onChange={() => handleToggle(habit)}
                className="peer sr-only"
              />
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                  habit.is_completed
                    ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                    : "border-zinc-600 bg-zinc-900 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500/40"
                } ${togglingId === habit.id ? "opacity-60" : ""}`}
                aria-hidden="true"
              >
                {habit.is_completed && (
                  <svg
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={3}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m4.5 12.75 6 6 9-13.5"
                    />
                  </svg>
                )}
              </span>
              <span className="sr-only">
                Mark &quot;{habit.name}&quot; as{" "}
                {habit.is_completed ? "incomplete" : "complete"}
              </span>
            </label>

            <span
              className={`flex-1 text-sm font-medium transition ${
                habit.is_completed
                  ? "text-zinc-500 line-through"
                  : "text-zinc-100"
              }`}
            >
              {habit.name}
            </span>

            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                habit.is_completed
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {habit.is_completed ? "Done" : "Pending"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
