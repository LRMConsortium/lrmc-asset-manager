/**
 * Founder Profile
 *
 * Sovereign personal profile for the Founder account.
 * Tabs: Personal Info · Security · Messages · Activity · Preferences
 *
 * Visual identity matches the Founder Command Center:
 *   #0A0A0A bg · #D4AF37 gold · #FFB000 amber · Georgia serif
 */
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { apiClient } from "../../../shared/utils/apiClient";

/* ── Palette ─────────────────────────────────────────────────────────────── */
const C = {
  bg:      "#0A0A0A",
  panel:   "#141414",
  card:    "#1A1A1A",
  gold:    "#D4AF37",
  amber:   "#FFB000",
  white:   "#F5F5F5",
  muted:   "#6B6B6B",
  dim:     "#3A3A3A",
  border:  "rgba(212,175,55,0.12)",
  divider: "rgba(212,175,55,0.06)",
  ok:      "#5A9E6B",
  err:     "#C54444",
};

/* ── Reusable sovereign primitives ──────────────────────────────────────── */
function Label({ children }) {
  return (
    <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 6 }}>
      {children}
    </p>
  );
}

function SovInput({ label, value, onChange, type = "text", readOnly = false, placeholder = "" }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        placeholder={placeholder}
        style={{
          width: "100%", boxSizing: "border-box",
          background: readOnly ? "transparent" : C.panel,
          border: `1px solid ${readOnly ? C.divider : C.border}`,
          color: readOnly ? C.muted : C.white,
          fontFamily: "monospace", fontSize: 13,
          padding: "9px 12px", outline: "none",
          cursor: readOnly ? "default" : "text",
        }}
      />
    </div>
  );
}

