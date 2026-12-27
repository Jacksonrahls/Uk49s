import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";

import resultsRouter from "./routes/results.js";
import createSettingsRouter from "./routes/settings.js";
import createAdminRouter from "./routes/admin.js";
import createFixedNumbersRouter from "./routes/fixedNumbers.js";
import createWinningProofsRouter from "./routes/winningProofs.js";
import createTestimonialsRouter from "./routes/testimonials.js";
import createChatRouter from "./routes/chat.js";
import { scrapeResults } from "./scraper.js";
import { UPLOADS_ROOT, createAppStore, migrateLegacyData } from "./store.js";
import { APPS } from "./apps.js";

// One-time move of pre-namespacing data files into the base app's namespace.
await migrateLegacyData();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(UPLOADS_ROOT));

// General (shared by every frontend): draw results are the same for all apps.
app.use("/api/results", resultsRouter);

// App-specific: everything else is namespaced under /api/:app so the server
// can tell which frontend is making the request and serve that app's data.
for (const appName of APPS) {
  const store = createAppStore(appName);
  app.use(`/api/${appName}/settings`, createSettingsRouter(store));
  app.use(`/api/${appName}/admin`, await createAdminRouter(store));
  app.use(`/api/${appName}/fixed-numbers`, createFixedNumbersRouter(store));
  app.use(`/api/${appName}/winning-proofs`, createWinningProofsRouter(store));
  app.use(`/api/${appName}/testimonials`, createTestimonialsRouter(store));
  app.use(`/api/${appName}/chat`, createChatRouter(appName));
}

app.get("/api/health", (req, res) => res.json({ success: true, uptime: process.uptime() }));

// Results are refreshed on demand rather than on a schedule — a background cron
// job would keep the process doing work (and using resources) even when nobody
// is visiting the site. Trigger a fresh scrape by requesting this URL with the
// matching secret:
//   GET /api/scrape?secret=<SCRAPE_WEBHOOK_SECRET>
const SCRAPE_WEBHOOK_SECRET = process.env.SCRAPE_WEBHOOK_SECRET || "scrape-me";

app.get("/api/scrape", async (req, res) => {
  const secret = String(req.query.secret || "");
  if (!secret || secret !== SCRAPE_WEBHOOK_SECRET) {
    return res.status(403).json({ success: false, message: "Invalid or missing secret." });
  }
  // Results are shared, so if any app has paused scraping (manual override),
  // skip so the shared results aren't overwritten by the scheduled webhook.
  const settings = await Promise.all(APPS.map((a) => createAppStore(a).getSettings()));
  if (settings.some((s) => s.manualOverride)) {
    return res.json({ success: true, result: { skipped: true, reason: "manual-override" } });
  }
  try {
    const result = await scrapeResults();
    res.json({ success: true, result });
  } catch (err) {
    res.status(502).json({ success: false, message: err.message });
  }
});

// Keep Multer/upload failures (e.g. file too large) as JSON instead of
// falling through to Express's default HTML error page.
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`[server] listening on port ${PORT}`));
