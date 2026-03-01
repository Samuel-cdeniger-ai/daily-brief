import NavBar from "@/components/NavBar";
import { getProject } from "@/lib/api";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const revalidate = 120;

interface Props {
  params: Promise<{ slug: string }>;
}

const STATUS_STYLES: Record<string, { color: string; bg: string }> = {
  ACTIVE: { color: "#22c55e", bg: "rgba(34,197,94,0.1)" },
  PAUSED: { color: "#888", bg: "rgba(136,136,136,0.1)" },
  COMPLETE: { color: "#c9a84c", bg: "rgba(201,168,76,0.1)" },
  ABANDONED: { color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
};

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  let project;
  let error = null;

  try {
    project = await getProject(slug);
  } catch (e) {
    error = e instanceof Error ? e.message : "Project not found";
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "1.5rem" }}>
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: "1rem", fontSize: "0.72rem", color: "#555" }}>
          <Link href="/dashboard/projects" style={{ color: "#c9a84c" }}>
            ← Projects
          </Link>
          <span>/</span>
          <span>{slug}</span>
        </div>

        {error && (
          <div
            style={{
              color: "#ef4444",
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)",
              padding: "12px 16px",
              borderRadius: 8,
            }}
          >
            {error}
          </div>
        )}

        {project && (
          <>
            {/* Meta bar */}
            {project.meta && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  flexWrap: "wrap",
                  marginBottom: "1.25rem",
                  padding: "10px 14px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 8,
                }}
              >
                {(() => {
                  const s = STATUS_STYLES[project.meta!.status] || STATUS_STYLES["PAUSED"];
                  return (
                    <span
                      style={{
                        background: s.bg,
                        color: s.color,
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        padding: "3px 8px",
                        borderRadius: 4,
                        letterSpacing: "0.08em",
                      }}
                    >
                      {project.meta!.status}
                    </span>
                  );
                })()}
                <span style={{ fontSize: "0.75rem", color: "#aaa" }}>
                  {project.meta.phase}
                </span>
                <span style={{ fontSize: "0.72rem", color: "#555", marginLeft: "auto" }}>
                  Updated {project.meta.last_updated}
                </span>
              </div>
            )}

            {/* Markdown content */}
            <div
              style={{
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.02)",
                borderRadius: 10,
                padding: "1.5rem",
              }}
            >
              <div className="prose-brief">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {project.markdown}
                </ReactMarkdown>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
