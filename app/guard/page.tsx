import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Section, SectionHeader } from "@/components/ui/Section";
import { FAQ, type FAQItem } from "@/components/FAQ";
import { Backdrop } from "@/components/atmos/Backdrop";
import { WaitlistForm } from "@/components/WaitlistForm";
import { DefenseMap } from "@/components/guard/DefenseMap";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Martian Guard: your business, watched and protected",
  description:
    "Martian Guard watches your website, your inbox and your office computers. It stops the common attacks on its own, holds suspicious payment requests for you to check, and tells you plainly when something needs you. $25 a month, no setup fee, set up in person or remotely.",
  alternates: { canonical: "/guard" },
  openGraph: {
    title: "Martian Guard: your business, watched and protected",
    description: "Three lines of defence around a small business, with the owner in the middle. $25 a month, set up in person or remotely.",
    url: `${SITE_URL}/guard`,
    type: "website",
  },
};

const promises = [
  { title: "It only reads your computers", body: "The checkup reads settings. It never sees your screen, files, browsing or keystrokes, and it changes nothing on its own." },
  { title: "It never moves money", body: "A payment check holds and warns. Paying, or not paying, stays with you." },
  { title: "Your data stays yours", body: "Used to protect you and nothing else. Never sold, never used for ads, never used to train AI." },
];

const ways = [
  {
    where: "Hollidaysburg, Tyrone, Altoona and around",
    title: "814 Builds comes to you",
    steps: [
      "Tell us about your business below, or call (814) 215-7925.",
      "We visit, put Guard on each Windows computer and connect your email and domain.",
      "You get the alerts on your phone from that day, and a local person to call.",
    ],
  },
  {
    where: "Anywhere else",
    title: "We set it up with you on a call",
    steps: [
      "Tell us about your business below and we'll book a time.",
      "On a video call you paste one line on each Windows computer, and we connect your email and domain together.",
      "The alerts start that day. Questions go to a person by email.",
    ],
  },
];

const faqs: FAQItem[] = [
  {
    q: "Is anything ever completely safe?",
    a: "No, and anyone who promises that is selling something. Guard watches all the time, stops the common attacks on its own, and makes sure the rest reach a person quickly, with what to do. That is the honest version of protected.",
  },
  {
    q: "My website is on Wix or Squarespace. Does Guard still help?",
    a: "Yes. The inbox, domain and computer protection work whatever your website runs on. Guard watches a website's own traffic when we host the site, or when it runs on a server where our small agent can be installed.",
  },
  {
    q: "Do I have to change my email?",
    a: "No. Your email stays with Google Workspace or Microsoft 365. One routing rule sends Guard a copy of incoming mail so it can check payment requests and flag scams.",
  },
  {
    q: "Does it work on Macs?",
    a: "The computer checkup runs on Windows today. Macs are next. Everything else in Guard works whatever computers you use.",
  },
  {
    q: "Who sets it up?",
    a: "People, not a download link. Around Hollidaysburg, Tyrone and Altoona, <a href=\"https://814builds.com\">814 Builds</a> comes to you and stays your local contact. Anywhere else, we set it up with you on a video call.",
  },
  {
    q: "What does it cost?",
    a: "$25 a month for your business, with no setup fee.",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 inline-flex max-w-full items-center gap-2.5 border border-line bg-bg-raised/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rust" aria-hidden />
      <span className="min-w-0">{children}</span>
    </div>
  );
}

