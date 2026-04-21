/**
 * Sample merchant statement text data for demo/testing.
 * These are realistic but entirely fictional statements.
 * Use them to test the Claude audit without uploading real documents.
 */

export const SAMPLE_STATEMENT_1 = `
MERCHANT PROCESSING STATEMENT
=====================================
Merchant: Greenfield Bistro LLC
Merchant ID: 4892031748
DBA: Greenfield Bistro
Statement Period: January 1 – January 31, 2024
Processor: National Payment Systems, Inc.
Address: 847 Oak Street, Nashville, TN 37201
MCC Code: 5812 (Eating Places, Restaurants)

=====================================
TRANSACTION SUMMARY
=====================================
Total Sales Volume:             $87,432.19
Total Transactions:                  2,841
Average Ticket:                      $30.77
Total Refunds:                      $412.50
Net Volume:                     $87,019.69

CARD TYPE BREAKDOWN:
  Visa Credit:                  $38,420.10    44.0%
  Visa Debit:                   $14,210.40    16.3%
  Mastercard Credit:            $24,180.90    27.7%
  Mastercard Debit:              $6,320.17     7.2%
  American Express:              $4,300.62     4.9%

=====================================
INTERCHANGE & ASSESSMENT FEES
=====================================
  Visa CPS Restaurant Qualified:
    Volume: $26,118.27  Rate: 1.54% + $0.10
    Fee: $402.22 + $164.00 = $566.22

  Visa Non-Qualified Downgrade (EIRF):
    Volume: $12,301.83  Rate: 2.30% + $0.10
    Fee: $282.94 + $78.00 = $360.94
    [REASON: AVS mismatch / missing ZIP on card-present transactions]

  Visa Debit Regulated (Durbin):
    Volume: $14,210.40  Rate: 0.05% + $0.21
    Fee: $7.11 + $298.42 = $305.53

  MC Core Value Restaurant Qualified:
    Volume: $17,890.10  Rate: 1.58% + $0.10
    Fee: $282.66 + $112.00 = $394.66

  MC Non-Qualified (EIRF):
    Volume: $6,290.80  Rate: 2.95% + $0.10
    Fee: $185.58 + $40.00 = $225.58
    [REASON: Batch settled after 48 hours on 3 dates]

  Amex OptBlue:
    Volume: $4,300.62  Rate: 2.89%
    Fee: $124.29

  Visa/MC Assessment:
    Volume: $87,432.19  Rate: 0.14%
    Fee: $122.40

  Visa International Service Fee:
    Volume: $1,240.00  Rate: 0.40%
    Fee: $4.96

Subtotal Interchange & Assessment:  $2,104.58

=====================================
PROCESSOR FEES
=====================================
  Monthly Service Fee:                   $9.95
  Statement Fee:                         $9.95
  Batch Header Fee:                $0.25 x 31 = $7.75
  PCI Non-Compliance Fee:               $29.95
  IRS Reporting / 1099K Fee:             $4.95
  Regulatory Compliance Fee:            $14.95
  Data Security Program Fee:            $12.95
  Network Access Fee:                   $24.95
  Annual Membership Fee (monthly):      $12.50
  Minimum Processing Fee:                $0.00
  Gateway Fee (NPS Gateway):            $15.00

Subtotal Processor Fees:              $142.90

=====================================
TOTAL FEES THIS PERIOD:            $2,247.48
EFFECTIVE RATE:                        2.57%
=====================================

PAYMENT SUMMARY:
  Total Deposits to Bank Account:   $85,184.71
  Deposit Bank:                    First Community Bank
  Account ending:                        x4821

PROCESSOR CONTACT:
  Customer Service: 1-800-555-0142
  Disputes: disputes@nationalpayments.example.com
  Merchant Services Director: Sarah Chen
  Direct Line: 1-800-555-0143 x841
`;

