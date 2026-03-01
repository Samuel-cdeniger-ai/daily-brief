import Link from "next/link";
import { ReactNode } from "react";

interface SectionCardProps {
  title: string;
  href?: string;
  children: ReactNode;
  accent?: string;
  badge?: ReactNode;
  className?: string;
}

export default function SectionCard({
  title,
  href,
  children,
  accent,
  badge,
  className = "",
}: SectionCardProps) {
  const accentColor = accent || "#c9a84c";

  const inner = (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.08)",
        background: "rgba(255,255,255,0.03)",
        borderRadius: 10,
        overflow: "hidden",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: href ? "border-color 0.15s" : undefined,
      }}
      className={`section-card ${className}`}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px 8px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <span
          style={{
            fontSize: "0.65rem",
            fontWeight: 700,
            letterSpacing: "0.15em",
            color: accentColor,
            textTransform: "uppercase",
          }}
        >
          {title}
        </span>
        {badge && <span>{badge}</span>}
        {href && (
          <span style={{ fontSize: "0.65rem", color: "#555" }}>
            View all →
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "10px 14px", flex: 1, overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        style={{ display: "block", height: "100%", textDecoration: "none" }}
      >
        {inner}
      </Link>
    );
  }

  return inner;
}
