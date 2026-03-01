import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_VALUE, SESSION_SECRET } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8002";
const BRIEF_TOKEN = process.env.BRIEF_TOKEN || "";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE);
  const expectedToken = `${SESSION_VALUE}.${SESSION_SECRET}`;
  if (!session || session.value !== expectedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { path } = await params;
  const pathStr = path.join("/");
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${API_BASE}/api/${pathStr}${searchParams ? "?" + searchParams : ""}`;

  try {
    const res = await fetch(url, {
      headers: {
        "X-Brief-Token": BRIEF_TOKEN,
        "Content-Type": "application/json",
        "User-Agent": "SamuelBrief/1.0",
      },
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: "Proxy error: " + (err instanceof Error ? err.message : "unknown") },
      { status: 502 }
    );
  }
}
