import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import AdminNav from "../components/AdminNav";

const DRAW_KEYS = ["brunchtime", "lunchtime", "drivetime", "teatime"];

function emptyDraws() {
  return Object.fromEntries(DRAW_KEYS.map((k) => [k, { date: "Today", balls: Array(7).fill("") }]));
}

export default function Admin() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [draws, setDraws] = useState(emptyDraws());
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [settingsRes, resultsRes] = await Promise.all([
          api.getSettings(),
          api.getResults(),
        ]);
        setSettings(settingsRes.settings);
        if (resultsRes.draws && Object.keys(resultsRes.draws).length) {
          const merged = emptyDraws();
          for (const key of DRAW_KEYS) {
            if (resultsRes.draws[key]) {
              merged[key] = {
                date: resultsRes.draws[key].date || "Today",
                balls: (resultsRes.draws[key].balls || []).concat(Array(7).fill("")).slice(0, 7),
              };
            }
          }
          setDraws(merged);
        }
      } catch (err) {
        if (err.message.includes("token")) {
          navigate("/admin/login");
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [navigate]);

  async function handleSaveSettings(e) {
    e.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const res = await api.saveSettings(settings);
      setSettings(res.settings);
      setStatus("Settings saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleScrapeNow() {
    setStatus(null);
    setError(null);
    try {
      await api.scrapeNow();
      setStatus("Scrape triggered.");
    } catch (err) {
      setError(err.message);
    }
  }

  function updateBall(drawKey, index, value) {
    setDraws((prev) => ({
      ...prev,
      [drawKey]: {
        ...prev[drawKey],
        balls: prev[drawKey].balls.map((b, i) => (i === index ? value : b)),
      },
    }));
  }

  function updateDate(drawKey, value) {
    setDraws((prev) => ({ ...prev, [drawKey]: { ...prev[drawKey], date: value } }));
  }

  async function handleSaveResults(e) {
    e.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const payload = {};
      for (const key of DRAW_KEYS) {
        payload[key] = {
          date: draws[key].date,
          balls: draws[key].balls
            .filter((b) => b !== "")
            .map((b) => Number(b)),
        };
      }
      await api.saveResults(payload);
      setStatus("Results saved manually.");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <AdminNav />

      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}

      <section className="panel">
        <h2>WhatsApp Link</h2>
        <form className="form" onSubmit={handleSaveSettings}>
          <label>
            WhatsApp number (with country code, e.g. 2348012345678)
            <input
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              placeholder="2348012345678"
            />
          </label>
          <label>
            Pre-filled message
            <input
              value={settings.whatsappMessage}
              onChange={(e) => setSettings({ ...settings, whatsappMessage: e.target.value })}
            />
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={settings.manualOverride}
              onChange={(e) => setSettings({ ...settings, manualOverride: e.target.checked })}
            />
            Pause scraping (use manually-entered results only)
          </label>
          <button type="submit">Save Settings</button>
        </form>
      </section>

      <section className="panel">
        <h2>Scraper</h2>
        <p>Results are refreshed on demand — trigger a fresh scrape below:</p>
        <button onClick={handleScrapeNow}>Scrape Now</button>
      </section>

      <section className="panel">
        <h2>Manual Results Override</h2>
        <p>Use this if the scraper is down or you need to correct a result.</p>
        <form className="form" onSubmit={handleSaveResults}>
          {DRAW_KEYS.map((key) => (
            <div key={key} className="draw-editor">
              <h3>{key[0].toUpperCase() + key.slice(1)}</h3>
              <label>
                Date label
                <input value={draws[key].date} onChange={(e) => updateDate(key, e.target.value)} />
              </label>
              <div className="draw-editor__balls">
                {draws[key].balls.map((b, i) => (
                  <input
                    key={i}
                    className="ball-input"
                    type="number"
                    min="1"
                    max="49"
                    value={b}
                    onChange={(e) => updateBall(key, i, e.target.value)}
                    placeholder={i === 6 ? "Bonus" : `${i + 1}`}
                  />
                ))}
              </div>
            </div>
          ))}
          <button type="submit">Save Results</button>
        </form>
      </section>
    </div>
  );
}
