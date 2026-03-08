import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { getUser } from "@/lib/auth";

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("competitors")
    .select("id, name, url, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Enrich with change counts
  const enriched = await Promise.all(
    (data || []).map(async (c) => {
      const { count } = await admin
        .from("changes")
        .select("*", { count: "exact", head: true })
        .eq("competitor_id", c.id)
        .gte("detected_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      return { ...c, changes_count: count || 0 };
    })
  );

  return NextResponse.json({ competitors: enriched });
}

export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, url } = await req.json();
  if (!name || !url) return NextResponse.json({ error: "Name and URL required" }, { status: 400 });

  // Normalize URL
  let normalizedUrl = url;
  if (!normalizedUrl.startsWith("http")) {
    normalizedUrl = "https://" + normalizedUrl;
  }

  const admin = createAdminClient();

  // Check plan limits
  const { count: existingCount } = await admin
    .from("competitors")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const { data: sub } = await admin
    .from("subscriptions")
    .select("plan")
    .eq("user_id", user.id)
    .single();

  const limit = sub?.plan === "pro" ? 10 : 3;
  if ((existingCount || 0) >= limit) {
    return NextResponse.json(
      { error: `You've reached the ${limit}-competitor limit for your plan` },
      { status: 403 }
    );
  }

  const { data, error } = await admin
    .from("competitors")
    .insert({ user_id: user.id, name, url: normalizedUrl })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Trigger initial snapshot (fire and forget)
  fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/competitors/${data.id}/snapshot`, {
    method: "POST",
    headers: { "x-internal-secret": process.env.INTERNAL_SECRET || "" },
  }).catch(console.error);

  return NextResponse.json({ competitor: data }, { status: 201 });
}
