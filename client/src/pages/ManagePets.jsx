import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function ManagePets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => api("/pets/mine/list").then(setPets).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm("Delete this pet listing?")) return;
    try { await api(`/pets/${id}`, { method: "DELETE" }); load(); } catch (e) { alert(e.message); }
  };

  return (
    <>
      <div className="row-between">
        <h2>My pet listings</h2>
        <Link className="btn" to="/shelter/pets/new">+ Add pet</Link>
      </div>
      {loading ? <p className="muted">Loading…</p> : pets.length === 0 ? <p className="muted">No pets listed yet.</p> : (
        <table className="table">
          <thead><tr><th></th><th>Name</th><th>Species</th><th>Breed</th><th>Age</th><th>Vaccinated</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {pets.map((p) => (
              <tr key={p._id}>
                <td><img className="thumb" src={p.photoUrl || "https://placehold.co/80x60"} alt="" /></td>
                <td>{p.name}</td><td>{p.species}</td><td>{p.breed}</td><td>{p.age}</td>
                <td>{p.vaccinated ? "Yes" : "No"}</td>
                <td><span className={`badge ${p.status === "available" ? "ok" : ""}`}>{p.status}</span></td>
                <td className="actions">
                  <Link className="btn btn-sm btn-outline" to={`/shelter/pets/${p._id}/edit`}>Edit</Link>
                  <button className="btn btn-sm btn-danger" onClick={() => remove(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
