import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createRecoveryCheckoutSession } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { audit_id, recovery_amount } = body as {
      audit_id: string;
      recovery_amount: number;
    };

    if (!audit_id || !recovery_amount) {
      return NextResponse.json(
        { error: "audit_id and recovery_amount are required" },
        { status: 400 }
      );
    }

    if (recovery_amount <= 0) {
      return NextResponse.json(
        { error: "recovery_amount must be greater than 0" },
        { status: 400 }
      );
    }

    // Verify audit ownership and status
    const { data: audit, error: auditError } = await supabase
      .from("audits")
      .select("*")
      .eq("id", audit_id)
      .eq("user_id", user.id)
      .single();

    if (auditError || !audit) {
      return NextResponse.json({ error: "Audit not found" }, { status: 404 });
    }

    if (audit.payment_status === "paid") {
      return NextResponse.json(
        { error: "Payment already completed for this audit" },
        { status: 409 }
      );
    }

    // Save recovery amount to audit
    await supabase
      .from("audits")
      .update({
        recovery_amount,
        fee_charged: recovery_amount * 0.3,
        payment_status: "pending",
        status: "recovered",
      })
      .eq("id", audit_id);

    // Create Stripe checkout session
    const checkoutUrl = await createRecoveryCheckoutSession({
      auditId: audit_id,
      recoveryAmount: recovery_amount,
      merchantName: audit.merchant_name || "your business",
      userEmail: user.email!,
      userId: user.id,
    });

    // Save session ID reference
    await supabase
      .from("audits")
      .update({ stripe_checkout_session_id: checkoutUrl })
      .eq("id", audit_id);

    return NextResponse.json({ checkout_url: checkoutUrl });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
