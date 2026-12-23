"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle, Phone, Clock, ShieldCheck, FileCheck } from "lucide-react";
import { QuoteForm, type LegacyQuestion } from "@/components/quote/QuoteForm";

const WEBHOOK_URL = `https://josh.jam-bot.com/social-api/api/leads/webhook/netlify?tenant=josh&site=excavationcontractorinsurance.com`;

const excavationTypes = [
  "Foundation Excavation",
  "Trenching",
  "Grading",
  "Land Clearing",
  "Underground Utilities",
  "Earthmoving",
  "Site Preparation",
  "Other",
];

const revenues = ["Under $500K", "$500K-$1M", "$1M-$2.5M", "$2.5M-$5M", "$5M+"];
const yearsOptions = ["0-2", "3-5", "6-10", "10+"];
const COVERAGES = ["General liability", "Commercial auto", "Workers compensation", "Umbrella / excess", "Pollution liability", "Professional liability"];

// Pre-port field names that have no canonical twin: still posted under their own names (optional).
const LEGACY: LegacyQuestion[] = [
  { name: "coverage_types", label: "Coverage types (tick all that apply)", type: "checks", options: COVERAGES, defaultChecked: ["General liability"] },
  { name: "annualRevenue", label: "Annual revenue range", type: "select", options: revenues },
  { name: "yearsInBusiness", label: "Years in business", type: "select", options: yearsOptions },
  { name: "prior_year_employee_count", label: "Employees, last year", type: "number" },
  { name: "prior_year_employee_payroll", label: "Employee payroll, last year" },
  { name: "estimated_gross_sales", label: "Estimated gross sales, next 12 months" },
  { name: "estimated_subcontractor_expenses", label: "Estimated subcontractor expenses, next 12 months" },
  { name: "estimated_employee_count", label: "Estimated employees, next 12 months", type: "number" },
  { name: "estimated_employee_payroll", label: "Estimated employee payroll, next 12 months" },
  { name: "estimated_material_costs", label: "Estimated material costs, next 12 months" },
  { name: "percent_subcontractors_insured", label: "Percent of subcontractors insured", type: "number" },
  { name: "coverage_for_uninsured_subcontractors", label: "Need coverage for uninsured subcontractors?", type: "select", options: ["Yes", "No"] },
  { name: "class_code_1", label: "Class code 1" },
  { name: "class_code_2", label: "Class code 2" },
  { name: "class_code_3", label: "Class code 3" },
  { name: "class_code_4", label: "Class code 4" },
  { name: "class_code_5", label: "Class code 5" },
  { name: "residential_vs_commercial", label: "Residential vs commercial mix" },
  { name: "new_vs_existing_construction", label: "New vs existing construction mix" },
  { name: "largest_projects", label: "Largest projects", type: "textarea" },
];

// Pre-port names that mirror a canonical answer the shared form already asks: derived, never asked twice.
const deriveLegacy = (d: Record<string, string>): Record<string, string> => ({
  excavationType: d.tradeType ?? "",
  message: d.notes ?? "",
  street_address: d.address ?? "",
  business_description: d.businessDescription ?? "",
  year_business_started: d.yearBusinessStarted ?? "",
  prior_year_gross_sales: d.lastGrossSales ?? "",
  prior_year_subcontractor_expenses: d.lastSubcontractingCosts ?? "",
  subcontractors_have_insurance: d.subsCarryInsurance ?? "",
  prior_carrier_name: d.currentCarrier ?? "",
  prior_policy_expiration: d.currentPolicyExpiration ?? "",
});

