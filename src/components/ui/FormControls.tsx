"use client";

/**
 * Form controls built as underlined fields rather than boxed inputs.
 *
 * Boxed inputs with rounded corners are exactly the SaaS-template look the
 * rest of the site avoids; a hairline that lights up on focus belongs to the
 * same visual system as the section rules and the nav underlines.
 *
 * Errors are wired with `aria-invalid` + `aria-describedby`, so they're
 * announced rather than only shown in red.
 */

type BaseProps = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
};

const fieldBase =
  "peer w-full border-b border-line bg-transparent pb-3 pt-2 text-[0.95rem] text-bone outline-none transition-colors duration-300 placeholder:text-transparent focus:border-lavender";

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block font-mono text-[0.6rem] uppercase tracking-[0.18em] text-bone-dim transition-colors duration-300 peer-focus:text-lavender"
    >
      {children}
    </label>
  );
}

function Error({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 font-mono text-[0.6rem] tracking-[0.1em] text-[#ff8f8f]">
      {message}
    </p>
  );
}

export function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  required = true,
}: BaseProps & { type?: string; autoComplete?: string }) {
  const errId = `${id}-error`;
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        className={fieldBase}
        style={error ? { borderColor: "#ff8f8f" } : undefined}
      />
      <Error id={errId} message={error} />
    </div>
  );
}

export function Textarea({
  id,
  label,
  value,
  onChange,
  error,
  rows = 4,
  required = true,
}: BaseProps & { rows?: number }) {
  const errId = `${id}-error`;
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        name={id}
        rows={rows}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        className={`${fieldBase} resize-none leading-relaxed`}
        style={error ? { borderColor: "#ff8f8f" } : undefined}
      />
      <Error id={errId} message={error} />
    </div>
  );
}

export function Select({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Select",
  error,
  required = false,
}: BaseProps & { options: readonly string[]; placeholder?: string }) {
  const errId = `${id}-error`;
  return (
    <div className="relative">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        name={id}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        className={`${fieldBase} appearance-none pr-8`}
        style={error ? { borderColor: "#ff8f8f" } : undefined}
      >
        {options.map((o) => (
          // Native option lists inherit the OS palette, so force a dark
          // background — otherwise the menu opens as white on white.
          <option key={o} value={o} className="bg-ink text-bone">
            {o === "" ? placeholder : o}
          </option>
        ))}
      </select>

      <svg
        className="pointer-events-none absolute bottom-4 right-1 text-bone-dim"
        width="10"
        height="6"
        viewBox="0 0 10 6"
        fill="none"
        aria-hidden
      >
        <path d="m1 1 4 4 4-4" stroke="currentColor" strokeWidth="1.2" />
      </svg>

      <Error id={errId} message={error} />
    </div>
  );
}

/** Chip group — used for budget and deadline, where the options are short. */
export function ChipGroup({
  label,
  value,
  onChange,
  options,
  name,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  name: string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-bone-dim">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const selected = value === o;
          return (
            <label
              key={o}
              className={`cursor-pointer rounded-full border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-all duration-300 ${
                selected
                  ? "border-lavender bg-lavender/12 text-lavender"
                  : "border-line text-bone-dim hover:border-bone/40 hover:text-bone"
              }`}
            >
              {/* A real radio underneath keeps this keyboard- and SR-navigable. */}
              <input
                type="radio"
                name={name}
                value={o}
                checked={selected}
                onChange={() => onChange(o)}
                className="sr-only"
              />
              {o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
