/**
 * SectionHeader — titled section with optional subtitle and action button.
 * Props:
 *   title      — main heading
 *   subtitle   — secondary text (optional)
 *   action     — callback for action button (optional)
 *   actionLabel — label for action button (default "View all")
 */
export default function SectionHeader({ title, subtitle, action, actionLabel = "View all" }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <h2 className="text-sm font-semibold text-gray-200">{title}</h2>
        {subtitle && <p className="text-xs text-gray-600 mt-0.5">{subtitle}</p>}
      </div>
      {action && (
        <button
          onClick={action}
          className="text-xs text-amber-500 hover:text-amber-400 transition-colors font-mono"
        >
          {actionLabel} →
        </button>
      )}
    </div>
  );
}
