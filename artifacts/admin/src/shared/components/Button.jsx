export default function Button({
  children,
  onClick,
  variant = "primary",
  style = {}
}) {
  const colors = {
    primary: "#2563eb",
    success: "#16a34a",
    danger: "#dc2626",
    neutral: "#6b7280"
  };

  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 16px",
        borderRadius: "8px",
        border: "none",
        cursor: "pointer",
        background: colors[variant] || colors.primary,
        color: "white",
        fontSize: "15px",
        ...style
      }}
    >
      {children}
    </button>
  );
}