function SovButton({ children, onClick, type = "button", disabled, danger, small }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: "none",
        border: `1px solid ${danger ? "#7A2222" : C.gold + "55"}`,
        color: danger ? C.err : C.gold,
        fontFamily: "monospace", fontSize: small ? 10 : 11,
        letterSpacing: "0.12em", textTransform: "uppercase",
        padding: small ? "5px 12px" : "8px 20px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "opacity 0.2s, border-color 0.2s",
      }}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${C.gold}18, transparent)`, margin: "28px 0" }} />;
}

function Flash({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      padding: "10px 14px", marginBottom: 20,
      border: `1px solid ${msg.ok ? "#2E5E3A" : "#7A2222"}`,
      fontFamily: "monospace", fontSize: 12,
      color: msg.ok ? C.ok : C.err,
      animation: "fp-fade 0.3s ease",
    }}>
      {msg.text}
    </div>
  );
}

function Tab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "none", border: "none",
        borderBottom: `2px solid ${active ? C.gold : "transparent"}`,
        color: active ? C.gold : C.muted,
        fontFamily: "monospace", fontSize: 10,
        letterSpacing: "0.18em", textTransform: "uppercase",
        padding: "10px 0", marginRight: 28,
        cursor: "pointer", transition: "color 0.2s, border-color 0.2s",
      }}
    >
      {label}
    </button>
  );
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function fmtShort(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function roleColor(r) {
  return { admin: "#6B93C5", executive: "#A07BC5", hq: "#5A9E6B", staff: "#C5A06B", founder: C.gold }[r] ?? C.muted;
}
function roleLabel(r) {
  return { admin: "Admin", executive: "Executive", hq: "HQ Staff", staff: "Staff", founder: "Founder" }[r] ?? r;
}
function activityIcon(type) {
  return { policy: "⚖", bulletin: "📢", message: "✉" }[type] ?? "·";
}

/* ── TABS ──────────────────────────────────────────────────────────────── */

/* Personal Info */
function PersonalTab({ profile, onSaved }) {
  const [form, setForm] = useState({ fullName: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState(null);

  useEffect(() => {
    if (profile) setForm({ fullName: profile.fullName ?? "", phone: profile.phone ?? "" });
  }, [profile]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try {
      await apiClient("founder/profile", { method: "PUT", body: JSON.stringify(form) });
      setMsg({ ok: true, text: "Profile updated." });
      onSaved?.();
    } catch (err) {
      setMsg({ ok: false, text: err.message || "Failed to save." });
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save}>
      <Flash msg={msg} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" }}>
        <SovInput label="Full Name" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} />
        <SovInput label="Role" value="Founder" readOnly />
        <SovInput label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        <SovInput label="Email" value={profile?.email ?? ""} readOnly />
        <SovInput label="Member Since" value={fmtShort(profile?.createdAt)} readOnly />
        <SovInput label="Title" value="Founder & Sovereign Principal" readOnly />
      </div>

      <div style={{ marginTop: 8 }}>
        <SovButton type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save Changes"}
        </SovButton>
      </div>
    </form>
  );
}

/* Security */
function SecurityTab() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [msg,    setMsg]    = useState(null);

  const change = async (e) => {
    e.preventDefault(); setMsg(null);
    if (form.newPassword !== form.confirm) {
      setMsg({ ok: false, text: "New passwords do not match." }); return;
    }
    if (form.newPassword.length < 8) {
      setMsg({ ok: false, text: "New password must be at least 8 characters." }); return;
    }
    setSaving(true);
    try {
      await apiClient("founder/profile/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      setMsg({ ok: true, text: "Password changed. Your session remains active but a new login will use the new password." });
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setMsg({ ok: false, text: err.message || "Failed to change password." });
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={change} style={{ maxWidth: 440 }}>
      <Flash msg={msg} />
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 24, lineHeight: 1.6 }}>
        This is the most secure account on the platform. Use a strong, unique password.
      </p>
      <SovInput label="Current Password" type="password" value={form.currentPassword}
        onChange={e => setForm(f => ({ ...f, currentPassword: e.target.value }))} />
      <SovInput label="New Password" type="password" value={form.newPassword}
        onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))} placeholder="Min. 8 characters" />
      <SovInput label="Confirm New Password" type="password" value={form.confirm}
        onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} />
      <SovButton type="submit" disabled={saving || !form.currentPassword || !form.newPassword}>
        {saving ? "Changing…" : "Change Password"}
      </SovButton>
    </form>
  );
}

/* Messages */
function MessagesTab() {
  const [threads,    setThreads]    = useState(null);
  const [staff,      setStaff]      = useState([]);
  const [activeThread, setActive]   = useState(null);
  const [threadMsgs, setThreadMsgs] = useState([]);
  const [composing,  setComposing]  = useState(false);
  const [compForm,   setCompForm]   = useState({ recipientId: "", subject: "", body: "" });
  const [replyBody,  setReplyBody]  = useState("");
  const [loading,    setLoading]    = useState(false);
  const [sending,    setSending]    = useState(false);
  const [msg,        setMsg]        = useState(null);

  const loadThreads = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient("founder/messages");
      setThreads(data.threads ?? []);
    } catch { setThreads([]); }
    finally { setLoading(false); }
  }, []);

  const loadStaff = useCallback(async () => {
    try {
      const data = await apiClient("founder/staff-list");
      setStaff(data.staff ?? []);
    } catch { setStaff([]); }
  }, []);

  useEffect(() => { loadThreads(); loadStaff(); }, [loadThreads, loadStaff]);

  const openThread = async (thread) => {
    setActive(thread);
    try {
      const data = await apiClient(`founder/messages/${thread.id}`);
      setThreadMsgs(data.messages ?? []);
    } catch { setThreadMsgs([]); }
  };

  const send = async (e) => {
    e.preventDefault(); setSending(true); setMsg(null);
    try {
      await apiClient("founder/messages", {
        method: "POST",
        body: JSON.stringify({ ...compForm, recipientId: parseInt(compForm.recipientId) }),
      });
      setMsg({ ok: true, text: "Message sent." });
      setComposing(false);
      setCompForm({ recipientId: "", subject: "", body: "" });
      loadThreads();
    } catch (err) { setMsg({ ok: false, text: err.message || "Failed to send." }); }
    finally { setSending(false); }
  };

  const reply = async (e) => {
    e.preventDefault(); setSending(true); setMsg(null);
    try {
      await apiClient(`founder/messages/${activeThread.id}/reply`, {
        method: "POST", body: JSON.stringify({ body: replyBody }),
      });
      setReplyBody("");
      await openThread(activeThread);
      setMsg({ ok: true, text: "Reply sent." });
    } catch (err) { setMsg({ ok: false, text: err.message || "Failed to send reply." }); }
    finally { setSending(false); }
  };

  return (
    <div>
      <Flash msg={msg} />
      {!activeThread && !composing && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, letterSpacing: "0.15em", textTransform: "uppercase" }}>
              Inbox &amp; Sent
            </p>
            <SovButton small onClick={() => { setComposing(true); setMsg(null); }}>+ Compose</SovButton>
          </div>

          {loading && <p style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</p>}
          {!loading && threads?.length === 0 && (
            <p style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>No messages yet.</p>
          )}
          {threads?.map(t => (
            <div key={t.id} onClick={() => openThread(t)} style={{
              padding: "14px 16px", marginBottom: 8, cursor: "pointer",
              border: `1px solid ${!t.read_at && t.recipient_id ? C.gold + "30" : C.divider}`,
              background: !t.read_at ? C.panel : "transparent",
              transition: "border-color 0.2s",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 13, color: C.white, fontWeight: !t.read_at ? 600 : 400 }}>
                  {t.subject}
                </span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{fmtDate(t.created_at)}</span>
              </div>
              <div style={{ display: "flex", gap: 12, fontSize: 11, color: C.muted, fontFamily: "monospace" }}>
                <span>From: <span style={{ color: roleColor(t.sender_role) }}>{t.sender_name}</span></span>
                <span>To: <span style={{ color: roleColor(t.recipient_role) }}>{t.recipient_name}</span></span>
                {parseInt(t.reply_count) > 1 && (
                  <span style={{ color: C.dim }}>· {t.reply_count} messages</span>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      {/* Compose */}
      {composing && (
        <div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 24 }}>
            <button onClick={() => setComposing(false)} style={{ background: "none", border: "none", color: C.muted, fontFamily: "monospace", fontSize: 10, cursor: "pointer", letterSpacing: "0.1em" }}>
              ← Back
            </button>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold, letterSpacing: "0.18em", textTransform: "uppercase" }}>New Message</p>
          </div>
          <form onSubmit={send}>
            <div style={{ marginBottom: 18 }}>
              <Label>Recipient</Label>
              <select
                value={compForm.recipientId}
                onChange={e => setCompForm(f => ({ ...f, recipientId: e.target.value }))}
                required
                style={{ width: "100%", background: C.panel, border: `1px solid ${C.border}`, color: C.white, fontFamily: "monospace", fontSize: 13, padding: "9px 12px", outline: "none" }}
              >
                <option value="">— Select recipient —</option>
                {staff.map(s => (
                  <option key={s.id} value={s.id}>{s.fullName} ({roleLabel(s.role)})</option>
                ))}
              </select>
            </div>
            <SovInput label="Subject" value={compForm.subject}
              onChange={e => setCompForm(f => ({ ...f, subject: e.target.value }))} />
            <div style={{ marginBottom: 18 }}>
              <Label>Message</Label>
              <textarea
                value={compForm.body}
                onChange={e => setCompForm(f => ({ ...f, body: e.target.value }))}
                required rows={6}
                style={{ width: "100%", boxSizing: "border-box", background: C.panel, border: `1px solid ${C.border}`, color: C.white, fontFamily: "monospace", fontSize: 13, padding: "9px 12px", outline: "none", resize: "vertical" }}
              />
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <SovButton type="submit" disabled={sending}>{sending ? "Sending…" : "Send Message"}</SovButton>
              <SovButton onClick={() => setComposing(false)} danger small>Cancel</SovButton>
            </div>
          </form>
        </div>
      )}

      {/* Thread view */}
      {activeThread && !composing && (
        <div>
          <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 24 }}>
            <button onClick={() => { setActive(null); setThreadMsgs([]); loadThreads(); }} style={{ background: "none", border: "none", color: C.muted, fontFamily: "monospace", fontSize: 10, cursor: "pointer", letterSpacing: "0.1em" }}>
              ← Inbox
            </button>
            <p style={{ fontFamily: "monospace", fontSize: 11, color: C.white }}>{activeThread.subject}</p>
          </div>

          <div style={{ marginBottom: 24 }}>
            {threadMsgs.map(m => (
              <div key={m.id} style={{
                padding: "14px 16px", marginBottom: 10,
                border: `1px solid ${C.divider}`,
                background: m.sender_role === "founder" ? "rgba(212,175,55,0.04)" : C.panel,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: roleColor(m.sender_role) }}>
                    {m.sender_name} <span style={{ color: C.muted }}>({roleLabel(m.sender_role)})</span>
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{fmtDate(m.created_at)}</span>
                </div>
                <p style={{ fontSize: 13, color: C.white, lineHeight: 1.65, margin: 0, whiteSpace: "pre-wrap" }}>{m.body}</p>
              </div>
            ))}
          </div>

          <Divider />
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 12 }}>Reply</p>
          <form onSubmit={reply}>
            <textarea
              value={replyBody}
              onChange={e => setReplyBody(e.target.value)}
              required rows={4}
              placeholder="Write your reply…"
              style={{ width: "100%", boxSizing: "border-box", background: C.panel, border: `1px solid ${C.border}`, color: C.white, fontFamily: "monospace", fontSize: 13, padding: "9px 12px", outline: "none", resize: "vertical", marginBottom: 12 }}
            />
            <SovButton type="submit" disabled={sending || !replyBody.trim()}>
              {sending ? "Sending…" : "Send Reply"}
            </SovButton>
          </form>
        </div>
      )}
    </div>
  );
}

/* Activity Log */
function ActivityTab() {
  const [activity, setActivity] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    apiClient("founder/activity")
      .then(d => setActivity(d.activity ?? []))
      .catch(() => setActivity([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 20, lineHeight: 1.6 }}>
        A record of recent sovereign actions taken from this account.
      </p>
      {loading && <p style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</p>}
      {!loading && (!activity || activity.length === 0) && (
        <p style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>No recorded activity yet.</p>
      )}
      <div>
        {activity?.map((a, i) => (
          <div key={i} style={{
            display: "flex", gap: 16, alignItems: "baseline",
            padding: "10px 0", borderBottom: `1px solid ${C.divider}`,
          }}>
            <span style={{ fontSize: 14, width: 20, textAlign: "center", flexShrink: 0 }}>{activityIcon(a.type)}</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 12, color: C.white, margin: "0 0 2px" }}>{a.label}</p>
              <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, margin: 0 }}>
                {a.type?.toUpperCase()} · {fmtDate(a.created_at)}
              </p>
            </div>
            <span style={{
              fontFamily: "monospace", fontSize: 9, letterSpacing: "0.12em",
              padding: "2px 8px", border: `1px solid ${C.divider}`,
              color: a.status === "active" || a.status === "live" || a.status === "sent" ? C.ok : C.muted,
            }}>
              {a.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Preferences */
const PREF_KEY = "founder_prefs";
const DEFAULT_PREFS = { theme: "dark", notifications: true, language: "en" };

function loadPrefs() {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREF_KEY) || "{}") }; }
  catch { return DEFAULT_PREFS; }
}

function PreferencesTab() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [saved, setSaved] = useState(false);

  const save = () => {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Row = ({ label, children }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${C.divider}` }}>
      <p style={{ fontSize: 13, color: C.white, margin: 0 }}>{label}</p>
      {children}
    </div>
  );

  return (
    <div style={{ maxWidth: 480 }}>
      <p style={{ fontSize: 12, color: C.muted, marginBottom: 24, lineHeight: 1.6 }}>
        Interface preferences are saved locally on this device.
      </p>

      <Row label="Theme">
        <select
          value={prefs.theme}
          onChange={e => setPrefs(p => ({ ...p, theme: e.target.value }))}
          style={{ background: C.panel, border: `1px solid ${C.border}`, color: C.white, fontFamily: "monospace", fontSize: 11, padding: "5px 10px", outline: "none" }}
        >
          <option value="dark">Dark (default)</option>
          <option value="dark-amber">Dark Amber</option>
          <option value="high-contrast">High Contrast</option>
        </select>
      </Row>

      <Row label="Desktop Notifications">
        <button
          onClick={() => setPrefs(p => ({ ...p, notifications: !p.notifications }))}
          style={{
            background: prefs.notifications ? C.gold + "22" : "transparent",
            border: `1px solid ${prefs.notifications ? C.gold + "66" : C.dim}`,
            color: prefs.notifications ? C.gold : C.muted,
            fontFamily: "monospace", fontSize: 10, letterSpacing: "0.12em",
            padding: "5px 12px", cursor: "pointer",
          }}
        >
          {prefs.notifications ? "On" : "Off"}
        </button>
      </Row>

      <Row label="Language">
        <select
          value={prefs.language}
          onChange={e => setPrefs(p => ({ ...p, language: e.target.value }))}
          style={{ background: C.panel, border: `1px solid ${C.border}`, color: C.white, fontFamily: "monospace", fontSize: 11, padding: "5px 10px", outline: "none" }}
        >
          <option value="en">English</option>
          <option value="ar">العربية (Arabic)</option>
          <option value="fr">Français (French)</option>
          <option value="sw">Kiswahili (Swahili)</option>
          <option value="wo">Wolof</option>
          <option value="ha">Hausa</option>
        </select>
      </Row>

      <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 16 }}>
        <SovButton onClick={save}>Save Preferences</SovButton>
        {saved && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.ok }}>Saved.</span>}
      </div>

      <p style={{ fontSize: 11, color: C.muted, marginTop: 16, lineHeight: 1.6 }}>
        Note: Theme and language changes will take effect on next page load.
      </p>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────────────────────────────── */
