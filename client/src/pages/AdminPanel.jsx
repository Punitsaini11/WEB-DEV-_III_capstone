import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function AdminPanel() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [pets, setPets] = useState([]);
  const [error, setError] = useState("");

  const load = () =>
    Promise.all([api("/admin/overview"), api("/admin/users"), api("/admin/pets")])
      .then(([o, u, p]) => { setOverview(o); setUsers(u); setPets(p); })
      .catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const delUser = async (id) => {
    if (!confirm("Delete this user and all their data?")) return;
    try { await api(`/admin/users/${id}`, { method: "DELETE" }); load(); } catch (e) { alert(e.message); }
  };
  const delPet = async (id) => {
    if (!confirm("Delete this pet listing?")) return;
    try { await api(`/pets/${id}`, { method: "DELETE" }); load(); } catch (e) { alert(e.message); }
  };

  if (error) return <p className="error">{error}</p>;
  if (!overview) return <p className="muted">Loading…</p>;

  return (
    <>
      <h2>Admin panel</h2>
      <div className="stats">
        <div className="card stat"><b>{overview.users}</b><span>Users</span></div>
        <div className="card stat"><b>{overview.pets}</b><span>Pets</span></div>
        <div className="card stat"><b>{overview.applications}</b><span>Applications</span></div>
        {overview.byRole.map((r) => <div className="card stat" key={r.role}><b>{r.count}</b><span>{r.role}s</span></div>)}
      </div>

      <h3>Users</h3>
      <table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td><td>{u.email}</td><td><span className="badge">{u.role}</span></td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              <td>{u.role !== "admin" && <button className="btn btn-sm btn-danger" onClick={() => delUser(u._id)}>Delete</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>All pet listings</h3>
      <table className="table">
        <thead><tr><th>Name</th><th>Species</th><th>Shelter</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {pets.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td><td>{p.species}</td><td>{p.shelter?.shelterName || p.shelter?.name}</td><td>{p.status}</td>
              <td><button className="btn btn-sm btn-danger" onClick={() => delPet(p._id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
