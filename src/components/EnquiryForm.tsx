"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
} from "lucide-react";
import { celebrationPages } from "@/lib/celebration-pages";
import { enquiryContext } from "@/lib/enquiry-context";
import { businessContact, getAreaBySlug, serviceAreas } from "@/lib/seo";
import { servicesPaused, showOpeningSoon } from "@/lib/launch-status";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export function EnquiryForm() {
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params.toString();
  const context = useMemo(
    () => enquiryContext(pathname, new URLSearchParams(search)),
    [pathname, search],
  );
  const [serviceId, setServiceId] = useState(context.serviceId);
  const [areaName, setAreaName] = useState(context.areaName);
  const [subject, setSubject] = useState(context.subject);
  const [optionName, setOptionName] = useState(context.optionName);
  const [expanded, setExpanded] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [focusRequest, setFocusRequest] = useState(0);
  const firstField = useRef<HTMLInputElement>(null);
  const submitting = useRef(false);
  const submission = useRef<{ fingerprint: string; id: string } | null>(null);
  const [reference, setReference] = useState("");
  const confirmation = useRef<HTMLDivElement>(null);
  const selectedService = celebrationPages.find((item) => item.id === serviceId);
  const enquirySubject =
    subject ||
    `Enquiry: ${selectedService?.name ?? "Celebration planning"}${areaName ? ` in ${areaName}` : ""}`;
  const whatsappHref =
    businessContact.whatsappHref +
    "?text=" +
    encodeURIComponent(
      `Hi Zapiboo, I would like to enquire about ${optionName || selectedService?.name || "a celebration"}${areaName ? ` in ${areaName}` : " in Bangalore"}.`,
    );

  useEffect(() => {
    setServiceId(context.serviceId);
    setAreaName(context.areaName);
    setSubject(context.subject);
    setOptionName(context.optionName);
    setSuccess(false);
    setError("");
  }, [context]);

  useEffect(() => {
    const open = (event: Event) => {
      const values = (event as CustomEvent<Record<string, string>>).detail ?? {};
      if (values.service) {
        setServiceId(values.service);
        setOptionName(values.subject?.replace(/ enquiry$/i, "") ?? "");
      }
      if (values.area) setAreaName(getAreaBySlug(values.area)?.name ?? "");
      if (values.subject) setSubject(values.subject.slice(0, 200));
      else if (values.service) setSubject("");
      setSuccess(false);
      setError("");
      setFocusRequest((value) => value + 1);
    };
    window.addEventListener("zapiboo:enquiry", open);
    if (window.location.hash === "#enquiry") setFocusRequest((value) => value + 1);
    return () => window.removeEventListener("zapiboo:enquiry", open);
  }, []);

  useEffect(() => {
    if (!focusRequest) return;
    const frame = requestAnimationFrame(() => {
      firstField.current?.focus({ preventScroll: true });
      firstField.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusRequest]);

  useEffect(() => {
    if (success) confirmation.current?.focus({ preventScroll: true });
  }, [success]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    if (servicesPaused) {
      showOpeningSoon();
      return;
    }
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const date = String(data.get("date") ?? "");
    const budget = String(data.get("budget") ?? "");
    if (String(data.get("website") ?? "").trim()) {
      setSuccess(true);
      return;
    }
    if (name.length < 2) {
      setError("Please enter your name so we know who to contact.");
      firstField.current?.focus();
      return;
    }
    if (
      !/^[+\d\s()-]+$/.test(phone) ||
      phone.replace(/\D/g, "").length < 10 ||
      phone.replace(/\D/g, "").length > 15
    ) {
      setError(
        "Please enter a valid WhatsApp number, including the country code if outside India.",
      );
      (event.currentTarget.elements.namedItem("phone") as HTMLInputElement)?.focus();
      return;
    }
    if (!selectedService) {
      setError("Please choose the celebration you are planning.");
      return;
    }
    setError("");
    submitting.current = true;
    setSending(true);
    try {
      const payload = {
        name,
        phone,
        email,
        serviceId,
        areaName,
        optionName,
        subject: enquirySubject.slice(0, 200),
        date,
        budget,
        message,
        website: "",
        sourcePath: pathname,
      };
      const fingerprint = JSON.stringify(payload);
      if (submission.current?.fingerprint !== fingerprint)
        submission.current = { fingerprint, id: crypto.randomUUID() };
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, requestId: submission.current.id }),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setError(
          response.status === 400 && typeof result.error === "string"
            ? result.error
            : "We couldn’t send your enquiry. Your details are still here—please try again, or chat with us on WhatsApp.",
        );
        return;
      }
      setReference(result.reference || "");
      setSuccess(true);
    } catch {
      setError(
        "We couldn’t send your enquiry. Your details are still here—please try again, or chat with us on WhatsApp.",
      );
    } finally {
      submitting.current = false;
      setSending(false);
    }
  };

  return (
    <section id="enquiry" className="celebration-enquiry" aria-labelledby="enquiry-heading">
      <div className="home-shell enquiry-layout">
        <div className="enquiry-intro">
          <span className="home-eyebrow">
            <Sparkles size={14} /> LET’S MAKE IT PERSONAL
          </span>
          <h2 id="enquiry-heading">
            Your next <br />
            beautiful <span>moment.</span>
          </h2>
          <p>
            {optionName
              ? `Thinking about ${optionName.toLowerCase()}?`
              : selectedService
                ? `Planning ${selectedService.name.toLowerCase()}?`
                : "A birthday, a surprise, or a milestone?"}{" "}
            Share a few details. We&apos;ll help you explore the possibilities.
          </p>
          <ol className="enquiry-promises">
            {[
              "Tell us what you’re celebrating",
              "Discuss ideas, pricing and availability",
              "Choose a plan that feels right for you",
            ].map((text, index) => (
              <li key={text}>
                <span>0{index + 1}</span>
                {text}
              </li>
            ))}
          </ol>
          <div className="enquiry-help">
            <Image
              src="/services/celebrations/gifts-surprises.webp"
              alt=""
              width={100}
              height={75}
              sizes="100px"
              quality={60}
            />
            <div>
              <strong>Prefer a conversation?</strong>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" monochrome /> Chat on WhatsApp{" "}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
        <div className="enquiry-card">
          {success ? (
            <div className="enquiry-success" role="status" tabIndex={-1} ref={confirmation}>
              <span className="enquiry-success-icon">
                <CheckCircle2 size={34} />
              </span>
              <span className="home-eyebrow">ENQUIRY RECEIVED</span>
              {reference && (
                <p className="enquiry-reference">
                  Your reference: <strong>{reference}</strong>
                </p>
              )}
              <h3>
                You&apos;re one step closer
                <br />
                to something special.
              </h3>
              <p>
                Thanks for sharing your plans. Our team will contact you to discuss the details.
                Your booking is confirmed only after you agree the quote and arrangements.
              </p>
              <button
                type="button"
                className="enquiry-submit"
                onClick={() => {
                  setSuccess(false);
                  submission.current = null;
                  setReference("");
                  setFocusRequest((value) => value + 1);
                }}
              >
                Plan another celebration <ArrowUpRight size={18} />
              </button>
            </div>
          ) : (
            <form
              onSubmit={submit}
              aria-label="Celebration enquiry"
              aria-busy={sending}
              onInvalidCapture={(event) => {
                const field = event.target as HTMLInputElement;
                if (!expanded && field.closest("#enquiry-extra")) {
                  event.preventDefault();
                  setExpanded(true);
                  requestAnimationFrame(() => {
                    field.focus();
                    field.reportValidity();
                  });
                }
              }}
            >
              <div className="enquiry-card-heading">
                <span className="enquiry-mini-icon">
                  <Sparkles size={21} />
                </span>
                <div>
                  <h3>Let&apos;s make it yours.</h3>
                  <p>Start with the essentials. The rest can come later.</p>
                </div>
              </div>
              {(optionName || areaName) && (
                <div className="enquiry-context" aria-label="Your selected details">
                  {optionName && (
                    <span>
                      <Check size={13} />
                      {optionName}
                    </span>
                  )}
                  {areaName && (
                    <span>
                      <MapPin size={13} />
                      {areaName}
                    </span>
                  )}
                </div>
              )}
              <input type="hidden" name="subject" value={enquirySubject} />
              <div className="enquiry-honeypot" aria-hidden="true">
                <label htmlFor="enquiry-website">Leave this empty</label>
                <input id="enquiry-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="enquiry-fields">
                <div className="enquiry-field">
                  <label htmlFor="enquiry-name">
                    Your name <span>*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    ref={firstField}
                    autoComplete="name"
                    placeholder="What should we call you?"
                    required
                    minLength={2}
                    maxLength={120}
                    disabled={sending}
                  />
                </div>
                <div className="enquiry-field">
                  <label htmlFor="enquiry-phone">
                    WhatsApp number <span>*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="e.g. +91 98765 43210"
                    required
                    maxLength={25}
                    disabled={sending}
                  />
                </div>
                <div className="enquiry-field">
                  <label htmlFor="enquiry-service">
                    What are you celebrating? <span>*</span>
                  </label>
                  <div className="enquiry-select">
                    <select
                      id="enquiry-service"
                      name="service"
                      value={serviceId}
                      onChange={(event) => {
                        setServiceId(event.target.value);
                        setSubject("");
                        setOptionName("");
                      }}
                      required
                      disabled={sending}
                    >
                      <option value="" disabled>
                        Choose your celebration
                      </option>
                      {celebrationPages.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} aria-hidden="true" />
                  </div>
                </div>
                <div className="enquiry-field">
                  <label htmlFor="enquiry-area">
                    Bangalore neighbourhood <small>optional</small>
                  </label>
                  <input
                    id="enquiry-area"
                    name="area"
                    list="enquiry-areas"
                    value={areaName}
                    onChange={(event) => setAreaName(event.target.value)}
                    autoComplete="address-level3"
                    placeholder="e.g. Indiranagar"
                    maxLength={120}
                    disabled={sending}
                  />
                  <datalist id="enquiry-areas">
                    {serviceAreas.map((area) => (
                      <option key={area.slug} value={area.name} />
                    ))}
                  </datalist>
                </div>
              </div>
              <button
                className="enquiry-expand"
                type="button"
                aria-expanded={expanded}
                aria-controls="enquiry-extra"
                onClick={() => setExpanded((value) => !value)}
                disabled={sending}
              >
                <Plus size={16} className={expanded ? "enquiry-rotated" : ""} />
                {expanded ? "Hide extra details" : "Add more details"}
                <span>Date, budget & your ideas</span>
              </button>
              <div id="enquiry-extra" hidden={!expanded}>
                <div className="enquiry-fields enquiry-extra-fields">
                  <div className="enquiry-field">
                    <label htmlFor="enquiry-date">
                      Event date <small>optional</small>
                    </label>
                    <input id="enquiry-date" name="date" type="date" disabled={sending} />
                  </div>
                  <div className="enquiry-field">
                    <label htmlFor="enquiry-budget">
                      Your budget <small>optional</small>
                    </label>
                    <div className="enquiry-select">
                      <select id="enquiry-budget" name="budget" defaultValue="" disabled={sending}>
                        <option value="">Not decided yet</option>
                        {[
                          "Under ₹5,000",
                          "₹5,000 – ₹10,000",
                          "₹10,000 – ₹25,000",
                          "₹25,000 – ₹50,000",
                          "₹50,000+",
                        ].map((budget) => (
                          <option key={budget}>{budget}</option>
                        ))}
                      </select>
                      <ChevronDown size={16} />
                    </div>
                  </div>
                  <div className="enquiry-field enquiry-full">
                    <label htmlFor="enquiry-email">
                      Email address <small>optional</small>
                    </label>
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      maxLength={254}
                      disabled={sending}
                    />
                  </div>
                  <div className="enquiry-field enquiry-full">
                    <label htmlFor="enquiry-message">
                      Anything special in mind? <small>optional</small>
                    </label>
                    <textarea
                      id="enquiry-message"
                      name="message"
                      rows={3}
                      maxLength={2000}
                      placeholder="A favourite theme, venue, surprise or special request…"
                      disabled={sending}
                    />
                  </div>
                </div>
              </div>
              {error && (
                <p className="enquiry-error" role="alert">
                  {error}
                  {error.includes("couldn’t send") && (
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="size-4" monochrome /> Continue on WhatsApp{" "}
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </p>
              )}
              <button type="submit" className="enquiry-submit" disabled={sending}>
                {sending ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Sending your enquiry…
                  </>
                ) : (
                  <>
                    Send my enquiry <ArrowUpRight size={19} />
                  </>
                )}
              </button>
              <p className="enquiry-consent">
                An enquiry starts a conversation, not a booking. By submitting, you agree to be
                contacted about your plans. <Link href="/privacy">Privacy policy</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
