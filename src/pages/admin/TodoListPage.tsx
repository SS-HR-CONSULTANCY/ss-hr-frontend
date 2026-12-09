import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Check,
  CheckSquare,
  Edit2,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  adminClearCompletedTodos,
  adminCreateTodo,
  adminDeleteTodo,
  adminFetchTodos,
  adminUpdateTodo,
  type ITodo,
  type TodoInput,
  type TodoPriority,
} from "@/utils/apis/adminTodoApi";

const TODOS_KEY = ["admin-todos"];

type FilterKey = "all" | "active" | "today" | "overdue" | "completed";

const PRIORITY_CONFIG: Record<TodoPriority, { label: string; badge: string }> = {
  high: {
    label: "High",
    badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
  },
  medium: {
    label: "Medium",
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  },
  low: {
    label: "Low",
    badge: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
};

const PRIORITY_RANK: Record<TodoPriority, number> = { high: 0, medium: 1, low: 2 };

// Local-time YYYY-MM-DD (toISOString would shift the date for IST users)
const getTodayString = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatDue = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// Whole days from `from` to `to` (both YYYY-MM-DD); UTC avoids DST off-by-one
const daysBetween = (from: string, to: string) => {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000);
};

const getRemaining = (t: ITodo, today: string): { label: string; cls: string } => {
  if (t.completed) {
    return {
      label: "Done",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
    };
  }
  if (!t.dueDate) {
    return {
      label: "No due date",
      cls: "bg-gray-50 text-slate-500 border-gray-200 dark:bg-gray-900 dark:text-slate-400 dark:border-gray-700",
    };
  }
  const days = daysBetween(today, t.dueDate);
  if (days < 0) {
    const n = Math.abs(days);
    return {
      label: `${n} day${n === 1 ? "" : "s"} overdue`,
      cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
    };
  }
  if (days === 0) {
    return {
      label: "Due today",
      cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900",
    };
  }
  return {
    label: `${days} day${days === 1 ? "" : "s"} left`,
    cls:
      days <= 3
        ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900"
        : "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-900",
  };
};

const errorMessage = (err: any, fallback: string) => err?.response?.data?.message || fallback;

const inputCls =
  "h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#00b5cc] focus:ring-2 focus:ring-[#00b5cc]/20 dark:border-gray-800 dark:bg-gray-900 dark:text-slate-200";

