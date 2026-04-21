# Residual — AI-Powered Merchant Statement Auditor

> *We read your merchant statement so you don't have to.*

Residual helps small business owners find hidden fees and overcharges on their credit card processing statements, then generates a professional demand letter to recover that money. Free audit; 30% success fee on recoveries only.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Auth + DB + Storage | Supabase (Postgres, RLS, Storage) |
| AI Analysis | Anthropic claude-opus-4-7 |
| Billing | Stripe (Checkout, Webhooks) |
| Email | Resend |
| PDF parsing | pdf-parse |
| PDF generation | jsPDF |
| Deployment | Vercel |

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo>
cd residual
pnpm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in every variable in `.env.local`. See the [Environment Variables](#environment-variables) section below for what each one does.

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in the Supabase SQL editor:
   ```
   supabase/migrations/001_initial.sql
   ```
3. Copy your Project URL and anon/service role keys into `.env.local`

### 4. Set up Stripe

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. In test mode, copy `sk_test_...` and `pk_test_...` keys
3. Set up a webhook endpoint pointing to `https://your-domain.com/api/stripe/webhook`
   - Listen for: `checkout.session.completed`, `checkout.session.expired`
   - Copy the webhook signing secret (`whsec_...`) into `.env.local`

### 5. Set up Resend

1. Create an account at [resend.com](https://resend.com)
2. Add and verify a sending domain
3. Create an API key and add it to `.env.local`

### 6. Run locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

For Stripe webhooks locally, use the Stripe CLI:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

---

## Environment Variables

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (never expose client-side) |
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com/settings/keys) |
| `STRIPE_SECRET_KEY` | [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe dashboard (use `pk_test_` for dev) |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Webhooks → your endpoint → signing secret |
| `RESEND_API_KEY` | [resend.com/api-keys](https://resend.com/api-keys) |
| `RESEND_FROM_EMAIL` | A verified address in your Resend account |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` (dev), your Vercel URL (prod) |

---

## Deployment (Vercel)

```bash
vercel --prod
```

Set all environment variables in the Vercel dashboard under Project → Settings → Environment Variables.

**Stripe webhook:** After deploying, add a new Stripe webhook endpoint for your production URL:
```
https://yourresidual.com/api/stripe/webhook
```

---

## Seeding Sample Data

To load realistic demo statements for testing:

1. Create a user in Supabase Auth (or sign up via the app)
2. Add `SEED_USER_EMAIL=youremail@example.com` to `.env.local`
3. Run:
   ```bash
   pnpm seed
   ```

This inserts two realistic sample merchant statements for that user. You can then run an audit through the dashboard UI without uploading real PDFs.

---

## Architecture Decisions

### Why pdf-parse over unpdf?
`pdf-parse` has more mature text extraction for tabular statement data. It works well with text-layer PDFs (all major processor statements). If you encounter scanned/image PDFs, consider adding `tesseract.js` as a fallback OCR step in `lib/pdf-parser.ts`.

### Why jsPDF for letter generation?
Simple, no external service required, runs serverless. The demand letter is plain-text heavy so jsPDF produces clean output. For richer templates, consider Puppeteer + HTML-to-PDF, but that requires a non-serverless environment.

### Why 30% success fee?
This mirrors contingency-fee legal structures that are familiar and trusted. The model aligns incentives: we only make money when the merchant does. Early testing suggests merchants find 30% of a refund far more acceptable than any upfront fee for a service they've never tried.

### Stripe payment flow
The checkout is triggered by the merchant self-reporting their recovery. We collect the 30% fee via Stripe Checkout (hosted page). The webhook updates the audit record to `payment_status: "paid"`. We operate on an honor system with terms allowing audits of suspected under-reporting.

---

## The Claude Audit Prompt

The full system prompt is in `lib/anthropic.ts` as `AUDIT_SYSTEM_PROMPT`. Here's what it covers and why:

```
You are an expert merchant processing fee auditor with 20+ years of experience...
```

**Key prompt design decisions:**

1. **Domain priming first** — We establish the persona and expertise upfront so Claude applies industry-specific heuristics rather than general reasoning.

2. **Enumerated fee categories** — Each category (downgrades, PCI fees, junk fees, tiered pricing, effective rate) has specific benchmark numbers Claude can reason against. Without these, Claude would give generic advice.

3. **Evidence requirement** — Every finding must cite `evidence` (exact text from the statement). This prevents hallucinated findings and makes the output verifiable.

4. **Conservative bias instruction** — "Be conservative... only report what you can see in the data." This reduces false positives that would erode merchant trust.

5. **JSON-only output** — No preamble or markdown fences (stripped defensively anyway). Structured output enables immediate UI rendering without secondary parsing.

6. **Confidence scoring** — Per-finding and overall confidence lets the UI surface high-confidence findings prominently and helps merchants understand which disputes are strongest.

**Tuning the prompt:**

- If Claude is finding too many false positives, add: *"Do not flag PCI fees unless you see clear evidence both a PCI compliance fee AND a PCI non-compliance fee appear on the same statement."*
- If Claude is missing downgrades, add examples of common downgrade reason codes to the prompt.
- For better effective-rate analysis, add your actual MCC-to-benchmark mapping table directly in the prompt.
- Tested with claude-opus-4-7. claude-sonnet-4-5 is 80% as accurate at 1/5 the cost — viable for high-volume use.

---

## Project Structure

```
residual/
├── app/
│   ├── (auth)/              # Login + signup pages
│   ├── api/                 # API routes
│   │   ├── upload/          # PDF upload + text extraction
│   │   ├── analyze/         # Claude AI audit
│   │   ├── generate-letter/ # Demand letter generation
│   │   ├── audits/          # Audit CRUD
│   │   ├── statements/      # Statement CRUD
│   │   └── stripe/          # Checkout + webhook
│   ├── dashboard/           # Protected app pages
│   │   ├── page.tsx         # Overview / audit list
│   │   ├── upload/          # Multi-file upload flow
│   │   └── audit/[id]/      # Full audit report + letter + payment
│   └── page.tsx             # Public landing page
├── components/
│   ├── ui/                  # shadcn UI primitives
│   └── dashboard/           # App-specific components
├── lib/
│   ├── supabase/            # Browser + server + service clients
│   ├── anthropic.ts         # Claude integration + AUDIT_SYSTEM_PROMPT
│   ├── stripe.ts            # Checkout session creation
│   ├── resend.ts            # Transactional email
│   ├── pdf-parser.ts        # PDF text extraction
│   ├── letter-generator.ts  # jsPDF demand letter builder
│   ├── types.ts             # Shared TypeScript types
│   └── utils.ts             # Formatting helpers
├── supabase/
│   └── migrations/001_initial.sql
├── seed/
│   ├── sample-statements.ts # Realistic fake statement data
│   └── run.ts               # Seed script
├── middleware.ts             # Supabase session refresh + auth redirects
├── .env.example
└── PLAYBOOK.md
```
