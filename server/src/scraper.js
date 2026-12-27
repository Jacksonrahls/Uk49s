import axios from "axios";
import { saveResults } from "./store.js";

const ENDPOINT = process.env.RESULTS_ENDPOINT || "https://uk49.online/api/results/public";
const ENDPOINT_SECRET = process.env.RESULTS_ENDPOINT_SECRET || "rok";

// The site's /api/results/public endpoint returns:
// { status: "success", data: [{ draw_name, date, numbers: [6 ints], bonus }, ...], timestamp }
// We normalize that into our own { <drawKey>: { date, balls: [6 numbers + bonus] } } shape.
function normalize(apiData) {
  const draws = {};
  for (const entry of apiData) {
    const key = String(entry.draw_name || "").toLowerCase();
    if (!key) continue;
    draws[key] = {
      date: entry.date,
      balls: [...(entry.numbers || []), entry.bonus].filter((n) => n !== undefined),
    };
  }
  return draws;
}

// Scrapes and persists the shared draw results. Callers are responsible for
// the "manual override" check (whether to skip), since results are shared
// across apps while the override flag lives in each app's own settings.
export async function scrapeResults() {
  const { data } = await axios.get(ENDPOINT, {
    params: { secret: ENDPOINT_SECRET },
    headers: { "User-Agent": "Mozilla/5.0 (uk49s-results-app)" },
    timeout: 15000,
  });

  if (!data || data.status !== "success" || !Array.isArray(data.data)) {
    throw new Error(`Unexpected response from ${ENDPOINT}: ${JSON.stringify(data)}`);
  }

  const draws = normalize(data.data);
  const saved = await saveResults(draws, ENDPOINT);
  console.log(`[scraper] saved results at ${saved.updatedAt}`);
  return saved;
}
