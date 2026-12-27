import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import AdminNav from "../components/AdminNav";

const EMPTY_FORM = { passcode: "", numbers: "", label: "" };

export default function AdminFixedNumbers() {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const list = await api.getFixedNumbers();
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
    setStatus(null);
    setError(null);
    try {
      await api.createFixedNumber(form);
      setForm(EMPTY_FORM);
      setStatus("Passcode created.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleActive(entry) {
    setStatus(null);
    setError(null);
    try {
      await api.updateFixedNumber(entry.id, { active: !entry.active });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(entry) {
    setStatus(null);
    setError(null);
    try {
      await api.deleteFixedNumber(entry.id);
      setStatus("Passcode deleted.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <AdminNav />

      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}

      <section className="panel">
        <h2>New Fixed Numbers Passcode</h2>
        <form className="form" onSubmit={handleCreate}>
          <label>
            5-digit passcode
            <input
              inputMode="numeric"
              pattern="\d{5}"
              maxLength={5}
              value={form.passcode}
              onChange={(e) => setForm({ ...form, passcode: e.target.value.replace(/\D/g, "").slice(0, 5) })}
              placeholder="12345"
              required
            />
          </label>
          <label>
            Label (optional)
            <input
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="e.g. This week's fixed numbers"
            />
          </label>
          <label>
            Numbers
            <input
              value={form.numbers}
              onChange={(e) => setForm({ ...form, numbers: e.target.value })}
              placeholder="e.g. 4, 15, 23, 31, 42, 49"
              required
            />
          </label>
          <button type="submit" disabled={form.passcode.length !== 5 || !form.numbers}>
            Create
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Existing Passcodes</h2>
        {list.length === 0 && <p>No passcodes yet.</p>}
        {list.length > 0 && (
          <div className="fixed-numbers-table-wrap">
            <table className="history__table">
              <thead>
                <tr>
                  <th>Passcode</th>
                  <th>Label</th>
                  <th>Numbers</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.passcode}</td>
                    <td>{entry.label || "—"}</td>
                    <td>{entry.numbers}</td>
                    <td>
                      <span className={entry.active ? "success" : "error"}>
                        {entry.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="fixed-numbers-actions">
                        <button className="secondary" onClick={() => handleToggleActive(entry)}>
                          {entry.active ? "Deactivate" : "Activate"}
                        </button>
                        <button className="secondary" onClick={() => handleDelete(entry)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
