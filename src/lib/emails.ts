import { formatDate } from "./dates";
import { formatMoney } from "./money";

interface RenewalEmailParams {
  subscriptionName: string;
  cost: number;
  currency: string;
  renewalDate: string; // yyyy-mm-dd
  appUrl: string;
}

export function renewalReminderSubject(p: RenewalEmailParams): string {
  return `Reminder: ${p.subscriptionName} renews on ${formatDate(p.renewalDate)}`;
}

export function renewalReminderHtml(p: RenewalEmailParams): string {
  const amount = formatMoney(p.cost, p.currency);
  const safeName = escapeHtml(p.subscriptionName);
  const dateLabel = formatDate(p.renewalDate);
  const manageUrl = `${p.appUrl}/subscriptions`;
  const settingsUrl = `${p.appUrl}/settings`;

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f2f0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0c0a08;">
    <div style="max-width:540px;margin:0 auto;padding:40px 16px;">
      <div style="margin-bottom:16px;font-size:14px;font-weight:500;letter-spacing:-0.01em;color:#0c0a08;">
        SubTrack
      </div>
      <div style="background:#ffffff;border-radius:12px;padding:32px;border:1px solid #dfdddb;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6d6c6b;">
          Upcoming renewal
        </p>
        <h1 style="margin:0 0 12px;font-size:24px;font-weight:400;letter-spacing:-0.02em;color:#0c0a08;">
          ${safeName} renews ${dateLabel}
        </h1>
        <p style="margin:0 0 24px;font-size:15px;color:#6d6c6b;line-height:1.55;">
          Review or pause this subscription before the next charge hits your account.
        </p>
        <div style="background:#f4f2f0;border:1px solid #dfdddb;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="font-size:13px;color:#6d6c6b;">Scheduled amount</td>
              <td style="font-size:20px;font-weight:500;color:#0c0a08;text-align:right;font-variant-numeric:tabular-nums;">${amount}</td>
            </tr>
            <tr>
              <td style="padding-top:8px;font-size:13px;color:#6d6c6b;">Renewal date</td>
              <td style="padding-top:8px;font-size:14px;color:#0c0a08;text-align:right;">${dateLabel}</td>
            </tr>
          </table>
        </div>
        <a href="${manageUrl}"
           style="display:inline-block;background:#e4f222;color:#0c0a08;text-decoration:none;font-size:14px;font-weight:500;padding:11px 20px;border-radius:6px;">
          Manage subscriptions
        </a>
        <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e5e7eb;font-size:12px;color:#6d6c6b;line-height:1.5;">
          You're receiving this reminder based on your SubTrack alert settings.
          <a href="${settingsUrl}" style="color:#0c0a08;text-decoration:underline;">Adjust reminder preferences</a>.
        </p>
      </div>
    </div>
  </body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
