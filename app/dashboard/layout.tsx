import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DollarSign, LayoutDashboard, Upload, LogOut, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardSignOut } from "@/components/dashboard/sign-out";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, business_name")
    .eq("id", user.id)
    .single();

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* ─── Sidebar ─────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r fixed inset-y-0">
        <div className="p-6 border-b">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-emerald-600 text-white rounded-lg p-1.5">
              <DollarSign className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-gray-900">Residual</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </Link>
          <Link
            href="/dashboard/upload"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <Upload className="h-4 w-4" />
            New Audit
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <FileText className="h-4 w-4" />
            My Audits
          </Link>
        </nav>

        <div className="p-4 border-t">
          <div className="mb-3 px-3">
            <p className="text-sm font-medium text-gray-900 truncate">
              {profile?.full_name || user.email}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {profile?.business_name || user.email}
            </p>
          </div>
          <DashboardSignOut />
        </div>
      </aside>

      {/* ─── Mobile top bar ──────────────────────────────────────────── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-emerald-600 text-white rounded p-1">
            <DollarSign className="h-4 w-4" />
          </div>
          <span className="font-bold text-gray-900">Residual</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/upload">
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-xs">
              + New Audit
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Main content ─────────────────────────────────────────────── */}
      <main className="flex-1 md:ml-64 pt-14 md:pt-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
