"use client";

import { useState, useEffect } from "react";
import NavBar from "@/components/NavBar";
import { getActions, type ActionItem } from "@/lib/api";

type Filter = "all" | "overdue" | "due_today" | "no_date";

const URGENCY_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  overdue: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "OVERDUE" },
  due_today: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "TODAY" },
  upcoming: { color: "#22c55e", bg: "rgba(34,197,94,0.08)", label: "UPCOMING" },
  no_date: { color: "#888", bg: "rgba(136,136,136,0.08)", label: "NO DATE" },
};

function UrgencyChip({ urgency }: { urgency?: string }) {
  const s = URGENCY_STYLES[urgency || "no_date"] || URGENCY_STYLES["no_date"];
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        fontSize: "0.6rem",
        fontWeight: 700,
        letterSpacing: "0.1em",
        padding: "2px 6px",
        borderRadius: 3,
        border: `1px solid ${s.color}33`,
        whiteSpace: "nowrap",
      }}
    >
      {s.label}
    </span>
  );
}

export default function ActionsPage() {
  const [items, setItems] = useState<ActionItem[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState({ total: 0, overdue: 0, dueToday: 0 });

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getActions("open");
        setItems(data.items);
        setCounts({
          total: data.total,
          overdue: data.overdue_count,
          dueToday: data.due_today_count,
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load actions");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = items.filter((item) => {
    if (filter === "all") return true;
    if (filter === "overdue") return item.urgency === "overdue";
    if (filter === "due_today") return item.urgency === "due_today";
    if (filter === "no_date") return item.urgency === "no_date";
    return true;
  });

  // Group by property_or_topic
  const groups: Record<string, ActionItem[]> = {};
  filtered.forEach((item) => {
    const key = item.property_or_topic || "General";
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });

  const FILTERS: { key: Filter; label: string; count?: number }[] = [
    { key: "all", label: "All", count: items.length },
    { key: "overdue", label: "Overdue", count: counts.overdue },
    { key: "due_today", label: "Due Today", count: counts.dueToday },
    { key: "no_date", label: "No Date" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <h1 style={{ fontSize: "0.65rem", letterSpacing: "0.2em", color: "#c9a84c", textTransform: "uppercase", fontWeight: 700 }}>
            Action Items
          </h1>

          {/* Stats */}
          <div style={{ display: "flex", gap: "1rem" }}>
            {counts.overdue > 0 && (
              <span style={{ color: "#ef4444", fontSize: "0.78rem", fontWeight: 600 }}>
                {counts.overdue} overdue
              </span>
            )}
            {counts.dueToday > 0 && (
              <span style={{ color: "#f59e0b", fontSize: "0.78rem", fontWeight: 600 }}>
                {counts.dueToday} due today
              </span>
            )}
            <span style={{ color: "#888", fontSize: "0.78rem" }}>
              {counts.total} open
            </span>
          </div>
        </div>

        {/* Filter tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            marginBottom: "1.25rem",
            gap: 0,
          }}
        >
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: "7px 14px",
                fontSize: "0.78rem",
                fontWeight: filter === f.key ? 600 : 400,
                color: filter === f.key ? "#c9a84c" : "#888",
                background: "none",
                border: "none",
                borderBottom: filter === f.key ? "2px solid #c9a84c" : "2px solid transparent",
                cursor: "pointer",
                marginBottom: -1,
              }}
            >
              {f.label}
              {f.count !== undefined && f.count > 0 && (
                <span
                  style={{
                    marginLeft: 5,
                    background: f.key === "overdue" ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.1)",
                    color: f.key === "overdue" ? "#ef4444" : "#888",
                    fontSize: "0.65rem",
                    padding: "1px 5px",
                    borderRadius: 8,
                  }}
                >
                  {f.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading && (
          <div style={{ color: "#555", padding: "2rem", textAlign: "center" }}>Loading…</div>
        )}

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

        {!loading && !error && filtered.length === 0 && (
          <div style={{ color: "#555", padding: "2rem", textAlign: "center" }}>
            No items match this filter.
          </div>
        )}

        {!loading && !error && (
          <>
            {Object.entries(groups).map(([group, groupItems]) => (
              <div key={group} style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    letterSpacing: "0.15em",
                    color: "#c9a84c",
                    textTransform: "uppercase",
                    marginBottom: "0.5rem",
                    padding: "0 2px",
                  }}
                >
                  {group}
                </div>
                <div
                  style={{
                    border: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  {/* Table header */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "80px 120px 1fr 90px 80px",
                      padding: "6px 14px",
                      background: "rgba(255,255,255,0.03)",
                      borderBottom: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {["Priority", "Person", "Action", "Due Date", "Source"].map((h) => (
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

                  {groupItems.map((item, i) => (
                    <div
                      key={item.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "80px 120px 1fr 90px 80px",
                        padding: "8px 14px",
                        borderBottom:
                          i < groupItems.length - 1
                            ? "1px solid rgba(255,255,255,0.04)"
                            : undefined,
                        alignItems: "start",
                        background:
                          item.urgency === "overdue"
                            ? "rgba(239,68,68,0.03)"
                            : item.urgency === "due_today"
                            ? "rgba(245,158,11,0.03)"
                            : "transparent",
                      }}
                    >
                      <div>
                        <UrgencyChip urgency={item.urgency} />
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#aaa" }}>{item.person}</div>
                      <div style={{ fontSize: "0.8rem", color: "#e8e8e8" }}>{item.action}</div>
                      <div style={{ fontSize: "0.75rem", color: "#888" }}>
                        {item.due_date
                          ? new Date(item.due_date + "T12:00:00").toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                          : "—"}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "#555" }}>{item.source || "—"}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}
