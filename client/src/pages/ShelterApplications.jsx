import { useEffect, useState } from "react";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";

export default function ShelterApplications() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const load = () => api("/applications/shelter").then(setApps).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const decide = async (id, status) => {
    try { await api(`/applications/${id}/status`, { method: "PATCH", body: { status } }); load(); }
    catch (e) { alert(e.message); }
  };

  const shown = filter === "all" ? apps : apps.filter((a) => a.status === filter);

  return (
    <>
      <div className="row-between">
        <h2>Adoption applications</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {["pending", "approved", "rejected", "all"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <p className="muted">Loading…</p> : shown.length === 0 ? <p className="muted">Nothing here.</p> : (
        <table className="table">
          <thead><tr><th>Pet</th><th>Applicant</th><th>Message</th><th>Phone</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a._id}>
                <td>{a.pet?.name}</td>
                <td>{a.adopter?.name}<br /><span className="muted">{a.adopter?.email}</span></td>
                <td>{a.message}</td><td>{a.phone || "—"}</td>
                <td><StatusBadge status={a.status} /></td>
                <td className="actions">
                  {a.status === "pending" && (<>
                    <button className="btn btn-sm" onClick={() => decide(a._id, "approved")}>Approve</button>
                    <button className="btn btn-sm btn-danger" onClick={() => decide(a._id, "rejected")}>Reject</button>
                  </>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
