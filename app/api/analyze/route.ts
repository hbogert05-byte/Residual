import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeStatement } from "@/lib/anthropic";
import { sendAuditCompleteEmail } from "@/lib/resend";
import type { AuditReport } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { statement_ids } = body as { statement_ids: string[] };

    if (!statement_ids || statement_ids.length === 0) {
      return NextResponse.json({ error: "No statement IDs provided" }, { status: 400 });
    }

    if (statement_ids.length > 6) {
      return NextResponse.json({ error: "Maximum 6 statements per audit" }, { status: 400 });
    }

    // Fetch statements and verify ownership
    const { data: statements, error: statementsError } = await supabase
      .from("statements")
      .select("*")
      .in("id", statement_ids)
      .eq("user_id", user.id);

    if (statementsError || !statements || statements.length === 0) {
      return NextResponse.json({ error: "Statements not found" }, { status: 404 });
    }

    if (statements.length !== statement_ids.length) {
      return NextResponse.json({ error: "One or more statements not found or not owned by you" }, { status: 403 });
    }

    // Mark statements as processing
    await supabase
      .from("statements")
      .update({ status: "processing" })
      .in("id", statement_ids);

    // Extract texts
    const statementTexts = statements
      .filter((s) => s.raw_text)
      .map((s) => `Statement: ${s.file_name}\nPeriod: ${s.period_label || "Unknown"}\n\n${s.raw_text}`);

    if (statementTexts.length === 0) {
      await supabase
        .from("statements")
        .update({ status: "error", error_message: "No text extracted from PDFs" })
        .in("id", statement_ids);
      return NextResponse.json({ error: "No text could be extracted from uploaded PDFs" }, { status: 422 });
    }

    // Call Claude for analysis
    let rawResponse: string;
    try {
      rawResponse = await analyzeStatement(statementTexts);
    } catch (claudeErr) {
      console.error("Claude error:", claudeErr);
      await supabase
        .from("statements")
        .update({ status: "error", error_message: "AI analysis failed" })
        .in("id", statement_ids);
      return NextResponse.json({ error: "AI analysis failed. Please try again." }, { status: 500 });
    }

    // Parse Claude response — strip markdown fences if present
    let report: AuditReport;
    try {
      const cleaned = rawResponse
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      report = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("JSON parse error:", parseErr, "\nRaw:", rawResponse);
      await supabase
        .from("statements")
        .update({ status: "error", error_message: "Failed to parse AI response" })
        .in("id", statement_ids);
      return NextResponse.json({ error: "Failed to parse AI analysis response" }, { status: 500 });
    }

    // Mark statements as analyzed
    await supabase
      .from("statements")
      .update({ status: "analyzed" })
      .in("id", statement_ids);

    // Create audit record
    const { data: audit, error: auditError } = await supabase
      .from("audits")
      .insert({
        user_id: user.id,
        statement_ids: statement_ids,
        merchant_name: report.merchant_name,
        statement_periods: [report.statement_period],
        total_volume: report.total_volume,
        total_fees_paid: report.total_fees_paid,
        effective_rate: report.effective_rate,
        benchmark_rate: report.benchmark_rate,
        benchmark_mcc: report.benchmark_mcc,
        total_overcharges_found: report.total_overcharges_found,
        confidence_score: report.confidence_score,
        findings: report.findings,
        summary: report.summary,
        recommended_actions: report.recommended_actions,
        status: "ready",
      })
      .select()
      .single();

    if (auditError) {
      console.error("Audit insert error:", auditError);
      return NextResponse.json({ error: "Failed to save audit results" }, { status: 500 });
    }

    // Send email notification
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();

      await sendAuditCompleteEmail({
        to: user.email!,
        firstName: profile?.full_name?.split(" ")[0] || "there",
        auditId: audit.id,
        merchantName: report.merchant_name || "your business",
        totalOvercharges: report.total_overcharges_found,
      });
    } catch (emailErr) {
      // Non-fatal — don't fail the request if email sending fails
      console.error("Email error:", emailErr);
    }

    return NextResponse.json({ audit });
  } catch (err) {
    console.error("Analyze error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
