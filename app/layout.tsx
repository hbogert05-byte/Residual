import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Residual — Merchant Statement Auditor",
  description:
    "We read your merchant statement so you don't have to. Find hidden fees and overcharges on your credit card processing statements. Free audit — you only pay if you recover.",
  keywords: "merchant statement audit, credit card processing fees, hidden fees, payment processor overcharges",
  openGraph: {
    title: "Residual — Find Hidden Fees on Your Merchant Statement",
    description: "AI-powered audit finds overcharges on your credit card processing statements. Free to audit, 30% of recoveries.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
