import { Router } from "express";

// Public read of an app's settings — everything in <app>-settings.json is
// non-secret (credentials/JWT secret live in .env, not here), so the whole
// object is safe to expose for the header/footer/pages to render site config.
export default function createSettingsRouter(store) {
  const router = Router();

  router.get("/public", async (req, res) => {
    const settings = await store.getSettings();
    res.json({ success: true, settings });
  });

  return router;
}
