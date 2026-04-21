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

    const { data: statements, error, count } = await supabase
      .from("statements")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ statements, total: count });
  } catch (err) {
    console.error("Statements error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statementId = searchParams.get("id");

    if (!statementId) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    // Fetch to get file path
    const { data: statement } = await supabase
      .from("statements")
      .select("file_path")
      .eq("id", statementId)
      .eq("user_id", user.id)
      .single();

    if (!statement) {
      return NextResponse.json({ error: "Statement not found" }, { status: 404 });
    }

    // Delete from storage
    await supabase.storage.from("statements").remove([statement.file_path]);

    // Delete from DB
    const { error: deleteError } = await supabase
      .from("statements")
      .delete()
      .eq("id", statementId)
      .eq("user_id", user.id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete statement error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
