/**
 * Seed script — inserts 2 sample statements into Supabase for a demo user.
 *
 * Usage:
 *   1. Copy .env.example to .env.local and fill in Supabase credentials
 *   2. Create a user in Supabase Auth (or use an existing one)
 *   3. Set SEED_USER_EMAIL below to match that user
 *   4. Run: pnpm seed
 */

import { createClient } from "@supabase/supabase-js";
import { SEED_STATEMENTS } from "./sample-statements";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SEED_USER_EMAIL = process.env.SEED_USER_EMAIL || "demo@example.com";

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error(
    "❌  Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seed() {
  console.log(`\n🌱  Seeding sample statements for ${SEED_USER_EMAIL}...\n`);

  // Lookup user by email
  const { data: users, error: usersError } =
    await supabase.auth.admin.listUsers();

  if (usersError) {
    console.error("❌  Failed to list users:", usersError.message);
    process.exit(1);
  }

  const user = users.users.find((u) => u.email === SEED_USER_EMAIL);
  if (!user) {
    console.error(
      `❌  User "${SEED_USER_EMAIL}" not found.\n` +
        `    Create the user in Supabase Auth first, then set SEED_USER_EMAIL in .env.local`
    );
    process.exit(1);
  }

  console.log(`✅  Found user: ${user.email} (${user.id})`);

  // Ensure profile exists
  await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email!,
    full_name: "Demo User",
    business_name: "Demo Business",
  });

  const insertedIds: string[] = [];

  for (const stmt of SEED_STATEMENTS) {
    const filePath = `${user.id}/seed_${stmt.fileName}`;

    // Upload a text placeholder to storage (real PDFs would be binary)
    const textBuffer = Buffer.from(stmt.rawText, "utf-8");
    const { error: storageError } = await supabase.storage
      .from("statements")
      .upload(filePath, textBuffer, {
        contentType: "text/plain",
        upsert: true,
      });

    if (storageError) {
      console.warn(`⚠️  Storage upload skipped (${stmt.fileName}): ${storageError.message}`);
    }

    const { data: inserted, error: dbError } = await supabase
      .from("statements")
      .insert({
        user_id: user.id,
        file_name: stmt.fileName,
        file_path: filePath,
        file_size: stmt.fileSize,
        period_label: stmt.periodLabel,
        status: "uploaded",
        raw_text: stmt.rawText,
      })
      .select("id")
      .single();

    if (dbError) {
      console.error(`❌  Failed to insert ${stmt.fileName}:`, dbError.message);
      continue;
    }

    insertedIds.push(inserted.id);
    console.log(`✅  Inserted statement: ${stmt.fileName} (${inserted.id})`);
  }

  if (insertedIds.length === 0) {
    console.error("❌  No statements inserted. Aborting.");
    process.exit(1);
  }

  console.log(`\n📊  Statements ready. To run a full AI audit via the API:`);
  console.log(`    POST /api/analyze`);
  console.log(`    Body: { "statement_ids": ${JSON.stringify(insertedIds)} }`);
  console.log(`\n    Or simply log in and click "New Audit" to upload your own PDFs.\n`);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
