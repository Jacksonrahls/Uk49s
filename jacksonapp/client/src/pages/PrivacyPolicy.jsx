import { useSiteSettings } from "../context/SiteSettingsContext";

export default function PrivacyPolicy() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";

  return (
    <div className="page content-page">
      <h1>Privacy Policy</h1>
      <p><em>Last updated: {new Date().toLocaleDateString()}</em></p>

      <p>
        This Privacy Policy explains how {siteName} ("we", "us") handles information when you
        visit this site.
      </p>

      <h2>Information we collect</h2>
      <p>
        We do not require an account or collect personal information to show you draw results.
        Standard web server logs (IP address, browser type, pages visited) may be recorded
        automatically by our hosting infrastructure for security and diagnostic purposes.
      </p>

      <h2>Cookies</h2>
      <p>
        We use minimal local browser storage to remember admin session state on this device. See
        our <a href="/cookie-policy">Cookie Policy</a> for details.
      </p>

      <h2>Third-party links</h2>
      <p>
        This site links out to third parties (e.g. WhatsApp, social media, the underlying results
        source). We are not responsible for the privacy practices of those third-party sites.
      </p>

      <h2>Data we do not collect</h2>
      <p>
        We do not collect payment information, and we do not sell or share personal data with
        advertisers.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Reach us via the{" "}
        <a href="/contact">Contact page</a>
        {settings?.contactEmail && <> or email <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></>}.
      </p>
    </div>
  );
}
