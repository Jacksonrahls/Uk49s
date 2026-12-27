import { Router } from "express";
import { getResults } from "../store.js";

const router = Router();

router.get("/", async (req, res) => {
  const results = await getResults();
  res.json({ success: true, ...results });
});

export default router;
