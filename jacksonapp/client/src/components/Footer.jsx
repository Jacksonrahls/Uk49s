import { Link } from "react-router-dom";
import { useSiteSettings } from "../context/SiteSettingsContext";

const SOCIAL_LABELS = {
  facebook: "Facebook",
  twitter: "Twitter / X",
  instagram: "Instagram",
  telegram: "Telegram",
};

export default function Footer() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";
  const social = settings?.social || {};
  const socialLinks = Object.entries(social).filter(([, url]) => url);

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__col">
          <h3>{siteName}</h3>
          <p>{settings?.tagline}</p>
          {socialLinks.length > 0 && (
            <div className="site-footer__social">
              {socialLinks.map(([key, url]) => (
                <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                  {SOCIAL_LABELS[key] || key}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="site-footer__col">
          <h4>Quick Links</h4>
          <Link to="/how-to-play">How to Play</Link>
          <Link to="/about">About</Link>
          <Link to="/testimonials">Testimonials</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="site-footer__col">
          <h4>Legal</h4>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/cookie-policy">Cookie Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
        </div>

        {(settings?.contactEmail || settings?.supportPhone) && (
          <div className="site-footer__col">
            <h4>Contact</h4>
            {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
            {settings.supportPhone && <a href={`tel:${settings.supportPhone}`}>{settings.supportPhone}</a>}
          </div>
        )}
      </div>

      <div className="site-footer__bottom">
        {settings?.footerDisclaimer && <p className="site-footer__disclaimer">{settings.footerDisclaimer}</p>}
        <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
      </div>
    </footer>
  );
}
