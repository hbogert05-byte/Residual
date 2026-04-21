import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";
import { sendPaymentConfirmationEmail } from "@/lib/resend";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createServiceClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status !== "paid") break;

      const auditId = session.metadata?.audit_id;
      const userId = session.metadata?.user_id;
      const recoveryAmount = parseFloat(session.metadata?.recovery_amount || "0");
      const feeAmount = parseFloat(session.metadata?.fee_amount || "0");

      if (!auditId || !userId) break;

      // Update audit payment status
      await supabase
        .from("audits")
        .update({
          payment_status: "paid",
          stripe_payment_intent_id: session.payment_intent as string,
          fee_charged: feeAmount,
        })
        .eq("id", auditId)
        .eq("user_id", userId);

      // Send confirmation email
      try {
        const { data: user } = await supabase.auth.admin.getUserById(userId);
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", userId)
          .single();

        if (user.user?.email) {
          await sendPaymentConfirmationEmail({
            to: user.user.email,
            firstName: profile?.full_name?.split(" ")[0] || "there",
            recoveryAmount,
            feeCharged: feeAmount,
          });
        }
      } catch (emailErr) {
        console.error("Confirmation email error:", emailErr);
      }

      break;
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;
      const auditId = session.metadata?.audit_id;

      if (auditId) {
        await supabase
          .from("audits")
          .update({ payment_status: "failed" })
          .eq("id", auditId);
      }
      break;
    }

    default:
      // Unhandled event type — acknowledge receipt
      break;
  }

  return NextResponse.json({ received: true });
}
