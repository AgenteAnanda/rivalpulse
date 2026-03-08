import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

async function scrapeUrl(url: string): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; RivalPulse/1.0; +https://rivalpulse.tech)",
      },
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();

    // Extract visible text (basic)
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 10000); // Keep first 10K chars

    return text;
  } catch (err) {
    console.error(`Failed to scrape ${url}:`, err);
    return "";
  }
}

function simpleDiff(a: string, b: string): string | null {
  if (!a) return "Initial snapshot captured";
  if (a === b) return null;

  // Word-level change detection (rough)
  const wordsA = new Set(a.toLowerCase().split(/\s+/));
  const wordsB = new Set(b.toLowerCase().split(/\s+/));
  const added = [...wordsB].filter(w => !wordsA.has(w)).slice(0, 20);
  const removed = [...wordsA].filter(w => !wordsB.has(w)).slice(0, 20);

  if (added.length === 0 && removed.length === 0) return null;

  return JSON.stringify({ added: added.length, removed: removed.length, sample_added: added.slice(0, 5) });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const secret = req.headers.get("x-internal-secret");
  if (secret !== process.env.INTERNAL_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const admin = createAdminClient();

  const { data: competitor, error } = await admin
    .from("competitors")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !competitor) {
    return NextResponse.json({ error: "Competitor not found" }, { status: 404 });
  }

  // Get last snapshot
  const { data: lastSnapshot } = await admin
    .from("snapshots")
    .select("content")
    .eq("competitor_id", id)
    .order("captured_at", { ascending: false })
    .limit(1)
    .single();

  // Scrape current content
  const content = await scrapeUrl(competitor.url);

  // Store snapshot
  await admin.from("snapshots").insert({ competitor_id: id, content });

  // Detect changes
  const diff = simpleDiff(lastSnapshot?.content || "", content);
  if (diff) {
    await admin.from("changes").insert({
      competitor_id: id,
      change_summary: diff,
      raw_diff: diff,
    });
  }

  return NextResponse.json({ success: true, changed: !!diff });
}
