import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import { BASE_APP } from "./apps.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const RESULTS_FILE = path.join(DATA_DIR, "results.json");
export const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
export const MAX_WINNING_PROOFS = 4;
export const MAX_TESTIMONIALS = 10;

const DEFAULT_RESULTS = {
  updatedAt: null,
  source: null,
  draws: {},
};

const DEFAULT_SETTINGS = {
  whatsappNumber: "",
  whatsappMessage: "Hi! I'd like today's UK49s results.",
  manualOverride: false,

  // Site-wide config, editable from /admin/site.
  siteName: "UK49s",
  tagline: "Fixed Numbers, live results & how-to-play guides.",
  contactEmail: "",
  supportPhone: "",
  social: {
    facebook: "",
    twitter: "",
    instagram: "",
    telegram: "",
  },
  footerDisclaimer:
    "This site is for informational and entertainment purposes only. We are not affiliated with the official UK 49s lottery operator. Results are provided as-is with no guarantee of accuracy. Please gamble responsibly and only where legally permitted. 18+.",
  seoDescription: "Latest UK49s Brunchtime, Lunchtime, Drivetime and Teatime results, updated 4 times a day.",
};

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function ensureParentDir(file) {
  await fs.mkdir(path.dirname(file), { recursive: true });
}

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(file, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") {
      await ensureParentDir(file);
      await fs.writeFile(file, JSON.stringify(fallback, null, 2));
      return fallback;
    }
    throw err;
  }
}