const TABS = ["Personal Info", "Security", "Messages", "Activity", "Preferences"];

export default function FounderProfile() {
  const { user } = useAuth();
  const [tab,     setTab]     = useState("Personal Info");
  const [profile, setProfile] = useState(null);

  const loadProfile = useCallback(() => {
    apiClient("founder/profile")
      .then(d => setProfile(d.user))
      .catch(() => {});
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  if (user && user.role !== "founder") {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ fontFamily: "monospace", fontSize: 11, color: "#7A2222", letterSpacing: "0.15em" }}>ACCESS RESTRICTED</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, animation: "fp-fade 0.5s ease" }}>
      <style>{`
        @keyframes fp-fade { from { opacity: 0 } to { opacity: 1 } }
        * { box-sizing: border-box; }
        textarea:focus, input:focus { border-color: ${C.gold}44 !important; }
        select option { background: #1A1A1A; }
      `}</style>

      {/* Gold sovereign line */}
      <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${C.gold}50, transparent)` }} />

      {/* Header */}
      <header style={{ padding: "18px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${C.divider}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Link to="/hq/founder" style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, textDecoration: "none", letterSpacing: "0.1em" }}>
            ← Command Center
          </Link>
          <div style={{ width: 1, height: 16, background: C.divider }} />
          <span style={{ fontSize: 18, color: C.gold, lineHeight: 1 }}>⬡</span>
          <div>
            <p style={{ fontFamily: "monospace", fontSize: 9, color: C.gold + "66", letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 2 }}>
              Founder · Personal Record
            </p>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 15, fontWeight: 600, color: C.white, letterSpacing: "0.03em" }}>
              Profile &amp; Settings
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{user?.email}</span>
          <span style={{ fontFamily: "monospace", fontSize: 9, color: C.gold + "88", border: `1px solid ${C.gold}33`, padding: "3px 8px", letterSpacing: "0.15em" }}>
            FOUNDER
          </span>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "48px 40px" }}>

        {/* Identity strip */}
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 40 }}>
          {/* Avatar monogram */}
          <div style={{
            width: 56, height: 56, flexShrink: 0,
            border: `1px solid ${C.gold}33`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontFamily: "Georgia, serif", fontSize: 22, color: C.gold, lineHeight: 1 }}>
              {(profile?.fullName ?? user?.fullName ?? "F").charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 22, fontWeight: 600, color: C.white, margin: "0 0 4px", letterSpacing: "0.02em" }}>
              {profile?.fullName ?? user?.fullName ?? "Founder"}
            </p>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase" }}>
              Founder &amp; Sovereign Principal · LRMC
            </p>
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ borderBottom: `1px solid ${C.divider}`, marginBottom: 36 }}>
          {TABS.map(t => (
            <Tab key={t} label={t} active={tab === t} onClick={() => setTab(t)} />
          ))}
        </div>

        {/* Tab content */}
        {tab === "Personal Info"  && <PersonalTab profile={profile} onSaved={loadProfile} />}
        {tab === "Security"       && <SecurityTab />}
        {tab === "Messages"       && <MessagesTab />}
        {tab === "Activity"       && <ActivityTab />}
        {tab === "Preferences"    && <PreferencesTab />}
      </main>
    </div>
  );
}
