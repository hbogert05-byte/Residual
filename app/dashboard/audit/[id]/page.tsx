"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { Audit, AuditFinding } from "@/lib/types";
import {
  FileText,
  Download,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Loader2,
  DollarSign,
  ArrowLeft,
  Send,
  Info,
} from "lucide-react";
import Link from "next/link";

const CATEGORY_LABELS: Record<string, string> = {
  downgrade: "Non-Qualified Downgrade",
  pci_fee: "PCI Fee",
  junk_fee: "Junk Fee",
  tiered_markup: "Tiered Pricing Markup",
  effective_rate: "Effective Rate Overcharge",
};

const CONFIDENCE_COLOR = (score: number) => {
  if (score >= 80) return "text-red-600";
  if (score >= 60) return "text-amber-600";
  return "text-gray-500";
};

function FindingCard({ finding }: { finding: AuditFinding }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border rounded-lg p-4 hover:border-gray-300 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge variant={finding.recovery_likelihood === "high" ? "destructive" : finding.recovery_likelihood === "medium" ? "warning" : "secondary"} className="text-xs">
              {finding.recovery_likelihood} recovery
            </Badge>
            <span className="text-xs text-gray-500">{CATEGORY_LABELS[finding.category] || finding.category}</span>
          </div>
          <h4 className="font-semibold text-gray-900">{finding.fee_name}</h4>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{finding.description}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-bold text-red-600">{formatCurrency(finding.overcharge_amount)}</p>
          <p className="text-xs text-gray-400">overcharge</p>
        </div>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs text-emerald-600 hover:underline mt-2"
      >
        {expanded ? "Hide evidence" : "Show evidence"}
      </button>

      {expanded && (
        <div className="mt-3 space-y-3 border-t pt-3">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Evidence from statement</p>
            <p className="text-sm text-gray-700 bg-gray-50 rounded p-2 font-mono">{finding.evidence}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500">Charged</p>
              <p className="font-medium">{formatCurrency(finding.amount_charged)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Justified</p>
              <p className="font-medium">{formatCurrency(finding.amount_justified)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Confidence</p>
              <p className={`font-medium ${CONFIDENCE_COLOR(finding.confidence)}`}>
                {finding.confidence}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuditReportPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const auditId = params.id as string;

  const [audit, setAudit] = useState<Audit | null>(null);
  const [loading, setLoading] = useState(true);

  // Letter generation state
  const [letterDialogOpen, setLetterDialogOpen] = useState(false);
  const [processorName, setProcessorName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [generatingLetter, setGeneratingLetter] = useState(false);

  // Recovery confirmation state
  const [recoveryDialogOpen, setRecoveryDialogOpen] = useState(false);
  const [recoveryAmount, setRecoveryAmount] = useState("");
  const [confirmingRecovery, setConfirmingRecovery] = useState(false);

  useEffect(() => {
    fetchAudit();
    // Show payment success toast
    if (searchParams.get("payment") === "success") {
      toast({ title: "Payment confirmed! Your recovery has been logged." });
    }
  }, [auditId]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAudit = async () => {
    const res = await fetch(`/api/audits/${auditId}`);
    if (!res.ok) {
      router.push("/dashboard");
      return;
    }
    const data = await res.json();
    setAudit(data.audit);
    setLoading(false);
  };

  const handleGenerateLetter = async () => {
    if (!processorName.trim() || !ownerName.trim()) {
      toast({ title: "Please fill in both fields", variant: "destructive" });
      return;
    }

    setGeneratingLetter(true);
    try {
      const res = await fetch("/api/generate-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audit_id: auditId,
          processor_name: processorName,
          business_owner_name: ownerName,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to generate letter");
      }

      const data = await res.json();
      setAudit(data.audit);
      setLetterDialogOpen(false);

      // Auto-download
      if (data.download_url) {
        window.open(data.download_url, "_blank");
      }

      toast({ title: "Demand letter generated and downloaded!" });
    } catch (err) {
      toast({
        title: "Letter generation failed",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setGeneratingLetter(false);
    }
  };

  const handleDownloadLetter = async () => {
    const res = await fetch(`/api/generate-letter?audit_id=${auditId}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.download_url) {
      window.open(data.download_url, "_blank");
    }
  };

  const handleConfirmRecovery = async () => {
    const amount = parseFloat(recoveryAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ title: "Enter a valid recovery amount", variant: "destructive" });
      return;
    }

    setConfirmingRecovery(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audit_id: auditId, recovery_amount: amount }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create checkout");
      }

      const data = await res.json();
      window.location.href = data.checkout_url;
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
      setConfirmingRecovery(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  if (!audit) return null;

  const effectiveRatePercent = (audit.effective_rate || 0) * 100;
  const benchmarkRatePercent = (audit.benchmark_rate || 0) * 100;
  const isOverBenchmark = effectiveRatePercent > benchmarkRatePercent;
  const hasLetter = !!audit.demand_letter_path;
  const isRecovered = audit.payment_status === "paid";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1 text-gray-600">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <div className="h-4 w-px bg-gray-200" />
        <h1 className="text-xl font-bold text-gray-900">
          {audit.merchant_name || "Audit Report"}
        </h1>
      </div>

      {/* Summary card */}
      <Card className="mb-6 border-2 border-emerald-200 bg-emerald-50">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-emerald-700 font-medium mb-1">Total potential overcharges found</p>
              <p className="text-4xl font-black text-emerald-700">
                {formatCurrency(audit.total_overcharges_found)}
              </p>
              <p className="text-sm text-emerald-600 mt-1">
                across {audit.findings?.length || 0} findings ·{" "}
                {audit.confidence_score}% overall confidence
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              {!hasLetter ? (
                <Button
                  onClick={() => setLetterDialogOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 gap-2"
                  disabled={!audit.findings?.length}
                >
                  <FileText className="h-4 w-4" />
                  Generate Demand Letter
                </Button>
              ) : (
                <Button
                  onClick={handleDownloadLetter}
                  variant="outline"
                  className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Letter
                </Button>
              )}
              {hasLetter && !isRecovered && (
                <Button
                  onClick={() => setRecoveryDialogOpen(true)}
                  variant="outline"
                  className="gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Confirm Recovery
                </Button>
              )}
              {isRecovered && (
                <Badge variant="success" className="text-sm py-1 px-3 justify-center">
                  ✓ Recovery confirmed · {formatCurrency(audit.recovery_amount || 0)}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Summary */}
      {audit.summary && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-500" />
              AI Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">{audit.summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Rate comparison */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Effective Rate Analysis</CardTitle>
          <CardDescription>
            {audit.benchmark_mcc || "Your merchant category"} benchmark
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6 mb-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Your effective rate</p>
              <p className={`text-3xl font-bold ${isOverBenchmark ? "text-red-600" : "text-emerald-600"}`}>
                {formatPercent(audit.effective_rate || 0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Industry benchmark</p>
              <p className="text-3xl font-bold text-gray-700">
                {formatPercent(audit.benchmark_rate || 0)}
              </p>
            </div>
          </div>
          {isOverBenchmark && (
            <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
              <TrendingUp className="h-4 w-4 shrink-0" />
              You are paying{" "}
              <strong>{(effectiveRatePercent - benchmarkRatePercent).toFixed(2)}% above</strong>{" "}
              benchmark — equivalent to{" "}
              <strong>
                {formatCurrency(
                  ((effectiveRatePercent - benchmarkRatePercent) / 100) *
                    (audit.total_volume || 0)
                )}
              </strong>{" "}
              per year at current volume.
            </div>
          )}
          {!isOverBenchmark && (
            <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3">
              <TrendingDown className="h-4 w-4 shrink-0" />
              Your effective rate is within the industry benchmark range.
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500 text-xs mb-1">Total Volume</p>
              <p className="font-semibold">{formatCurrency(audit.total_volume || 0)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500 text-xs mb-1">Total Fees Paid</p>
              <p className="font-semibold">{formatCurrency(audit.total_fees_paid || 0)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Findings */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-500" />
            Findings ({audit.findings?.length || 0})
          </CardTitle>
          <CardDescription>
            Click any finding to see the evidence from your statement
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(!audit.findings || audit.findings.length === 0) ? (
            <div className="text-center py-6 text-gray-500">
              <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              <p className="font-medium text-gray-700">No significant overcharges found</p>
              <p className="text-sm">Your processing fees appear to be within normal ranges.</p>
            </div>
          ) : (
            audit.findings.map((finding) => (
              <FindingCard key={finding.id} finding={finding} />
            ))
          )}
        </CardContent>
      </Card>

      {/* Recommended actions */}
      {audit.recommended_actions && audit.recommended_actions.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recommended Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {audit.recommended_actions.map((action, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="bg-emerald-100 text-emerald-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {action}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Pricing reminder */}
      {!isRecovered && (audit.findings?.length || 0) > 0 && (
        <div className="bg-gray-50 border rounded-lg p-4 text-sm text-gray-600 flex items-start gap-3">
          <DollarSign className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
          <p>
            This audit is <strong>free</strong>. You only pay 30% of what you actually recover.
            If your processor doesn&apos;t refund anything, you owe nothing.
          </p>
        </div>
      )}

      {/* ─── Letter generation dialog ──────────────────────────────────────── */}
      <Dialog open={letterDialogOpen} onOpenChange={setLetterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Demand Letter</DialogTitle>
            <DialogDescription>
              We&apos;ll create a professional demand letter addressing every overcharge found in this audit.
              Fill in the details below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="processorName">Processor name</Label>
              <Input
                id="processorName"
                placeholder="e.g. First Data, Elavon, Chase Merchant Services"
                value={processorName}
                onChange={(e) => setProcessorName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownerName">Your name (business owner)</Label>
              <Input
                id="ownerName"
                placeholder="Jane Smith"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLetterDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleGenerateLetter}
              disabled={generatingLetter}
              className="bg-emerald-600 hover:bg-emerald-700 gap-2"
            >
              {generatingLetter ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Generate & Download
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Recovery confirmation dialog ─────────────────────────────────── */}
      <Dialog open={recoveryDialogOpen} onOpenChange={setRecoveryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Your Recovery</DialogTitle>
            <DialogDescription>
              How much did your processor refund or credit you? Enter the actual amount you recovered.
              We&apos;ll charge 30% as our success fee.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="recoveryAmount">Amount recovered ($)</Label>
              <Input
                id="recoveryAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 1200.00"
                value={recoveryAmount}
                onChange={(e) => setRecoveryAmount(e.target.value)}
              />
            </div>
            {recoveryAmount && !isNaN(parseFloat(recoveryAmount)) && (
              <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-600">You recovered</span>
                  <span className="font-medium">{formatCurrency(parseFloat(recoveryAmount))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Residual fee (30%)</span>
                  <span className="font-medium text-red-600">
                    {formatCurrency(parseFloat(recoveryAmount) * 0.3)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-medium text-gray-900">You keep</span>
                  <span className="font-bold text-emerald-600">
                    {formatCurrency(parseFloat(recoveryAmount) * 0.7)}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecoveryDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmRecovery}
              disabled={confirmingRecovery || !recoveryAmount}
              className="bg-emerald-600 hover:bg-emerald-700 gap-2"
            >
              {confirmingRecovery ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redirecting to checkout…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Confirm & Pay Fee
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