const TodoListPage: React.FC = () => {
  const queryClient = useQueryClient();
  const today = getTodayString();

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<TodoPriority>("high");
  const [dueDate, setDueDate] = useState(getTodayString);
  const [showNotes, setShowNotes] = useState(false);

  const [filter, setFilter] = useState<FilterKey>("active");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<TodoInput>({});

  const { data: todos = [], isLoading } = useQuery({
    queryKey: TODOS_KEY,
    queryFn: adminFetchTodos,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: TODOS_KEY });

  const createMutation = useMutation({
    mutationFn: adminCreateTodo,
    onSuccess: () => {
      invalidate();
      setTitle("");
      setNotes("");
      setDueDate(getTodayString());
      setPriority("high");
      setShowNotes(false);
      toast.success("Task added");
    },
    onError: (err) => toast.error(errorMessage(err, "Failed to add task")),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TodoInput }) => adminUpdateTodo(id, payload),
    // Optimistic update so ticking a checkbox feels instant
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: TODOS_KEY });
      const previous = queryClient.getQueryData<ITodo[]>(TODOS_KEY);
      queryClient.setQueryData<ITodo[]>(TODOS_KEY, (old = []) =>
        old.map((t) => (t._id === id ? { ...t, ...payload } : t)),
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(TODOS_KEY, ctx.previous);
      toast.error(errorMessage(err, "Failed to update task"));
    },
    onSettled: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: adminDeleteTodo,
    onSuccess: () => {
      invalidate();
      toast.success("Task deleted");
    },
    onError: (err) => toast.error(errorMessage(err, "Failed to delete task")),
  });

  const clearCompletedMutation = useMutation({
    mutationFn: adminClearCompletedTodos,
    onSuccess: () => {
      invalidate();
      toast.success("Completed tasks cleared");
    },
    onError: (err) => toast.error(errorMessage(err, "Failed to clear completed tasks")),
  });

  const isOverdue = (t: ITodo) => !t.completed && !!t.dueDate && t.dueDate < today;

  const counts = useMemo(
    () => ({
      all: todos.length,
      active: todos.filter((t) => !t.completed).length,
      today: todos.filter((t) => !t.completed && t.dueDate === today).length,
      overdue: todos.filter((t) => !t.completed && !!t.dueDate && t.dueDate < today).length,
      completed: todos.filter((t) => t.completed).length,
    }),
    [todos, today],
  );

  const visibleTodos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return todos
      .filter((t) => {
        if (filter === "active") return !t.completed;
        if (filter === "completed") return t.completed;
        if (filter === "today") return !t.completed && t.dueDate === today;
        if (filter === "overdue") return !t.completed && !!t.dueDate && t.dueDate < today;
        return true;
      })
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q))
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (a.completed) return (b.completedAt || "").localeCompare(a.completedAt || "");
        // Open tasks: earliest due date first (no date last), then priority, then newest
        const ad = a.dueDate || "9999-99-99";
        const bd = b.dueDate || "9999-99-99";
        if (ad !== bd) return ad.localeCompare(bd);
        if (a.priority !== b.priority) return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [todos, filter, search, today]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Enter a task title");
      return;
    }
    createMutation.mutate({ title: title.trim(), notes: notes.trim(), priority, dueDate });
  };

  const startEdit = (t: ITodo) => {
    setEditingId(t._id);
    setEditDraft({ title: t.title, notes: t.notes, priority: t.priority, dueDate: t.dueDate || "" });
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (!editDraft.title?.trim()) {
      toast.error("Title cannot be empty");
      return;
    }
    updateMutation.mutate({ id: editingId, payload: { ...editDraft, title: editDraft.title.trim() } });
    setEditingId(null);
  };

  const handleDelete = (t: ITodo) => {
    if (window.confirm(`Delete "${t.title}"?`)) deleteMutation.mutate(t._id);
  };

  const filterTabs: { key: FilterKey; label: string; active: string }[] = [
    { key: "active", label: "Active", active: "bg-[#00b5cc] text-white border-[#00b5cc]" },
    { key: "today", label: "Due Today", active: "bg-indigo-600 text-white border-indigo-600" },
    { key: "overdue", label: "Overdue", active: "bg-rose-500 text-white border-rose-500" },
    { key: "completed", label: "Completed", active: "bg-emerald-500 text-white border-emerald-500" },
    { key: "all", label: "All", active: "bg-slate-700 text-white border-slate-700" },
  ];

  const progress = counts.all ? Math.round((counts.completed / counts.all) * 100) : 0;

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#e0f7fa] text-[#00838f] flex items-center justify-center dark:bg-cyan-950/50 dark:text-cyan-300">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">To-Do List</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Your personal tasks. Only you can see them.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
          <span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">{counts.completed}</span> of{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{counts.all}</span> done
          </span>
          <div className="w-32 h-2 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Add task */}
      <form
        onSubmit={handleAdd}
        className="bg-white dark:bg-gray-950 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-4 space-y-3"
      >
        <div className="flex flex-col md:flex-row gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            maxLength={300}
            className={`${inputCls} flex-1`}
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TodoPriority)}
            className={`${inputCls} md:w-32`}
            aria-label="Priority"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={`${inputCls} md:w-40`}
            aria-label="Due date"
          />
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="h-10 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Task
          </button>
        </div>
        {showNotes ? (
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            rows={2}
            maxLength={2000}
            className={`${inputCls} w-full h-auto py-2 resize-y`}
          />
        ) : (
          <button
            type="button"
            onClick={() => setShowNotes(true)}
            className="text-xs font-medium text-[#00838f] hover:underline dark:text-cyan-300"
          >
            + Add notes
          </button>
        )}
      </form>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`h-9 px-3 rounded-lg border text-sm font-medium inline-flex items-center gap-1.5 transition ${
                filter === tab.key
                  ? tab.active
                  : "bg-white text-slate-600 border-gray-200 hover:bg-gray-50 dark:bg-gray-950 dark:text-slate-300 dark:border-gray-800 dark:hover:bg-gray-900"
              }`}
            >
              {tab.label}
              <span
                className={`text-xs px-1.5 rounded-full ${
                  filter === tab.key ? "bg-white/25" : "bg-gray-100 dark:bg-gray-800"
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          ))}
        </div>
        <div className="relative md:ml-auto md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks"
            className={`${inputCls} w-full pl-9`}
          />
        </div>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-gray-950 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        {isLoading ? (
          <div className="py-16 flex justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : visibleTodos.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            {todos.length === 0
              ? "No tasks yet. Add your first one above."
              : search
                ? "No tasks match your search."
                : "Nothing here."}
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {visibleTodos.map((t) => {
              const overdue = isOverdue(t);
              const dueToday = !t.completed && t.dueDate === today;

              if (editingId === t._id) {
                return (
                  <li key={t._id} className="p-4 space-y-2 bg-[#f0fbfc] dark:bg-cyan-950/20">
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        value={editDraft.title || ""}
                        onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit();
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        maxLength={300}
                        autoFocus
                        className={`${inputCls} flex-1`}
                      />
                      <select
                        value={editDraft.priority}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, priority: e.target.value as TodoPriority }))
                        }
                        className={`${inputCls} md:w-32`}
                        aria-label="Priority"
                      >
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                      <input
                        type="date"
                        value={editDraft.dueDate || ""}
                        onChange={(e) => setEditDraft((d) => ({ ...d, dueDate: e.target.value }))}
                        className={`${inputCls} md:w-40`}
                        aria-label="Due date"
                      />
                    </div>
                    <textarea
                      value={editDraft.notes || ""}
                      onChange={(e) => setEditDraft((d) => ({ ...d, notes: e.target.value }))}
                      placeholder="Notes (optional)"
                      rows={2}
                      maxLength={2000}
                      className={`${inputCls} w-full h-auto py-2 resize-y`}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="h-8 px-3 rounded-lg border border-gray-200 text-sm text-slate-600 hover:bg-gray-50 inline-flex items-center gap-1 dark:border-gray-700 dark:text-slate-300 dark:hover:bg-gray-900"
                      >
                        <X className="w-4 h-4" /> Cancel
                      </button>
                      <button
                        onClick={saveEdit}
                        className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-1"
                      >
                        <Check className="w-4 h-4" /> Save
                      </button>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={t._id}
                  className={`group flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-900/60 ${
                    overdue ? "border-l-4 border-rose-400" : "border-l-4 border-transparent"
                  }`}
                >
                  <button
                    onClick={() => updateMutation.mutate({ id: t._id, payload: { completed: !t.completed } })}
                    aria-label={t.completed ? "Mark as not done" : "Mark as done"}
                    className={`w-5 h-5 shrink-0 rounded-md border-2 flex items-center justify-center transition ${
                      t.completed
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-gray-300 hover:border-[#00b5cc] dark:border-gray-600"
                    }`}
                  >
                    {t.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                  </button>

                  {/* Title + notes on one line, truncated; full text on hover */}
                  <p
                    className="flex-1 min-w-0 truncate whitespace-nowrap text-sm"
                    title={t.notes ? `${t.title}\n\n${t.notes}` : t.title}
                  >
                    <span
                      className={`font-medium ${
                        t.completed
                          ? "line-through text-slate-400 dark:text-slate-500"
                          : "text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {t.title}
                    </span>
                    {t.notes && (
                      <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                        {t.notes.replace(/\s+/g, " ")}
                      </span>
                    )}
                  </p>

                  <span
                    className={`hidden sm:inline-flex justify-center w-16 shrink-0 text-[11px] font-semibold py-0.5 rounded-full border ${PRIORITY_CONFIG[t.priority].badge}`}
                  >
                    {PRIORITY_CONFIG[t.priority].label}
                  </span>

                  <span
                    className={`hidden md:inline-flex items-center gap-1 w-28 shrink-0 text-xs whitespace-nowrap ${
                      overdue
                        ? "text-rose-600 font-semibold dark:text-rose-400"
                        : dueToday
                          ? "text-indigo-600 font-semibold dark:text-indigo-400"
                          : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {t.dueDate && (
                      <>
                        <CalendarDays className="w-3.5 h-3.5" />
                        {formatDue(t.dueDate)}
                      </>
                    )}
                  </span>

                  {(() => {
                    const remaining = getRemaining(t, today);
                    return (
                      <span
                        className={`inline-flex justify-center w-28 shrink-0 text-xs font-semibold py-0.5 rounded-full border whitespace-nowrap ${remaining.cls}`}
                      >
                        {remaining.label}
                      </span>
                    );
                  })()}

                  <div className="flex items-center gap-1 shrink-0 w-[68px] justify-end opacity-100 md:opacity-0 md:group-hover:opacity-100 transition">
                    {!t.completed && (
                      <button
                        onClick={() => startEdit(t)}
                        aria-label="Edit task"
                        className="w-8 h-8 rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 inline-flex items-center justify-center dark:hover:bg-indigo-950/40"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(t)}
                      aria-label="Delete task"
                      className="w-8 h-8 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 inline-flex items-center justify-center dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {counts.completed > 0 && (filter === "completed" || filter === "all") && (
        <div className="flex justify-end">
          <button
            onClick={() => {
              if (window.confirm(`Delete all ${counts.completed} completed tasks?`)) clearCompletedMutation.mutate();
            }}
            disabled={clearCompletedMutation.isPending}
            className="text-sm text-rose-600 hover:underline disabled:opacity-60 dark:text-rose-400"
          >
            Clear completed ({counts.completed})
          </button>
        </div>
      )}
    </div>
  );
};

export default TodoListPage;