/** One example message, the way Guard actually words them. Marked as an example on the page. */
function Message({ tag, tone, title, body, actions }: { tag: string; tone: string; title: string; body: string; actions?: string[] }) {
  return (
    <div className="border border-line bg-bg-panel p-5">
      <div className="flex items-center justify-between gap-3">
        <span className={`font-mono text-[10px] uppercase tracking-[0.2em] ${tone}`}>{tag}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">Example</span>
      </div>
      <p className="mt-3 text-[15px] font-medium text-white">{title}</p>
      <p className="mt-1.5 text-pretty text-[14px] leading-relaxed text-ink-muted">{body}</p>
      {actions ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((a) => (
            <span key={a} className="border border-line-strong px-3 py-1.5 text-[13px] text-ink">
              {a}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function GuardPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Backdrop ridge />
        <Container className="relative">
          <div className="mx-auto grid max-w-6xl items-start gap-10 pb-16 pt-16 md:grid-cols-[1.1fr_1fr] md:gap-14 md:pb-24 md:pt-24">
            <div className="min-w-0">
              <Eyebrow>Martian Guard · For small businesses</Eyebrow>
              <h1 className="text-balance break-words text-[clamp(2.1rem,7.5vw,2.4rem)] font-semibold tracking-tighter2 text-white sm:text-5xl md:text-[56px] md:leading-[1.05]">
                Your business, watched and protected. <span className="text-ink-muted">Without an IT department.</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-base text-ink-muted md:text-lg">
                Guard watches your website, your inbox and your office computers. It stops the common attacks on its own, holds suspicious payment requests for you to check, and tells you in plain words when something needs you.
              </p>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-dim">
                <span>$25 a month</span>
                <span aria-hidden>·</span>
                <span>No setup fee</span>
                <span aria-hidden>·</span>
                <span>Set up in person or remotely</span>
              </div>
              <a href="#defense" className="mt-8 inline-flex items-center gap-2 text-[15px] text-ink underline decoration-rust/60 underline-offset-[6px] transition-colors hover:decoration-rust">
                See how it defends
              </a>
            </div>
            <WaitlistForm id="talk" compact product="guard" />
          </div>
        </Container>
      </section>

      {/* The defence map */}
      <Section id="defense" className="border-t border-line">
        <SectionHeader
          eyebrow="How Guard defends"
          title="Eight ways in. Where each one gets caught."
          description="Three lines of defence around your business, with you in the middle. Pick a way in to see where Guard catches it, what it does on its own, and what it needs from you."
        />
        <DefenseMap />
      </Section>

      {/* What reaches you */}
      <Section id="alerts" className="border-t border-line">
        <div className="grid items-start gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-14">
          <SectionHeader
            eyebrow="What reaches you"
            title="When it needs you, it says so plainly."
            description="Urgent things come to your phone on Telegram and to your email, worded for owners, not IT people. Everything else waits for one short report a month."
          />
          <div className="grid min-w-0 gap-4">
            <Message
              tag="Payment check · Stop"
              tone="text-[#e3b25c]"
              title="New bank details from Acme Supply"
              body="This email asks you to send this month's payment to a new account. It came from acme-suply.com, which is not the address Acme usually writes from. Call Acme on a number you already have before paying."
              actions={["I checked, it's real", "It's a scam"]}
            />
            <Message
              tag="Act now"
              tone="text-rust-soft"
              title="A login to your server from somewhere new"
              body="Someone logged in to your web server from a country it has never been logged in from. If that wasn't you or someone you know, change the password and check who has access."
            />
          </div>
        </div>
      </Section>

      {/* Promises */}
      <section className="border-t border-line">
        <Container>
          <div className="grid gap-px border-x border-line bg-line md:grid-cols-3">
            {promises.map((p) => (
              <div key={p.title} className="min-w-0 bg-bg px-6 py-10 md:py-12">
                <span className="inline-block h-2 w-2 bg-rust" aria-hidden />
                <h3 className="mt-4 text-lg font-semibold text-white">{p.title}</h3>
                <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Two ways to start */}
      <Section id="start-guard" className="border-t border-line">
        <SectionHeader
          eyebrow="Getting started"
          title="Local or anywhere. Same Guard, same price."
          description="$25 a month for your business, no setup fee. A person sets it up with you either way, then it watches on its own."
        />
        <div className="mt-12 grid gap-px border border-line bg-line md:grid-cols-2">
          {ways.map((w) => (
            <div key={w.title} className="min-w-0 bg-bg p-6 md:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-rust-soft">{w.where}</p>
              <h3 className="mt-3 text-xl font-semibold text-white">{w.title}</h3>
              <ol className="mt-5 space-y-3 text-[15px] leading-relaxed text-ink-muted">
                {w.steps.map((s, i) => (
                  <li key={s} className="flex gap-3">
                    <span className="readout w-5 shrink-0 font-mono text-[13px] text-ink-dim">{i + 1}.</span>
                    <span className="min-w-0">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <FAQ id="faq" eyebrow="Questions" title="The honest answers." items={faqs} />

      {/* Final call */}
      <Section id="start" className="border-t border-line">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.04em] text-white md:text-[2.9rem]">Tell us about your business.</h2>
          <p className="mt-5 text-pretty text-base text-ink-muted md:text-[17px]">Leave your email and a line about yours, wherever you are, and a person will get back to you.</p>
        </div>
        <div className="mx-auto mt-10 max-w-2xl">
          <WaitlistForm id="talk-bottom" product="guard" />
        </div>
      </Section>
    </>
  );
}