async function writeJson(file, data) {
  await ensureParentDir(file);
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// ---- Shared results (identical across apps) ----
export async function getResults() {
  return readJson(RESULTS_FILE, DEFAULT_RESULTS);
}

export async function saveResults(draws, source) {
  const next = {
    updatedAt: new Date().toISOString(),
    source,
    draws,
  };
  await writeJson(RESULTS_FILE, next);
  return next;
}

export async function setManualResults(draws) {
  const next = {
    updatedAt: new Date().toISOString(),
    source: "manual",
    draws,
  };
  await writeJson(RESULTS_FILE, next);
  return next;
}

// One-time migration into app-named folders. Before namespacing, per-app data
// lived in flat files (settings.json, then <base>-settings.json) and images in
// a shared uploads/ dir — all effectively belonging to the base app. Move them
// into data/<base>/ and uploads/<base>/ so each app owns a folder of its own.
export async function migrateLegacyData() {
  const baseDataDir = path.join(DATA_DIR, BASE_APP);
  const baseUploadsDir = path.join(UPLOADS_ROOT, BASE_APP);

  const dataNames = ["settings", "fixed-numbers", "winning-proofs", "testimonials"];
  for (const name of dataNames) {
    const target = path.join(baseDataDir, `${name}.json`);
    if (await exists(target)) continue;
    for (const src of [
      path.join(DATA_DIR, `${BASE_APP}-${name}.json`),
      path.join(DATA_DIR, `${name}.json`),
    ]) {
      if (await exists(src)) {
        await fs.mkdir(baseDataDir, { recursive: true });
        await fs.rename(src, target);
        break;
      }
    }
  }

  let flatUploads = [];
  try {
    flatUploads = (await fs.readdir(UPLOADS_ROOT, { withFileTypes: true }))
      .filter((e) => e.isFile())
      .map((e) => e.name);
  } catch {
    // no uploads dir yet
  }
  if (flatUploads.length) {
    await fs.mkdir(baseUploadsDir, { recursive: true });
    for (const name of flatUploads) {
      await fs.rename(path.join(UPLOADS_ROOT, name), path.join(baseUploadsDir, name)).catch(() => {});
    }
  }
}

// ===== Per-app store factory =====

export function createAppStore(appName) {
  const appDataDir = path.join(DATA_DIR, appName);
  const appUploadsDir = path.join(UPLOADS_ROOT, appName);

  const SETTINGS_FILE = path.join(appDataDir, "settings.json");
  const FIXED_NUMBERS_FILE = path.join(appDataDir, "fixed-numbers.json");
  const WINNING_PROOFS_FILE = path.join(appDataDir, "winning-proofs.json");
  const TESTIMONIALS_FILE = path.join(appDataDir, "testimonials.json");

  async function getSettings() {
    const stored = await readJson(SETTINGS_FILE, DEFAULT_SETTINGS);
    // Backfill any new default fields that predate this install's settings file.
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      social: { ...DEFAULT_SETTINGS.social, ...(stored.social || {}) },
    };
  }

  async function saveSettings(partial) {
    const current = await getSettings();
    const next = {
      ...current,
      ...partial,
      social: { ...current.social, ...(partial.social || {}) },
    };
    await writeJson(SETTINGS_FILE, next);
    return next;
  }

  // Fixed Numbers: passcode-gated content. Each entry is a 5-digit passcode
  // mapped to admin-set numbers; only active entries unlock for visitors.
  async function getFixedNumbers() {
    return readJson(FIXED_NUMBERS_FILE, []);
  }

  async function createFixedNumber({ passcode, numbers, label }) {
    const list = await getFixedNumbers();
    const entry = {
      id: randomUUID(),
      passcode,
      numbers,
      label: label || "",
      active: true,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...list];
    await writeJson(FIXED_NUMBERS_FILE, next);
    return entry;
  }

  async function updateFixedNumber(id, partial) {
    const list = await getFixedNumbers();
    const idx = list.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...partial };
    list[idx] = updated;
    await writeJson(FIXED_NUMBERS_FILE, list);
    return updated;
  }

  async function deleteFixedNumber(id) {
    const list = await getFixedNumbers();
    const next = list.filter((e) => e.id !== id);
    await writeJson(FIXED_NUMBERS_FILE, next);
    return next;
  }

  async function findActiveFixedNumberByPasscode(passcode) {
    const list = await getFixedNumbers();
    return list.find((e) => e.passcode === passcode && e.active) || null;
  }

  // Winning Proof images: max MAX_WINNING_PROOFS at a time, admin must delete
  // one before adding another. Files live in this app's uploads dir; this list
  // just tracks metadata (id -> filename) for ordering and cleanup.
  async function getWinningProofs() {
    return readJson(WINNING_PROOFS_FILE, []);
  }

  async function addWinningProof({ filename, caption }) {
    const list = await getWinningProofs();
    const entry = {
      id: randomUUID(),
      filename,
      caption: caption || "",
      uploadedAt: new Date().toISOString(),
    };
    const next = [entry, ...list];
    await writeJson(WINNING_PROOFS_FILE, next);
    return entry;
  }

  async function deleteWinningProof(id) {
    const list = await getWinningProofs();
    const entry = list.find((e) => e.id === id);
    const next = list.filter((e) => e.id !== id);
    await writeJson(WINNING_PROOFS_FILE, next);
    return { removed: entry, list: next };
  }

  // Testimonials: admin-managed quotes with a profile picture, name and content.
  // Max MAX_TESTIMONIALS at a time. Images live in this app's uploads dir.
  async function getTestimonials() {
    return readJson(TESTIMONIALS_FILE, []);
  }

  async function createTestimonial({ name, content, filename }) {
    const list = await getTestimonials();
    const entry = {
      id: randomUUID(),
      name,
      content,
      filename: filename || "",
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...list];
    await writeJson(TESTIMONIALS_FILE, next);
    return entry;
  }

  async function updateTestimonial(id, partial) {
    const list = await getTestimonials();
    const idx = list.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...partial };
    list[idx] = updated;
    await writeJson(TESTIMONIALS_FILE, list);
    return updated;
  }

  async function deleteTestimonial(id) {
    const list = await getTestimonials();
    const entry = list.find((e) => e.id === id);
    const next = list.filter((e) => e.id !== id);
    await writeJson(TESTIMONIALS_FILE, next);
    return { removed: entry, list: next };
  }

  return {
    appName,
    uploadsDir: appUploadsDir,
    getSettings,
    saveSettings,
    getFixedNumbers,
    createFixedNumber,
    updateFixedNumber,
    deleteFixedNumber,
    findActiveFixedNumberByPasscode,
    getWinningProofs,
    addWinningProof,
    deleteWinningProof,
    getTestimonials,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
  };
}

