import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateDemandLetter } from "@/lib/anthropic";
import { buildDemandLetterPdf, generateLetterFilename } from "@/lib/letter-generator";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { audit_id, processor_name, business_owner_name } = body as {
      audit_id: string;
      processor_name: string;
      business_owner_name: string;
    };

    if (!audit_id || !processor_name || !business_owner_name) {
      return NextResponse.json(
        { error: "audit_id, processor_name, and business_owner_name are required" },
        { status: 400 }
      );
    }

    // Fetch audit record
    const { data: audit, error: auditError } = await supabase
      .from("audits")
      .select("*")
      .eq("id", audit_id)
      .eq("user_id", user.id)
      .single();

    if (auditError || !audit) {
      return NextResponse.json({ error: "Audit not found" }, { status: 404 });
    }

    if (audit.status === "draft" || !audit.findings || audit.findings.length === 0) {
      return NextResponse.json({ error: "Audit has no findings to dispute" }, { status: 422 });
    }

    // Generate letter text via Claude
    const letterText = await generateDemandLetter({
      merchantName: audit.merchant_name || "Our Business",
      processorName: processor_name,
      businessOwnerName: business_owner_name,
      findings: audit.findings.map((f: { fee_name: string; overcharge_amount: number; description: string; evidence: string }) => ({
        fee_name: f.fee_name,
        overcharge_amount: f.overcharge_amount,
        description: f.description,
        evidence: f.evidence,
      })),
      totalOvercharges: audit.total_overcharges_found,
      statementPeriod: (audit.statement_periods || []).join(", ") || "Recent Statements",
    });

    // Build PDF
    const pdfBuffer = buildDemandLetterPdf(letterText);
    const filePath = generateLetterFilename(user.id, audit_id);

    // Upload PDF to Supabase Storage
    const { error: storageError } = await supabase.storage
      .from("letters")
      .upload(filePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (storageError) {
      console.error("Letter storage error:", storageError);
      return NextResponse.json({ error: "Failed to store demand letter" }, { status: 500 });
    }

    // Update audit record
    const { data: updatedAudit, error: updateError } = await supabase
      .from("audits")
      .update({
        demand_letter_path: filePath,
        status: "letter_generated",
      })
      .eq("id", audit_id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (updateError) {
      console.error("Audit update error:", updateError);
      return NextResponse.json({ error: "Failed to update audit record" }, { status: 500 });
    }

    // Get signed URL for download
    const { data: signedUrl } = await supabase.storage
      .from("letters")
      .createSignedUrl(filePath, 3600); // 1 hour

    return NextResponse.json({
      audit: updatedAudit,
      download_url: signedUrl?.signedUrl,
      letter_text: letterText,
    });
  } catch (err) {
    console.error("Generate letter error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// GET: fetch download URL for existing letter
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const auditId = searchParams.get("audit_id");

    if (!auditId) {
      return NextResponse.json({ error: "audit_id is required" }, { status: 400 });
    }

    const { data: audit } = await supabase
      .from("audits")
      .select("demand_letter_path")
      .eq("id", auditId)
      .eq("user_id", user.id)
      .single();

    if (!audit?.demand_letter_path) {
      return NextResponse.json({ error: "No letter generated yet" }, { status: 404 });
    }

    const { data: signedUrl } = await supabase.storage
      .from("letters")
      .createSignedUrl(audit.demand_letter_path, 3600);

    return NextResponse.json({ download_url: signedUrl?.signedUrl });
  } catch (err) {
    console.error("Get letter error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
