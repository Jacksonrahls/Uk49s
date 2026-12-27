import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { orderedDrawKeys } from "../drawMeta";
import ResultCard from "../components/ResultCard";
import WhatsAppButton from "../components/WhatsAppButton";
import WinningProofs from "../components/WinningProofs";
import Testimonials from "../components/Testimonials";

const STEPS = [
  {
    title: "Pick your numbers",
    body: "Choose your numbers before a draw closes, through whichever licensed operator you play with.",
  },
  {
    title: "Wait for the draw",
    body: "Six main balls (1–49) plus a bonus/booster ball are drawn — four times a day, every day.",
  },
  {
    title: "Check back here",
    body: "We pull fresh results after each draw closes, so you can check your numbers in one place.",
  },
];

export default function Home() {
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const settings = useSiteSettings();

  useEffect(() => {
    api.getResults().then(setResults).catch((e) => setError(e.message));
  }, []);

  const draws = results?.draws || {};
  const keys = orderedDrawKeys(draws);

  return (
    <div>
      <section className="hero">
        <div className="hero__glow hero__glow--1" />
        <div className="hero__glow hero__glow--2" />
        <div className="hero__inner">
          <h1>{settings?.siteName || "UK49s"} Results</h1>
          <p className="hero__tagline">
            {settings?.tagline || "Brunchtime, Lunchtime, Drivetime & Teatime — updated 4 times a day."}
          </p>

          <div className="hero__cta">
            <Link className="hero__button" to="/how-to-play">
              How to Play
            </Link>
            {settings?.whatsappNumber && (
              <WhatsAppButton number={settings.whatsappNumber} message={settings.whatsappMessage} />
            )}
          </div>
        </div>
      </section>

      <div className="page">
        <div className="section-heading">
          <h2>Latest Results</h2>
          {results?.updatedAt && (
            <p className="page__updated">
              Last updated: {new Date(results.updatedAt).toLocaleString()}
              {results.source === "manual" && " (manually set)"}
            </p>
          )}
        </div>

        {error && <p className="error">{error}</p>}

        <div className="results-grid">
          {keys.length === 0 && !error && <p>Loading results…</p>}
          {keys.map((key) => (
            <ResultCard key={key} drawKey={key} draw={draws[key]} />
          ))}
        </div>

        <p className="steps__more">
          <Link to="/results">View full results →</Link>
        </p>

        <section className="fixed-numbers-card">
          <div className="fixed-numbers-card__icon">🔒</div>
          <div className="fixed-numbers-card__body">
            <h2>Fixed Numbers</h2>
            <p>Have a passcode? Unlock this period's fixed numbers.</p>
          </div>
          <Link className="fixed-numbers-card__button" to="/fixed-numbers">
            Unlock Fixed Numbers
          </Link>
        </section>

        <WinningProofs />

        <Testimonials />

        <section className="steps">
          <div className="section-heading">
            <h2>How it works</h2>
          </div>
          <div className="steps__grid">
            {STEPS.map((step, i) => (
              <div className="step-card" key={step.title}>
                <span className="step-card__number">{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
          <p className="steps__more">
            Want the full breakdown? Read the <Link to="/how-to-play">How to Play guide</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
