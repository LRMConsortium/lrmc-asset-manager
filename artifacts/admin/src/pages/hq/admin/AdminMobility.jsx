import { useState, useEffect, useCallback } from "react";
import HQWingShell from "../HQWingShell";
import { ADMIN_NAV } from "./_nav";
import { apiClient } from "../../../shared/utils/apiClient";

/* ── Design tokens (matches other admin pages) ─────────────────────────── */
const C = {
  card: "rgba(255,255,255,0.03)", border: "rgba(255,255,255,0.07)",
  hover: "rgba(255,255,255,0.06)", text: "#e5e7eb", muted: "#6b7280",
  amber: "#fbbf24", emerald: "#34d399", red: "#f87171",
  blue: "#60a5fa", violet: "#a78bfa", divider: "rgba(255,255,255,0.05)",
};

const rideStatusColor = {
  requested:   C.amber,
  accepted:    C.blue,
  in_progress: C.violet,
  completed:   C.emerald,
  cancelled:   C.red,
};

const driverStatusColor = {
  pending:   C.amber,
  approved:  C.emerald,
  suspended: C.red,
};

function Badge({ value, map }) {
  const color = map?.[value] ?? C.muted;
  return (
    <span style={{
      fontFamily: "monospace", fontSize: 9, color,
      border: `1px solid ${color}33`, padding: "2px 7px",
      letterSpacing: "0.1em", textTransform: "uppercase",
    }}>
      {value ?? "—"}
    </span>
  );
}

function fmtMoney(cents) {
  return `GMD ${(cents / 100).toLocaleString()}`;
}

function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

