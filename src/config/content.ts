/**
 * All editorial copy + data lives here so the site can be re-written
 * without touching a single component.
 */

/** The 3D object key each service maps to in the WebGL scene. */
export type ObjectKey = "web" | "bio" | "card" | "qr" | "cv" | "label";

export type Service = {
  key: ObjectKey;
  /** Short uppercase tag, e.g. "WEB". */
  code: string;
  /** Index label shown in the showcase, e.g. "01". */
  index: string;
  title: string;
  /** One-line poetic statement used in the big showcase. */
  statement: string;
  /** Card-level description. */
  description: string;
  /** Concrete deliverables — this is what makes the offer credible. */
  deliverables: string[];
};

export const services: Service[] = [
  {
    key: "web",
    code: "WEB",
    index: "01",
    title: "Websites & Landing Pages",
    statement: "From idea to interface.",
    description:
      "Fast, responsive sites and landing pages built around a single goal — being understood, and being remembered.",
    deliverables: ["Multi-page site", "Conversion landing page", "Copy structure", "Responsive build"],
  },
  {
    key: "bio",
    code: "BIO",
    index: "02",
    title: "Personal Bio Sites",
    statement: "Your identity, one link.",
    description:
      "A link-in-bio that actually looks like you. Not a list of grey buttons — a small, designed piece of the internet.",
    deliverables: ["Custom bio page", "Link routing", "Mobile-first layout", "Analytics ready"],
  },
  {
    key: "card",
    code: "CARD",
    index: "03",
    title: "Digital Business Cards",
    statement: "Networking, redesigned.",
    description:
      "One tap, one scan, and your contact details, links and identity land in someone's phone. No paper, no friction.",
    deliverables: ["Digital card page", "vCard download", "QR + NFC ready", "Shareable short link"],
  },
  {
    key: "qr",
    code: "QR",
    index: "04",
    title: "Custom QR Experiences",
    statement: "A scan that feels designed.",
    description:
      "QR codes that carry your identity instead of breaking it — styled, branded, and pointing to something worth opening.",
    deliverables: ["Branded QR artwork", "Print & digital exports", "Landing destination", "Dynamic link option"],
  },
  {
    key: "cv",
    code: "CV",
    index: "05",
    title: "Professional CV & Portfolio",
    statement: "Read in six seconds. Remembered for longer.",
    description:
      "A CV built on typographic hierarchy, and a portfolio that presents your work like work — not like a folder.",
    deliverables: ["Print-ready CV (PDF)", "Web CV page", "Portfolio layout", "Editable source"],
  },
  {
    key: "label",
    code: "LABEL",
    index: "06",
    title: "Custom Digital & Printable Labels",
    statement: "The small surface that sells the product.",
    description:
      "Product labels, stickers and packaging inserts designed for the two seconds someone spends looking at them.",
    deliverables: ["Label artwork", "Print-ready files", "Size variations", "Digital mockups"],
  },
];

export const processSteps = [
  {
    index: "01",
    title: "DISCOVER",
    line: "We understand the idea.",
    body: "A short conversation about what you do, who it's for, and what has to happen when someone sees it. No forms, no jargon.",
  },
  {
    index: "02",
    title: "DESIGN",
    line: "We shape the experience.",
    body: "Structure first, then type, colour and motion. You see the direction early and steer it before anything gets built.",
  },
  {
    index: "03",
    title: "BUILD",
    line: "We turn the concept into reality.",
    body: "Built clean and fast — responsive, accessible, and light enough to open instantly on a phone with two bars of signal.",
  },
  {
    index: "04",
    title: "DELIVER",
    line: "You receive a polished digital product.",
    body: "Live, exported, and yours. With the files, the access and a walkthrough so you can keep it running without me.",
  },
] as const;

export type Project = {
  title: string;
  category: string;
  /** Short concept note. Every project is labelled as a concept — nothing is presented as a real client. */
  note: string;
  /** Palette used for the generated visual (no stock photography anywhere). */
  hues: [string, string];
  objectKey: ObjectKey;
};

export const projects: Project[] = [
  {
    title: "Personal Portfolio",
    category: "Website",
    note: "An editorial portfolio where the work scrolls like a magazine spread.",
    hues: ["#3b5bff", "#0a0a12"],
    objectKey: "web",
  },
  {
    title: "Fashion Brand",
    category: "Visual Identity",
    note: "A monochrome identity system built around one very confident typeface.",
    hues: ["#b9a7ff", "#111018"],
    objectKey: "label",
  },
  {
    title: "Restaurant Digital Card",
    category: "Digital Card",
    note: "Menu, location and booking on one tap — designed for a table, not a desktop.",
    hues: ["#ff9d5c", "#140f0c"],
    objectKey: "card",
  },
  {
    title: "Student CV",
    category: "CV & Portfolio",
    note: "One page, strict hierarchy, built so a recruiter finds the answer in six seconds.",
    hues: ["#7be0d3", "#0b1413"],
    objectKey: "cv",
  },
  {
    title: "Beauty Brand QR Experience",
    category: "QR Experience",
    note: "A scan on the packaging that opens a ritual guide instead of a product page.",
    hues: ["#ff7bc6", "#160d14"],
    objectKey: "qr",
  },
  {
    title: "Personal Bio Site",
    category: "Bio Site",
    note: "A link-in-bio with a soul: motion, depth, and a single clear action.",
    hues: ["#5b8cff", "#0a0f1a"],
    objectKey: "bio",
  },
];

export const audiences = [
  { label: "FOR CREATORS", note: "Musicians, photographers, editors — anyone whose work needs a home that isn't a feed." },
  { label: "FOR STUDENTS", note: "A CV and portfolio that survive the first ten seconds of a recruiter's attention." },
  { label: "FOR ENTREPRENEURS", note: "The first credible surface for a new idea — landing page, card, identity." },
  { label: "FOR BRANDS", note: "Digital identity systems, campaign pages and packaging that hold together." },
  { label: "FOR SMALL BUSINESSES", note: "Menus, labels, QR experiences and sites that bring people through the door." },
] as const;

/** Options offered in the project request form. */
export const budgets = ["Not sure yet", "Starter", "Standard", "Extended", "Let's discuss"] as const;
export const deadlines = ["As soon as possible", "Within 2 weeks", "Within a month", "Flexible"] as const;
