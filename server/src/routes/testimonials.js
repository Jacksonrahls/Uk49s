import { Router } from "express";

export default function createTestimonialsRouter(store) {
  const router = Router();

  router.get("/", async (req, res) => {
    const list = await store.getTestimonials();
    res.json({
      success: true,
      list: list.map((entry) => ({
        id: entry.id,
        name: entry.name,
        content: entry.content,
        url: entry.filename ? `/uploads/${store.appName}/${entry.filename}` : null,
      })),
    });
  });

  return router;
}
