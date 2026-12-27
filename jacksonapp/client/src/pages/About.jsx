import { useSiteSettings } from "../context/SiteSettingsContext";

export default function About() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";

  return (
    <div className="page content-page">
      <h1>About {siteName}</h1>
      <p>
        {siteName} publishes UK49s draw results — Brunchtime, Lunchtime, Drivetime and Teatime —
        pulled automatically four times a day so you can check the latest numbers in one place
        without digging through the source site.
      </p>
      <p>
        We're an independent results tracker: we are not the lottery operator, we don't sell
        tickets, and we don't process payments. See our <a href="/how-to-play">How to Play</a>{" "}
        guide for the basics of the game, or our <a href="/terms">Terms</a> and{" "}
        <a href="/privacy-policy">Privacy Policy</a> for the legal details.
      </p>
      <p>
        Spotted a result that looks wrong, or have a question? Head over to the{" "}
        <a href="/contact">Contact</a> page.
      </p>
    </div>
  );
}
