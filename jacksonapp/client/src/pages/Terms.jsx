import { useSiteSettings } from "../context/SiteSettingsContext";

export default function Terms() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";

  return (
    <div className="page content-page">
      <h1>Terms &amp; Conditions</h1>
      <p><em>Last updated: {new Date().toLocaleDateString()}</em></p>

      <p>By using {siteName}, you agree to the following terms.</p>

      <h2>Informational use only</h2>
      <p>
        {siteName} is an independent results-tracking site. We are not the official UK 49s
        lottery operator, we do not sell tickets, take stakes, or process payouts. Results shown
        here are sourced from a third-party results feed and are provided "as is", for
        informational purposes only.
      </p>

      <h2>No guarantee of accuracy</h2>
      <p>
        While we fetch results from the source regularly, we cannot guarantee that
        numbers shown here are always complete, current, or error-free. Always verify results
        against your ticket or your operator's official channels before relying on them.
      </p>

      <h2>No liability</h2>
      <p>
        We are not liable for any loss arising from reliance on information published on this
        site, including incorrect or delayed results.
      </p>

      <h2>Responsible play</h2>
      <p>
        This site does not encourage gambling. If you choose to play any numbers game, do so
        legally, responsibly, and only through licensed operators in your jurisdiction. You must
        be 18 or older.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms from time to time; continued use of the site means you accept the current version.</p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? Visit the <a href="/contact">Contact page</a>
        {settings?.contactEmail && <> or email <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></>}.
      </p>
    </div>
  );
}
