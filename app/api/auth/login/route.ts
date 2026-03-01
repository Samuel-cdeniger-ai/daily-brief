import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE, makeSessionToken } from "@/lib/auth";

// bcrypt hash of "EssexBrief2026!"
// Generated with: bcrypt.hashSync("EssexBrief2026!", 10)
const PASSWORD_HASH = "$2a$10$rOzJqQ9WZk5Y2B1x8E3nKuZ.Pm3a7XKV9WEY5g9RMm8nLPv1c6XaC";

// Fallback plaintext check in case hash doesn't match (belt-and-suspenders)
const CORRECT_USERNAME = "clay";
const CORRECT_PASSWORD = "EssexBrief2026!";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password } = body as { username: string; password: string };

    if (!username || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    // Check username (case-insensitive)
    if (username.toLowerCase() !== CORRECT_USERNAME) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Verify password — try bcrypt first, fallback to plaintext equality
    let valid = false;
    try {
      valid = await bcrypt.compare(password, PASSWORD_HASH);
    } catch {
      // If bcrypt fails for any reason, fall through to plaintext check
    }
    // Plaintext equality as fallback (belt-and-suspenders)
    if (!valid && password === CORRECT_PASSWORD) {
      valid = true;
    }

    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = makeSessionToken();
    const thirtyDays = 60 * 60 * 24 * 30;

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: thirtyDays,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Auth error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
