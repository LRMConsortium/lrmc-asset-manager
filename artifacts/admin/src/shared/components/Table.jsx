export default function Table({ columns = [], data = [] }) {
  return (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        background: "white",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
      }}
    >
      <thead>
        <tr style={{ background: "#f3f4f6" }}>
          {columns.map((col) => (
            <th
              key={col.key}
              style={{
                padding: "12px",
                textAlign: "left",
                fontWeight: "600",
                borderBottom: "1px solid #e5e7eb"
              }}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {data.map((row, idx) => (
          <tr key={idx}>
            {columns.map((col) => (
              <td
                key={col.key}
                style={{
                  padding: "12px",
                  borderBottom: "1px solid #e5e7eb"
                }}
              >
                {row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
