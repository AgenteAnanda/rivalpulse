import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";

// Called by Vercel Cron every Sunday at 11pm UTC
// vercel.json: { "crons": [{ "path": "/api/cron/weekly-report", "schedule": "0 23 * * 0" }] }

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  // Get all active users
  const { data: subscriptions } = await admin
    .from("subscriptions")
    .select("user_id")
    .in("status", ["trialing", "active"]);

  if (!subscriptions?.length) return NextResponse.json({ processed: 0 });

  let processed = 0;

  for (const sub of subscriptions) {
    try {
      // Get user's competitors
      const { data: competitors } = await admin
        .from("competitors")
        .select("id, name, url")
        .eq("user_id", sub.user_id);

      if (!competitors?.length) continue;

      // Get changes for each competitor
      const competitorData = await Promise.all(
        competitors.map(async (c) => {
          const { data: changes } = await admin
            .from("changes")
            .select("change_summary, detected_at")
            .eq("competitor_id", c.id)
            .gte("detected_at", weekAgo)
            .order("detected_at", { ascending: false });

          return { ...c, changes: changes || [] };
        })
      );

      // Generate AI brief via OpenRouter
      const brief = await generateBrief(competitorData);

      // Store report
      await admin.from("reports").insert({
        user_id: sub.user_id,
        content_md: brief,
        content_html: markdownToHtml(brief),
        week_start: weekStart,
      });

      // Get user email
      const { data: userData } = await admin.auth.admin.getUserById(sub.user_id);
      if (userData.user?.email) {
        await sendWeeklyEmail(userData.user.email, brief);
      }

      processed++;
    } catch (err) {
      console.error(`Failed to process user ${sub.user_id}:`, err);
    }
  }

  return NextResponse.json({ processed });
}

async function generateBrief(competitors: Array<{ name: string; url: string; changes: Array<{ change_summary: string }> }>) {
  const prompt = `You are a competitive intelligence analyst. Write a concise weekly brief for a startup founder about what their competitors did last week.

Competitors and their detected changes:
${competitors.map(c => `
**${c.name}** (${c.url})
Changes detected: ${c.changes.length}
${c.changes.map(ch => `- ${ch.change_summary}`).join("\n") || "- No changes detected"}
`).join("\n")}

Write a clear, actionable brief in markdown. For each competitor, summarize what changed and what it might mean strategically. Keep it concise — the founder should be able to read this in under 3 minutes. If no changes were detected, say so briefly.`;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "anthropic/claude-3-haiku",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1000,
      }),
    });

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "Unable to generate brief this week.";
  } catch {
    return "Weekly brief generation failed. Please check your competitors manually.";
  }
}

function markdownToHtml(md: string): string {
  return md
    .replace(/^## (.*)/gm, "<h2>$1</h2>")
    .replace(/^# (.*)/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/^- (.*)/gm, "<li>$1</li>")
    .replace(/\n/g, "<br>");
}

async function sendWeeklyEmail(email: string, brief: string) {
  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);

  const weekLabel = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  await resend.emails.send({
    from: "RivalPulse <briefs@rivalpulse.tech>",
    to: email,
    subject: `⚡ Your Competitive Intel Brief — Week of ${weekLabel}`,
    html: `
      <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0a0a0a; color: #ededed;">
        <div style="margin-bottom: 24px;">
          <strong style="font-size: 18px;">⚡ RivalPulse</strong>
          <p style="color: #888; font-size: 14px; margin-top: 4px;">Weekly Competitive Intelligence Brief</p>
        </div>
        <div style="background: #111; border-radius: 12px; padding: 24px; border: 1px solid #222;">
          ${markdownToHtml(brief)}
        </div>
        <p style="color: #666; font-size: 12px; margin-top: 24px; text-align: center;">
          <a href="https://rivalpulse.tech/dashboard" style="color: #888;">View Dashboard</a> · 
          <a href="https://rivalpulse.tech/unsubscribe" style="color: #888;">Unsubscribe</a>
        </p>
      </div>
    `,
  });
}
