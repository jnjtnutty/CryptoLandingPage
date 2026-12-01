"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { validEmail, messages } from "../lib/waitlist";
const Signup = createContext(null);
export function track(event, source, extra = {}) {
  (window.dataLayer ||= []).push({ event, source, ...extra });
}
export const session = {
  get(k) {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      if (v) sessionStorage.setItem(k, v);
      else sessionStorage.removeItem(k);
    } catch {}
  },
};
const success = (s) => s === "subscribed" || s === "pending";
export function SignupProvider({ initial, children }) {
  const [state, setState] = useState(initial);
  const busy = useRef(false);
  useEffect(() => {
    const saved = session.get("velaSignup");
    if (success(saved)) setState(saved);
  }, []);
  return (
    <Signup.Provider
      value={{
        state,
        finish: (s) => {
          session.set("velaSignup", s);
          setState(s);
        },
        busy,
      }}
    >
      {children}
    </Signup.Provider>
  );
}
export function HeaderLink() {
  const { state } = useContext(Signup);
  const [visible, show] = useState(null);
  useEffect(() => {
    if (success(state)) {
      show(false);
      return;
    }
    const media = matchMedia("(min-width:768px)");
    let observer;
    function observe() {
      observer?.disconnect();
      const seen = new Map();
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) seen.set(e.target, e.isIntersecting);
          if (seen.size < 2) return;
          const reveal = ![...seen.values()].some(Boolean);
          show(reveal);
          if (reveal && !session.get("velaLinkShown")) {
            session.set("velaLinkShown", "1");
            track("header_link_show", "header");
          }
        },
        { rootMargin: media.matches ? "-72px 0px 0px" : "-56px 0px 0px" },
      );
      document
        .querySelectorAll(".waitlist")
        .forEach((el) => observer.observe(el));
    }
    observe();
    media.addEventListener("change", observe);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", observe);
    };
  }, [state]);
  return (
    <a
      className="shortcut"
      data-visible={visible}
      href="#waitlist-closing"
      aria-hidden={visible === false || undefined}
      tabIndex={visible === false ? -1 : undefined}
      onClick={(e) => {
        e.preventDefault();
        session.set("waitlistSource", "header");
        track("header_link_click", "header");
        document
          .querySelector("#waitlist-closing")
          .scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
              ? "instant"
              : "smooth",
            block: "center",
          });
        document
          .querySelector("#email-closing")
          ?.focus({ preventScroll: true });
      }}
    >
      Join the waitlist
    </a>
  );
}
export function Waitlist({ source, privacy }) {
  const { state, finish, busy } = useContext(Signup);
  const [error, setError] = useState(""),
    [sending, setSending] = useState(false);
  const errorType =
    error || (state === "failed" || state === "invalid" ? state : "");
  async function submit(e) {
    e.preventDefault();
    if (busy.current) return;
    const form = e.currentTarget,
      field = form.elements.email;
    const origin =
      source === "closing" && session.get("waitlistSource") === "header"
        ? "header"
        : source;
    track("waitlist_submit", origin);
    function reject(type) {
      setError(type);
      track("waitlist_error", origin, { type });
      if (type === "invalid") field.focus();
    }
    if (!validEmail(field.value)) {
      reject("invalid");
      return;
    }
    busy.current = true;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: field.value.trim(),
          company: form.elements.company.value,
          source: origin,
        }),
      });
      if (res.status !== 200) {
        reject(res.status === 400 ? "invalid" : "failed");
        return;
      }
      const data = await res.json();
      if (!data.ok || !success(data.state)) {
        reject("failed");
        return;
      }
      finish(data.state);
      if (data.state === "subscribed") track("waitlist_success", origin);
    } catch {
      reject("failed");
    } finally {
      session.set("waitlistSource", null);
      busy.current = false;
      setSending(false);
    }
  }
  return (
    <div className="waitlist" id={"waitlist-" + source}>
      <div aria-live="polite">
        {success(state) && <p className="success">✓　{messages[state]}</p>}
      </div>
      {!success(state) && (
        <form action="/api/waitlist" method="post" onSubmit={submit} noValidate>
          <label htmlFor={"email-" + source}>Email address</label>
          <input type="hidden" name="source" value={source} />
          <input name="company" hidden tabIndex={-1} autoComplete="off" />
          <div className="fields">
            <input
              name="email"
              id={"email-" + source}
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              placeholder="maya@example.com"
              aria-invalid={errorType === "invalid" || undefined}
              aria-describedby={"help-" + source + " error-" + source}
              onChange={(e) => {
                if (error)
                  setError(validEmail(e.target.value) ? "" : "invalid");
              }}
            />
            <button disabled={sending}>
              {sending ? "Joining…" : "Join the waitlist"}
            </button>
          </div>
          <div id={"error-" + source} role="alert">
            {messages[errorType]}
          </div>
          <p id={"help-" + source}>
            Join for early access. We'll email you when your beta spot is ready.
          </p>
          <div className="consent">
            {privacy && (
              <>
                By joining you agree to our <a href={privacy}>Privacy Policy</a>
                .
              </>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
