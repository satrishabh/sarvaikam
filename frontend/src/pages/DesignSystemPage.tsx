import type { ReactNode } from "react";
import tokens from "../../design-tokens.json";
import BackLink from "../components/BackLink";

/**
 * The design system, drawn from its source: every colour, type, radius, spacing and motion role is read from
 * design-tokens.json (so this page can't fall behind it), and every component is rendered with its real class.
 * Swatches use the live CSS variables, so they show the theme you are in.
 */
type Token = { $value: unknown; $description?: string };
type Group = Record<string, Token | string>;

const base = tokens.Sarvaikam;
const dark = tokens["Sarvaikam-dark"].color as unknown as Group;

const entries = (group: unknown) =>
  Object.entries(group as Group).filter(
    (e): e is [string, Token] => !e[0].startsWith("$") && typeof e[1] === "object" && "$value" in e[1],
  );
const show = (v: unknown) => (Array.isArray(v) ? v.join(", ") : String(v));
const alias = (v: unknown) => (typeof v === "string" && v.startsWith("{") ? v.slice(1, -1).replace("color.", "") : null);

const colours = entries(base.color);
const roles = colours.filter(([, t]) => !alias(t.$value) || t.$description?.startsWith("Focus"));
const aliases = colours.filter(([name, t]) => alias(t.$value) && !roles.some(([r]) => r === name));

