import { Resend } from "resend";

let client: Resend | null = null;

/** Lazy singleton so the app can build without Resend env vars present. */
export function getResend(): Resend {
  if (!client) {
    client = new Resend(process.env.RESEND_API_KEY);
  }
  return client;
}

export const EMAIL_FROM = process.env.EMAIL_FROM ?? "SubTrack <onboarding@resend.dev>";
