import { Phone } from "./phone";
import { SignupProvider, Waitlist, HeaderLink } from "./signup";
import { Enhance } from "./motion";
const steps = [
  [
    "See it",
    "See everything in one place.",
    "Your balance and today's change sit up top, with Send and Receive one tap away. You know where you stand before you move anything.",
  ],
  [
    "Check it",
    "Check before you send.",
    "Amount, recipient, network and fee are on one screen. Crypto transfers can’t be undone, so a final look prevents costly mistakes.",
  ],
  [
    "Know it went through",
    "Know it went through.",
    "The same transfer is confirmed with its amount and recipient, and it appears in your activity. You can see exactly what happened.",
  ],
];
export function Shield() {
  return (
    <svg
      className="shield"
      viewBox="0 0 360 680"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        pathLength="1"
        d="M180 12H312Q348 12 348 48V413C348 536 280 615 180 667C80 615 12 536 12 413V48Q12 12 48 12Z"
      />
    </svg>
  );
}
export default async function Home({ searchParams }) {
  const state = (await searchParams).waitlist;
  const privacy = process.env.PRIVACY_URL;
  return (
    <SignupProvider initial={state}>
      <a className="skip" href="#waitlist-hero">
        Skip to waitlist
      </a>
      <header>
        <div className="wrap nav">
          <span className="brand" aria-label="Vela">
            <svg viewBox="8 12 48 44" aria-hidden="true">
              <path pathLength="1" d="M14 17 L31 47 L50 17" />
            </svg>
            ela
          </span>
          <HeaderLink />
        </div>
      </header>
      <main>
        <section className="hero wrap">
          <div className="copy">
            <h1>
              Your crypto,
              <br />
              <em>clear at a glance.</em>
            </h1>
            <p>
              Vela is a simple wallet to see your balance, send and receive in a
              few taps, and follow every transfer. Built for people who want
              crypto without the clutter.
            </p>
            <Waitlist source="hero" privacy={privacy} />
          </div>
          <div className="stage">
            <div className="grid" />
            <div className="halo" />
            <Shield />
            <Phone priority />
          </div>
        </section>
        <section className="tour wrap" aria-label="Product tour">
          <div className="chapters">
            {steps.map(([label, title, body], i) => (
              <article id={"step-" + (i + 1)} key={title}>
                <div className="caption">
                  <small>
                    0{i + 1} / 03　·　{label}
                  </small>
                  <h2>{title}</h2>
                  <p>{body}</p>
                </div>
                <Phone step={i} />
                {i === 1 && <i className="connector" />}
              </article>
            ))}
          </div>
          <div className="pinned">
            <div className="device">
              <Phone pinned />
              <nav className="rail" aria-label="Tour steps">
                <b />
                <i className="dot" />
                {steps.map(([label], i) => (
                  <a
                    key={label}
                    href={"#step-" + (i + 1)}
                    aria-label={"Step " + (i + 1) + ": " + label}
                  />
                ))}
              </nav>
            </div>
          </div>
        </section>
        <section className="closing">
          <div className="grid" />
          <Shield />
          <div className="closing-content">
            <img
              src="/images/brand-monogram.svg"
              width="48"
              height="48"
              alt=""
              className="monogram"
            />
            <h2>Be first in when Vela opens.</h2>
            <Waitlist source="closing" privacy={privacy} />
          </div>
        </section>
      </main>
      <footer className="wrap">
        <b>Vela</b>
        <span>
          {privacy && <a href={privacy}>Privacy</a>}
          {process.env.CONTACT_EMAIL && (
            <a href={"mailto:" + process.env.CONTACT_EMAIL}>Contact</a>
          )}
          © 2026 Vela
        </span>
      </footer>
      <Enhance />
    </SignupProvider>
  );
}
