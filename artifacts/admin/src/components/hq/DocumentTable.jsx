/**
 * DocumentTable — tabular list of documents with status, type, and date.
 * Props:
 *   documents — array of { id, name, type, status, date, owner? }
 *     status: "pending" | "approved" | "rejected" | "escalated" | "processing"
 *   onView   — callback(doc) for view action
 *   onAction — callback(doc) for primary action (optional)
 *   actionLabel — label for primary action (default "Review")
 *   emptyMessage — text shown when empty
 */

const STATUS_STYLES = {
  pending:    "text-amber-400 bg-amber-500/10 border-amber-500/20",
  approved:   "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  rejected:   "text-red-400 bg-red-500/10 border-red-500/20",
  escalated:  "text-orange-400 bg-orange-500/10 border-orange-500/20",
  processing: "text-blue-400 bg-blue-500/10 border-blue-500/20",
};

export default function DocumentTable({
  documents = [],
  onView,
  onAction,
  actionLabel = "Review",
  emptyMessage = "No documents.",
}) {
  if (!documents.length) {
    return (
      <div className="text-center py-8 text-gray-700 text-xs font-mono">{emptyMessage}</div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/8">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/8 bg-white/3">
            <th className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">
              Document
            </th>
            <th className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider hidden sm:table-cell">
              Type
            </th>
            <th className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">
              Status
            </th>
            <th className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider hidden md:table-cell">
              Date
            </th>
            {(onView || onAction) && (
              <th className="text-right px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {documents.map((doc) => (
            <tr key={doc.id} className="hover:bg-white/3 transition-colors">
              <td className="px-4 py-3">
                <div className="text-gray-200 font-medium truncate max-w-[180px]">{doc.name}</div>
                {doc.owner && (
                  <div className="text-xs text-gray-600 font-mono mt-0.5">{doc.owner}</div>
                )}
              </td>
              <td className="px-4 py-3 text-xs text-gray-500 font-mono hidden sm:table-cell">
                {doc.type}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${STATUS_STYLES[doc.status] ?? STATUS_STYLES.pending}`}
                >
                  {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-gray-600 font-mono hidden md:table-cell">
                {doc.date}
              </td>
              {(onView || onAction) && (
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    {onView && (
                      <button
                        onClick={() => onView(doc)}
                        className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        View
                      </button>
                    )}
                    {onAction && (
                      <button
                        onClick={() => onAction(doc)}
                        className="text-xs text-amber-500 hover:text-amber-400 transition-colors font-mono"
                      >
                        {actionLabel}
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
