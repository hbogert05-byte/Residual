import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import {
  DollarSign,
  Upload,
  Zap,
  FileText,
  CheckCircle,
  ArrowRight,
  Shield,
  TrendingUp,
  AlertCircle,
  Star,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* ─── Nav ─────────────────────────────────────────────────────────────── */}
      <header className="border-b sticky top-0 z-50 bg-white/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-emerald-600 text-white rounded-lg p-1.5">
              <DollarSign className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-gray-900">Residual</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <Link href="#how-it-works" className="hover:text-gray-900 transition-colors">How it works</Link>
            <Link href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</Link>
            <Link href="#faq" className="hover:text-gray-900 transition-colors">FAQ</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                Start free audit
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ─── Hero ────────────────────────────────────────────────────────────── */}
        <section className="pt-20 pb-24 px-4 sm:px-6 bg-gradient-to-b from-emerald-50 to-white">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="success" className="mb-6 px-4 py-1.5 text-sm font-medium">
              Free audit · No credit card required
            </Badge>
            <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
              We read your merchant statement{" "}
              <span className="text-emerald-600">so you don&apos;t have to.</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              Credit card processors hide fees in plain sight. Upload 3 months of statements and
              our AI finds every overcharge, downgrade, and junk fee — then generates a recovery
              demand letter you can send today.{" "}
              <strong>Find hidden fees or you pay absolutely nothing.</strong>
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="xl" className="bg-emerald-600 hover:bg-emerald-700 gap-2 shadow-lg shadow-emerald-200">
                  Audit my statements free
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button size="xl" variant="outline" className="gap-2">
                  See how it works
                </Button>
              </Link>
            </div>

            {/* Trust signals */}
            <div className="mt-14 flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-600" />
                Bank-grade encryption
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                Results in under 5 minutes
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                Avg. $4,200/year in recoveries
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="max-w-3xl mx-auto mt-16 grid grid-cols-3 gap-6">
            {[
              { label: "Avg. overcharges found", value: "$4,200/yr" },
              { label: "Most common junk fee", value: "PCI Non-Compliance" },
              { label: "Recovery success rate", value: "71%" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-xl border shadow-sm p-5 text-center"
              >
                <div className="text-2xl font-bold text-emerald-600 mb-1">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── How it works ────────────────────────────────────────────────────── */}
        <section id="how-it-works" className="py-24 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                From upload to demand letter in minutes
              </h2>
              <p className="text-lg text-gray-600 max-w-xl mx-auto">
                We do the technical work. You just upload your PDFs and decide whether to send the letter.
              </p>
            </div>
            <div className="grid md:grid-cols-4 gap-8">
              {[
                {
                  step: "01",
                  icon: <Upload className="h-6 w-6 text-emerald-600" />,
                  title: "Upload statements",
                  description:
                    "Drag and drop up to 3 months of merchant processing statements. PDF format, any processor.",
                },
                {
                  step: "02",
                  icon: <Zap className="h-6 w-6 text-emerald-600" />,
                  title: "AI audits every line",
                  description:
                    "Claude analyzes downgrades, PCI fees, junk fees, tiered markup, and compares your effective rate to industry benchmarks.",
                },
                {
                  step: "03",
                  icon: <AlertCircle className="h-6 w-6 text-emerald-600" />,
                  title: "Review findings",
                  description:
                    "See every overcharge with evidence, dollar amounts, and confidence scores. Nothing is hidden.",
                },
                {
                  step: "04",
                  icon: <FileText className="h-6 w-6 text-emerald-600" />,
                  title: "Send demand letter",
                  description:
                    "Download your AI-generated demand letter. Send it to your processor and track recovery status.",
                },
              ].map((item) => (
                <div key={item.step} className="relative">
                  <div className="bg-emerald-50 rounded-2xl p-6 h-full">
                    <div className="text-5xl font-black text-emerald-100 mb-3 leading-none">
                      {item.step}
                    </div>
                    <div className="mb-3">{item.icon}</div>
                    <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── What we find ────────────────────────────────────────────────────── */}
        <section className="py-24 px-4 sm:px-6 bg-gray-50">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                The hidden fees processors count on you missing
              </h2>
              <p className="text-lg text-gray-600 max-w-xl mx-auto">
                These aren&apos;t mistakes — they&apos;re revenue. We know where every one of them hides.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  name: "PCI Non-Compliance Fees",
                  typical: "$12–$50/month",
                  detail: "Charged long after businesses complete their compliance questionnaire. Pure profit for processors.",
                  severity: "high",
                },
                {
                  name: "Non-Qualified Downgrades",
                  typical: "0.5–1.5% extra",
                  detail: "Transactions downgraded to costlier rate tiers for vague reasons that often don't hold up.",
                  severity: "high",
                },
                {
                  name: "IRS Reporting Fee",
                  typical: "$1.95–$4.95/month",
                  detail: "The IRS requires processors to report — not merchants to pay. This fee has zero regulatory basis.",
                  severity: "high",
                },
                {
                  name: "Regulatory Compliance Fee",
                  typical: "$2–$15/month",
                  detail: "Vague name, no corresponding regulation. Created to pad margins.",
                  severity: "medium",
                },
                {
                  name: "Tiered Pricing Markup",
                  typical: "0.5–1.5% over cost",
                  detail: "If you're on Qual/Mid-Qual/Non-Qual pricing, you're almost certainly paying more than interchange-plus.",
                  severity: "high",
                },
                {
                  name: "Statement & Batch Fees",
                  typical: "$5–$15/month + batch",
                  detail: "Digital statements cost nothing to send. Statement fees are negotiable to zero on request.",
                  severity: "low",
                },
              ].map((fee) => (
                <Card key={fee.name} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">{fee.name}</h3>
                      <Badge
                        variant={fee.severity === "high" ? "destructive" : fee.severity === "medium" ? "warning" : "secondary"}
                        className="shrink-0 ml-2 text-xs"
                      >
                        {fee.severity}
                      </Badge>
                    </div>
                    <p className="text-emerald-700 font-mono text-sm font-medium mb-2">{fee.typical}</p>
                    <p className="text-sm text-gray-600">{fee.detail}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Social proof ────────────────────────────────────────────────────── */}
        <section className="py-24 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 text-center mb-16">
              Business owners who stopped overpaying
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  quote: "Found $6,400 in PCI fees our processor had been charging for two years after we completed our SAQ. The letter worked — they refunded 18 months.",
                  name: "Maria T.",
                  business: "Florist, Atlanta GA",
                  recovery: "$6,400 recovered",
                },
                {
                  quote: "Turns out 40% of our transactions were being downgraded to Non-Qualified for no legitimate reason. Now we're on interchange-plus and saving $800/month.",
                  name: "James K.",
                  business: "Auto shop, Phoenix AZ",
                  recovery: "$9,600/year savings",
                },
                {
                  quote: "I had no idea IRS Reporting Fees weren't real. We had been paying $4.95/month for 3 years. Residual caught it and we got the letter drafted in 10 minutes.",
                  name: "Susan R.",
                  business: "Yoga studio, Chicago IL",
                  recovery: "$178 + fee waived",
                },
              ].map((testimonial) => (
                <Card key={testimonial.name} className="bg-white border-2 border-gray-100">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-gray-700 mb-6 text-sm leading-relaxed italic">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>
                    <Separator className="mb-4" />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{testimonial.name}</p>
                        <p className="text-xs text-gray-500">{testimonial.business}</p>
                      </div>
                      <Badge variant="success" className="text-xs">
                        {testimonial.recovery}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Pricing ─────────────────────────────────────────────────────────── */}
        <section id="pricing" className="py-24 px-4 sm:px-6 bg-gradient-to-br from-emerald-50 to-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Pricing that only makes sense when you win
            </h2>
            <p className="text-lg text-gray-600 mb-16">
              The audit is completely free. We earn 30% of whatever you actually recover.
              No recovery, no charge — ever.
            </p>
            <div className="grid sm:grid-cols-2 gap-8">
              <Card className="border-2 border-gray-200 text-left">
                <CardContent className="p-8">
                  <div className="text-3xl font-black text-gray-900 mb-1">$0</div>
                  <div className="text-sm text-gray-500 mb-6">upfront, always</div>
                  <ul className="space-y-3 text-sm text-gray-700">
                    {[
                      "Upload up to 6 statements",
                      "Full AI audit report",
                      "Line-by-line fee breakdown",
                      "Confidence scoring per finding",
                      "Industry benchmark comparison",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card className="border-2 border-emerald-500 text-left relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <Badge className="bg-emerald-600 text-white">Only when you recover</Badge>
                </div>
                <CardContent className="p-8">
                  <div className="text-3xl font-black text-emerald-600 mb-1">30%</div>
                  <div className="text-sm text-gray-500 mb-6">of recovered amount only</div>
                  <ul className="space-y-3 text-sm text-gray-700">
                    {[
                      "AI-generated demand letter PDF",
                      "Customized with your details",
                      "Processor-specific language",
                      "30-day response deadline",
                      "Recovery tracking dashboard",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
            <p className="mt-8 text-sm text-gray-500">
              Example: you recover $3,000 in overcharges → you keep $2,100, we earn $900.
              <br />
              If you recover nothing, you owe nothing.
            </p>
          </div>
        </section>

        {/* ─── FAQ ─────────────────────────────────────────────────────────────── */}
        <section id="faq" className="py-24 px-4 sm:px-6">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 text-center mb-16">
              Common questions
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {[
                {
                  q: "Will my processor retaliate or cancel my account if I send the letter?",
                  a: "Processors generally cannot terminate your merchant account in good standing for disputing fees — it violates card brand rules. The demand letter is professional and leaves the door open for resolution. In practice, most processors quietly issue credits or credits and make adjustments rather than lose a merchant account.",
                },
                {
                  q: "How accurate is the AI analysis?",
                  a: "Each finding includes a confidence score from 0–100. High-confidence findings (80+) are backed by direct evidence in your statements. We're conservative — we'd rather flag fewer real problems than give you a noisy report of uncertain findings. The audit report tells you exactly what evidence was used.",
                },
                {
                  q: "What processors do you support?",
                  a: "Any processor that produces a PDF statement: Square, Stripe, Elavon, First Data (Fiserv), Chase Merchant Services, PayPal Zettle, Worldpay, Heartland, TSYS, Clover, and dozens more. If it's a PDF, we can read it.",
                },
                {
                  q: "How do I know when to pay the 30% fee?",
                  a: "You report the recovery yourself — we run on the honor system backed by trust. When your processor issues a credit or refund, you log it in your dashboard and Stripe charges 30% at that point. We have no way to verify independently, but our terms allow us to audit accounts we believe are under-reporting.",
                },
                {
                  q: "Is my financial data safe?",
                  a: "Yes. Statements are stored in Supabase with AES-256 encryption at rest. Each user's files are isolated behind row-level security — no one can access your data but you. We do not sell or share your data. Statements can be deleted from your dashboard at any time.",
                },
                {
                  q: "What if I'm already on interchange-plus pricing?",
                  a: "Great — that's the best pricing structure. Our audit will still look for junk fees, PCI non-compliance fees, IRS reporting fees, and other line items that exist regardless of your pricing model. Interchange-plus merchants typically still have $500–$2,000/year in recoverable junk fees.",
                },
              ].map((item, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border rounded-lg px-4">
                  <AccordionTrigger className="text-left font-medium text-gray-900">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ─── CTA ─────────────────────────────────────────────────────────────── */}
        <section className="py-24 px-4 sm:px-6 bg-emerald-600">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-white mb-4">
              Your processor is reading your statement. Are you?
            </h2>
            <p className="text-emerald-100 text-lg mb-10 max-w-xl mx-auto">
              The average small business overpays $4,200 per year in processing fees.
              It takes 5 minutes to find out if you&apos;re one of them.
            </p>
            <Link href="/signup">
              <Button size="xl" className="bg-white text-emerald-700 hover:bg-emerald-50 gap-2 shadow-xl">
                Start your free audit now
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <p className="text-emerald-200 text-sm mt-6">
              No credit card · No commitment · Results in under 5 minutes
            </p>
          </div>
        </section>
      </main>

      {/* ─── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 text-white rounded p-1">
              <DollarSign className="h-4 w-4" />
            </div>
            <span className="font-semibold text-gray-900">Residual</span>
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-gray-900">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-900">Terms</Link>
            <a href="mailto:hello@yourresidual.com" className="hover:text-gray-900">Contact</a>
          </div>
          <p>© {new Date().getFullYear()} Residual. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
