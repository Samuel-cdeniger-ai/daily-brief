import NavBar from "@/components/NavBar";
import { getProperties } from "@/lib/api";

export const revalidate = 120;

export default async function PropertiesPage() {
  let data;
  let error = null;

  try {
    data = await getProperties();
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load properties";
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem" }}>
        <h1 style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "#c9a84c", textTransform: "uppercase", fontWeight: 700, marginBottom: "1.25rem" }}>
          Properties
        </h1>

        {error && (
          <div style={{ color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", padding: "12px 16px", borderRadius: 8 }}>
            {error}
          </div>
        )}

        {data && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "1rem",
            }}
          >
            {data.properties.map((property) => (
              <div
                key={property.slug}
                style={{
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 10,
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                {/* Header */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div>
                    <h2 style={{ fontSize: "1rem", fontWeight: 600, color: "#e8e8e8", margin: 0 }}>
                      {property.name}
                    </h2>
                    <div style={{ fontSize: "0.72rem", color: "#888", marginTop: 3 }}>
                      {property.location}
                    </div>
                  </div>
                  {/* Action count badge */}
                  <div
                    style={{
                      background: property.open_action_count > 0
                        ? "rgba(239,68,68,0.12)"
                        : "rgba(34,197,94,0.1)",
                      color: property.open_action_count > 0 ? "#ef4444" : "#22c55e",
                      borderRadius: 20,
                      padding: "4px 10px",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {property.open_action_count} open
                  </div>
                </div>

                {/* Actions list */}
                {property.open_actions.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      borderTop: "1px solid rgba(255,255,255,0.06)",
                      paddingTop: "0.75rem",
                    }}
                  >
                    {property.open_actions.map((action) => (
                      <div
                        key={action.id}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            width: 4,
                            height: 4,
                            borderRadius: "50%",
                            background: action.due_date ? "#ef4444" : "#888",
                            marginTop: 6,
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontSize: "0.78rem", color: "#e8e8e8" }}>
                            {action.action}
                          </div>
                          {action.due_date && (
                            <div style={{ fontSize: "0.68rem", color: "#888", marginTop: 1 }}>
                              Due {new Date(action.due_date + "T12:00:00").toLocaleDateString("en-US", {
                                month: "short", day: "numeric",
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: "0.78rem", color: "#22c55e", paddingTop: 4 }}>
                    ✓ No open actions
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
