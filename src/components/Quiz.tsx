"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import Image from "next/image";

type Q = {
  id: string;
  label: string;
  type: "choice" | "text";
  options?: string[];
};

const QUESTIONS: Q[] = [
  {
    id: "serviceType",
    label: "What are you interested in today?",
    type: "choice",
    options: [
      "Custom cake for a special occasion",
      "Dessert table for an event",
      "Catering",
      "Wholesale or resale partnership",
      "Other or not sure yet"
    ]
  },
  {
    id: "occasion",
    label: "What is the occasion?",
    type: "choice",
    options: ["Birthday", "Wedding", "Baby shower", "Corporate event", "Family gathering", "Other"]
  },
  {
    id: "guests",
    label: "How many people do you need to serve?",
    type: "choice",
    options: ["Up to 20", "20–50", "50–100", "100+"]
  },
  {
    id: "date",
    label: "When do you need your order?",
    type: "choice",
    options: ["This week", "Within 2 weeks", "Within 1 month", "More than 1 month away"]
  },
  {
    id: "budget",
    label: "What is your approximate budget range?",
    type: "choice",
    options: ["Under $100", "$100–$250", "$250–$500", "$500+"]
  },
  {
    id: "diet",
    label: "Do you have any special preferences?",
    type: "choice",
    options: ["No special requirements", "Gluten friendly", "Vegan options", "Nut-free options", "Mix of everything"]
  },
  { id: "name", label: "Your name", type: "text" },
  { id: "email", label: "Email", type: "text" },
  { id: "phone", label: "Phone", type: "text" }
];

const LeadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(7),
  consent: z.boolean().refine((v) => v === true)
});

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ path: string; summary: string[] } | null>(null);
  const [lead, setLead] = useState({ name: "", email: "", phone: "", consent: false });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const submittingRef = useRef(false);

  const current = QUESTIONS[step];
  const progress = useMemo(() => Math.round((step / QUESTIONS.length) * 100), [step]);

  function onSelect(value: string) {
    setAnswers((a) => ({ ...a, [current.id]: value }));
  }

  function onText(value: string) {
    setAnswers((a) => ({ ...a, [current.id]: value }));
    if (current.id === "name") setLead((l) => ({ ...l, name: value }));
    if (current.id === "email") setLead((l) => ({ ...l, email: value }));
    if (current.id === "phone") setLead((l) => ({ ...l, phone: value }));
  }

  useEffect(() => {
    const h = document.documentElement.scrollHeight || document.body.scrollHeight;
    try {
      window.parent.postMessage({ type: "QUIZ_HEIGHT", height: h }, "*");
    } catch {}
  }, [step, result]);

  async function next() {
    if (!answers[current.id]) return;
    if (step < QUESTIONS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setSubmitting(true);
      const res = await fetch("/api/quiz/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers })
      });
      const data = await res.json();
      setResult(data);
      setSubmitting(false);
    }
  }

  function back() {
    if (step > 0) setStep((s) => s - 1);
  }

  async function submitLead() {
    if (submittingRef.current || done) return;
    const parse = LeadSchema.safeParse(lead);
    if (!parse.success) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, result, lead })
      });
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl shadow-xl ring-1 ring-black/5 overflow-hidden bg-white">
          <div className="px-6 py-6 border-b bg-[#fff3f3]">
            <h1 className="text-2xl font-semibold text-[#f05255]">
              {result.path === "custom_cake"
                ? "Recommendation: Custom Celebration Cake"
                : result.path === "dessert_table"
                ? "Recommendation: Dessert Table For Your Event"
                : result.path === "catering_trays"
                ? "Recommendation: Catering Trays"
                : result.path === "wholesale"
                ? "Recommendation: Wholesale Partnership"
                : "Personalized Suggestion"}
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Based on your answers. Our bakery team will contact you to confirm details.
            </p>
          </div>

          <div className="px-6 py-6 space-y-4">
            <ul className="space-y-2">
              {result.summary.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1 inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>

            {!done ? (
              <div className="mt-6 rounded-2xl border p-6 space-y-4 bg-[#fffafa]">
                <h2 className="text-lg font-medium text-[#f05255]">Receive Your Quote</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    className="rounded-xl border px-4 py-3"
                    placeholder="Your name"
                    value={lead.name}
                    onChange={(e) => setLead({ ...lead, name: e.target.value })}
                  />
                  <input
                    className="rounded-xl border px-4 py-3"
                    placeholder="Email"
                    value={lead.email}
                    onChange={(e) => setLead({ ...lead, email: e.target.value })}
                  />
                  <input
                    className="rounded-xl border px-4 py-3 md:col-span-2"
                    placeholder="Phone"
                    value={lead.phone}
                    onChange={(e) => setLead({ ...lead, phone: e.target.value })}
                  />
                </div>
                <label className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={lead.consent}
                    onChange={(e) => setLead({ ...lead, consent: e.target.checked })}
                  />
                  <span>I agree to be contacted by Strawberry Bakery Café.</span>
                </label>
                <button
                  disabled={submitting}
                  onClick={submitLead}
                  className={`w-full rounded-xl px-6 py-4 text-white ${
                    submitting ? "bg-[#f05255]/60 cursor-not-allowed" : "bg-[#f05255]"
                  }`}
                >
                  {submitting ? "Submitting..." : "Send my request"}
                </button>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border p-8 text-center bg-[#f7fff9]">
                <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-emerald-100 grid place-items-center">
                  <span className="text-xl">✅</span>
                </div>
                <div className="text-lg font-medium text-[#f05255]">Thank you!</div>
                <div className="mt-1 text-sm text-neutral-600">
                  We’ve received your request. Our bakery team will contact you shortly.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl shadow-xl ring-1 ring-black/5 overflow-hidden bg-white">
        <div className="relative p-6 border-b bg-[#fff3f3]">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-[#f05255]">
              Question {step + 1} of {QUESTIONS.length}
            </div>

            {/* LOGO ADDED HERE */}
            <div className="h-14 w-14 ring-2 ring-[#f05255] bg-white rounded-full relative overflow-hidden">
              <Image
                src="/strawberry-logo.png"
                alt="Strawberry Bakery Logo"
                fill
                className="object-contain p-2"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            {QUESTIONS.map((_, i) => (
              <div
                key={i}
                className={`h-8 w-8 rounded-full grid place-items-center text-xs font-semibold ${
                  i <= step ? "bg-[#f05255] text-white" : "bg-neutral-200 text-neutral-600"
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>

          <div
            className="absolute inset-x-0 -bottom-[1px] h-1 bg-[#f05255]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-6 md:p-10">
          <h1 className="text-3xl md:text-4xl font-semibold text-center text-[#f05255]">
            {current.label}
          </h1>

          {current.type === "choice" && (
            <div className="mt-8 grid gap-4">
              {current.options!.map((opt) => {
                const active = answers[current.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => onSelect(opt)}
                    className={`rounded-full px-6 py-4 border-2 text-lg transition ${
                      active
                        ? "border-[#f05255] bg-[#f05255]/10"
                        : "border-neutral-300 hover:border-neutral-500"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {current.type === "text" && (
            <div className="mt-8">
              <input
                className="w-full rounded-xl border px-4 py-3 text-lg"
                placeholder="Type your answer"
                value={answers[current.id] || ""}
                onChange={(e) => onText(e.target.value)}
              />
            </div>
          )}

          <div className="mt-10 flex items-center justify-between">
            <button onClick={back} className="rounded-xl border px-5 py-3">
              Back
            </button>
            <button
              onClick={next}
              disabled={!answers[current.id] || submitting}
              className="rounded-xl bg-[#f05255] px-6 py-3 text-white"
            >
              {step === QUESTIONS.length - 1 ? "See results" : "Continue"}
            </button>
          </div>

          <div className="mt-8 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm text-[#f05255]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#ffecec]">
              🎉
            </span>
            <span>You’ll receive a personalized recommendation based on your answers.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
