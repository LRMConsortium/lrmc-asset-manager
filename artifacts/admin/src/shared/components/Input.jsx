export default function Input({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  style = {}
}) {
  return (
    <div style={{ marginBottom: "16px" }}>
      {label && (
        <label style={{ display: "block", marginBottom: "6px", fontWeight: "500" }}>
          {label}
        </label>
      )}

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid #d1d5db",
          fontSize: "15px",
          ...style
        }}
      />
    </div>
  );
}
