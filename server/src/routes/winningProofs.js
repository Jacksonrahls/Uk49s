import { Router } from "express";

export default function createWinningProofsRouter(store) {
  const router = Router();

  router.get("/", async (req, res) => {
    const list = await store.getWinningProofs();
    res.json({
      success: true,
      list: list.map((entry) => ({
        id: entry.id,
        caption: entry.caption,
        url: `/uploads/${store.appName}/${entry.filename}`,
      })),
    });
  });

  return router;
}
