import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";

const STATUS_COLORS = {
  pending: { bg: "#fff3cd", color: "#856404", label: "Pending" },
  approved: { bg: "#d1e7dd", color: "#0f5132", label: "Approved" },
  rejected: { bg: "#f8d7da", color: "#842029", label: "Rejected" },
};

const META_KEYS = new Set([
  "id", "membershipId", "userId", "status", "createdAt", "reviewedAt",
  "verificationCode", "docType", "slug", "label", "memberName",
]);

function humanLabel(key) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
}

function detailFields(doc) {
  return Object.entries(doc)
    .filter(([k]) => !META_KEYS.has(k))
    .map(([k, v]) => ({ label: humanLabel(k), value: v ?? "—" }));
}

export default function DocumentReviewCenter() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient("admin/documents/hq/pending");
      setPending(data.pending || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const review = async (decision) => {
    if (!selected || processing) return;
    try {
      setProcessing(true);
      await apiClient(
        `admin/documents/${selected.slug}/${selected.id}/review`,
        "POST",
        { decision }
      );
      setSelected(null);
      await load();
    } catch (err) {
      alert("Review failed: " + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const docTypes = ["all", ...new Set(pending.map((d) => d.docType))];
  const visible = typeFilter === "all" ? pending : pending.filter((d) => d.docType === typeFilter);

  const stats = {
    total: pending.length,
    types: new Set(pending.map((d) => d.docType)).size,
    members: new Set(pending.map((d) => d.userId)).size,
  };

  return (
    <div style={{ padding: "28px 32px", fontFamily: "'Inter', sans-serif", maxWidth: "1100px" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "700", margin: "0 0 4px" }}>
          Document Review Centre
        </h1>
        <p style={{ color: "#6c757d", margin: 0, fontSize: "14px" }}>
          Review and action all pending member document submissions across all document types.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
        {[
          { label: "Pending Documents", value: stats.total, color: "#0d6efd" },
          { label: "Document Types", value: stats.types, color: "#6610f2" },
          { label: "Members Affected", value: stats.members, color: "#198754" },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: "#fff",
              border: "1px solid #dee2e6",
              borderRadius: "10px",
              padding: "16px 24px",
              minWidth: "150px",
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ fontSize: "32px", fontWeight: "700", color: s.color }}>{s.value}</div>
            <div style={{ fontSize: "12px", color: "#6c757d", marginTop: "2px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{ background: "#f8d7da", color: "#842029", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px" }}>
          Failed to load: {error}. <button onClick={load} style={{ background: "none", border: "none", color: "#842029", textDecoration: "underline", cursor: "pointer" }}>Retry</button>
        </div>
      )}

      {/* Type filter */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
        {docTypes.map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            style={{
              padding: "6px 14px",
              borderRadius: "20px",
              border: "1px solid",
              borderColor: typeFilter === t ? "#0d6efd" : "#dee2e6",
              background: typeFilter === t ? "#0d6efd" : "#fff",
              color: typeFilter === t ? "#fff" : "#495057",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: typeFilter === t ? "600" : "400",
              transition: "all 0.15s",
            }}
          >
            {t === "all" ? `All (${pending.length})` : t}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "48px", color: "#adb5bd" }}>
          Loading documents…
        </div>
      ) : visible.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "48px", color: "#6c757d",
          border: "1px dashed #dee2e6", borderRadius: "10px", background: "#f8f9fa",
        }}>
          <div style={{ fontSize: "32px", marginBottom: "8px" }}>✓</div>
          <div style={{ fontWeight: "600" }}>No pending documents</div>
          <div style={{ fontSize: "13px", marginTop: "4px" }}>
            {typeFilter !== "all" ? `No pending "${typeFilter}" submissions.` : "All documents have been reviewed."}
          </div>
        </div>
      ) : (
        <div style={{ background: "#fff", border: "1px solid #dee2e6", borderRadius: "10px", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ background: "#f8f9fa", borderBottom: "2px solid #dee2e6" }}>
                {["Document Type", "Member", "Identifier", "Submitted", "Status", ""].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "#495057", fontWeight: "600", fontSize: "13px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((doc, i) => {
                const s = STATUS_COLORS[doc.status] || STATUS_COLORS.pending;
                return (
                  <tr
                    key={`${doc.slug}-${doc.id}`}
                    style={{ borderBottom: i < visible.length - 1 ? "1px solid #f0f0f0" : "none" }}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ background: "#e9ecef", padding: "3px 10px", borderRadius: "5px", fontSize: "12px", fontWeight: "500" }}>
                        {doc.docType}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontWeight: "500" }}>{doc.memberName}</td>
                    <td style={{ padding: "12px 16px", color: "#6c757d", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {doc.label}
                    </td>
                    <td style={{ padding: "12px 16px", color: "#6c757d", fontSize: "13px", whiteSpace: "nowrap" }}>
                      {new Date(doc.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ background: s.bg, color: s.color, padding: "3px 10px", borderRadius: "5px", fontSize: "12px", fontWeight: "600" }}>
                        {s.label}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <button
                        onClick={() => setSelected(doc)}
                        style={{
                          padding: "6px 14px", borderRadius: "6px",
                          border: "1px solid #0d6efd", background: "#fff",
                          color: "#0d6efd", cursor: "pointer", fontSize: "13px",
                          fontWeight: "500",
                        }}
                      >
                        Review →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Review modal */}
      {selected && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}
        >
          <div style={{
            background: "#fff", borderRadius: "12px", padding: "28px",
            maxWidth: "540px", width: "90%", maxHeight: "88vh", overflowY: "auto",
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          }}>
            {/* Modal header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div>
                <div style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.08em", color: "#6c757d", textTransform: "uppercase", marginBottom: "4px" }}>
                  Document Review
                </div>
                <h2 style={{ fontWeight: "700", fontSize: "19px", margin: 0 }}>{selected.docType}</h2>
                <p style={{ color: "#6c757d", margin: "4px 0 0", fontSize: "14px" }}>
                  Submitted by <strong>{selected.memberName}</strong> · {new Date(selected.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ background: "none", border: "1px solid #dee2e6", borderRadius: "6px", width: "32px", height: "32px", cursor: "pointer", color: "#6c757d", fontSize: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                ×
              </button>
            </div>

            {/* Fields */}
            <div style={{ borderTop: "1px solid #dee2e6", paddingTop: "16px", marginBottom: "24px" }}>
              {detailFields(selected).map(({ label, value }) => (
                <div
                  key={label}
                  style={{ display: "flex", gap: "16px", padding: "8px 0", borderBottom: "1px solid #f5f5f5" }}
                >
                  <div style={{ width: "190px", flexShrink: 0, color: "#6c757d", fontSize: "13px", fontWeight: "500" }}>
                    {label}
                  </div>
                  <div style={{ fontSize: "13px", wordBreak: "break-word", color: "#212529" }}>
                    {String(value)}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                disabled={processing}
                onClick={() => review("approve")}
                style={{
                  flex: 1, padding: "12px", borderRadius: "8px", border: "none",
                  background: processing ? "#adb5bd" : "#198754", color: "#fff",
                  cursor: processing ? "not-allowed" : "pointer",
                  fontWeight: "700", fontSize: "14px",
                }}
              >
                {processing ? "Processing…" : "✓ Approve"}
              </button>
              <button
                disabled={processing}
                onClick={() => review("reject")}
                style={{
                  flex: 1, padding: "12px", borderRadius: "8px", border: "none",
                  background: processing ? "#adb5bd" : "#dc3545", color: "#fff",
                  cursor: processing ? "not-allowed" : "pointer",
                  fontWeight: "700", fontSize: "14px",
                }}
              >
                {processing ? "Processing…" : "✗ Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
