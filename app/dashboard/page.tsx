import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { HabitsPanel } from "@/components/dashboard/habits-panel";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import type { Habit } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: habits, error } = await supabase
    .from("habits")
    .select("id, user_id, name, is_completed")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to fetch habits:", error.message);
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-full flex-1 bg-zinc-950">
      <header className="border-b border-zinc-800/80 bg-zinc-900/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-5 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-50">
              Your Habits
            </h1>
            <p className="mt-0.5 text-sm text-zinc-500">{today}</p>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-400"
          >
            Could not load habits. Check that Row Level Security policies allow
            read access for authenticated users.
          </div>
        ) : (
          <HabitsPanel
            initialHabits={(habits as Habit[]) ?? []}
            userId={user.id}
          />
        )}
      </main>
    </div>
  );
}
