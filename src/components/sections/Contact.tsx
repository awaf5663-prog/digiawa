"use client";

import { useState } from "react";
import { services } from "@/config/content";
import { site } from "@/config/site";
import { submitInquiry, validate, type Inquiry } from "@/lib/inquiry";
import { useUI } from "@/lib/store";
import { Arrow, MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { Field, Select, Textarea } from "@/components/ui/FormControls";

/**
 * The closing section.
 *
 * At this point the WebGL journey has brought the core back — huge, luminous
 * and directly behind this copy — so the section is intentionally sparse: a
 * statement, one action, and a short form for people who would rather write
 * than message.
 */
export function Contact() {
  return (
    <section id="contact" className="layer relative overflow-hidden pt-[16vh]">
      {/* Deepen the background so the core reads as the only light source. */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "linear-gradient(to bottom, transparent, rgba(5,5,7,0.55) 45%)" }}
      />

      {/* The 3D constellation converges right behind this block. The giant
          display type survives being crossed by it; the small paragraph and the
          contact links do not — so they get their own pool of darkness.
          Spectacle never wins over being understood. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[18vh] h-[62vh]"
        style={{
          background:
            "radial-gradient(closest-side at 50% 62%, rgba(5,5,7,0.92) 0%, rgba(5,5,7,0.75) 45%, transparent 100%)",
        }}
        aria-hidden
      />

      <div className="shell relative">
        <div className="mb-[10vh] text-center">
          <Reveal>
            <span className="t-label">Contact</span>
          </Reveal>

          <RevealLines
            as="h2"
            className="t-display mx-auto mt-8 max-w-[13ch]"
            lines={["Have an idea?", "Let's make it digital."]}
          />

          <Reveal delay={280}>
            <p className="t-body mx-auto mt-8 max-w-[46ch]">
              Tell me what you need in a sentence. If I&apos;m the right person to build it,
              you&apos;ll have a plan and a price back quickly.
            </p>
          </Reveal>

          <Reveal delay={380}>
            <div className="mt-10 flex justify-center">
              <StartProjectButton />
            </div>
          </Reveal>

          {/* Direct channels */}
          <Reveal delay={460}>
            <ul className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {[
                { label: "Instagram", href: site.contact.instagram, external: true },
                { label: "WhatsApp", href: `https://wa.me/${site.contact.whatsapp}`, external: true },
                { label: "Email", href: `mailto:${site.contact.email}`, external: false },
              ].map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target={c.external ? "_blank" : undefined}
                    rel={c.external ? "noreferrer" : undefined}
                    className="group relative font-mono text-[0.7rem] uppercase tracking-[0.18em] text-bone-dim transition-colors duration-300 hover:text-bone"
                  >
                    {c.label}
                    <span className="absolute -bottom-1 left-0 h-px w-0 bg-lavender transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-full" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}

function StartProjectButton() {
  const openRequest = useUI((s) => s.openRequest);
  return (
    <MagneticButton
      variant="solid"
      strength={22}
      onClick={() => openRequest(null)}
      cursor="open"
      className="!px-9 !py-4 !text-[0.72rem]"
    >
      Start a project <Arrow />
    </MagneticButton>
  );
}

/** The short form — a lighter alternative to the full request flow. */
function ContactForm() {
  const [values, setValues] = useState<Inquiry>({
    name: "",
    email: "",
    service: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const set = (k: keyof Inquiry) => (v: string) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    // Clear a field's error as soon as the visitor starts fixing it.
    setErrors((prev) => (prev[k] ? { ...prev, [k]: "" } : prev));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      // Move focus to the first problem so keyboard users aren't stranded.
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    await submitInquiry(values);
    setSent(true);
  };

  return (
    <Reveal>
      <div className="mx-auto max-w-3xl border-t border-line pt-14">
        {sent ? (
          <SentState onReset={() => setSent(false)} />
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <h3 className="t-h3 mb-8 text-center">Or send it here</h3>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field
                id="contact-name"
                label="Name"
                value={values.name}
                onChange={set("name")}
                error={errors.name}
                autoComplete="name"
              />
              <Field
                id="contact-email"
                label="Email"
                type="email"
                value={values.email}
                onChange={set("email")}
                error={errors.email}
                autoComplete="email"
              />
              <div className="sm:col-span-2">
                <Select
                  id="contact-service"
                  label="What do you need?"
                  value={values.service}
                  onChange={set("service")}
                  options={["", ...services.map((s) => s.title), "Something else"]}
                  placeholder="Select a service"
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  id="contact-message"
                  label="Tell me about your project."
                  value={values.message}
                  onChange={set("message")}
                  error={errors.message}
                  rows={4}
                />
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-bone-dim">
                Opens in WhatsApp — nothing is stored here
              </p>
              <MagneticButton variant="solid" type="submit" strength={14}>
                Send inquiry <Arrow />
              </MagneticButton>
            </div>
          </form>
        )}
      </div>
    </Reveal>
  );
}

function SentState({ onReset }: { onReset: () => void }) {
  return (
    <div className="py-10 text-center" role="status">
      <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-lavender/50">
        <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden>
          <path d="M1 8.4 6.6 14 19 1.5" stroke="#b9a7ff" strokeWidth="1.6" />
        </svg>
      </span>
      <h3 className="t-h3 mb-3">Your message is ready.</h3>
      <p className="t-body mx-auto max-w-[40ch]">
        WhatsApp should have opened with everything filled in. If it didn&apos;t, write to{" "}
        <a className="text-lavender underline underline-offset-4" href={`mailto:${site.contact.email}`}>
          {site.contact.email}
        </a>
        .
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-bone-dim underline underline-offset-4 transition-colors hover:text-bone"
      >
        Send another
      </button>
    </div>
  );
}
