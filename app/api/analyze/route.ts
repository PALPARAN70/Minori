import { NextResponse } from "next/server";
import { analyze } from "@/lib/analyze";
import { rateLimit } from "@/lib/ratelimit";
import type { Script } from "@/lib/types";

export const runtime = "nodejs";

const SCRIPTS = ["hiragana", "katakana", "kanji"];

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const limit = rateLimit(ip);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${limit.retryAfter} seconds.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }
  let body: { text?: unknown; script?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text || text.length > 600 || !SCRIPTS.includes(body.script as string)) {
    return NextResponse.json({ error: "Enter 1–600 characters of Japanese text." }, { status: 400 });
  }
  const words = await analyze(text, body.script as Script);
  if (words.length === 0) {
    return NextResponse.json({ error: "No readable Japanese found in that text." }, { status: 400 });
  }
  return NextResponse.json({ words });
}
