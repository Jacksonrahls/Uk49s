import { useSiteSettings } from "../context/SiteSettingsContext";
import WhatsAppButton from "../components/WhatsAppButton";

export default function Contact() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";

  return (
    <div className="page content-page">
      <h1>Contact {siteName}</h1>
      <p>Have a question, a correction, or feedback about the results? Reach us here:</p>

      <ul className="contact-list">
        {settings?.contactEmail && (
          <li>
            Email:{" "}
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
          </li>
        )}
        {settings?.supportPhone && (
          <li>
            Phone: <a href={`tel:${settings.supportPhone}`}>{settings.supportPhone}</a>
          </li>
        )}
        {!settings?.contactEmail && !settings?.supportPhone && (
          <li>Contact details haven't been set up yet — check back soon.</li>
        )}
      </ul>

      {settings?.whatsappNumber && (
        <div className="whatsapp-section">
          <WhatsAppButton number={settings.whatsappNumber} message={settings.whatsappMessage} />
        </div>
      )}
    </div>
  );
}
