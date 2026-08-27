import { site } from "@/config/site";
import { copy } from "@/config/content";

export type Inquiry = {
  name: string;
  email: string;
  service: string;
  budget?: string;
  deadline?: string;
  message: string;
};

/**
 * Formats an inquiry as a readable WhatsApp message.
 *
 * Written to be read by a human on a phone, not parsed: labelled lines,
 * blank line before the free-text description, empty fields omitted entirely
 * rather than sent as "Budget: —".
 */
export function formatInquiry(i: Inquiry): string {
  const lines = [
    `Nouvelle demande de projet — ${site.name}`,
    "",
    `Nom : ${i.name}`,
    `E-mail : ${i.email}`,
    `Service : ${i.service || copy.form.notSpecified}`,
  ];

  if (i.budget) lines.push(`Budget : ${i.budget}`);
  if (i.deadline) lines.push(`Délai : ${i.deadline}`);
  if (i.message) lines.push("", i.message);

  return lines.join("\n");
}

/** WhatsApp deep link with the inquiry pre-filled. */
export function whatsappLink(i: Inquiry): string {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(formatInquiry(i))}`;
}

/** mailto fallback, for anyone who doesn't use WhatsApp. */
export function mailtoLink(i: Inquiry): string {
  const subject = `Demande de projet — ${i.service || "Général"}`;
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(formatInquiry(i))}`;
}

export type Channel = "whatsapp" | "email";

/**
 * Sends an inquiry.
 *
 * The first version deliberately has no backend: the message is handed to
 * WhatsApp or the mail client, which means zero infrastructure, zero data
 * stored, and nothing to maintain.
 *
 * ── Adding a real backend later ──
 * Create `src/app/api/inquiry/route.ts`, then POST from here before opening
 * the deep link. Everything downstream (validation, the form state machine,
 * the success screen) already works against this one function, so payments,
 * bookings, file uploads or a client area can be layered in without touching
 * any component:
 *
 *   await fetch("/api/inquiry", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify(inquiry),
 *   });
 */
export async function submitInquiry(inquiry: Inquiry, channel: Channel = "whatsapp") {
  const url = channel === "email" ? mailtoLink(inquiry) : whatsappLink(inquiry);

  // `noopener` matters here: without it the opened tab gets a handle on this
  // window via `window.opener`.
  const opened = window.open(url, "_blank", "noopener,noreferrer");

  // Popup blockers reject programmatic opens in some browsers; fall back to a
  // same-tab navigation so the inquiry is never silently lost.
  if (!opened) window.location.href = url;

  return { ok: true as const, url };
}

/** Minimal client-side validation. Returns a field→message map; empty means valid. */
export function validate(i: Partial<Inquiry>): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!i.name?.trim()) errors.name = copy.errors.name;
  // Intentionally permissive: the only thing worth rejecting here is an
  // address that clearly cannot be one. Strict regexes reject valid addresses.
  if (!i.email?.trim()) errors.email = copy.errors.email;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email.trim()))
    errors.email = copy.errors.emailInvalid;
  if (!i.message?.trim()) errors.message = copy.errors.message;

  return errors;
}
