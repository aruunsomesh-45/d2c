"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";

export interface QuestionConfig {
  id: string;
  type: "single_choice" | "email";
  label: string;
  helperText?: string;
  options?: string[];
  required: boolean;
  placeholder?: string;
  validation?: (value: any) => string | null;
}

// Telemetry helper
function trackEvent(eventName: string, data?: Record<string, unknown>) {
  if (typeof window !== "undefined") {
    const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: eventName, ...data });
    }
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof gtag === "function") {
      gtag("event", eventName, data);
    }
    if (process.env.NODE_ENV !== "production") {
      console.log(`[Analytics Event: ${eventName}]`, data ?? "");
    }
  }
}

/**
 * 3 Streamlined Qualification Questions (Single Tap Auto-Advance + Email Alone)
 */
export const QUESTIONS_CONFIG: QuestionConfig[] = [
  {
    id: "mirror_type",
    type: "single_choice",
    label: "What kind of mirror are you dreaming of?",
    helperText: "Tap an option to proceed.",
    options: [
      "Custom Mirror (Bespoke Size, Shape & Rim)",
      "Convex Selfie Lens",
      "Pop-Culture Silhouette",
      "Cafe / Commercial Feature Wall",
      "Order Inquiry / Support",
    ],
    required: true,
    validation: (val) => (!val ? "Please choose one option to continue." : null),
  },
  {
    id: "placement",
    type: "single_choice",
    label: "Where will your mirror be installed?",
    helperText: "Tap your space to proceed.",
    options: [
      "Home Bedroom / Vanity",
      "Living Room / Entryway",
      "Cafe / Bar / Studio",
      "Event / Wedding Installation",
      "Boutique Retail Wall",
    ],
    required: true,
    validation: (val) => (!val ? "Please select where the mirror will live." : null),
  },
  {
    id: "email",
    type: "email",
    label: "Where should we email your quote?",
    helperText: "We'll send digital specs, dimensions, and custom pricing directly to your inbox within 24 hours.",
    placeholder: "yourname@domain.com",
    required: true,
    validation: (val) => {
      if (!val || typeof val !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
        return "Please enter a valid email address.";
      }
      return null;
    },
  },
];

