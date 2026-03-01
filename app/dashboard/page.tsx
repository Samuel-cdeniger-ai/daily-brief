import { getBriefing } from "@/lib/api";
import NavBar from "@/components/NavBar";
import SectionCard from "@/components/SectionCard";
import StatusDot from "@/components/StatusDot";
import Link from "next/link";

export const revalidate = 60;

function UrgencyBadge({ urgency }: { urgency?: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    overdue: { bg: "rgba(239,68,68,0.15)", color: "#ef4444", label: "OVERDUE" },
    due_today: { bg: "rgba(245,158,11,0.15)", color: "#f59e0b", label: "TODAY" },
    upcoming: { bg: "rgba(34,197,94,0.1)", color: "#22c55e", label: "UPCOMING" },
    no_date: { bg: "rgba(136,136,136,0.1)", color: "#888", label: "NO DATE" },
  };
  const style = map[urgency || "no_date"] || map["no_date"];
  return (
    <span
      style={{
        background: style.bg,
        color: style.color,
        fontSize: "0.6rem",
        fontWeight: 700,
        letterSpacing: "0.1em",
        padding: "2px 6px",
        borderRadius: 3,
        border: `1px solid ${style.color}33`,
      }}
    >
      {style.label}
    </span>
  );
}

export default async function DashboardPage() {
  let briefing;
  let error = null;

  try {
    briefing = await getBriefing();
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load briefing";
  }

  const hasUrgent = briefing && briefing.urgent_actions.length > 0;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />

      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "1.5rem" }}>
        {error && (
          <div
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              color: "#ef4444",
              padding: "12px 16px",
              borderRadius: 8,
              marginBottom: "1rem",
              fontSize: "0.85rem",
            }}
          >
            ⚠ Backend error: {error}. Is the backend running on port 8002?
          </div>
        )}

        {briefing && (
          <>
            {/* ── Header Bar ────────────────────────────────────────────── */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.5rem",
                marginBottom: "1.25rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.65rem",
                    letterSpacing: "0.2em",
                    color: "#888",
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Daily Intelligence Brief
                </div>
                <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "#e8e8e8" }}>
                  {briefing.date}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1.5rem",
                }}
              >
                {/* Location + weather */}
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.8rem", color: "#c9a84c", fontWeight: 500 }}>
                    {briefing.location}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#888" }}>
                    {briefing.weather.temp} · {briefing.weather.condition}
                  </div>
                </div>

                {/* Last updated */}
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.65rem", color: "#555", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    Updated
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#666" }}>
                    {new Date(briefing.generated_at).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Urgent Strip ──────────────────────────────────────────── */}
            <Link href="/dashboard/actions" style={{ display: "block", marginBottom: "1.25rem" }}>
              <div
                style={{
                  background: hasUrgent
                    ? "rgba(239,68,68,0.12)"
                    : "rgba(34,197,94,0.08)",
                  border: `1px solid ${hasUrgent ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.2)"}`,
                  borderRadius: 8,
                  padding: "10px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                {hasUrgent ? (
                  <>
                    <span style={{ color: "#ef4444", fontWeight: 700, fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      ⚠ {briefing.urgent_actions.length} OVERDUE / DUE TODAY
                    </span>
                    <span style={{ color: "#e8e8e8", fontSize: "0.8rem", flex: 1 }}>
                      {briefing.one_thing}
                    </span>
                  </>
                ) : (
                  <span style={{ color: "#22c55e", fontWeight: 600, fontSize: "0.8rem" }}>
                    ✓ All clear — no overdue actions
                  </span>
                )}
              </div>
            </Link>

            {/* ── 3-Column Grid ─────────────────────────────────────────── */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "1rem",
                marginBottom: "1rem",
              }}
              className="responsive-grid-3"
            >
              {/* Col 1: Email Highlights */}
              <SectionCard title="Email Highlights" href="/dashboard/emails">
                {briefing.email_highlights.length === 0 ? (
                  <div style={{ color: "#555", fontSize: "0.8rem", padding: "0.5rem 0" }}>
                    No recent emails
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {briefing.email_highlights.map((email, i) => (
                      <div
                        key={email.id || i}
                        style={{
                          borderBottom: i < briefing.email_highlights.length - 1
                            ? "1px solid rgba(255,255,255,0.05)"
                            : undefined,
                          paddingBottom: 6,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#e8e8e8",
                            fontWeight: 500,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {email.subject || "(no subject)"}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "#888" }}>
                          {email.from || email.from_name || ""}
                          {email.date && (
                            <span style={{ color: "#555", marginLeft: 8 }}>
                              {new Date(email.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>

              {/* Col 2: Action Items */}
              <SectionCard
                title="Action Items"
                href="/dashboard/actions"
                badge={
                  briefing.urgent_actions.length > 0 ? (
                    <span
                      style={{
                        background: "rgba(239,68,68,0.15)",
                        color: "#ef4444",
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        padding: "2px 7px",
                        borderRadius: 10,
                      }}
                    >
                      {briefing.urgent_actions.length}
                    </span>
                  ) : null
                }
              >
                {briefing.urgent_actions.length === 0 ? (
                  <div style={{ color: "#22c55e", fontSize: "0.8rem", padding: "0.5rem 0" }}>
                    ✓ No urgent actions
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {briefing.urgent_actions.slice(0, 3).map((item, i) => (
                      <div
                        key={item.id || i}
                        style={{
                          borderBottom: "1px solid rgba(255,255,255,0.05)",
                          paddingBottom: 6,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 6, marginBottom: 2 }}>
                          <UrgencyBadge urgency={item.urgency || "overdue"} />
                          <span style={{ fontSize: "0.72rem", color: "#888" }}>
                            {item.property_or_topic}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#e8e8e8",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.action}
                        </div>
                      </div>
                    ))}
                    {briefing.urgent_actions.length > 3 && (
                      <div style={{ fontSize: "0.72rem", color: "#888" }}>
                        +{briefing.urgent_actions.length - 3} more…
                      </div>
                    )}
                  </div>
                )}
              </SectionCard>

              {/* Col 3: Project Pulse */}
              <SectionCard title="Project Pulse" href="/dashboard/projects">
                <div style={{ color: "#888", fontSize: "0.8rem", padding: "0.5rem 0" }}>
                  <ProjectPulse />
                </div>
              </SectionCard>
            </div>

            {/* ── 2-Column Grid ─────────────────────────────────────────── */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              {/* FlightBrain Health */}
              <SectionCard title="FlightBrain Health" href="/dashboard/flightbrain">
                <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "0.5rem 0" }}>
                  <StatusDot
                    status={briefing.flightbrain_health.all_ok ? "ok" : "error"}
                    size={12}
                  />
                  <div>
                    <div style={{ fontSize: "0.85rem", color: "#e8e8e8", fontWeight: 500 }}>
                      {briefing.flightbrain_health.all_ok
                        ? "All systems nominal"
                        : `${briefing.flightbrain_health.error_count} job error(s)`}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#888" }}>
                      {briefing.flightbrain_health.jobs_found ?? "5"} FlightBrain jobs monitored
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* System Health */}
              <SectionCard title="System Health" href="/dashboard/system">
                <div style={{ color: "#888", fontSize: "0.8rem", padding: "0.5rem 0" }}>
                  <SystemHealthSnippet />
                </div>
              </SectionCard>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// Mini sub-components that fetch their own data
async function ProjectPulse() {
  try {
    const { getProjects } = await import("@/lib/api");
    const data = await getProjects();
    const active = data.projects.filter((p) => p.status === "ACTIVE");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {data.projects.slice(0, 5).map((p) => (
          <div key={p.slug} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.8rem", color: "#e8e8e8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
              {p.name}
            </span>
            <span
              style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                color: p.status === "ACTIVE" ? "#22c55e" : "#888",
                letterSpacing: "0.08em",
              }}
            >
              {p.status}
            </span>
          </div>
        ))}
        {data.projects.length > 5 && (
          <div style={{ fontSize: "0.72rem", color: "#555" }}>
            +{data.projects.length - 5} more
          </div>
        )}
      </div>
    );
  } catch {
    return <span style={{ color: "#555" }}>Loading…</span>;
  }
}

async function SystemHealthSnippet() {
  try {
    const { getSystem } = await import("@/lib/api");
    const data = await getSystem();
    return (
      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#22c55e" }}>{data.summary.ok}</div>
          <div style={{ fontSize: "0.65rem", color: "#888", letterSpacing: "0.1em" }}>OK</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#ef4444" }}>{data.summary.error}</div>
          <div style={{ fontSize: "0.65rem", color: "#888", letterSpacing: "0.1em" }}>ERROR</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#888" }}>{data.summary.idle}</div>
          <div style={{ fontSize: "0.65rem", color: "#888", letterSpacing: "0.1em" }}>IDLE</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <StatusDot status={data.gateway.healthy ? "ok" : "error"} />
          <span style={{ fontSize: "0.72rem", color: "#888" }}>Gateway</span>
        </div>
      </div>
    );
  } catch {
    return <span style={{ color: "#555" }}>Loading…</span>;
  }
}