/* ── Section: Rides ─────────────────────────────────────────────────────── */
function RidesTable({ rides, loading, error }) {
  if (loading) return <p style={{ color: C.muted, fontSize: 13, padding: "24px 0" }}>Loading rides…</p>;
  if (error)   return <p style={{ color: C.red, fontSize: 13, padding: "24px 0" }}>{error}</p>;
  if (!rides.length) return <p style={{ color: C.muted, fontSize: 13, padding: "24px 0" }}>No rides yet.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, color: C.text }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.muted }}>
            {["ID", "Pickup", "Dropoff", "Fare", "Status", "Driver ID", "Booked"].map(h => (
              <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rides.map(ride => (
            <tr key={ride.id} style={{ borderBottom: `1px solid ${C.divider}` }}>
              <td style={{ padding: "9px 12px", color: C.muted, fontFamily: "monospace" }}>#{ride.id}</td>
              <td style={{ padding: "9px 12px", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ride.pickup}</td>
              <td style={{ padding: "9px 12px", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ride.dropoff}</td>
              <td style={{ padding: "9px 12px", fontFamily: "monospace", color: C.emerald }}>{fmtMoney(ride.fareCents)}</td>
              <td style={{ padding: "9px 12px" }}><Badge value={ride.status} map={rideStatusColor} /></td>
              <td style={{ padding: "9px 12px", color: C.muted, fontFamily: "monospace" }}>{ride.driverId ?? "—"}</td>
              <td style={{ padding: "9px 12px", color: C.muted, whiteSpace: "nowrap" }}>{fmtDate(ride.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Section: Drivers ───────────────────────────────────────────────────── */
function DriversTable({ drivers, loading, error, onApprove, onSuspend, acting }) {
  if (loading) return <p style={{ color: C.muted, fontSize: 13, padding: "24px 0" }}>Loading drivers…</p>;
  if (error)   return <p style={{ color: C.red, fontSize: 13, padding: "24px 0" }}>{error}</p>;
  if (!drivers.length) return <p style={{ color: C.muted, fontSize: 13, padding: "24px 0" }}>No drivers registered yet.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, color: C.text }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}`, color: C.muted }}>
            {["ID", "User ID", "Vehicle", "Status", "Rating", "Joined", "Actions"].map(h => (
              <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {drivers.map(d => (
            <tr key={d.id} style={{ borderBottom: `1px solid ${C.divider}` }}>
              <td style={{ padding: "9px 12px", color: C.muted, fontFamily: "monospace" }}>#{d.id}</td>
              <td style={{ padding: "9px 12px", color: C.muted, fontFamily: "monospace" }}>{d.userId}</td>
              <td style={{ padding: "9px 12px", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.vehicleInfo}</td>
              <td style={{ padding: "9px 12px" }}><Badge value={d.status} map={driverStatusColor} /></td>
              <td style={{ padding: "9px 12px", color: C.amber }}>{d.rating ?? "—"} ★</td>
              <td style={{ padding: "9px 12px", color: C.muted, whiteSpace: "nowrap" }}>{fmtDate(d.createdAt)}</td>
              <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}>
                {d.status !== "approved" && (
                  <button
                    onClick={() => onApprove(d.id)}
                    disabled={acting === d.id}
                    style={{ fontFamily: "monospace", fontSize: 9, color: C.emerald, border: `1px solid ${C.emerald}44`, background: "none", padding: "3px 9px", cursor: "pointer", letterSpacing: "0.1em", textTransform: "uppercase", marginRight: 4, opacity: acting === d.id ? 0.4 : 1 }}
                  >
                    Approve
                  </button>
                )}
                {d.status !== "suspended" && (
                  <button
                    onClick={() => onSuspend(d.id)}
                    disabled={acting === d.id}
                    style={{ fontFamily: "monospace", fontSize: 9, color: C.red, border: `1px solid ${C.red}44`, background: "none", padding: "3px 9px", cursor: "pointer", letterSpacing: "0.1em", textTransform: "uppercase", opacity: acting === d.id ? 0.4 : 1 }}
                  >
                    Suspend
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Stats bar ──────────────────────────────────────────────────────────── */
function StatBar({ rides, drivers }) {
  const total       = rides.length;
  const active      = rides.filter(r => r.status === "in_progress").length;
  const completed   = rides.filter(r => r.status === "completed").length;
  const revenue     = rides.filter(r => r.status === "completed").reduce((s, r) => s + r.fareCents, 0);
  const totalDrivers = drivers.length;
  const approved    = drivers.filter(d => d.status === "approved").length;

  const stats = [
    { label: "Total Rides",      value: total },
    { label: "Active Now",       value: active,  color: C.violet },
    { label: "Completed",        value: completed, color: C.emerald },
    { label: "Revenue",          value: fmtMoney(revenue), color: C.amber },
    { label: "Registered Drivers", value: totalDrivers },
    { label: "Approved Drivers", value: approved, color: C.emerald },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 32 }}>
      {stats.map(s => (
        <div key={s.label} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 16px" }}>
          <p style={{ color: C.muted, fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</p>
          <p style={{ color: s.color ?? C.text, fontSize: 22, fontWeight: 700, margin: "6px 0 0" }}>{s.value}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Main page ──────────────────────────────────────────────────────────── */
export default function AdminMobility() {
  const [rides,   setRides]   = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loadingRides,   setLoadingRides]   = useState(true);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [errorRides,   setErrorRides]   = useState(null);
  const [errorDrivers, setErrorDrivers] = useState(null);
  const [acting, setActing]   = useState(null);
  const [tab, setTab]         = useState("rides");

  const loadRides = useCallback(async () => {
    setLoadingRides(true); setErrorRides(null);
    try   { setRides(await apiClient("rides")); }
    catch (e) { setErrorRides(e.message); }
    finally   { setLoadingRides(false); }
  }, []);

  const loadDrivers = useCallback(async () => {
    setLoadingDrivers(true); setErrorDrivers(null);
    try   { setDrivers(await apiClient("drivers")); }
    catch (e) { setErrorDrivers(e.message); }
    finally   { setLoadingDrivers(false); }
  }, []);

  useEffect(() => { loadRides(); loadDrivers(); }, [loadRides, loadDrivers]);

  async function updateDriverStatus(driverId, status) {
    setActing(driverId);
    try {
      await apiClient(`drivers/${driverId}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await loadDrivers();
    } catch (e) { alert(e.message); }
    finally { setActing(null); }
  }

  const TABS = [
    { key: "rides",   label: "Rides" },
    { key: "drivers", label: "Drivers" },
  ];

  return (
    <HQWingShell nav={ADMIN_NAV} title="Ususu Mobility">
      <div style={{ padding: "28px 32px", color: C.text, minHeight: "100vh", background: "#030712" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Ususu Mobility</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>Real-time rides and driver management</p>
          </div>
          <button
            onClick={() => { loadRides(); loadDrivers(); }}
            style={{ fontSize: 11, color: C.blue, border: `1px solid ${C.blue}44`, background: "none", padding: "6px 14px", cursor: "pointer", borderRadius: 4, fontFamily: "monospace", letterSpacing: "0.08em" }}
          >
            Refresh
          </button>
        </div>

        {/* Stats */}
        {!loadingRides && !loadingDrivers && (
          <StatBar rides={rides} drivers={drivers} />
        )}

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${C.border}`, marginBottom: 24 }}>
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                background: "none", border: "none", padding: "10px 18px",
                fontSize: 13, fontWeight: 500, cursor: "pointer",
                color: tab === t.key ? C.text : C.muted,
                borderBottom: tab === t.key ? `2px solid ${C.blue}` : "2px solid transparent",
                marginBottom: -1,
              }}
            >
              {t.label}
              <span style={{ marginLeft: 6, fontSize: 10, color: C.muted }}>
                {t.key === "rides" ? rides.length : drivers.length}
              </span>
            </button>
          ))}
        </div>

        {tab === "rides" && (
          <RidesTable
            rides={rides}
            loading={loadingRides}
            error={errorRides}
          />
        )}

        {tab === "drivers" && (
          <DriversTable
            drivers={drivers}
            loading={loadingDrivers}
            error={errorDrivers}
            acting={acting}
            onApprove={id => updateDriverStatus(id, "approved")}
            onSuspend={id => updateDriverStatus(id, "suspended")}
          />
        )}
      </div>
    </HQWingShell>
  );
}