export default function QuotePage() {
  const [submitted, setSubmitted] = useState(false);
  const receivedRef = useRef<HTMLDivElement | null>(null);

  // josh-sms 657 gap 2: the success panel replaces the tall form, so a visitor
  // still scrolled at the page footer saw no confirmation. Bring the panel into
  // view when it appears, as on the pilot (reduced-motion respected).
  useEffect(() => {
    if (!submitted) return;
    let behavior: ScrollBehavior = "smooth";
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) behavior = "auto";
    } catch { /* keep smooth */ }
    receivedRef.current?.scrollIntoView({ block: "center", behavior });
  }, [submitted]);

  return (
    <>
      <section className="bg-brand py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-sans text-4xl font-extrabold text-white sm:text-5xl">
            Get Your Free Excavation Insurance Quote
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/90">
            Tell us about your operation and we&apos;ll build a program around your real risk —
            usually in about 15 minutes.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {/* Form */}
          <div className="lg:col-span-2">
            {submitted ? (
              <div ref={receivedRef} style={{ scrollMarginTop: "96px" }} className="flex items-start gap-4 rounded-2xl border border-green-200 bg-green-50 p-8">
                <CheckCircle className="mt-1 h-8 w-8 flex-shrink-0 text-green-600" />
                <div>
                  <h2 className="font-sans text-2xl font-bold text-slate-900">Quote request received</h2>
                  <p className="mt-2 text-base text-slate-600">
                    Thanks. A specialist is reviewing your information and will reach out shortly with
                    your quote. For anything urgent, call{" "}
                    <a href="tel:8449675247" className="font-semibold text-brand">844-967-5247</a>.
                  </p>
                </div>
              </div>
            ) : (
              <QuoteForm
                formName="quote"
                tradeName="Excavation"
                endpoint={WEBHOOK_URL}
                format="json"
                netlifyFallback="/__forms.html"
                errorMessage="Something went wrong. Please call us at 844-967-5247 or try again."
                extraFields={{ form_name: "quote", source: "excavationcontractorinsurance.com" }}
                options={{ yn: true, feinRequired: false }}
                tradeTypeOptions={excavationTypes}
                defaults={{ coverageTypes: "General Liability" }}
                legacyQuestions={LEGACY}
                deriveLegacy={deriveLegacy}
                onSuccess={() => setSubmitted(true)}
                classes={{
                  input: "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand",
                  label: "block text-sm font-semibold text-slate-700",
                  legend: "block text-sm font-semibold text-slate-700",
                  heading: "font-sans text-xl font-bold text-slate-900",
                  button: "w-full rounded-md bg-brand px-6 py-4 text-base font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-50",
                }}
              />
            )}
          </div>

          {/* Info panel */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-[#f4f6f8] p-7">
                <h3 className="font-sans text-xl font-bold text-slate-900">Why Get a Quote?</h3>
                <ul className="mt-5 space-y-4">
                  {[
                    { icon: ShieldCheck, t: "Coverage That Actually Responds", d: "We close the XCU and pollution gaps generic agents miss." },
                    { icon: Clock, t: "15-Minute Turnaround", d: "Fast quotes so you can bid work without delay." },
                    { icon: FileCheck, t: "Fast Certificates", d: "COIs issued quickly so you never lose a job to paperwork." },
                  ].map((item) => (
                    <li key={item.t} className="flex gap-3">
                      <item.icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-brand" />
                      <div>
                        <div className="font-sans text-sm font-bold text-slate-900">{item.t}</div>
                        <div className="text-sm text-slate-600">{item.d}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-accent p-7 text-white">
                <h3 className="font-sans text-lg font-bold">Prefer to Talk?</h3>
                <p className="mt-2 text-sm text-white/90">
                  Call a specialist directly and get answers right now.
                </p>
                <a
                  href="tel:8449675247"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-base font-bold text-accent transition-colors hover:bg-slate-100"
                >
                  <Phone className="h-5 w-5" /> 844-967-5247
                </a>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7">
                <h3 className="font-sans text-lg font-bold text-slate-900">What to Expect</h3>
                <ol className="mt-4 space-y-3 text-sm text-slate-600">
                  <li>1. Submit your details above.</li>
                  <li>2. A specialist reviews your operation and exposures.</li>
                  <li>3. You receive a tailored quote, usually within 15 minutes.</li>
                  <li>4. We issue certificates fast so you can get to work.</li>
                </ol>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
