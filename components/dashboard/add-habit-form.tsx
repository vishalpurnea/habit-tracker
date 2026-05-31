"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Habit } from "@/lib/types";

type AddHabitFormProps = {
  userId: string;
  onHabitAdded: (habit: Habit) => void;
};

export function AddHabitForm({ userId, onHabitAdded }: AddHabitFormProps) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("habits")
      .insert({ user_id: userId, name: trimmed, is_completed: false })
      .select("id, user_id, name, is_completed")
      .single();

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    onHabitAdded(data as Habit);
    setName("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="habit-name" className="sr-only">
        New habit
      </label>
      <div className="flex gap-2">
        <input
          id="habit-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a new habit…"
          disabled={loading}
          className="min-w-0 flex-1 rounded-xl border border-zinc-700/80 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Adding…" : "Add"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
