export default function Card({ children, style = {} }) {
  return (
    <div
      style={{
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
        marginBottom: "20px",
        ...style
      }}
    >
      {children}
    </div>
  );
}
