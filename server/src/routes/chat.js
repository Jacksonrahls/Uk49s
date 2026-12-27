import { Router } from "express";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";
import { requireAuth } from "../auth.js";

export default function createChatRouter(appName) {
  const router = Router();
  const here = path.dirname(fileURLToPath(import.meta.url));
  const file = path.join(here, "..", "..", "data", appName, "chats.json");
  async function read() {
    try { return JSON.parse(await fs.readFile(file, "utf8")); }
    catch (e) { if (e.code === "ENOENT") return []; throw e; }
  }
  async function write(data) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(data, null, 2));
  }
  const clean = (s) => String(s || "").trim().slice(0, 2000);

  // Visitor creates/reuses a conversation using a browser-generated visitorId.
  router.post("/conversations", async (req, res) => {
    const visitorId = clean(req.body?.visitorId).slice(0, 100);
    const message = clean(req.body?.message);
    const name = clean(req.body?.name).slice(0, 80) || "Visitor";
    if (!visitorId || !message) return res.status(400).json({ success: false, message: "A message is required." });
    const chats = await read();
    let chat = chats.find((c) => c.visitorId === visitorId && c.status !== "closed");
    const now = new Date().toISOString();
    if (!chat) {
      chat = { id: randomUUID(), visitorId, name, status: "open", createdAt: now, updatedAt: now, messages: [] };
      chats.unshift(chat);
    }
    chat.messages.push({ id: randomUUID(), sender: "visitor", text: message, createdAt: now });
    chat.updatedAt = now;
    await write(chats);
    res.status(201).json({ success: true, conversation: chat });
  });

  router.get("/conversations/:id", async (req, res) => {
    const visitorId = clean(req.query.visitorId).slice(0, 100);
    const chat = (await read()).find((c) => c.id === req.params.id && c.visitorId === visitorId);
    if (!chat) return res.status(404).json({ success: false, message: "Conversation not found." });
    res.json({ success: true, conversation: chat });
  });

  router.post("/conversations/:id/messages", async (req, res) => {
    const visitorId = clean(req.body?.visitorId).slice(0, 100);
    const message = clean(req.body?.message);
    if (!message) return res.status(400).json({ success: false, message: "Message cannot be empty." });
    const chats = await read();
    const chat = chats.find((c) => c.id === req.params.id && c.visitorId === visitorId && c.status !== "closed");
    if (!chat) return res.status(404).json({ success: false, message: "Conversation not found or closed." });
    const now = new Date().toISOString();
    chat.messages.push({ id: randomUUID(), sender: "visitor", text: message, createdAt: now });
    chat.updatedAt = now;
    await write(chats);
    res.status(201).json({ success: true, conversation: chat });
  });

  router.get("/admin/conversations", requireAuth, async (_req, res) => {
    const chats = await read();
    res.json({ success: true, conversations: chats });
  });
  router.post("/admin/conversations/:id/messages", requireAuth, async (req, res) => {
    const message = clean(req.body?.message);
    if (!message) return res.status(400).json({ success: false, message: "Reply cannot be empty." });
    const chats = await read();
    const chat = chats.find((c) => c.id === req.params.id);
    if (!chat) return res.status(404).json({ success: false, message: "Conversation not found." });
    const now = new Date().toISOString();
    chat.messages.push({ id: randomUUID(), sender: "admin", text: message, createdAt: now });
    chat.updatedAt = now;
    await write(chats);
    res.json({ success: true, conversation: chat });
  });
  router.patch("/admin/conversations/:id", requireAuth, async (req, res) => {
    const chats = await read();
    const chat = chats.find((c) => c.id === req.params.id);
    if (!chat) return res.status(404).json({ success: false, message: "Conversation not found." });
    if (!["open", "closed"].includes(req.body?.status)) return res.status(400).json({ success: false, message: "Invalid status." });
    chat.status = req.body.status;
    chat.updatedAt = new Date().toISOString();
    await write(chats);
    res.json({ success: true, conversation: chat });
  });
  return router;
}
