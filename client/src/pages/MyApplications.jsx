import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => api("/applications/mine").then(setApps).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const withdraw = async (id) => {
    if (!confirm("Withdraw this application?")) return;
    try { await api(`/applications/${id}`, { method: "DELETE" }); load(); } catch (e) { alert(e.message); }
  };

  return (
    <>
      <h2>My applications</h2>
      {loading ? <p className="muted">Loading…</p> : apps.length === 0 ? (
        <p className="muted">No applications yet. <Link to="/">Browse pets</Link></p>
      ) : (
        <table className="table">
          <thead><tr><th>Pet</th><th>Applied on</th><th>Message</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a._id}>
                <td>{a.pet ? <Link to={`/pets/${a.pet._id}`}>{a.pet.name}</Link> : "(removed)"}</td>
                <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                <td>{a.message}</td>
                <td><StatusBadge status={a.status} /></td>
                <td>{a.status === "pending" && <button className="btn btn-sm btn-outline" onClick={() => withdraw(a._id)}>Withdraw</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
