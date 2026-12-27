import { useSiteSettings } from "../context/SiteSettingsContext";

export default function CookiePolicy() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";

  return (
    <div className="page content-page">
      <h1>Cookie Policy</h1>
      <p><em>Last updated: {new Date().toLocaleDateString()}</em></p>

      <p>This Cookie Policy explains how {siteName} uses browser storage.</p>

      <h2>What we use</h2>
      <ul>
        <li>
          <strong>Local storage (not a tracking cookie):</strong> when you log into the admin
          area, a session token is kept in your browser's local storage so you stay signed in.
          It's only used to authenticate admin requests and is removed when you log out.
        </li>
      </ul>

      <h2>What we don't use</h2>
      <p>
        We don't use third-party advertising or analytics cookies to track visitors across other
        sites.
      </p>

      <h2>Managing storage</h2>
      <p>
        You can clear this site's local storage at any time through your browser's settings,
        which will simply sign the admin area out.
      </p>

      <h2>Contact</h2>
      <p>
        Questions? Visit the <a href="/contact">Contact page</a>
        {settings?.contactEmail && <> or email <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></>}.
      </p>
    </div>
  );
}