export function OneQuestionFlow() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({
    mirror_type: "",
    placement: "",
    email: "",
  });

  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const hasTrackedStartRef = useRef(false);

  const totalSteps = QUESTIONS_CONFIG.length;
  const question = QUESTIONS_CONFIG[currentStep];

  useEffect(() => {
    if (!hasTrackedStartRef.current) {
      trackEvent("contact_start");
      hasTrackedStartRef.current = true;
    }
  }, []);

  // On first render this section is far down the homepage. Focusing it on load would scroll the page down,
  // so focus moves only after the visitor answers a question.
  const isFirstStepRef = useRef(true);
  useEffect(() => {
    setValidationError(null);
    if (isFirstStepRef.current) {
      isFirstStepRef.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });

    if (question.type === "email") {
      setTimeout(() => emailInputRef.current?.focus(), 150);
    }
  }, [currentStep, question.type]);

  // Single choice tap: selects option and auto-advances to the next step
  const handleSingleChoiceSelect = (option: string) => {
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
    setValidationError(null);

    // Brief tactile transition before advancing
    setTimeout(() => {
      trackEvent(`contact_step_${currentStep + 1}_complete`, {
        step: currentStep + 1,
        question_id: question.id,
        answer: option,
      });
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
    }, 200);
  };

  // Submit email and complete lead submission
  const handleSubmitEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    const emailVal = answers.email;
    if (question.validation) {
      const error = question.validation(emailVal);
      if (error) {
        setValidationError(error);
        return;
      }
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const compiledMessage = [
      `[Quick 3-Step Custom Mirror Lead]`,
      `• Mirror Style: ${answers.mirror_type || "N/A"}`,
      `• Installation Space: ${answers.placement || "N/A"}`,
      `• Customer Email: ${emailVal.trim()}`,
    ].join("\n");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: emailVal.split("@")[0] || "Custom Mirror Client",
          email: emailVal.trim(),
          subject: `Custom Inquiry: ${answers.mirror_type || "Mirror Concept"}`,
          source: "custom-quote",
          message: compiledMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit inquiry. Please try again.");
      }

      trackEvent("contact_submitted", {
        mirror_type: answers.mirror_type,
        placement: answers.placement,
        email: emailVal,
      });

      setIsSuccess(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Back button
  const handleBack = () => {
    setValidationError(null);
    setSubmitError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  // Reset form
  const handleReset = () => {
    setCurrentStep(0);
    setAnswers({
      mirror_type: "",
      placement: "",
      email: "",
    });
    setValidationError(null);
    setSubmitError(null);
    setIsSuccess(false);
  };

  // SUCCESS SCREEN
  if (isSuccess) {
    return (
      <div className="bg-[#F5F3E9] border border-[#C9C4B5] rounded-3xl p-8 sm:p-12 shadow-sm max-w-[480px] w-full mx-auto text-center text-[#1B1717] animate-in fade-in zoom-in-95 duration-300">
        <div className="w-14 h-14 rounded-2xl bg-[#810100]/10 border border-[#810100]/30 text-[#810100] flex items-center justify-center mx-auto mb-6 shadow-xs">
          <CheckCircle2 className="w-7 h-7 text-[#810100]" />
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1B1717] tracking-tight mb-3">
          Quote Request Sent
        </h3>

        <p className="font-sans text-xs sm:text-sm text-[#5D5552] leading-relaxed mb-6">
          We&apos;ve received your request for a <strong className="text-[#1B1717]">{answers.mirror_type}</strong>. 
          Our design studio concierge will email your dimensions, materials &amp; custom quote to{" "}
          <strong className="text-[#810100] underline">{answers.email}</strong> within 24 hours.
        </p>

        <div className="pt-2 border-t border-[#C9C4B5] flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#C9C4B5] text-xs font-sans font-medium text-[#1B1717] hover:bg-[#EDEBDD] transition-all cursor-pointer"
          >
            Submit Another Request
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#810100] hover:bg-[#630000] text-xs font-sans font-semibold text-[#EDEBDD] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <span>Back to Storefront</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // ACTIVE 3-STEP CARD
  return (
    <div className="w-full max-w-[480px] mx-auto">
      {/* Label above card */}
      <div className="text-center mb-2.5">
        <span className="text-[11px] font-sans uppercase tracking-widest text-[#810100] font-semibold">
          One question at a time
        </span>
      </div>

      {/* Main Card */}
      <div className="bg-[#F5F3E9] border border-[#C9C4B5] rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between min-h-[360px] sm:min-h-[400px]">
        <div>
          {/* Step indicator with 3 dots */}
          <div className="flex items-center justify-between pb-4 border-b border-[#C9C4B5] mb-6">
            <span className="text-xs font-sans font-medium uppercase tracking-wider text-[#5D5552]">
              Step {currentStep + 1} of {totalSteps}
            </span>

            {/* Step indicator bar */}
            <div className="flex items-center gap-1.5 w-24" aria-hidden="true">
              {QUESTIONS_CONFIG.map((_, idx) => {
                const isDone = idx < currentStep;
                const isCurrent = idx === currentStep;

                return (
                  <span
                    key={idx}
                    className={`h-1 flex-1 transition-all duration-300 rounded-xs ${
                      isCurrent || isDone
                        ? "bg-[#810100]"
                        : "bg-[#C9C4B5]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-6 sm:mb-8">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-xl sm:text-2xl font-serif font-semibold text-[#1B1717] tracking-tight leading-snug focus:outline-none"
            >
              {question.label}
            </h2>
            {question.helperText && (
              <p className="mt-2 text-xs sm:text-sm text-[#5D5552] font-sans leading-relaxed">
                {question.helperText}
              </p>
            )}
          </div>

          {/* Answer Area */}
          <div className="space-y-4">
            {/* Step 1 & 2: Single Choice Option Cards */}
            {question.type === "single_choice" && question.options && (
              <div className="flex flex-col gap-2 sm:gap-2.5">
                {question.options.map((opt) => {
                  const isSelected = answers[question.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSingleChoiceSelect(opt)}
                      className={`w-full px-4 py-3 rounded-xl text-xs sm:text-sm font-sans transition-all duration-150 cursor-pointer select-none text-left flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100] ${
                        isSelected
                          ? "bg-[#810100] text-[#EDEBDD] font-semibold border border-[#810100] shadow-sm"
                          : "bg-[#EDEBDD] hover:bg-[#EDEBDD]/80 text-[#1B1717] border border-[#C9C4B5]"
                      }`}
                    >
                      <span>{opt}</span>
                      <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? "text-[#EDEBDD] translate-x-0.5" : "text-[#5D5552]"}`} />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Step 3: Email Alone Input */}
            {question.type === "email" && (
              <form onSubmit={handleSubmitEmail} className="space-y-4">
                <div>
                  <input
                    ref={emailInputRef}
                    type="email"
                    required
                    value={answers.email || ""}
                    onChange={(e) => {
                      setAnswers((prev) => ({ ...prev, email: e.target.value }));
                      if (validationError) setValidationError(null);
                    }}
                    placeholder={question.placeholder}
                    className="w-full bg-[#EDEBDD] border border-[#C9C4B5] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1B1717] placeholder-[#5D5552] focus:outline-none focus:border-[#810100] focus:ring-1 focus:ring-[#810100] font-sans text-center transition-all"
                  />
                  <div className="text-[11px] text-[#5D5552] mt-1.5 text-center font-sans">
                    Press <kbd className="font-mono bg-[#EDEBDD] border border-[#C9C4B5] px-1.5 py-0.5 rounded text-[10px] text-[#1B1717]">Enter ↵</kbd> or tap below to receive your quote
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] font-sans text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2 border border-[#810100] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#810100]"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending Request...</span>
                    </>
                  ) : (
                    <>
                      <span>Get My Mirror Quote</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-[#5D5552] text-center leading-relaxed font-sans">
                  By submitting, you agree to receive studio responses under our{" "}
                  <Link href="/pages/privacy-policy" className="underline text-[#1B1717] hover:text-[#810100]">
                    Privacy Policy
                  </Link>
                  . No spam, ever.
                </p>
              </form>
            )}

            {/* Validation error */}
            {validationError && (
              <div className="p-2.5 rounded-lg bg-red-100 border border-red-300 text-[#810100] text-xs flex items-center justify-center gap-2 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#810100]" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Submit error */}
            {submitError && (
              <div className="p-3 rounded-lg bg-red-100 border border-red-300 text-[#810100] text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#810100]" />
                  <span>{submitError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmitEmail()}
                  className="underline font-semibold hover:text-[#630000] shrink-0 cursor-pointer text-[#810100]"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Back Link from step 2 onward */}
        <div className="pt-6 border-t border-[#C9C4B5] mt-6 min-h-[32px] flex items-center justify-center">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 text-xs font-sans text-[#5D5552] hover:text-[#1B1717] transition-colors cursor-pointer select-none"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to previous question</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
