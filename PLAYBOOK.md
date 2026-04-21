# Residual — Go-to-Market Playbook

*For founders. Assumes you're the first seller.*

---

## Unit Economics

| Metric | Estimate |
|---|---|
| Average overcharges found per audit | $4,200/year |
| Annualized (3-month statement sample) | ~$1,050 per audit |
| Residual take at 30% | ~$315 per paying customer |
| Claude cost per audit (claude-opus-4-7, ~8K tokens) | ~$0.50–$1.20 |
| Gross margin per recovery | ~99.6% |
| Conversion: audit → recovery confirmed | Est. 30–45% |
| Effective revenue per audit run | ~$110–$140 |
| Required customers/month to hit $10K MRR | ~70–90 paying recoveries |

**Key insight:** The free audit is a marketing cost. Every audit that finds nothing costs you ~$1 in Claude API and builds trust. Every audit that finds something creates a high-intent prospect.

---

## Where to Find Your First 10 Customers

### Channel 1: Facebook Groups (fastest, free)

Target groups where small business owners congregate and complain about fees:
- "Small Business Owners – USA" (500K+ members)
- "[City] Small Business Owners"
- Restaurant Owner groups
- "Shopify Merchants" (card-not-present overcharges are common)
- "Etsy Sellers" who have scaled to physical retail

**Post template (do NOT pitch — add value):**

> "Does anyone know what 'Regulatory Compliance Fee' on a processing statement actually means? I've seen it range from $3-$15/month and I've never found a real regulation it corresponds to. Curious if others have questioned it."

Reply to the thread. When someone engages, DM them offering a free audit.

---

### Channel 2: LinkedIn (slower, higher intent)

**Target title:** "Owner" OR "Founder" OR "CEO" at companies with 1–50 employees in industries with high card volume:
- Restaurants
- Retail stores
- Auto shops
- Medical/dental practices
- Gyms / fitness studios

**DM script (< 200 words):**

> Hi [Name],
>
> Quick question: do you know your effective processing rate? (Total fees ÷ total volume on your statement.)
>
> I ask because I've been auditing merchant statements and the most common finding — by far — is a "PCI Non-Compliance Fee" of $20–$50/month charged to businesses that completed their compliance questionnaire years ago. It's essentially pure profit for processors.
>
> I built a tool that reads your statement and flags every overcharge like this. Takes 5 minutes and it's free — you only pay 30% if we actually find something recoverable.
>
> Would you be open to running your February or March statement through it? No obligation.
>
> [Your name]

---

### Channel 3: Bookkeepers and Accountants (best leverage)

A single bookkeeper who manages 30 clients is 30 potential audits. They review statements every month — they're motivated to add value to clients, and a revenue-share arrangement is easy to propose.

**Outreach email to bookkeepers:**

Subject: Referral partnership — we find hidden fees on your clients' processing statements

> Hi [Name],
>
> I work with small business owners to audit their merchant processing statements and recover overcharges. The most common findings are PCI Non-Compliance Fees, IRS Reporting Fees, and Non-Qualified downgrades — fees that often persist for years unnoticed.
>
> I'd love to offer a partnership: refer a client, we run a free audit. If they recover money, you earn 10% of our fee as a referral bonus (we take 30% of recoveries; you'd get 3% of the recovery, typically $50–$200 per client).
>
> Can I send you a one-pager? Or if you have a client in mind, I can run a demo audit on a sample statement right now.
>
> [Your name]

---

### Channel 4: Reddit (high volume, free)

Subreddits with business owners discussing payments:
- r/smallbusiness
- r/Entrepreneur
- r/restaurantowners
- r/electricians (B2B service businesses get hammered by Non-Qual downgrades)

Post type: Educational, not promotional. Reply to existing threads where people mention processing fees. Never drop a link in your first comment.

---

### Channel 5: Cold Email (scalable)

Source: Apollo.io or Hunter.io. Target businesses with:
- 5–50 employees
- High card-present volume (retail, restaurants, auto)
- Owner email accessible

