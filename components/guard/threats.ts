/**
 * What Martian Guard does about each way in, for the defence map on /guard. Every line here is something Guard
 * does today (checked against the Shield, payment check, email protection and Devices code on 2026-12-08). The
 * "honest" line says where Guard stops and a person comes in. Keep it that way: the copy says "watched and
 * protected", never that nothing gets through, and no prices.
 */
export type Layer = "site" | "inbox" | "computers";
export type Outcome = "blocked" | "held" | "told";

export type Threat = {
  id: string;
  name: string;
  /** Where it arrives on the map, in degrees, with -90 at the top. */
  angle: number;
  layer: Layer;
  outcome: Outcome;
  looks: string;
  does: string;
  you: string;
  honest: string;
};

export const LAYERS: Record<Layer, { name: string; short: string; r: number }> = {
  site: { name: "Website and server", short: "Website and server", r: 232 },
  inbox: { name: "Inbox and domain", short: "Inbox and domain", r: 170 },
  computers: { name: "Office computers", short: "Computers", r: 108 },
};

export const OUTCOMES: Record<Outcome, { label: string; tone: string; dot: string }> = {
  blocked: { label: "Stopped on its own", tone: "text-[#6cc394]", dot: "bg-[#4fb27f]" },
  held: { label: "Held for you to check", tone: "text-[#e3b25c]", dot: "bg-[#d9a441]" },
  told: { label: "Told to you, with the fix", tone: "text-[#93c2f8]", dot: "bg-[#4b95e5]" },
};

export const THREATS: Threat[] = [
  {
    id: "scanners",
    name: "Bots probing your site",
    angle: -162,
    layer: "site",
    outcome: "blocked",
    looks: "Automated programs ask your website for addresses only an attacker would want: old admin pages, leftover backup files, settings files.",
    does: "Guard reads every request to the site, recognises the pattern and blocks the sender at the firewall. If it comes back, the block goes from an hour to a day to a week.",
    you: "Nothing. It shows up in your monthly report.",
    honest: "Guard can watch a site we host, or one on a server where our small agent is installed.",
  },
  {
    id: "guessing",
    name: "Password guessing",
    angle: -126,
    layer: "site",
    outcome: "blocked",
    looks: "Someone tries password after password on your site's sign-in or your server's login.",
    does: "Failed sign-ins are counted per address. Past the limit, that address is blocked. A login to your server from somewhere new sends you an Act now alert.",
    you: "Nothing for the guessing. If you get an Act now alert, you check whether it was you.",
    honest: "A password someone already stole still works. Passkeys and two-step sign-in are what stop that.",
  },
  {
    id: "exploits",
    name: "Attacks on your site's software",
    angle: -90,
    layer: "site",
    outcome: "blocked",
    looks: "Requests built to make the software behind your site run commands it never should.",
    does: "Guard recognises those requests and blocks the sender. On a server with our agent it also notices a new user account, a new login key or a newly opened port, and tells you.",
    you: "Nothing, unless something changed on the server. Then you get told what and where.",
    honest: "Keeping the site's software up to date still matters most. Guard watches; updates close the hole.",
  },
  {
    id: "payments",
    name: "Fake invoices and bank changes",
    angle: -50,
    layer: "inbox",
    outcome: "held",
    looks: "An email that looks like your supplier: new bank details, an urgent payment, a payroll change, a request for gift cards.",
    does: "Guard checks every payment request against fixed rules: changed bank details, a lookalike sender, a reply-to that goes elsewhere, a first-time sender, a borrowed name. Each one gets Stop or Verify.",
    you: "Call the person on a number you already have before paying. One tap marks it checked.",
    honest: "Guard never pays or blocks anything itself. The money only moves when you move it.",
  },
  {
    id: "scams",
    name: "Scam and pressure messages",
    angle: -14,
    layer: "inbox",
    outcome: "told",
    looks: "Your account is locked. Your package is held. The boss needs this in the next ten minutes.",
    does: "Guard reads incoming mail for the tricks scams use, urgency, secrecy, pressure to click or pay, and puts a flag on the ones that have them.",
    you: "Read flagged mail with care and check through another channel.",
    honest: "A flag is a warning, not a verdict. A careful scam can still look ordinary.",
  },
  {
    id: "lookalikes",
    name: "Lookalike domains",
    angle: 24,
    layer: "inbox",
    outcome: "told",
    looks: "Someone registers a name one letter off yours, ready to email your customers as you.",
    does: "Every day Guard checks about 150 near-miss versions of your domain. A new one gets you an alert, and another if it starts receiving mail.",
    you: "Warn your staff and regular customers, and report the domain.",
    honest: "Guard can't take the domain down. It tells you early, while it still matters.",
  },
  {
    id: "spoofing",
    name: "Email sent as you",
    angle: 60,
    layer: "inbox",
    outcome: "told",
    looks: "Mail that claims to come from your own address, sent from somewhere else.",
    does: "Guard grades your domain's email protection, reads the reports mail providers send back, and tells you when it is safe to tighten the setting one step at a time.",
    you: "Change one setting with your domain host when Guard says it's ready. We can do it for you.",
    honest: "Once it's tightened, the big mail providers refuse forgeries. Smaller ones may not check.",
  },
  {
    id: "computers",
    name: "Weak spots on your computers",
    angle: 118,
    layer: "computers",
    outcome: "told",
    looks: "Windows that stopped getting fixes, antivirus switched off, a firewall off, an unencrypted laptop, a remote-control program nobody remembers installing.",
    does: "A small program on each Windows computer checks it and reports to Guard. Anything that needs fixing comes with the exact steps.",
    you: "Follow the steps, or have us do it.",
    honest: "It only reads settings. Never your screen, files, browsing or keystrokes, and it changes nothing on its own. Macs are next.",
  },
];
