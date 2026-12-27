import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSiteSettings } from "../context/SiteSettingsContext";
import WhatsAppButton from "./WhatsAppButton";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/results", label: "Results" },
  { to: "/how-to-play", label: "How to Play" },
  { to: "/about", label: "About" },
  { to: "/testimonials", label: "Testimonials" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const settings = useSiteSettings();
  const siteName = settings?.siteName || "UK49s";
  const tagline = settings?.tagline;
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <NavLink to="/" className="site-logo">
          <span className="site-logo__mark">{siteName.slice(0, 2).toUpperCase()}</span>
          <span className="site-logo__text">
            {siteName}
            {tagline && <span className="site-logo__tagline">{tagline}</span>}
          </span>
        </NavLink>

        <nav className="site-nav">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => "site-nav__link" + (isActive ? " is-active" : "")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          {settings?.whatsappNumber && (
            <WhatsAppButton number={settings.whatsappNumber} message={settings.whatsappMessage} />
          )}
          <button
            type="button"
            className={"nav-toggle" + (menuOpen ? " is-open" : "")}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-nav" className={"mobile-nav" + (menuOpen ? " is-open" : "")}>
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => "mobile-nav__link" + (isActive ? " is-active" : "")}
          >
            {link.label}
          </NavLink>
        ))}
        {settings?.whatsappNumber && (
          <div className="mobile-nav__whatsapp">
            <WhatsAppButton number={settings.whatsappNumber} message={settings.whatsappMessage} />
          </div>
        )}
      </div>
    </header>
  );
}
