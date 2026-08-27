"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { budgets, copy, deadlines, services } from "@/config/content";
import { site } from "@/config/site";
import { submitInquiry, validate, type Channel, type Inquiry } from "@/lib/inquiry";
import { useUI } from "@/lib/store";
import { Arrow, MagneticButton } from "@/components/ui/MagneticButton";
import { ChipGroup, Field, Select, Textarea } from "@/components/ui/FormControls";

/**
 * The conversion surface.
 *
 * Every "Start a project" / "Request this service" / "Explore" button on the
 * site opens this, pre-filled with the service the visitor was looking at —
 * so the request always starts from context instead of a blank form.
 *
 * Split into two steps: the brief, then who you are. Asking for a name and
 * email before a visitor has described anything is where most inquiry forms
 * lose people.
 */
export function RequestModal() {
  const open = useUI((s) => s.requestOpen);
  const close = useUI((s) => s.closeRequest);
  const preselected = useUI((s) => s.requestService);

  const [step, setStep] = useState<0 | 1>(0);
  const [sent, setSent] = useState(false);
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Inquiry>({
    name: "",
    email: "",
    service: "",
    budget: "",
    deadline: "",
    message: "",
  });

  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Reset and seed the form each time the modal opens.
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setSent(false);
    setErrors({});
    setValues((v) => ({ ...v, service: preselected ?? "" }));

    // Remember what had focus so it can be restored on close.
    previouslyFocused.current = document.activeElement as HTMLElement;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = "";
      previouslyFocused.current?.focus?.();
    };
  }, [open, preselected]);

  // Escape to close, and a focus trap so Tab can't escape into the page behind.
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    // Focus the panel itself, not the first input — announcing the dialog
    // title first gives screen-reader users context before the fields.
    const t = window.setTimeout(() => panelRef.current?.focus(), 80);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, close]);

  const set = (k: keyof Inquiry) => (v: string) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    setErrors((prev) => (prev[k] ? { ...prev, [k]: "" } : prev));
  };

  const next = () => {
    if (!values.message.trim()) {
      setErrors({ message: copy.errors.message });
      document.getElementById("req-message")?.focus();
      return;
    }
    setErrors({});
    setStep(1);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);

    if (found.message) {
      // The description lives on step 0 — go back rather than showing an
      // error the visitor can't see.
      setStep(0);
      return;
    }
    if (Object.keys(found).length) {
      document.getElementById(`req-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    await submitInquiry(values, channel);
    setSent(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[140] flex items-end justify-center sm:items-center">
          {/* Scrim */}
          <motion.button
            type="button"
            aria-label={copy.request.close}
            onClick={close}
            className="absolute inset-0 bg-void/85 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-title"
            tabIndex={-1}
            className="relative max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-ink outline-none sm:rounded-2xl"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Ambient light so the panel isn't a flat grey sheet. */}
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  "radial-gradient(90% 60% at 100% 0%, rgba(59,91,255,0.16), transparent 60%)",
              }}
            />

            <div className="relative p-7 sm:p-10">
              {/* Header */}
              <div className="mb-8 flex items-start justify-between gap-6">
                <div>
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-lavender">
                    {sent ? copy.request.sent : copy.request.step(step + 1)}
                  </span>
                  <h2 id="request-title" className="t-h3 mt-3">
                    {sent
                      ? copy.request.titleSent
                      : step === 0
                        ? copy.request.titleBrief
                        : copy.request.titleContact}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={close}
                  aria-label={copy.request.closeDialog}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors duration-300 hover:border-lavender/60"
                >
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                    <path d="m1 1 10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </button>
              </div>

              {/* Progress */}
              {!sent && (
                <div className="mb-9 h-px bg-line">
                  <div
                    className="h-px bg-gradient-to-r from-electric to-lavender transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ width: step === 0 ? "50%" : "100%" }}
                  />
                </div>
              )}

              {sent ? (
                <Success channel={channel} onClose={close} />
              ) : (
                <form onSubmit={onSubmit} noValidate>
                  {step === 0 ? (
                    <div className="grid gap-8">
                      <Select
                        id="req-service"
                        label={copy.form.service}
                        value={values.service}
                        onChange={set("service")}
                        options={["", ...services.map((s) => s.title), copy.form.somethingElse]}
                        placeholder={copy.form.selectService}
                      />

                      <ChipGroup
                        name="budget"
                        label={copy.form.budget}
                        value={values.budget ?? ""}
                        onChange={set("budget")}
                        options={budgets}
                      />

                      <ChipGroup
                        name="deadline"
                        label={copy.form.deadline}
                        value={values.deadline ?? ""}
                        onChange={set("deadline")}
                        options={deadlines}
                      />

                      <Textarea
                        id="req-message"
                        label={copy.form.message}
                        value={values.message}
                        onChange={set("message")}
                        error={errors.message}
                        rows={4}
                      />

                      <div className="flex justify-end">
                        <MagneticButton variant="solid" strength={12} onClick={next}>
                          {copy.request.continue} <Arrow />
                        </MagneticButton>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-8">
                      <div className="grid gap-8 sm:grid-cols-2">
                        <Field
                          id="req-name"
                          label={copy.form.name}
                          value={values.name}
                          onChange={set("name")}
                          error={errors.name}
                          autoComplete="name"
                        />
                        <Field
                          id="req-email"
                          label={copy.form.email}
                          type="email"
                          value={values.email}
                          onChange={set("email")}
                          error={errors.email}
                          autoComplete="email"
                        />
                      </div>

                      <ChipGroup
                        name="channel"
                        label={copy.request.channel}
                        value={channel === "whatsapp" ? "WhatsApp" : "E-mail"}
                        onChange={(v) => setChannel(v === "WhatsApp" ? "whatsapp" : "email")}
                        options={["WhatsApp", "E-mail"]}
                      />

                      {/* Recap, so nothing is submitted unseen. */}
                      <dl className="grid gap-2 rounded-xl border border-line p-5">
                        {[
                          [copy.form.service, values.service || copy.form.notSpecified],
                          [copy.form.budget, values.budget || copy.form.none],
                          [copy.form.deadline, values.deadline || copy.form.none],
                        ].map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-4">
                            <dt className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-bone-dim">
                              {k}
                            </dt>
                            <dd className="text-right text-[0.82rem] text-bone">{v}</dd>
                          </div>
                        ))}
                      </dl>

                      <div className="flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setStep(0)}
                          className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-bone-dim transition-colors hover:text-bone"
                        >
                          ← {copy.request.back}
                        </button>
                        <MagneticButton variant="solid" type="submit" strength={12}>
                          {copy.request.submit} <Arrow />
                        </MagneticButton>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Success({ channel, onClose }: { channel: Channel; onClose: () => void }) {
  return (
    <div className="py-4 text-center" role="status">
      <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-lavender/50">
        <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden>
          <path d="M1 8.4 6.6 14 19 1.5" stroke="#b9a7ff" strokeWidth="1.6" />
        </svg>
      </span>

      <p className="t-body mx-auto mb-8 max-w-[42ch]">
        {channel === "whatsapp" ? copy.request.sentWhatsapp : copy.request.sentEmail}{" "}
        {copy.request.sentFallback}{" "}
        <a className="text-lavender underline underline-offset-4" href={`mailto:${site.contact.email}`}>
          {site.contact.email}
        </a>
        .
      </p>

      <MagneticButton variant="outline" strength={10} onClick={onClose}>
        {copy.request.close}
      </MagneticButton>
    </div>
  );
}
