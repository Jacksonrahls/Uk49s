import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import AdminNav from "../components/AdminNav";

const MAX_PROOFS = 4;

export default function AdminWinningProofs() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [list, setList] = useState([]);
  const [caption, setCaption] = useState("");
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  async function load() {
    try {
      const list = await api.getAdminWinningProofs();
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

  async function handleUpload(e) {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("Choose an image file first.");
      return;
    }
    setStatus(null);
    setError(null);
    setUploading(true);
    try {
      await api.uploadWinningProof(file, caption);
      setCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStatus("Winning proof uploaded.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    setStatus(null);
    setError(null);
    try {
      await api.deleteWinningProof(id);
      setStatus("Winning proof deleted.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="page">Loading…</div>;

  const atLimit = list.length >= MAX_PROOFS;

  return (
    <div className="page">
      <AdminNav />

      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}

      <section className="panel">
        <h2>Upload Winning Proof</h2>
        <p>
          {list.length}/{MAX_PROOFS} used.{" "}
          {atLimit && "Delete one below before uploading another."}
        </p>
        <form className="form" onSubmit={handleUpload}>
          <label>
            Image (jpeg, png or webp, max 5MB)
            <input type="file" accept="image/jpeg,image/png,image/webp" ref={fileInputRef} disabled={atLimit} />
          </label>
          <label>
            Caption (optional)
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. N5,000,000 payout — Sept 2026"
              disabled={atLimit}
            />
          </label>
          <button type="submit" disabled={atLimit || uploading}>
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Current Winning Proofs</h2>
        {list.length === 0 && <p>No winning proofs uploaded yet.</p>}
        {list.length > 0 && (
          <div className="proof-admin-grid">
            {list.map((proof) => (
              <div className="proof-admin-card" key={proof.id}>
                <img src={proof.url} alt={proof.caption || "Winning proof"} />
                <div className="proof-admin-card__footer">
                  <span>{proof.caption || "—"}</span>
                  <button className="secondary" onClick={() => handleDelete(proof.id)}>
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
