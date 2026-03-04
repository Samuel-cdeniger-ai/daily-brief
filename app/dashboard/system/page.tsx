import NavBar from "@/components/NavBar";
import { getSystem, RailwayService } from "@/lib/api";
import StatusDot from "@/components/StatusDot";

export const revalidate = 30;

export default async function SystemPage() {
  let data;
  let error = null;

  try {
    data = await getSystem();
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load system data";
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem" }}>
        <h1 style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "#c9a84c", textTransform: "uppercase", fontWeight: 700, marginBottom: "1.25rem" }}>
          System Health
        </h1>

        {error && (
          <div style={{ color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", padding: "12px 16px", borderRadius: 8 }}>
            {error}
          </div>
        )}

        {data && (
          <>
            {/* Summary strip */}
            <div
              style={{
                display: "flex",
                gap: "2rem",
                marginBottom: "1.5rem",
                padding: "12px 16px",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "#22c55e", lineHeight: 1 }}>{data.summary.ok}</div>
                <div style={{ fontSize: "0.6rem", color: "#888", letterSpacing: "0.12em", marginTop: 3 }}>OK</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "#ef4444", lineHeight: 1 }}>{data.summary.error}</div>
                <div style={{ fontSize: "0.6rem", color: "#888", letterSpacing: "0.12em", marginTop: 3 }}>ERROR</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "#888", lineHeight: 1 }}>{data.summary.idle}</div>
                <div style={{ fontSize: "0.6rem", color: "#888", letterSpacing: "0.12em", marginTop: 3 }}>IDLE</div>
              </div>

              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 20 }}>
                {/* Gateway */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <StatusDot status={data.gateway.healthy ? "ok" : "error"} size={10} />
                  <div>
                    <div style={{ fontSize: "0.72rem", color: data.gateway.healthy ? "#22c55e" : "#ef4444", fontWeight: 600 }}>
                      Gateway {data.gateway.healthy ? "Healthy" : "Unreachable"}
                    </div>
                    <div style={{ fontSize: "0.65rem", color: "#555" }}>OpenClaw Gateway</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cron jobs table */}
            <div
              style={{
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.02)",
                borderRadius: 10,
                overflow: "hidden",
              }}
            >
              {/* Table header */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 3fr 80px 100px 100px 60px 70px",
                  padding: "8px 14px",
                  background: "rgba(255,255,255,0.03)",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                {["Name", "Schedule", "Status", "Last Run", "Next Run", "Target", "Agent"].map((h) => (
                  <span
                    key={h}
                    style={{
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      color: "#555",
                      textTransform: "uppercase",
                    }}
                  >
                    {h}
                  </span>
                ))}
              </div>

              {data.cron_jobs.map((job, i) => (
                <div
                  key={job.id || i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 3fr 80px 100px 100px 60px 70px",
                    padding: "8px 14px",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    alignItems: "center",
                    background: job.status === "error" ? "rgba(239,68,68,0.03)" : "transparent",
                  }}
                >
                  <div style={{ fontSize: "0.8rem", color: "#e8e8e8", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {job.name}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#555", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "monospace" }}>
                    {job.schedule}
                  </div>
                  <div>
                    <StatusDot status={job.status as "ok" | "error" | "idle" | "running"} label={job.status} size={7} />
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#888" }}>{job.last_run || "—"}</div>
                  <div style={{ fontSize: "0.72rem", color: "#888" }}>{job.next_run || "—"}</div>
                  <div style={{ fontSize: "0.68rem", color: "#555" }}>{job.target || "—"}</div>
                  <div style={{ fontSize: "0.68rem", color: "#555" }}>{job.agent || "—"}</div>
                </div>
              ))}

              {data.cron_jobs.length === 0 && (
                <div style={{ color: "#555", padding: "1.5rem", textAlign: "center", fontSize: "0.8rem" }}>
                  No cron jobs found.
                </div>
              )}
            </div>

            {/* Gateway output */}
            {data.gateway.output && (
              <div style={{ marginTop: "1.5rem" }}>
                <div style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.15em", color: "#555", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  Gateway Status Output
                </div>
                <pre
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 8,
                    padding: "12px 14px",
                    fontSize: "0.72rem",
                    color: "#888",
                    fontFamily: "monospace",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    maxHeight: 200,
                    overflow: "auto",
                  }}
                >
                  {data.gateway.output}
                </pre>
              </div>
            )}

            {/* Railway Services */}
            {data.railway_services && data.railway_services.length > 0 && (
              <div style={{ marginTop: "1.5rem" }}>
                <div style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.15em", color: "#555", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                  Railway Services
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: "0.75rem",
                  }}
                >
                  {data.railway_services.map((svc: RailwayService) => (
                    <a
                      key={svc.name}
                      href={svc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: "none" }}
                    >
                      <div
                        style={{
                          background: svc.healthy
                            ? "rgba(34,197,94,0.06)"
                            : "rgba(239,68,68,0.06)",
                          border: `1px solid ${svc.healthy ? "rgba(34,197,94,0.18)" : "rgba(239,68,68,0.18)"}`,
                          borderRadius: 8,
                          padding: "10px 14px",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          transition: "background 0.15s",
                        }}
                      >
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            flexShrink: 0,
                            background: svc.healthy ? "#22c55e" : "#ef4444",
                            boxShadow: svc.healthy
                              ? "0 0 6px rgba(34,197,94,0.6)"
                              : "0 0 6px rgba(239,68,68,0.6)",
                          }}
                        />
                        <div style={{ overflow: "hidden" }}>
                          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#e8e8e8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {svc.name}
                          </div>
                          <div style={{ fontSize: "0.62rem", color: svc.healthy ? "#4ade80" : "#f87171", marginTop: 2 }}>
                            {svc.healthy ? `HTTP ${svc.status_code}` : svc.status_code ? `HTTP ${svc.status_code}` : "Unreachable"}
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
