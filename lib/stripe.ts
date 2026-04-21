import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_placeholder", {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});

export const SUCCESS_FEE_PERCENT = 0.30;

export async function createRecoveryCheckoutSession(params: {
  auditId: string;
  recoveryAmount: number;
  merchantName: string;
  userEmail: string;
  userId: string;
}): Promise<string> {
  const feeAmount = Math.round(params.recoveryAmount * SUCCESS_FEE_PERCENT * 100); // cents

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: params.userEmail,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Residual Recovery Fee",
            description: `30% success fee on $${params.recoveryAmount.toFixed(2)} recovered from ${params.merchantName}'s processor`,
          },
          unit_amount: feeAmount,
        },
        quantity: 1,
      },
    ],
    metadata: {
      audit_id: params.auditId,
      user_id: params.userId,
      recovery_amount: params.recoveryAmount.toString(),
      fee_amount: (feeAmount / 100).toString(),
    },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/audit/${params.auditId}?payment=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/audit/${params.auditId}?payment=cancelled`,
  });

  if (!session.url) {
    throw new Error("Failed to create Stripe checkout session");
  }

  return session.url;
}
