import NavBar from "@/components/NavBar";
import { getFlightBrain } from "@/lib/api";
import StatusDot from "@/components/StatusDot";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const revalidate = 60;

export default async function FlightBrainPage() {
  let data;
  let error = null;

  try {
    data = await getFlightBrain();
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load FlightBrain data";
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
          <h1 style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "#c9a84c", textTransform: "uppercase", fontWeight: 700 }}>
            FlightBrain Health
          </h1>
          {data && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <StatusDot status={data.health.all_ok ? "ok" : "error"} size={10} />
              <span style={{ fontSize: "0.78rem", color: data.health.all_ok ? "#22c55e" : "#ef4444", fontWeight: 600 }}>
                {data.health.all_ok ? "All systems nominal" : `${data.health.error_count} error(s)`}
              </span>
            </div>
          )}
        </div>

        {error && (
          <div style={{ color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", padding: "12px 16px", borderRadius: 8, marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {data && (
          <>
            {/* Jobs grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                gap: "0.75rem",
                marginBottom: "1.5rem",
              }}
            >
              {data.jobs.map((job) => (
                <div
                  key={job.id || job.name}
                  style={{
                    border: `1px solid ${job.status === "error" ? "rgba(239,68,68,0.25)" : "rgba(255,255,255,0.08)"}`,
                    background: job.status === "error" ? "rgba(239,68,68,0.05)" : "rgba(255,255,255,0.03)",
                    borderRadius: 8,
                    padding: "12px 14px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <StatusDot status={job.status as "ok" | "error" | "idle"} size={8} />
                    <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#e8e8e8" }}>
                      {job.name}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "#555", lineHeight: 1.6 }}>
                    <div>Last: <span style={{ color: "#888" }}>{job.last_run || "—"}</span></div>
                    <div>Next: <span style={{ color: "#888" }}>{job.next_run || "—"}</span></div>
                  </div>
                </div>
              ))}

              {data.jobs.length === 0 && (
                <div style={{ color: "#555", fontSize: "0.8rem", padding: "1rem" }}>
                  No FlightBrain jobs found in cron list.
                </div>
              )}
            </div>

            {/* Latest report */}
            <div>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.15em",
                  color: "#c9a84c",
                  textTransform: "uppercase",
                  marginBottom: "0.75rem",
                }}
              >
                Latest Analyst Report
                {data.latest_report.filename && (
                  <span style={{ color: "#555", fontWeight: 400, marginLeft: 8 }}>
                    {data.latest_report.filename}
                  </span>
                )}
              </div>

              <div
                style={{
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: 10,
                  padding: "1.25rem",
                  maxHeight: 600,
                  overflow: "auto",
                }}
              >
                {data.latest_report.content ? (
                  <div className="prose-brief">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {data.latest_report.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <div style={{ color: "#555", fontSize: "0.8rem" }}>No reports available.</div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
