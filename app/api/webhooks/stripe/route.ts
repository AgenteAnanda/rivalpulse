import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase";

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata.user_id;
      const plan = sub.metadata.plan || "basic";

      await admin.from("subscriptions").upsert({
        user_id: userId,
        stripe_subscription_id: sub.id,
        stripe_customer_id: sub.customer as string,
        plan,
        status: sub.status as "trialing" | "active" | "canceled" | "past_due",
        current_period_end: sub.items?.data?.[0]?.current_period_end
          ? new Date((sub.items.data[0].current_period_end as number) * 1000).toISOString()
          : null,
      }, { onConflict: "user_id" });
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata.user_id;
      await admin
        .from("subscriptions")
        .update({ status: "canceled" })
        .eq("user_id", userId);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
