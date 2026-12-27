import { createRoot } from "react-dom/client";
import { CityBackdrop } from "../src";

/**
 * Demo hero. The real Finium Personal landing page was not available to inspect, so the nav, headline,
 * subheading and waitlist form below are PLACEHOLDERS standing in for the approved markup: keep yours,
 * and swap only the backdrop element (see README → Integration).
 */
const Hero = () => (
  <section className="hero">
    <CityBackdrop staticSrc="./static/city-backdrop.svg" />
    <div className="hero__veil" aria-hidden="true" />
    <nav className="nav">
      <a className="nav__brand" href="#">Finium</a>
      <div className="nav__links"><a href="#">How it works</a><a href="#">Security</a><a href="#">About</a></div>
      <a className="nav__cta" href="#waitlist">Join the waitlist</a>
    </nav>
    <div className="hero__copy">
      <p className="hero__kicker">Finium Personal</p>
      <h1>Your everyday money, quietly organized.</h1>
      <p className="hero__sub">Placeholder subheading — replace with the approved landing-page copy.</p>
      <form id="waitlist" className="waitlist" onSubmit={(e) => e.preventDefault()}>
        <input type="email" placeholder="you@example.com" aria-label="Email address" />
        <button type="submit">Join the waitlist</button>
      </form>
    </div>
  </section>
);
createRoot(document.getElementById("root")!).render(<Hero />);
