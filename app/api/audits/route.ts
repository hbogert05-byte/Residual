import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const { data: audits, error, count } = await supabase
      .from("audits")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Dashboard stats
    const { data: allAudits } = await supabase
      .from("audits")
      .select("total_overcharges_found, recovery_amount, status, payment_status")
      .eq("user_id", user.id);

    const stats = {
      total_audits: allAudits?.length || 0,
      total_overcharges_identified: allAudits?.reduce((sum, a) => sum + (a.total_overcharges_found || 0), 0) || 0,
      total_recovered: allAudits?.filter(a => a.payment_status === "paid").reduce((sum, a) => sum + (a.recovery_amount || 0), 0) || 0,
      pending_recovery: allAudits?.filter(a => ["ready", "letter_generated", "submitted"].includes(a.status)).reduce((sum, a) => sum + (a.total_overcharges_found || 0), 0) || 0,
    };

    return NextResponse.json({ audits, total: count, stats });
  } catch (err) {
    console.error("Audits error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
