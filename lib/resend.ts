import { Resend } from "resend";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY || "re_placeholder");
}

const FROM = () => process.env.RESEND_FROM_EMAIL || "hello@yourresidual.com";

export async function sendAuditCompleteEmail(params: {
  to: string;
  firstName: string;
  auditId: string;
  merchantName: string;
  totalOvercharges: number;
}) {
  const auditUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/audit/${params.auditId}`;

  await getResend().emails.send({
    from: FROM(),
    to: params.to,
    subject: `Your audit is ready — $${params.totalOvercharges.toFixed(2)} in potential overcharges found`,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9fafb; margin: 0; padding: 40px 20px;">
  <div style="max-width: 520px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="margin-bottom: 32px;">
      <span style="font-size: 24px; font-weight: 800; color: #059669;">Residual</span>
    </div>
    <h1 style="font-size: 22px; font-weight: 700; color: #111827; margin: 0 0 8px 0;">
      Your audit is complete, ${params.firstName}
    </h1>
    <p style="color: #6b7280; margin: 0 0 24px 0;">We finished analyzing ${params.merchantName}'s processing statements.</p>
    <div style="background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 8px; padding: 20px; margin-bottom: 28px; text-align: center;">
      <div style="font-size: 13px; color: #065f46; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Potential Overcharges Found</div>
      <div style="font-size: 40px; font-weight: 800; color: #047857; margin: 4px 0;">$${params.totalOvercharges.toFixed(2)}</div>
      <div style="font-size: 13px; color: #6b7280;">You pay nothing unless you recover</div>
    </div>
    <a href="${auditUrl}" style="display: block; background: #059669; color: white; text-decoration: none; text-align: center; padding: 14px 24px; border-radius: 8px; font-weight: 600; font-size: 15px; margin-bottom: 24px;">View Full Audit Report →</a>
    <p style="font-size: 13px; color: #9ca3af; margin: 0;">Your audit report includes a line-by-line breakdown of every finding and a demand letter you can send to your processor today.</p>
  </div>
</body>
</html>`,
  });
}

export async function sendPaymentConfirmationEmail(params: {
  to: string;
  firstName: string;
  recoveryAmount: number;
  feeCharged: number;
}) {
  await getResend().emails.send({
    from: FROM(),
    to: params.to,
    subject: "Payment confirmed — thanks for using Residual",
    html: `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9fafb; margin: 0; padding: 40px 20px;">
  <div style="max-width: 520px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="margin-bottom: 32px;"><span style="font-size: 24px; font-weight: 800; color: #059669;">Residual</span></div>
    <h1 style="font-size: 22px; font-weight: 700; color: #111827; margin: 0 0 16px 0;">Payment received — congrats on your recovery!</h1>
    <p style="color: #6b7280; margin: 0 0 24px 0;">Here's a summary of your transaction:</p>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
      <tr><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280;">Amount recovered</td><td style="padding: 10px 0; border-bottom: 1px solid #f3f4f6; text-align: right; font-weight: 600; color: #111827;">$${params.recoveryAmount.toFixed(2)}</td></tr>
      <tr><td style="padding: 10px 0; color: #6b7280;">Residual success fee (30%)</td><td style="padding: 10px 0; text-align: right; font-weight: 600; color: #111827;">$${params.feeCharged.toFixed(2)}</td></tr>
    </table>
    <p style="font-size: 13px; color: #9ca3af; margin: 0;">Thanks for using Residual. We hope you'll share your experience with other business owners who might be overpaying on processing.</p>
  </div>
</body>
</html>`,
  });
}
