interface StatusDotProps {
  status: "ok" | "error" | "idle" | "running" | "unknown" | string;
  label?: string;
  size?: number;
}

const STATUS_COLORS: Record<string, string> = {
  ok: "#22c55e",
  error: "#ef4444",
  idle: "#888",
  running: "#3b82f6",
  unknown: "#555",
};

export default function StatusDot({ status, label, size = 8 }: StatusDotProps) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.unknown;

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          display: "inline-block",
          width: size,
          height: size,
          borderRadius: "50%",
          background: color,
          flexShrink: 0,
          boxShadow: status === "error" ? `0 0 6px ${color}66` : undefined,
        }}
      />
      {label && (
        <span style={{ fontSize: "0.8rem", color: "#e8e8e8" }}>{label}</span>
      )}
    </span>
  );
}