export const SAMPLE_STATEMENT_2 = `
CREDIT CARD PROCESSING STATEMENT
=====================================
Business Name: TechFix Solutions, Inc.
Merchant Account: 7731-0928-4456
Statement Month: February 2024
Payment Processor: MidAtlantic Merchant Services
Sales Representative: Derek Holloway
Rep Phone: (703) 555-8821
MCC: 7629 (Electrical and Small Appliance Repair Shops)

IMPORTANT: This account is on TIERED PRICING

=====================================
PROCESSING VOLUME SUMMARY
=====================================
Gross Sales:                    $42,180.00
Credits/Refunds:                   ($890.00)
Net Sales:                      $41,290.00
Total Transactions:                    398
Avg Transaction Size:               $103.84

CARD TYPE MIX:
  Consumer Visa Credit:          $15,204.00  (36.1%)
  Consumer MC Credit:            $12,840.00  (30.4%)
  Business/Corporate Visa:        $7,620.00  (18.1%)
  Rewards/Premium Cards:          $5,926.00  (14.1%)
  Debit Cards (all):              $590.00    (1.4%)

=====================================
TIERED PRICING DETAIL
=====================================
QUALIFIED RATE (Consumer swiped/inserted, basic cards):
  Volume: $15,794.00
  Rate: 1.79% + $0.20/transaction (195 trans)
  Interchange Fees: $282.71
  Per-Transaction Fees: $39.00
  Qualified Subtotal: $321.71

MID-QUALIFIED RATE (Rewards cards, key-entered):
  Volume: $18,460.00
  Rate: 2.39% + $0.25/transaction (148 trans)
  [DOWNGRADE REASONS: Rewards/cashback cards; some transactions keyed]
  Interchange Fees: $440.99
  Per-Transaction Fees: $37.00
  Mid-Qual Subtotal: $477.99

NON-QUALIFIED RATE (Business cards, international, non-swiped):
  Volume: $7,036.00
  Rate: 3.49% + $0.30/transaction (55 trans)
  [DOWNGRADE REASONS: Corporate cards, international Visa]
  Interchange Fees: $245.56
  Per-Transaction Fees: $16.50
  Non-Qual Subtotal: $262.06

DEBIT (PIN):
  Volume: $590.00
  Rate: 1.00% + $0.25/transaction (10 trans)
  Fees: $5.90 + $2.50 = $8.40

Subtotal Processing Fees: $1,070.16

CARD BRAND ASSESSMENTS:
  Visa Assessments (0.14%):        $26.29
  MC Assessments (0.1375%):        $21.72
  Visa FANF (Fixed Acquirer Fee):  $2.90
  MC Network Access/Brand Usage:   $12.00

Subtotal Assessments: $62.91

=====================================
MONTHLY ACCOUNT FEES
=====================================
  Monthly Account Fee:               $25.00
  PCI DSS Compliance Fee:            $19.95
    [NOTE: Compliance questionnaire overdue per our records]
  PCI Non-Compliance Surcharge:      $29.95
    [DOUBLE CHARGE — both compliance and non-compliance fee billed]
  Statement Fee (paper):              $7.95
  IRS 1099-K Reporting Fee:          $4.95
  Regulatory/Legislative Fee:         $9.95
  Breach Protection Program:         $15.00
  Batch Settlement Fee: $0.20 x 22:  $4.40
  Gateway/Virtual Terminal Fee:      $20.00
  Annual Account Fee (monthly):      $10.42
  Next-Day Funding Fee:              $10.00

Subtotal Monthly Fees: $157.57

=====================================
TOTAL FEES: $1,290.64
NET DEPOSITED: $40,889.36
EFFECTIVE RATE: 3.06%
=====================================

BENCHMARK NOTE: Typical interchange-plus rate for this MCC
on $42,180 volume would be approximately $714 - $880
(1.69% - 2.08% effective), suggesting potential overcharge
of $410 - $577 this month alone.

REMITTANCE BANK: Potomac Valley Bank, Account x9312
STATEMENT INQUIRIES: statements@midatlanticms.example.com
PHONE: 1-877-555-2200
`;

