"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "Brief", href: "/dashboard" },
  { label: "Emails", href: "/dashboard/emails" },
  { label: "Actions", href: "/dashboard/actions" },
  { label: "Projects", href: "/dashboard/projects" },
  { label: "FlightBrain", href: "/dashboard/flightbrain" },
  { label: "Properties", href: "/dashboard/properties" },
  { label: "System", href: "/dashboard/system" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        background: "rgba(10,15,30,0.95)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(8px)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "0 1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0",
          height: 52,
        }}
      >
        {/* Wordmark */}
        <Link
          href="/dashboard"
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.25em",
            color: "#c9a84c",
            marginRight: "2rem",
            textTransform: "uppercase",
            flexShrink: 0,
          }}
        >
          SAMUEL
        </Link>

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: "0", flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  padding: "0 14px",
                  height: 52,
                  display: "flex",
                  alignItems: "center",
                  fontSize: "0.78rem",
                  fontWeight: active ? 600 : 400,
                  color: active ? "#c9a84c" : "#888",
                  borderBottom: active ? "2px solid #c9a84c" : "2px solid transparent",
                  letterSpacing: "0.04em",
                  transition: "color 0.15s",
                  whiteSpace: "nowrap",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right side — time */}
        <div style={{ color: "#555", fontSize: "0.72rem", flexShrink: 0 }}>
          {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </nav>
  );
}
