"use client";

import { AnalyticsSettings, ContactLinks, recordCallback, recordConsultation } from "../components/Analytics";
import { useActionState, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { getBookedSlots, requestCallback, submitBooking, type BookingState } from "./actions";

type Step = {
  name: string;
  no: string;
  prompt: string;
  hint?: string;
  type: "text" | "email" | "tel" | "date" | "textarea" | "slots" | "choice";
  options?: { value: string; note?: string }[];
  /** Adds an "Other" button that swaps in a free-text line. */
  other?: string;
  required?: boolean;
};

const STEPS: Step[] = [
  {
    name: "call",
    no: "01",
    prompt: "Which call would you like?",
    type: "choice",
    required: true,
    options: [
      { value: "Quick 15 min intro call", note: "About anything" },
      { value: "45 min full consult", note: "About the project and next steps" },
    ],
  },
  { name: "name", no: "02", prompt: "Name", type: "text", required: true },
  { name: "email", no: "03", prompt: "Email", type: "email", required: true },
  { name: "phone", no: "04", prompt: "Phone number", type: "tel", required: true },
  {
    name: "projectType",
    no: "05",
    prompt: "Project type",
    type: "choice",
    required: true,
    other: "Something else",
    options: [
      { value: "New build" },
      { value: "Addition" },
      { value: "Renovation" },
      { value: "Garden suite (ADU)" },
      { value: "Commercial / retail" },
      { value: "Not sure yet" },
    ],
  },
  {
    name: "stage",
    no: "06",
    prompt: "What stage are you in?",
    type: "choice",
    required: true,
    other: "Something else",
    options: [
      { value: "Just exploring" },
      { value: "Own the property, nothing drawn" },
      { value: "Have concept drawings" },
      { value: "Have permits, need construction" },
      { value: "Need permits only" },
    ],
  },
  {
    name: "budget",
    no: "07",
    prompt: "Approximate budget",
    hint: "Optional",
    type: "choice",
    other: "Enter an amount",
    options: [
      { value: "$20k – $50k" },
      { value: "$50k – $100k" },
      { value: "$100k – $250k" },
      { value: "$250k – $500k" },
      { value: "$500k – $1M" },
      { value: "$1M – $3M" },
      { value: "$3M+" },
    ],
  },
  {
    name: "timeline",
    no: "08",
    prompt: "Target timeline",
    type: "choice",
    required: true,
    other: "Something else",
    options: [
      { value: "ASAP" },
      { value: "1–3 months" },
      { value: "3–6 months" },
      { value: "6+ months" },
      { value: "Just researching" },
    ],
  },
  {
    name: "message",
    no: "09",
    prompt: "Tell us more about the project.",
    hint: "Optional",
    type: "textarea",
  },
  {
    name: "referral",
    no: "10",
    prompt: "How did you hear about us?",
    hint: "Optional",
    type: "choice",
    other: "Somewhere else",
    options: [
      { value: "Referral", note: "Who referred you?" },
      { value: "Ads" },
      { value: "Web search" },
    ],
  },
  { name: "date", no: "11", prompt: "Pick a date.", type: "date", required: true },
  { name: "slot", no: "12", prompt: "Pick a time that works.", hint: "All times ET", type: "slots", required: true },
];

// ponytail: static slots for now — swap for the owner's Google Calendar
// free/busy later. Keep the shape a string[] and this component won't change.
const SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const field = "mt-2 block min-h-[48px] w-full min-w-0 rounded-lg border border-umber/40 bg-white/40 px-4 text-base font-normal text-ink focus:outline-2 focus:outline-clay";
const projectChoices = ["Custom home", "Home addition", "Basement apartment", "Garden suite", "Multiplex or development", "Commercial design", "Other / unsure"];

function QuickCall() {
  const [result, submit, pending] = useActionState(requestCallback, { ok: false });
  const reported = useRef(false);
  const [values, setValues] = useState({ name: "", phone: "", municipality: "", projectType: "" });
  function bind(name: keyof typeof values) {
    return { name, value: values[name], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = e.target.value;
      setValues(prev => ({ ...prev, [name]: value }));
    } };
  }
  useEffect(() => {
    if (result.ok && !reported.current) {
      reported.current = true;
      recordCallback();
    }
  }, [result.ok]);

  if (result.ok) return (
    <div role="status" className="rounded-xl border border-umber/25 p-7">
      <h2 className="text-3xl">Thank you for getting in touch.</h2>
      <p className="mt-3 text-umber">Our team will call you to discuss your project. No appointment has been scheduled.</p>
    </div>
  );

  return (
    <form action={submit} aria-label="Request a callback" className="grid gap-5 sm:grid-cols-2">
      <input type="text" hidden tabIndex={-1} name="website" autoComplete="off" />
      <label className="min-w-0 text-sm font-semibold">Your name
        <input {...bind("name")} className={field} required autoComplete="name" maxLength={100} />
      </label>
      <label className="min-w-0 text-sm font-semibold">Phone number
        <input {...bind("phone")} className={field} type="tel" required autoComplete="tel" maxLength={29} placeholder="Including area code" />
      </label>
      <label className="min-w-0 text-sm font-semibold">Project municipality
        <input {...bind("municipality")} className={field} placeholder="City, town or township" maxLength={100} required />
      </label>
      <label className="min-w-0 text-sm font-semibold">Project type
        <select {...bind("projectType")} className={field} required>
          <option value="">Select a project</option>
          {projectChoices.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      {result.error && <p role="alert" className="text-clay sm:col-span-2">{result.error}</p>}
      <div className="sm:col-span-2">
        <p className="mb-4 text-sm text-umber">We’ll use these details to call you about your project.</p>
        <button disabled={pending} className="min-h-[48px] w-full rounded-lg bg-ink px-6 text-base text-cream hover:bg-umber disabled:opacity-60">
          {pending ? "Sending…" : "Request a callback →"}
        </button>
      </div>
    </form>
  );
}

export function BookingForm() {
  const [schedule, setSchedule] = useState(false);
  return (
    <main className="min-h-screen pt-32 text-ink">
      <div className="mx-auto max-w-[740px] px-6">
        <p className="text-xs uppercase tracking-[0.22em] text-clay">Free initial consultation</p>
        <h1 className="mt-3 text-4xl leading-tight md:text-5xl">Tell us about your project</h1>
        <p className="mt-3 text-umber">Discuss design options and permit drawings with our Oakville studio.</p>
        <div className="my-7 grid grid-cols-2 gap-1 rounded-xl border border-umber/25 p-1">
          {["Request a callback", "Choose a time"].map((label, i) =>
            <button type="button" key={label} aria-pressed={schedule === !!i} onClick={() => setSchedule(!!i)}
              className="min-h-[48px] rounded-lg px-2 text-sm font-semibold aria-pressed:bg-umber aria-pressed:text-cream">
              {label}
            </button>)}
        </div>
        <div hidden={schedule}><QuickCall /></div>
        {schedule && <p className="text-sm text-umber">Select a call length and a preferred time. We’ll confirm your appointment by email.</p>}
        <div className="mt-8 border-t border-umber/25 pt-5">
          <p className="text-sm font-semibold">Prefer to contact us directly?</p>
          <div className="flex flex-wrap gap-x-6 text-sm underline underline-offset-4 [&_a]:inline-flex [&_a]:min-h-[44px] [&_a]:items-center [&_a:hover]:!text-clay">
            <ContactLinks />
          </div>
        </div>
      </div>
      <div hidden={!schedule}><BookingSteps /></div>
      <div className="py-5 text-center"><AnalyticsSettings /></div>
    </main>
  );
}

function BookingSteps() {
  const [state, action, pending] = useActionState<BookingState, FormData>(
    submitBooking,
    { ok: false },
  );
  const [values, setValues] = useState<Record<string, string>>({});
  // Steps where the user picked "Other" and is typing a free-text answer.
  const [othered, setOthered] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState(0); // highest step index shown
  const [error, setError] = useState<string | null>(null);
  const [taken, setTaken] = useState<string[]>([]); // slots already booked on values.date
  const formRef = useRef<HTMLFormElement>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);

  // Grey out already-booked slots as soon as a date is picked, instead of
  // letting someone pick a taken time and only finding out on submit.
  useEffect(() => {
    const date = values.date;
    if (!date) return setTaken([]);
    let live = true;
    getBookedSlots(date).then((slots) => {
      if (live) setTaken(slots);
    });
    return () => {
      live = false;
    };
  }, [values.date]);

  function validate(step: Step): string | null {
    const v = (values[step.name] ?? "").trim();
    if (step.required && !v) return "This one's required.";
    if (step.name === "email" && v && !EMAIL_RE.test(v))
      return "Please enter a valid email.";
    if (step.name === "referral" && v === "Referral" && !(values.referredBy ?? "").trim())
      return "Who referred you?";
    if (step.name === "slot" && v && taken.includes(v))
      return "That time's taken — pick another.";
    return null;
  }

  function next(i: number) {
    const err = validate(STEPS[i]);
    if (err) return setError(err);
    setError(null);
    if (i === STEPS.length - 1) {
      formRef.current?.requestSubmit();
      return;
    }
    setRevealed((r) => Math.max(r, i + 1));
    requestAnimationFrame(() => {
      // The page just grew a section; nudge Lenis to re-measure so the new
      // area is reachable and free up/down scrolling works.
      window.dispatchEvent(new Event("resize"));
      sections.current[i + 1]?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const reported = useRef(false);
  useEffect(() => {
    if (state.ok && !reported.current) {
      reported.current = true;
      recordConsultation();
    }
  }, [state.ok]);

  if (state.ok) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-md text-center">
          <p className="text-[0.7rem] uppercase tracking-[0.3em] text-clay">Received</p>
          <h2 className="mt-4 text-4xl text-ink md:text-5xl">
            Thanks — we&apos;ll be in touch.
          </h2>
          <p className="mt-4 text-umber/80">
            Your consultation request has been sent, and a confirmation is on its
            way to your inbox. Expect a reply shortly to confirm a time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} action={action}>
      {STEPS.map((step, i) => {
        if (i > revealed) return null;
        const isLast = i === STEPS.length - 1;
        const pickerLike = step.type === "slots" || step.type === "choice";
        return (
          <section
            key={step.name}
            ref={(el) => {
              sections.current[i] = el;
            }}
            style={{ zIndex: i + 1 }}
            className={i === 0 ? "bg-cream [&>div]:pt-8" : "sticky top-0 flex min-h-screen items-center border-t border-umber/15 bg-cream"}
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-2xl px-6 py-28 md:px-8"
            >
              <div className="flex items-center gap-3 text-clay">
                <span className="font-display text-sm">{step.no}</span>
                <span className="h-px w-8 bg-clay/40" />
                <span className="text-[0.7rem] uppercase tracking-[0.3em]">
                  Step {i + 1} of {STEPS.length}
                </span>
              </div>

              <label className="mt-6 block text-3xl leading-tight text-ink md:text-5xl">
                {step.prompt}
              </label>
              {step.hint && (
                <p className="mt-2 text-sm text-umber/60">{step.hint}</p>
              )}

              {pickerLike && (
                <input type="hidden" name={step.name} value={values[step.name] ?? ""} />
              )}

              {step.type === "slots" ? (
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {SLOTS.map((slot) => {
                    const active = values[step.name] === slot;
                    const booked = taken.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={booked}
                        onClick={() => {
                          setValues((v) => ({ ...v, [step.name]: slot }));
                          setError(null);
                        }}
                        className={`rounded-lg border px-4 py-3 text-sm transition-colors ${
                          booked
                            ? "cursor-not-allowed border-umber/10 text-umber/35 line-through"
                            : active
                              ? "cursor-pointer border-terracotta bg-terracotta text-cream"
                              : "cursor-pointer border-umber/25 text-umber hover:border-terracotta"
                        }`}
                      >
                        {slot}
                        {booked && (
                          <span className="ml-2 text-xs normal-case text-umber/40">Booked</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : step.type === "choice" ? (
                <>
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    {step.options?.map((opt) => {
                      const active =
                        !othered[step.name] && values[step.name] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setValues((v) => ({ ...v, [step.name]: opt.value }));
                            setOthered((o) => ({ ...o, [step.name]: false }));
                            setError(null);
                          }}
                          className={`cursor-pointer rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                            active
                              ? "border-terracotta bg-terracotta text-cream"
                              : "border-umber/25 text-umber hover:border-terracotta"
                          }`}
                        >
                          {opt.value}
                          {opt.note && (
                            <span
                              className={`mt-1 block text-xs ${
                                active ? "text-cream/75" : "text-umber/55"
                              }`}
                            >
                              {opt.note}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {step.other && (
                      <button
                        type="button"
                        onClick={() => {
                          setValues((v) => ({ ...v, [step.name]: "" }));
                          setOthered((o) => ({ ...o, [step.name]: true }));
                          setError(null);
                        }}
                        className={`cursor-pointer rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                          othered[step.name]
                            ? "border-terracotta text-terracotta"
                            : "border-umber/25 text-umber hover:border-terracotta"
                        }`}
                      >
                        {step.other}
                      </button>
                    )}
                  </div>
                  {othered[step.name] && (
                    <input
                      autoFocus
                      value={values[step.name] ?? ""}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, [step.name]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          next(i);
                        }
                      }}
                      className="mt-6 w-full border-b-2 border-umber/25 bg-transparent pb-3 text-xl text-ink outline-none transition-colors focus:border-terracotta"
                    />
                  )}
                  {step.name === "referral" && values.referral === "Referral" && (
                    <input
                      autoFocus
                      name="referredBy"
                      placeholder="Who referred you?"
                      value={values.referredBy ?? ""}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, referredBy: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          next(i);
                        }
                      }}
                      className="mt-6 w-full border-b-2 border-umber/25 bg-transparent pb-3 text-xl text-ink outline-none transition-colors focus:border-terracotta"
                    />
                  )}
                </>
              ) : step.type === "textarea" ? (
                <textarea
                  name={step.name}
                  rows={4}
                  autoFocus={i === revealed}
                  value={values[step.name] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [step.name]: e.target.value }))
                  }
                  className="mt-8 w-full resize-none border-b-2 border-umber/25 bg-transparent pb-3 text-xl text-ink outline-none transition-colors focus:border-terracotta"
                />
              ) : (
                <input
                  name={step.name}
                  type={step.type}
                  autoFocus={i === revealed}
                  value={values[step.name] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [step.name]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      next(i);
                    }
                  }}
                  className="mt-8 w-full border-b-2 border-umber/25 bg-transparent pb-3 text-xl text-ink outline-none transition-colors focus:border-terracotta"
                />
              )}

              {i === revealed && error && (
                <p className="mt-3 text-sm text-terracotta">{error}</p>
              )}

              {i === revealed && (
                <button
                  type="button"
                  onClick={() => next(i)}
                  disabled={pending}
                  className="mt-10 inline-flex cursor-pointer items-center gap-2 rounded-full bg-terracotta px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-cream transition-colors hover:bg-clay disabled:opacity-60"
                >
                  {isLast
                    ? pending
                      ? "Sending…"
                      : "Request Consultation"
                    : "Next"}
                  <span aria-hidden>→</span>
                </button>
              )}

              {state.error && i === revealed && (
                <p className="mt-3 text-sm text-terracotta">{state.error}</p>
              )}
            </motion.div>
          </section>
        );
      })}
    </form>
  );
}
