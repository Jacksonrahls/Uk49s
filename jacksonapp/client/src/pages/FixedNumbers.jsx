import { useState } from "react";
import { api } from "../api";
import { useSiteSettings } from "../context/SiteSettingsContext";
import WhatsAppButton from "../components/WhatsAppButton";

export default function FixedNumbers() {
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const settings = useSiteSettings();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setUnlocked(null);
    setLoading(true);
    try {
      const res = await api.unlockFixedNumbers(passcode);
      setUnlocked(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page page--narrow content-page">
      <h1>Fixed Numbers</h1>
      <p>Enter the 5-digit passcode you were given to reveal this period's fixed numbers.</p>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Passcode
          <input
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            value={passcode}
            onChange={(e) => setPasscode(e.target.value.replace(/\D/g, "").slice(0, 5))}
            placeholder="12345"
            autoFocus
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading || passcode.length !== 5}>
          {loading ? "Checking…" : "Unlock"}
        </button>
      </form>

      {unlocked && (
        <div className="fixed-numbers-reveal">
          {unlocked.label && <h3>{unlocked.label}</h3>}
          <p className="fixed-numbers-reveal__value">{unlocked.numbers}</p>
        </div>
      )}

      {settings?.whatsappNumber && (
        <div className="fixed-numbers-getcode">
          <p>Don't have a passcode?</p>
          <WhatsAppButton
            number={settings.whatsappNumber}
            message="Hi! I'd like to get a passcode for the Fixed Numbers."
          />
        </div>
      )}
    </div>
  );
}
