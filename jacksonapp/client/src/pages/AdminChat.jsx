import { useCallback, useEffect, useState } from "react";
import AdminNav from "../components/AdminNav";
import { api } from "../api";

export default function AdminChat() {
  const [chats, setChats] = useState([]); const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState(""); const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { const r = await api.getAdminChats(); setChats(r.conversations); setSelected(old => old ? (r.conversations.find(c => c.id === old.id) || old) : (r.conversations[0] || null)); }
    catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { refresh(); const t = setInterval(refresh, 2500); return () => clearInterval(t); }, [refresh]);
  async function reply(e) { e.preventDefault(); if (!draft.trim() || !selected) return; try { const r = await api.replyChat(selected.id, draft.trim()); setSelected(r.conversation); setDraft(""); refresh(); } catch (e) { setError(e.message); } }
  async function toggleStatus() { const status = selected.status === "closed" ? "open" : "closed"; const r = await api.setChatStatus(selected.id, status); setSelected(r.conversation); refresh(); }
  return <div className="page admin-page"><AdminNav /><h1>Customer Support Inbox</h1><p>Visitor messages refresh automatically every few seconds.</p>{error && <p className="error">{error}</p>}
    <div className="admin-chat-layout"><aside className="admin-chat-list">{chats.length === 0 && <p>No conversations yet.</p>}{chats.map(c => <button key={c.id} className={selected?.id === c.id ? "selected" : ""} onClick={() => setSelected(c)}><strong>{c.name || "Visitor"}</strong><span>{c.messages.at(-1)?.text || "No messages"}</span><small>{c.status} · {new Date(c.updatedAt).toLocaleString()}</small></button>)}</aside>
      <section className="admin-chat-thread">{selected ? <><header><div><h2>{selected.name || "Visitor"}</h2><small>{selected.status}</small></div><button className="secondary" onClick={toggleStatus}>{selected.status === "closed" ? "Reopen" : "Close chat"}</button></header><div className="admin-chat-messages">{selected.messages.map(m => <div key={m.id} className={`chat-bubble chat-bubble--${m.sender}`}><span>{m.sender === "admin" ? "You (Admin)" : "Visitor"}</span><p>{m.text}</p><time>{new Date(m.createdAt).toLocaleString()}</time></div>)}</div><form className="chat-panel__form" onSubmit={reply}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write a reply…" maxLength={2000} /><button disabled={!draft.trim() || selected.status === "closed"}>Reply</button></form></> : <p>Select a conversation to respond.</p>}</section>
    </div>
  </div>;
}
