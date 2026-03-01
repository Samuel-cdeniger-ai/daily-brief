import NavBar from "@/components/NavBar";
import { getProjects } from "@/lib/api";
import Link from "next/link";

export const revalidate = 120;

const STATUS_STYLES: Record<string, { color: string; bg: string }> = {
  ACTIVE: { color: "#22c55e", bg: "rgba(34,197,94,0.1)" },
  PAUSED: { color: "#888", bg: "rgba(136,136,136,0.1)" },
  COMPLETE: { color: "#c9a84c", bg: "rgba(201,168,76,0.1)" },
  ABANDONED: { color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
};

const PRIORITY_COLORS: Record<string, string> = {
  HIGH: "#ef4444",
  MEDIUM: "#f59e0b",
  LOW: "#888",
};

export default async function ProjectsPage() {
  let projects;
  let error = null;

  try {
    const data = await getProjects();
    projects = data.projects;
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load projects";
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem" }}>
        <h1 style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "#c9a84c", textTransform: "uppercase", fontWeight: 700, marginBottom: "1.25rem" }}>
          Projects
        </h1>

        {error && (
          <div style={{ color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", padding: "12px 16px", borderRadius: 8 }}>
            {error}
          </div>
        )}

        {projects && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "1rem",
            }}
          >
            {projects.map((project) => {
              const statusStyle = STATUS_STYLES[project.status] || STATUS_STYLES["PAUSED"];
              const priorityColor = PRIORITY_COLORS[project.priority] || "#888";

              return (
                <Link
                  key={project.slug}
                  href={`/dashboard/projects/${project.slug}`}
                  style={{ display: "block", textDecoration: "none" }}
                >
                  <div
                    style={{
                      border: "1px solid rgba(255,255,255,0.08)",
                      background: "rgba(255,255,255,0.03)",
                      borderRadius: 10,
                      padding: "14px 16px",
                      height: "100%",
                      cursor: "pointer",
                    }}
                  >
                    {/* Header row */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
                      <h2 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#e8e8e8", margin: 0 }}>
                        {project.name}
                      </h2>
                      <span
                        style={{
                          background: statusStyle.bg,
                          color: statusStyle.color,
                          fontSize: "0.6rem",
                          fontWeight: 700,
                          padding: "2px 7px",
                          borderRadius: 3,
                          letterSpacing: "0.08em",
                          flexShrink: 0,
                          marginLeft: 8,
                        }}
                      >
                        {project.status}
                      </span>
                    </div>

                    {/* Phase */}
                    {project.phase && (
                      <div style={{ fontSize: "0.72rem", color: "#888", marginBottom: 6 }}>
                        {project.phase}
                      </div>
                    )}

                    {/* Summary */}
                    {project.summary && (
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "#aaa",
                          marginBottom: 10,
                          overflow: "hidden",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                        }}
                      >
                        {project.summary}
                      </div>
                    )}

                    {/* Footer */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "0.65rem", color: priorityColor, fontWeight: 600 }}>
                        {project.priority}
                      </span>
                      <span style={{ fontSize: "0.65rem", color: "#555" }}>
                        {project.last_updated}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
