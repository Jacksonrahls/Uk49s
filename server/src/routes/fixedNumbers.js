import { Router } from "express";

export default function createFixedNumbersRouter(store) {
  const router = Router();

  const PASSCODE_PATTERN = /^\d{5}$/;

  // A 5-digit passcode only has 100,000 combinations, so throttle guesses per
  // IP instead of leaving it open to brute force. Simple in-memory window —
  // fine for a single-process app; swap for a shared store behind a load balancer.
  const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
  const RATE_LIMIT_MAX_ATTEMPTS = 10;
  const attemptsByIp = new Map();

  function isRateLimited(ip) {
    const now = Date.now();
    const record = attemptsByIp.get(ip);
    if (!record || now > record.resetAt) {
      attemptsByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
      return false;
    }
    record.count += 1;
    return record.count > RATE_LIMIT_MAX_ATTEMPTS;
  }

  router.post("/unlock", async (req, res) => {
    if (isRateLimited(req.ip)) {
      return res.status(429).json({ success: false, message: "Too many attempts. Try again later." });
    }

    const { passcode } = req.body || {};
    if (!PASSCODE_PATTERN.test(String(passcode || ""))) {
      return res.status(400).json({ success: false, message: "Enter a 5-digit passcode." });
    }

    const entry = await store.findActiveFixedNumberByPasscode(String(passcode));
    if (!entry) {
      // Deliberately generic: don't reveal whether a code exists but is inactive.
      return res.status(401).json({ success: false, message: "Invalid or inactive passcode." });
    }

    res.json({ success: true, numbers: entry.numbers, label: entry.label });
  });

  return router;
}
