import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SAMUEL BRIEF",
  description: "Samuel Daily Intelligence Dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ background: "#0a0f1e", minHeight: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
