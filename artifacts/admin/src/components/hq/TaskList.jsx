/**
 * TaskList — ordered list of work items with status badges.
 * Props:
 *   tasks — array of { id, title, assignee?, priority, status, age? }
 *     priority: "high" | "medium" | "low"
 *     status:   "open" | "in_progress" | "blocked" | "done"
 *   emptyMessage — text shown when tasks is empty
 */

const PRIORITY_COLORS = {
  high:   "text-red-400 bg-red-500/10 border-red-500/20",
  medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  low:    "text-gray-500 bg-white/5 border-white/10",
};

const STATUS_COLORS = {
  open:        "text-blue-400 bg-blue-500/10 border-blue-500/20",
  in_progress: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  blocked:     "text-red-400 bg-red-500/10 border-red-500/20",
  done:        "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

const STATUS_LABELS = {
  open: "Open", in_progress: "In Progress", blocked: "Blocked", done: "Done",
};

export default function TaskList({ tasks = [], emptyMessage = "No tasks." }) {
  if (!tasks.length) {
    return (
      <div className="text-center py-8 text-gray-700 text-xs font-mono">{emptyMessage}</div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <div
          key={task.id}
          className="flex items-center gap-3 px-4 py-3 rounded-lg border border-white/6 bg-white/2 hover:bg-white/5 transition-colors"
        >
          <span
            className={`flex-shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded border ${PRIORITY_COLORS[task.priority] ?? PRIORITY_COLORS.low}`}
          >
            {task.priority?.toUpperCase() ?? "LOW"}
          </span>
          <span className="flex-1 text-sm text-gray-300 truncate">{task.title}</span>
          {task.assignee && (
            <span className="text-xs text-gray-600 font-mono hidden sm:block">{task.assignee}</span>
          )}
          {task.age && (
            <span className="text-xs text-gray-700 font-mono hidden md:block">{task.age}</span>
          )}
          <span
            className={`flex-shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_COLORS[task.status] ?? STATUS_COLORS.open}`}
          >
            {STATUS_LABELS[task.status] ?? task.status}
          </span>
        </div>
      ))}
    </div>
  );
}
