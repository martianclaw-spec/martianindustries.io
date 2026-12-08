import { NextResponse } from "next/server";
import { coreReady, emailLead, leadToBrain } from "@/lib/martian";

// Use the Node.js runtime so the email call runs identically in dev and prod.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The contact form ("Start a project"). Each request is emailed to Matthew through Martian Core's own email
 * (lib/martian.ts; it was Resend until 2026-12-08) and also sent to Martian Brain, which puts it on his Telegram.
 */
type AuditPayload = {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  budget?: unknown;
  message?: unknown;
};

const FAILED = "Could not send your request. Please try again, or email hello@martianindustries.io directly.";

export async function POST(request: Request) {
  if (!coreReady()) {
    console.error("[audit] CORE_URL, CORE_PROJECT_ID or CORE_SERVICE_TOKEN is not configured.");
    return NextResponse.json({ error: "Email service is not configured. Try again later." }, { status: 500 });
  }

  let body: AuditPayload;
  try {
    body = (await request.json()) as AuditPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = asString(body.name);
  const email = asString(body.email);
  const company = asString(body.company);
  const budget = asString(body.budget);
  const message = asString(body.message);

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Name, email, and message are required." }, { status: 400 });
  }
  if (!isLikelyEmail(email)) {
    return NextResponse.json({ error: "That email address does not look valid." }, { status: 400 });
  }
  // Reject absurdly long input to keep payloads reasonable.
  if (name.length > 200 || email.length > 200 || message.length > 5000) {
    return NextResponse.json({ error: "Submission is too long." }, { status: 413 });
  }

  const toBrain = leadToBrain({
    name,
    email,
    page: "Audit request",
    message: [company && `Company: ${company}`, budget && `Budget: ${budget}`, message].filter(Boolean).join("\n"),
  });

  const subject = `Project inquiry: ${name}${company ? ` (${company})` : ""}`;
  const text = [
    `New audit request from ${name}`,
    "",
    `Name:    ${name}`,
    `Email:   ${email}`,
    `Company: ${company || "(not provided)"}`,
    `Budget:  ${budget || "(not provided)"}`,
    "",
    "Message:",
    message,
  ].join("\n");
  const html = `
    <div style="font-family:-apple-system,system-ui,Segoe UI,Roboto,sans-serif;color:#111;line-height:1.5;">
      <h2 style="margin:0 0 16px;font-size:18px;">New audit request</h2>
      <table style="border-collapse:collapse;font-size:14px;">
        <tbody>
          <tr><td style="padding:4px 16px 4px 0;color:#666;">Name</td><td>${escapeHtml(name)}</td></tr>
          <tr><td style="padding:4px 16px 4px 0;color:#666;">Email</td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
          <tr><td style="padding:4px 16px 4px 0;color:#666;">Company</td><td>${escapeHtml(company || "(not provided)")}</td></tr>
          <tr><td style="padding:4px 16px 4px 0;color:#666;">Budget</td><td>${escapeHtml(budget || "(not provided)")}</td></tr>
        </tbody>
      </table>
      <h3 style="margin:24px 0 8px;font-size:14px;color:#666;text-transform:uppercase;letter-spacing:0.08em;">Message</h3>
      <pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;margin:0;">${escapeHtml(message)}</pre>
    </div>
  `;

  try {
    await emailLead({ subject, text, html, replyTo: email });
    await toBrain;
    return NextResponse.json({ ok: true });
  } catch (err) {
    await toBrain;
    console.error("[audit] Core email failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: FAILED }, { status: 502 });
  }
}

function asString(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim();
}

function isLikelyEmail(value: string): boolean {
  // Permissive shape check; final validation is the actual email send.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
