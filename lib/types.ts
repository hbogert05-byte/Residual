export type StatementStatus = "uploaded" | "processing" | "analyzed" | "error";
export type AuditStatus =
  | "draft"
  | "ready"
  | "letter_generated"
  | "submitted"
  | "recovered"
  | "declined";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";
export type RecoveryLikelihood = "high" | "medium" | "low";
export type FindingCategory =
  | "downgrade"
  | "pci_fee"
  | "junk_fee"
  | "tiered_markup"
  | "effective_rate";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  business_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Statement {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  period_label: string | null;
  status: StatementStatus;
  error_message: string | null;
  raw_text: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditFinding {
  id: string;
  category: FindingCategory;
  fee_name: string;
  amount_charged: number;
  amount_justified: number;
  overcharge_amount: number;
  description: string;
  confidence: number;
  evidence: string;
  recovery_likelihood: RecoveryLikelihood;
}

export interface AuditReport {
  merchant_name: string;
  statement_period: string;
  total_volume: number;
  total_fees_paid: number;
  effective_rate: number;
  benchmark_rate: number;
  benchmark_mcc: string;
  total_overcharges_found: number;
  confidence_score: number;
  findings: AuditFinding[];
  summary: string;
  recommended_actions: string[];
}

export interface Audit {
  id: string;
  user_id: string;
  statement_ids: string[];
  merchant_name: string | null;
  statement_periods: string[] | null;
  total_volume: number | null;
  total_fees_paid: number | null;
  effective_rate: number | null;
  benchmark_rate: number | null;
  benchmark_mcc: string | null;
  total_overcharges_found: number;
  confidence_score: number;
  findings: AuditFinding[];
  summary: string | null;
  recommended_actions: string[] | null;
  status: AuditStatus;
  demand_letter_path: string | null;
  recovery_amount: number | null;
  fee_charged: number | null;
  stripe_payment_intent_id: string | null;
  stripe_checkout_session_id: string | null;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_statements: number;
  total_audits: number;
  total_overcharges_identified: number;
  total_recovered: number;
  pending_recovery: number;
}
