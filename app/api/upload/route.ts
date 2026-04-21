import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractTextFromPdf, cleanStatementText, generatePdfFilename } from "@/lib/pdf-parser";

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const ALLOWED_TYPES = ["application/pdf"];

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];
    const periodLabels = formData.getAll("period_labels") as string[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (files.length > 6) {
      return NextResponse.json({ error: "Maximum 6 files per upload" }, { status: 400 });
    }

    const results = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const periodLabel = periodLabels[i] || null;

      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `File "${file.name}" is not a PDF` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds 20 MB limit` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Extract text from PDF
      let rawText: string;
      try {
        rawText = cleanStatementText(await extractTextFromPdf(buffer));
      } catch (parseErr) {
        console.error("PDF parse error:", parseErr);
        return NextResponse.json(
          { error: `Could not parse "${file.name}" as a PDF. Make sure it is not password-protected.` },
          { status: 422 }
        );
      }

      // Upload to Supabase Storage
      const filePath = generatePdfFilename(user.id, file.name);
      const { error: storageError } = await supabase.storage
        .from("statements")
        .upload(filePath, buffer, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (storageError) {
        console.error("Storage error:", storageError);
        return NextResponse.json(
          { error: `Failed to store "${file.name}": ${storageError.message}` },
          { status: 500 }
        );
      }

      // Insert statement record
      const { data: statement, error: dbError } = await supabase
        .from("statements")
        .insert({
          user_id: user.id,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          period_label: periodLabel,
          status: "uploaded",
          raw_text: rawText,
        })
        .select()
        .single();

      if (dbError) {
        console.error("DB error:", dbError);
        return NextResponse.json(
          { error: `Failed to save statement record: ${dbError.message}` },
          { status: 500 }
        );
      }

      results.push(statement);
    }

    return NextResponse.json({ statements: results });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
