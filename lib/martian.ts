/**
 * Martian Core, which this site runs its forms on (2026-12-08: email moved here from Resend). Reached with
 * CORE_URL, CORE_PROJECT_ID and CORE_SERVICE_TOKEN, the Core project "Core waitlist". Email goes out through Core's
 * own sending from the verified martianindustries.io domain.
 */
const TIMEOUT_MS = 8000;

/** Where leads go: LEADS_TO_EMAIL, else the address the Resend setup used, else hello@. */
export const LEADS_TO = process.env.LEADS_TO_EMAIL || process.env.RESEND_TO_EMAIL || "hello@martianindustries.io";

export function coreReady() {
  return Boolean(process.env.CORE_URL && process.env.CORE_PROJECT_ID && process.env.CORE_SERVICE_TOKEN);
}

export async function core<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const base = (process.env.CORE_URL ?? "").replace(/\/+$/, "");
  const res = await fetch(`${base}/api/sdk${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.CORE_SERVICE_TOKEN}` },
    body: JSON.stringify({ projectId: process.env.CORE_PROJECT_ID, ...body }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Core answered ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`);
  }
  return (await res.json()) as T;
}

/** One email to Matthew about a lead, with Reply going straight to the person who wrote. */
export async function emailLead(m: { subject: string; text: string; html?: string; replyTo: string }) {
  return core<{ id?: string }>("/email/send", {
    to: LEADS_TO,
    subject: m.subject,
    text: m.text,
    html: m.html,
    replyTo: m.replyTo,
    fromName: "Martian Industries",
    kind: "transactional",
  });
}

/**
 * The same lead to Martian Brain (BRAIN_LEAD_URL), which posts it to Matthew's Telegram at once with a drafted
 * reply and a call-back task. Best effort: never throws.
 */
export async function leadToBrain(lead: { name: string; email: string; page: string; message: string }) {
  const url = process.env.BRAIN_LEAD_URL;
  if (!url) return;
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!r.ok) console.error("[lead] brain refused", r.status);
  } catch (e) {
    console.error("[lead] brain unreachable", e instanceof Error ? e.message : e);
  }
}