export const SAMPLE_STATEMENT_3 = `
MERCHANT SERVICES STATEMENT
E-COMMERCE DIVISION
=====================================
Merchant: BloomBox Subscriptions LLC
Merchant ID: CC-8847291
Statement Period: March 1 – March 31, 2024
Processor: PacificGate Payments
Account Manager: Tom Reyes (tom.reyes@pacificgate.example.com)
MCC: 5999 (Miscellaneous Retail Stores)
Processing Mode: Card Not Present (E-Commerce)

=====================================
MONTHLY VOLUME
=====================================
Total Gross Sales:              $31,650.00
Refunds:                          ($420.00)
Chargebacks:                      ($189.00)
Net Processed:                  $31,041.00
Transaction Count:                     847
Average Order Value:                $37.36

=====================================
INTERCHANGE FEES (Interchange Plus Pricing)
=====================================
Our markup: 0.35% + $0.15 per transaction

  Visa eCommerce (Card Not Present):
    Volume: $14,220.00  Interchange: 1.80%
    Interchange Cost: $255.96
    Our Markup (0.35%): $49.77
    Per Transaction (0.15 x 312): $46.80
    Subtotal: $352.53

  MC eCommerce (Card Not Present):
    Volume: $10,480.00  Interchange: 1.85%
    Interchange Cost: $193.88
    Our Markup (0.35%): $36.68
    Per Transaction (0.15 x 289): $43.35
    Subtotal: $273.91

  Visa Signature Preferred (Rewards):
    Volume: $3,210.00  Interchange: 2.40%
    Interchange Cost: $77.04
    Our Markup (0.35%): $11.24
    Per Transaction (0.15 x 76): $11.40
    Subtotal: $99.68

  MC World Elite:
    Volume: $2,840.00  Interchange: 2.50%
    Interchange Cost: $71.00
    Our Markup (0.35%): $9.94
    Per Transaction (0.15 x 68): $10.20
    Subtotal: $91.14

  Discover (all types):
    Volume: $900.00  Interchange: 1.89%
    Interchange Cost: $17.01
    Our Markup (0.35%): $3.15
    Per Transaction (0.15 x 32): $4.80
    Subtotal: $24.96

Subtotal Interchange + Markup: $842.22

CARD BRAND FEES:
  Visa Assessments (0.14%): $19.91
  MC Assessments (0.1375%): $14.41
  Visa ISA (International): $8.20
  MC Cross-Border Fee: $11.40
  Discover Assessment: $2.25
  FANF Visa: $2.90

Subtotal Assessments: $59.07

=====================================
ACCOUNT FEES
=====================================
  Monthly Service Fee:               $15.00
  PCI Compliance Fee (annual/12):    $15.83
  Statement Fee:                      $5.95
  Chargeback Fee: 2 x $25.00:        $50.00
  Retrieval Fee: 1 x $15.00:         $15.00
  IRS 1099-K Administration Fee:      $4.95
  Fraud Scrub / Risk Management:     $19.95
  Gateway Fee (PG Gateway):          $25.00
  Monthly Minimum (met):              $0.00
  Tokenization/Vault Fee:             $8.00

Subtotal Account Fees: $159.68

=====================================
TOTAL FEES THIS MONTH: $1,060.97
EFFECTIVE RATE: 3.35%
=====================================

Deposit Account: Western Coast Credit Union x7741
Net Deposit: $30,580.03

Notes: Effective rate this month 3.35% is above the
recommended CNP benchmark of 2.20-2.60%. Recommend
reviewing reward card surcharge policy and chargeback
prevention program.
`;

// Helper: builds a text/plain "PDF" for testing — returns the text directly
// In production, actual PDFs are uploaded. The seed inserts these as raw_text directly.
export const SEED_STATEMENTS = [
  {
    fileName: "greenfield_bistro_jan2024.pdf",
    periodLabel: "January 2024",
    rawText: SAMPLE_STATEMENT_1,
    fileSize: 84_320,
  },
  {
    fileName: "techfix_solutions_feb2024.pdf",
    periodLabel: "February 2024",
    rawText: SAMPLE_STATEMENT_2,
    fileSize: 79_140,
  },
];
