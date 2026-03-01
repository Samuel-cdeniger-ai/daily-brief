"use client";

import { useState, useEffect } from "react";
import NavBar from "@/components/NavBar";
import { getEmails, getEmailBody, type EmailEnvelope } from "@/lib/api";

const ACCOUNTS = ["orep", "essex", "zoho"] as const;
type Account = (typeof ACCOUNTS)[number];

const ACCOUNT_LABELS: Record<Account, string> = {
  orep: "OREP (cdeniger@orep.com)",
  essex: "Essex (clay@essex-holdings.com)",
  zoho: "Zoho (samuel@samuelckd.com)",
};

export default function EmailsPage() {
  const [activeAccount, setActiveAccount] = useState<Account>("orep");
  const [emails, setEmails] = useState<Record<Account, EmailEnvelope[]>>({
    orep: [],
    essex: [],
    zoho: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [emailBody, setEmailBody] = useState<string | null>(null);
  const [bodyLoading, setBodyLoading] = useState(false);
  const [noted, setNoted] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getEmails();
        setEmails({
          orep: data.accounts.orep || [],
          essex: data.accounts.essex || [],
          zoho: data.accounts.zoho || [],
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load emails");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleExpand(email: EmailEnvelope) {
    if (expandedId === email.id) {
      setExpandedId(null);
      setEmailBody(null);
      return;
    }
    setExpandedId(email.id);
    setEmailBody(null);
    setBodyLoading(true);
    try {
      const data = await getEmailBody(email.account, email.id);
      setEmailBody(data.body);
    } catch {
      setEmailBody("(Failed to load email body)");
    } finally {
      setBodyLoading(false);
    }
  }

  const currentEmails = emails[activeAccount];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e" }}>
      <NavBar />
      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "1.5rem" }}>
        <h1
          style={{
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            color: "#c9a84c",
            textTransform: "uppercase",
            fontWeight: 700,
            marginBottom: "1rem",
          }}
        >
          Email Inbox
        </h1>

        {/* Account tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            marginBottom: "1.25rem",
          }}
        >
          {ACCOUNTS.map((acc) => (
            <button
              key={acc}
              onClick={() => setActiveAccount(acc)}
              style={{
                padding: "8px 16px",
                fontSize: "0.78rem",
                fontWeight: activeAccount === acc ? 600 : 400,
                color: activeAccount === acc ? "#c9a84c" : "#888",
                background: "none",
                border: "none",
                borderBottom:
                  activeAccount === acc
                    ? "2px solid #c9a84c"
                    : "2px solid transparent",
                cursor: "pointer",
                letterSpacing: "0.04em",
                marginBottom: -1,
              }}
            >
              {acc.toUpperCase()}
              {emails[acc].length > 0 && (
                <span
                  style={{
                    marginLeft: 6,
                    background: "rgba(255,255,255,0.1)",
                    color: "#888",
                    fontSize: "0.65rem",
                    padding: "1px 5px",
                    borderRadius: 8,
                  }}
                >
                  {emails[acc].length}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading && (
          <div style={{ color: "#555", padding: "2rem", textAlign: "center" }}>
            Loading emails…
          </div>
        )}

        {error && (
          <div
            style={{
              color: "#ef4444",
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)",
              padding: "12px 16px",
              borderRadius: 8,
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        {!loading && !error && (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <div
              style={{
                fontSize: "0.7rem",
                color: "#555",
                marginBottom: "0.5rem",
                letterSpacing: "0.08em",
              }}
            >
              {ACCOUNT_LABELS[activeAccount]}
              {" · "}
              {currentEmails.length} messages (marketing filtered)
            </div>

            {currentEmails.length === 0 ? (
              <div
                style={{
                  color: "#555",
                  padding: "2rem",
                  textAlign: "center",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 8,
                }}
              >
                No emails for this account.
              </div>
            ) : (
              currentEmails.map((email, i) => (
                <div
                  key={email.id}
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    opacity: noted.has(email.id) ? 0.45 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  {/* Email row */}
                  <div
                    onClick={() => handleExpand(email)}
                    style={{
                      padding: "10px 14px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      background:
                        expandedId === email.id
                          ? "rgba(201,168,76,0.05)"
                          : "transparent",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginBottom: 2,
                        }}
                      >
                        <span
                          style={{
                            fontSize: "0.78rem",
                            fontWeight: 600,
                            color: "#e8e8e8",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: "55%",
                          }}
                        >
                          {email.subject || "(no subject)"}
                        </span>
                        <span style={{ fontSize: "0.72rem", color: "#888", flexShrink: 0 }}>
                          {email.from_name || email.from || email.from_addr || ""}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.7rem", color: "#555" }}>
                        {email.date
                          ? new Date(email.date).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: "0.7rem",
                        color: "#555",
                        flexShrink: 0,
                      }}
                    >
                      {expandedId === email.id ? "▲" : "▼"}
                    </div>
                  </div>

                  {/* Expanded body */}
                  {expandedId === email.id && (
                    <div
                      style={{
                        background: "rgba(255,255,255,0.02)",
                        borderTop: "1px solid rgba(255,255,255,0.05)",
                        padding: "12px 16px",
                      }}
                    >
                      {bodyLoading ? (
                        <div style={{ color: "#555", fontSize: "0.8rem" }}>Loading…</div>
                      ) : (
                        <pre
                          style={{
                            fontSize: "0.78rem",
                            color: "#d0d0d0",
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                            fontFamily: "inherit",
                            margin: 0,
                            maxHeight: 400,
                            overflow: "auto",
                          }}
                        >
                          {emailBody}
                        </pre>
                      )}
                      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                        <button
                          onClick={() =>
                            setNoted((prev) => {
                              const next = new Set(prev);
                              if (next.has(email.id)) {
                                next.delete(email.id);
                              } else {
                                next.add(email.id);
                              }
                              return next;
                            })
                          }
                          style={{
                            background: noted.has(email.id)
                              ? "rgba(34,197,94,0.15)"
                              : "rgba(255,255,255,0.06)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            color: noted.has(email.id) ? "#22c55e" : "#888",
                            padding: "5px 14px",
                            borderRadius: 5,
                            fontSize: "0.75rem",
                            cursor: "pointer",
                            fontWeight: 500,
                          }}
                        >
                          {noted.has(email.id) ? "✓ Noted" : "Noted"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