**Cold email (< 150 words):**

Subject: Quick question about your processing statement

> Hi [First Name],
>
> I help small businesses find overcharges on their merchant processing statements. The most common one we find is a PCI Non-Compliance Fee — $20–$50/month charged to businesses that completed their compliance questionnaire long ago.
>
> On a $50,000/month processing volume, the average business has $300–$600/month in recoverable fees they don't know about.
>
> We run a free AI audit in under 5 minutes. You only pay 30% of what you actually recover. No recovery → no charge.
>
> Worth a look? [yourresidual.com/signup]
>
> [Name]

---

## Sales Objections and Responses

**"I don't want to rock the boat with my processor."**
> Totally fair. The demand letter is professional, not aggressive, and leaves the door open for resolution. In practice, most processors quietly apply credits rather than lose a merchant relationship over fees that were questionable anyway. We can show you the letter before you send it.

**"My accountant handles this."**
> Most accountants don't audit processing statements at the line-item level — that's not what they're paid for. This is specifically about interchange, PCI compliance, and processor markup, which requires payment industry expertise. Happy to cc your accountant on the findings.

**"I don't trust AI with my financial data."**
> We don't share or sell your data. Statements are stored encrypted, isolated per user, and can be deleted any time. The AI only sees text extracted from the PDF — we never see your bank account numbers or personal data.

**"What if my processor retaliates?"**
> Card brand rules (Visa, Mastercard) require processors to maintain merchant accounts in good standing absent legitimate cause. Disputing fees is not cause for termination. If a processor did terminate over a legitimate fee dispute, that would itself be a card brand violation and grounds for a complaint.

---

## Pricing Experiments to Run

**The 30% model works because:**
- Zero risk for the merchant — they try it with no downside
- Aligns incentives (you only win when they win)
- Feels "fair" — same logic as a contingency attorney

**If conversion is low (< 20% audit → payment):**
- Add a $99 flat option: "Keep 100% of your recovery, pay $99 upfront for the audit"
- This filters for merchants with higher conviction and willingness to pay

**If ACV is too low (< $200):**
- Move upmarket to businesses processing $500K+/year
- Add ongoing monitoring (monthly statement review subscription, $49/month)

---

## The First 90 Days: Milestones

| Week | Goal |
|---|---|
| 1–2 | 10 free audits completed (use seed data, friends, local businesses) |
| 3–4 | 3 paying recoveries (proves the model) |
| 5–8 | First bookkeeper or accountant partnership |
| 9–12 | 30 audits/month, 8–12 paying, $2,400–$3,800 MRR |

The fastest path to $10K MRR is 2–3 bookkeeper/accountant partners with 15–30 clients each, running quarterly audits.

---

## Competitive Positioning

There are no direct AI-native competitors as of Q1 2025. Adjacent competitors:

| Competitor | Model | Weakness |
|---|---|---|
| Fattmerchant/Stax | Interchange-plus processor | Sells you new service, doesn't audit old one |
| CardFellow | Rates comparison | Doesn't recover past overcharges |
| NPC (National Processing Co.) | Rate review | Manual, expensive, B2B-only |
| Local payment consultants | Manual audit, high fee | Time-intensive, not scalable |

**Residual's edge:** Instant (< 5 min), free to start, AI-powered pattern recognition across multiple statements simultaneously, generates the letter automatically. No human consultant touches it.

---

## Legal Considerations

1. **You are not providing legal advice.** The demand letter is a business correspondence tool, not legal counsel. Add a disclaimer: "This letter is generated by software. It is not legal advice. Consult an attorney for legal guidance."

2. **FCRA / data handling:** You handle financial documents. Have a clear Privacy Policy and Terms of Service. Do not retain raw statement text longer than needed for the audit.

3. **Success fee disclosure:** Be transparent that you charge 30% of recoveries. This should be prominently disclosed at signup, on the audit results page, and in the demand letter workflow.

4. **State-by-state:** Some states have specific requirements for contingency-fee service businesses. Consult a business attorney before scaling nationally.
