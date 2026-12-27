import { useEffect, useRef, useState } from "react";
import { api } from "../api";

const VISITOR_KEY = "uk49s_chat_visitor";
const CHAT_KEY = "uk49s_chat_id";
function getVisitorId() {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(VISITOR_KEY, id); }
  return id;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [visitorId] = useState(getVisitorId);
  const [chatId, setChatId] = useState(() => localStorage.getItem(CHAT_KEY));
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottom = useRef(null);

  useEffect(() => {
    if (!open || !chatId) return;
    let active = true;
    const refresh = async () => {
      try { const r = await api.getChat(chatId, visitorId); if (active) setMessages(r.conversation.messages || []); }
      catch { if (active) { localStorage.removeItem(CHAT_KEY); setChatId(null); } }
    };
    refresh(); const timer = setInterval(refresh, 2500);
    return () => { active = false; clearInterval(timer); };
  }, [open, chatId, visitorId]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, open]);

  async function send(e) {
    e.preventDefault(); if (!draft.trim() || busy) return;
    setBusy(true); setError("");
    try {
      const r = chatId
        ? await api.sendChatMessage(chatId, visitorId, draft.trim())
        : await api.startChat(visitorId, draft.trim(), name.trim());
      setChatId(r.conversation.id); localStorage.setItem(CHAT_KEY, r.conversation.id);
      setMessages(r.conversation.messages || []); setDraft("");
    } catch (err) { setError(err.message || "Message could not be sent."); }
    finally { setBusy(false); }
  }

  return <div className="chat-widget">
    {open && <section className="chat-panel" aria-label="Customer support chat">
      <header className="chat-panel__header"><div><strong>Live support</strong><small>Send us a message. Replies appear here.</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Close chat">×</button></header>
      <div className="chat-panel__messages">
        {!messages.length && <p className="chat-empty">Hello! How can we help you today?</p>}
        {!chatId && <input className="chat-name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name (optional)" maxLength={80} />}
        {messages.map(m => <div key={m.id} className={`chat-bubble chat-bubble--${m.sender}`}><span>{m.sender === "admin" ? "Support" : "You"}</span><p>{m.text}</p><time>{new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time></div>)}
        <div ref={bottom} />
      </div>
      {error && <p className="chat-error">{error}</p>}
      <form className="chat-panel__form" onSubmit={send}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Type your message..." maxLength={2000} aria-label="Message" /><button disabled={busy || !draft.trim()}>{busy ? "Sending…" : "Send"}</button></form>
    </section>}
    <button className="chat-launcher" onClick={() => setOpen(v => !v)}>{open ? "Close chat" : "Chat with us"}</button>
  </div>;
}
