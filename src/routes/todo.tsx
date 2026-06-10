import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "mytakeout.todo.list.v1";

const DEFAULT_TASKS = [
  { id: 1, title: "Customer search without login", done: false, note: "Guests can browse and search for restaurants without signing up." },
  { id: 2, title: "Restaurant sign-up and password login", done: false, note: "Restaurant owners need a separate sign-up and password-based sign-in flow." },
  { id: 3, title: "Restaurant management dashboard", done: false, note: "Restaurant owners need a dashboard to manage their profile and details." },
  { id: 4, title: "Food pictures and menu upload", done: false, note: "Restaurant owners should be able to upload food images and menu files." },
  { id: 5, title: "Admin / owner control panel", done: false, note: "Owners and admins need a protected master control panel." },
  { id: 6, title: "Role-based access and security", done: false, note: "Customers, restaurant owners, and admins need the right permissions and access." },
] as const;

type TodoTask = {
  id: number;
  title: string;
  done: boolean;
  note: string;
};

export const Route = createFileRoute("/todo")({
  head: () => ({ meta: [{ title: "To-do list — MyTakeout" }] }),
  component: TodoPage,
});

function TodoPage() {
  const [tasks, setTasks] = useState<TodoTask[]>(DEFAULT_TASKS as TodoTask[]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TodoTask[];
        if (Array.isArray(parsed) && parsed.length) {
          setTasks(parsed);
        }
      }
    } catch {
      // Ignore invalid stored data and keep the default list.
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const completed = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  };

  const resetTasks = () => {
    setTasks(DEFAULT_TASKS as TodoTask[]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">Project checklist</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Implementation to-do list</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            This checklist tracks the main build phases for the customer, restaurant-owner, and admin work you want to add to the app.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 p-4">
            <div className="rounded-full bg-brand/10 px-3 py-1 text-sm font-semibold text-brand">{completed} of {tasks.length} complete</div>
            <Button type="button" variant="outline" size="sm" onClick={resetTasks}>
              <RotateCcw className="mr-2 size-4" /> Reset list
            </Button>
          </div>
        </section>

        <section className="space-y-4">
          {tasks.map((task, index) => (
            <article
              key={task.id}
              className={`rounded-2xl border p-5 shadow-sm transition-all ${task.done ? "border-brand/40 bg-brand/5" : "border-border bg-card hover:border-brand/30"}`}
            >
              <label className="flex cursor-pointer items-start gap-4">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="mt-0.5 rounded-full border border-border bg-background p-1 text-brand transition hover:border-brand/60"
                  aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                >
                  {task.done ? <CheckCircle2 className="size-5" /> : <Circle className="size-5" />}
                </button>
                <span className="flex-1">
                  <span className="flex items-center gap-2 text-base font-semibold text-foreground">
                    <span className="text-muted-foreground">{index + 1}.</span>
                    {task.title}
                  </span>
                  <p className="mt-1 text-sm text-muted-foreground">{task.note}</p>
                </span>
              </label>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
