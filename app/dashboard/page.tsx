import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  FileText,
  DollarSign,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Audit } from "@/lib/types";

function getAuditStatusBadge(audit: Audit) {
  switch (audit.status) {
    case "ready":
      return <Badge variant="info">Audit Ready</Badge>;
    case "letter_generated":
      return <Badge variant="warning">Letter Generated</Badge>;
    case "submitted":
      return <Badge variant="warning">Submitted to Processor</Badge>;
    case "recovered":
      return audit.payment_status === "paid"
        ? <Badge variant="success">Recovery Confirmed ✓</Badge>
        : <Badge variant="success">Recovery Pending Payment</Badge>;
    case "declined":
      return <Badge variant="secondary">Declined</Badge>;
    default:
      return <Badge variant="secondary">Draft</Badge>;
  }
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single();

  const { data: audits } = await supabase
    .from("audits")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const { data: statements } = await supabase
    .from("statements")
    .select("id, status")
    .eq("user_id", user!.id);

  const totalOvercharges = (audits || []).reduce(
    (sum, a) => sum + (a.total_overcharges_found || 0),
    0
  );
  const totalRecovered = (audits || [])
    .filter((a) => a.payment_status === "paid")
    .reduce((sum, a) => sum + (a.recovery_amount || 0), 0);
  const pendingAudits = (audits || []).filter((a) =>
    ["ready", "letter_generated"].includes(a.status)
  ).length;

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good to see you, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {audits?.length === 0
              ? "Upload your first merchant statement to get started."
              : `You have ${pendingAudits} audit${pendingAudits !== 1 ? "s" : ""} ready for action.`}
          </p>
        </div>
        <Link href="/dashboard/upload">
          <Button className="bg-emerald-600 hover:bg-emerald-700 gap-2">
            <Upload className="h-4 w-4" />
            New Audit
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-50 rounded-lg p-2">
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Statements</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{statements?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-purple-50 rounded-lg p-2">
                <AlertCircle className="h-4 w-4 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Total Audits</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{audits?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-amber-50 rounded-lg p-2">
                <TrendingUp className="h-4 w-4 text-amber-600" />
              </div>
              <span className="text-sm text-gray-500">Overcharges Found</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalOvercharges)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-emerald-50 rounded-lg p-2">
                <DollarSign className="h-4 w-4 text-emerald-600" />
              </div>
              <span className="text-sm text-gray-500">Total Recovered</span>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalRecovered)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Audits list */}
      {!audits || audits.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="p-12 text-center">
            <div className="bg-emerald-50 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Upload className="h-7 w-7 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Upload your first statement
            </h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto text-sm">
              Upload 1–6 months of merchant processing statements and we&apos;ll find every overcharge.
            </p>
            <Link href="/dashboard/upload">
              <Button className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                <Upload className="h-4 w-4" />
                Upload statements
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Your Audits</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {audits.map((audit) => (
                <Link
                  key={audit.id}
                  href={`/dashboard/audit/${audit.id}`}
                  className="flex items-center justify-between p-5 hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="bg-emerald-50 rounded-lg p-2 shrink-0">
                      <FileText className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {audit.merchant_name || "Merchant Audit"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {(audit.statement_periods || []).join(", ") || "—"} ·{" "}
                        {formatDate(audit.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 ml-4">
                    <div className="hidden sm:block text-right">
                      <p className="text-sm font-semibold text-gray-900">
                        {formatCurrency(audit.total_overcharges_found || 0)}
                      </p>
                      <p className="text-xs text-gray-500">overcharges</p>
                    </div>
                    {getAuditStatusBadge(audit as Audit)}
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
