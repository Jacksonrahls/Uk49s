import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { initials, avatarBackground } from "../avatar";
import AdminNav from "../components/AdminNav";

const MAX_TESTIMONIALS = 10;

export default function AdminTestimonials() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [editContent, setEditContent] = useState("");

  async function load() {
    try {
      const list = await api.getAdminTestimonials();
      setList(list);
    } catch (err) {
      if (err.message.includes("token")) navigate("/admin/login");
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    setStatus(null);
    setError(null);
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!content.trim()) {
      setError("Testimonial content is required.");
      return;
    }
    setSaving(true);
    try {
      await api.createTestimonial(name.trim(), content.trim(), file);
      setName("");
      setContent("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStatus("Testimonial added.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(testimonial) {
    setEditing(testimonial);
    setEditName(testimonial.name);
    setEditContent(testimonial.content);
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setStatus(null);
    setError(null);
    if (!editName.trim() || !editContent.trim()) {
      setError("Name and content are required.");
      return;
    }
    setSaving(true);
    try {
      const file = editFileInputRef.current?.files?.[0];
      await api.updateTestimonial(editing.id, {
        name: editName.trim(),
        content: editContent.trim(),
        file,
      });
      setEditing(null);
      if (editFileInputRef.current) editFileInputRef.current.value = "";
      setStatus("Testimonial updated.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setStatus(null);
    setError(null);
    try {
      await api.deleteTestimonial(id);
      if (editing?.id === id) setEditing(null);
      setStatus("Testimonial deleted.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="page">Loading…</div>;

  const atLimit = list.length >= MAX_TESTIMONIALS;

  return (
    <div className="page">
      <AdminNav />

      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}

      <section className="panel">
        <h2>Add Testimonial</h2>
        <p>
          {list.length}/{MAX_TESTIMONIALS} used.{" "}
          {atLimit && "Delete one below before adding another."}
        </p>
        <form className="form" onSubmit={handleCreate}>
          <label>
            Profile picture (optional — initials shown if left blank)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              ref={fileInputRef}
              disabled={atLimit}
            />
          </label>
          <label>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              disabled={atLimit}
            />
          </label>
          <label>
            Testimonial content
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What did they say?"
              rows={3}
              disabled={atLimit}
            />
          </label>
          <button type="submit" disabled={atLimit || saving}>
            {saving ? "Saving…" : "Add Testimonial"}
          </button>
        </form>
      </section>

      {editing && (
        <section className="panel">
          <h2>Edit Testimonial</h2>
          <form className="form" onSubmit={handleUpdate}>
            <label>
              Profile picture (optional — leave empty to keep the current one)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                ref={editFileInputRef}
              />
            </label>
            <label>
              Name
              <input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </label>
            <label>
              Testimonial content
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={3}
              />
            </label>
            <div className="testimonial-admin__actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button type="button" className="secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <h2>Current Testimonials</h2>
        {list.length === 0 && <p>No testimonials yet.</p>}
        {list.length > 0 && (
          <div className="testimonial-admin-grid">
            {list.map((testimonial) => (
              <div className="testimonial-admin-card" key={testimonial.id}>
                {testimonial.url ? (
                  <img src={testimonial.url} alt={testimonial.name} />
                ) : (
                  <div
                    className="testimonial-admin-card__placeholder"
                    style={{ background: avatarBackground(testimonial.name) }}
                  >
                    {initials(testimonial.name)}
                  </div>
                )}
                <div className="testimonial-admin-card__body">
                  <strong>{testimonial.name}</strong>
                  <p>{testimonial.content}</p>
                </div>
                <div className="testimonial-admin-card__footer">
                  <button className="secondary" onClick={() => startEdit(testimonial)}>
                    Edit
                  </button>
                  <button className="secondary" onClick={() => handleDelete(testimonial.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
