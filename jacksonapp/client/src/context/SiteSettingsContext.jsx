import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api";

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.getPublicSettings().then(setSettings).catch(() => {});
  }, []);

  return (
    <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>
  );
}

// Returns null until the first fetch resolves; callers should fall back to
// sensible defaults (see Header/Footer) rather than blocking render on it.
export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