const LINTS: [string, string][] = [
  ["lint:colors", "Colours come from roles, never hex values or Tailwind palette classes."],
  ["lint:type", "Font sizes, line heights and letter spacing come from the type roles."],
  ["lint:radius", "Corners are control, card or sheet."],
  ["lint:spacing", "Padding, margin and gap sit on the 4px grid."],
  ["lint:focus", "Nothing removes the focus ring."],
  ["lint:motion", "Durations and easing curves come from the motion roles."],
  ["lint:buttons", "A button's look is a variant and a size, never adjusted in place."],
];

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-headline font-semibold tracking-heading">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-body text-muted">{intro}</p>
      <div className="mt-7">{children}</div>
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="page-stack">
      <header>
        <BackLink />
        <p className="eyebrow mt-4">DESIGN SYSTEM</p>
        <h1 className="mt-4 text-page-title font-semibold tracking-display">The parts every page is built from</h1>
        <p className="mt-4 max-w-2xl text-body leading-reading text-muted">
          Each role has a name and a job. Pages pick roles by name; the build rejects raw values. This page is generated
          from <code className="font-mono">design-tokens.json</code> and the real component classes, so it always
          matches the app.
        </p>
      </header>

      <Section id="ds-colour" title="Colour roles" intro="Name a colour by its job, not its look. The swatches follow the theme you are in; both theme values are listed.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map(([name, t]) => (
            <li key={name} className="surface flex gap-4 p-4">
              <span
                aria-hidden
                className="h-14 w-14 shrink-0 rounded-control border border-line"
                style={{ background: `var(--color-${name})` }}
              />
              <span className="min-w-0">
                <span className="block font-mono text-callout font-semibold">{name}</span>
                <span className="mt-1 block font-mono text-caption text-muted">
                  {alias(t.$value) ? `= ${alias(t.$value)}` : show(t.$value)}
                  {typeof dark[name] === "object" ? ` · dark ${show((dark[name] as Token).$value)}` : ""}
                </span>
                {t.$description && <span className="mt-1 block text-caption text-muted">{t.$description}</span>}
              </span>
            </li>
          ))}
        </ul>
        {aliases.length > 0 && (
          <p className="mt-5 text-callout text-muted">
            Old names kept so existing screens build, to be retired:{" "}
            {aliases.map(([name, t]) => `${name} = ${alias(t.$value)}`).join(" · ")}.
          </p>
        )}
      </Section>

      <Section id="ds-type" title="Type roles" intro="Six fixed sizes for interface text and three fluid sizes for headings. The bigger the type, the tighter the line height.">
        <ul className="divide-y divide-line border-y border-line">
          {entries(base.font.size).map(([name, t]) => (
            <li key={name} className="grid gap-2 py-4 sm:grid-cols-[12rem_1fr] sm:items-baseline">
              <span>
                <span className="block font-mono text-callout font-semibold">text-{name}</span>
                <span className="block font-mono text-caption text-muted">{show(t.$value)}</span>
              </span>
              <span
                className="min-w-0 font-semibold"
                style={{ fontSize: `var(--text-${name})`, lineHeight: name.includes("title") || name === "hero" || name === "display" ? "var(--leading-display)" : "var(--leading-heading)" }}
              >
                Learn deeply. Build confidently.
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["Line height", "leading", base.font.lineHeight],
              ["Letter spacing", "tracking", base.font.letterSpacing],
            ] as const
          ).map(([label, prefix, group]) => (
            <div key={prefix} className="surface p-5">
              <h3 className="text-title font-semibold">{label}</h3>
              <ul className="mt-3 space-y-2 text-callout">
                {entries(group).map(([name, t]) => (
                  <li key={name}>
                    <span className="font-mono font-semibold">
                      {prefix}-{name}
                    </span>{" "}
                    <span className="font-mono text-muted">{show(t.$value)}</span>
                    {t.$description && <span className="block text-caption text-muted">{t.$description}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="ds-shape" title="Radius, spacing and size" intro="Three corner radii by role, spacing on a 4px grid, and a 44px minimum for anything you tap.">
        <div className="grid gap-4 sm:grid-cols-3">
          {entries(base.radius).map(([name, t]) => (
            <div key={name} className="flex items-center gap-4 rounded-card border border-line bg-surface p-4">
              <span
                aria-hidden
                className="h-14 w-14 shrink-0 border-2 border-accent bg-accent-soft"
                style={{ borderRadius: `var(--radius-${name})` }}
              />
              <span>
                <span className="block font-mono text-callout font-semibold">rounded-{name}</span>
                <span className="block font-mono text-caption text-muted">{show(t.$value)}</span>
                {t.$description && <span className="block text-caption text-muted">{t.$description}</span>}
              </span>
            </div>
          ))}
        </div>
        <ul className="mt-7 space-y-2">
          {entries(base.space)
            .filter(([name]) => name !== "0")
            .map(([name, t]) => (
              <li key={name} className="grid grid-cols-[5rem_1fr] items-center gap-4">
                <span className="font-mono text-caption text-muted">
                  {name} · {show(t.$value)}
                </span>
                <span aria-hidden className="h-3 rounded-control bg-accent" style={{ width: show(t.$value) }} />
              </li>
            ))}
        </ul>
        <p className="mt-5 text-callout text-muted">
          Tap targets: at least {show(base.dimension.control.$value)}. Reading width: up to{" "}
          {show(base.dimension.contentWidth.$value)}.
        </p>
      </Section>

      <Section id="ds-motion" title="Motion roles" intro="Five durations, each for one kind of change, and three easing curves. Everything stops when the device asks for reduced motion.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entries(base.motion.duration).map(([name, t]) => (
            <li key={name} className="surface p-4">
              <span className="block font-mono text-callout font-semibold">duration-{name}</span>
              <span className="block font-mono text-caption text-muted">{show(t.$value)}</span>
              {t.$description && <span className="mt-1 block text-caption text-muted">{t.$description}</span>}
            </li>
          ))}
          {entries(base.motion.easing).map(([name, t]) => (
            <li key={name} className="surface p-4">
              <span className="block font-mono text-callout font-semibold">ease-{name}</span>
              <span className="block font-mono text-caption text-muted">cubic-bezier({show(t.$value)})</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="ds-components" title="Components" intro="Pick a component by name. Other classes on it may place it, never restyle it.">
        <div className="space-y-5">
          <div className="surface p-5">
            <h3 className="text-title font-semibold">Buttons</h3>
            <p className="mt-1 text-callout text-muted">
              One primary per view. Secondary for the other actions, quiet for low-stakes ones, danger for deleting.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-[10rem_1fr]">
              <span className="font-mono text-caption text-muted">regular</span>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn">btn</button>
                <button type="button" className="outline-btn">outline-btn</button>
                <button type="button" className="btn-quiet">btn-quiet</button>
                <button type="button" className="btn-danger">btn-danger</button>
              </div>
              <span className="font-mono text-caption text-muted">+ btn-small</span>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-small">btn</button>
                <button type="button" className="outline-btn btn-small">outline-btn</button>
                <button type="button" className="btn-quiet btn-small">btn-quiet</button>
                <button type="button" className="btn-danger btn-small">btn-danger</button>
              </div>
              <span className="font-mono text-caption text-muted">aria-pressed</span>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="outline-btn" aria-pressed="true">
                  Lesson complete
                </button>
              </div>
            </div>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="surface p-5">
              <h3 className="text-title font-semibold">Choice chips</h3>
              <p className="mt-1 text-callout text-muted">
                <code className="font-mono">filter-chip</code>: pressed with aria-pressed, or by a checked radio inside it.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" className="filter-chip" aria-pressed="true">All topics</button>
                <button type="button" className="filter-chip" aria-pressed="false">In progress</button>
                <button type="button" className="filter-chip" aria-pressed="false">Completed</button>
              </div>
            </div>
            <div className="surface p-5">
              <h3 className="text-title font-semibold">Labels</h3>
              <p className="mt-1 text-callout text-muted">
                Static labels are flat rectangles, never pills, so they don't look pressable.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <span className="eyebrow">EYEBROW</span>
                <span className="badge">badge</span>
              </div>
            </div>
            <div className="surface p-5">
              <h3 className="text-title font-semibold">Fields</h3>
              <label className="field mt-4">
                Your question
                <input className="input" placeholder="Placeholder text meets 4.5:1" />
                <span className="field-help">field-help explains what to type.</span>
              </label>
            </div>
            <div className="surface p-5">
              <h3 className="text-title font-semibold">Loading</h3>
              <p className="mt-1 text-callout text-muted">
                Skeletons take the shape of what is coming, so nothing jumps when it arrives.
              </p>
              <div className="mt-5 space-y-3" aria-hidden>
                <div className="skeleton h-6 w-1/2" />
                <div className="skeleton h-4" />
                <div className="skeleton h-4 w-5/6" />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section id="ds-rules" title="Rules the build enforces" intro="Each rule runs before every build and fails it, so the system can't drift quietly.">
        <ul className="grid gap-3 sm:grid-cols-2">
          {LINTS.map(([name, rule]) => (
            <li key={name} className="surface p-4">
              <span className="block font-mono text-callout font-semibold">{name}</span>
              <span className="mt-1 block text-callout text-muted">{rule}</span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
