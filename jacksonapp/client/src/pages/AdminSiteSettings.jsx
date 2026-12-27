import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import AdminNav from "../components/AdminNav";

export default function AdminSiteSettings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getSettings()
      .then((res) => setSettings(res.settings))
      .catch((err) => {
        if (err.message.includes("token")) navigate("/admin/login");
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function handleSave(e) {
    e.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const res = await api.saveSettings(settings);
      setSettings(res.settings);
      setStatus("Site settings saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  function setField(field, value) {
    setSettings((prev) => ({ ...prev, [field]: value }));
  }

  function setSocial(field, value) {
    setSettings((prev) => ({ ...prev, social: { ...prev.social, [field]: value } }));
  }

  if (loading) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <AdminNav />

      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={handleSave}>
        <section className="panel">
          <h2>Site Identity</h2>
          <label>
            Site name
            <input value={settings.siteName} onChange={(e) => setField("siteName", e.target.value)} />
          </label>
          <label>
            Tagline
            <input value={settings.tagline} onChange={(e) => setField("tagline", e.target.value)} />
          </label>
          <label>
            SEO description
            <input
              value={settings.seoDescription}
              onChange={(e) => setField("seoDescription", e.target.value)}
            />
          </label>
        </section>

        <section className="panel">
          <h2>Contact Details</h2>
          <label>
            Contact email
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setField("contactEmail", e.target.value)}
              placeholder="support@example.com"
            />
          </label>
          <label>
            Support phone
            <input
              value={settings.supportPhone}
              onChange={(e) => setField("supportPhone", e.target.value)}
              placeholder="+234 801 234 5678"
            />
          </label>
        </section>

        <section className="panel">
          <h2>Social Links</h2>
          <label>
            Facebook
            <input value={settings.social.facebook} onChange={(e) => setSocial("facebook", e.target.value)} />
          </label>
          <label>
            Twitter / X
            <input value={settings.social.twitter} onChange={(e) => setSocial("twitter", e.target.value)} />
          </label>
          <label>
            Instagram
            <input value={settings.social.instagram} onChange={(e) => setSocial("instagram", e.target.value)} />
          </label>
          <label>
            Telegram
            <input value={settings.social.telegram} onChange={(e) => setSocial("telegram", e.target.value)} />
          </label>
        </section>

        <section className="panel">
          <h2>Footer Disclaimer</h2>
          <label>
            Shown at the bottom of every page
            <textarea
              rows={3}
              value={settings.footerDisclaimer}
              onChange={(e) => setField("footerDisclaimer", e.target.value)}
            />
          </label>
        </section>

        <button type="submit">Save Site Settings</button>
      </form>
    </div>
  );
}
