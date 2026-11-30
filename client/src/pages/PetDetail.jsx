import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function PetDetail() {
  const { id } = useParams();
  const { user, favIds, toggleFav } = useAuth();
  const [pet, setPet] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ message: "", phone: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => { api(`/pets/${id}`).then(setPet).catch((e) => setError(e.message)); }, [id]);

  const apply = async (e) => {
    e.preventDefault();
    try {
      await api("/applications", { method: "POST", body: { petId: id, ...form } });
      setMsg({ type: "ok", text: "Application submitted! Track it under 'My Applications'." });
    } catch (err) { setMsg({ type: "error", text: err.message }); }
  };

  if (error) return <p className="error">{error}</p>;
  if (!pet) return <p className="muted">Loading…</p>;

  return (
    <div className="detail">
      <img src={pet.photoUrl || "https://placehold.co/600x400?text=No+Photo"} alt={pet.name} />
      <div>
        <h1>{pet.name}</h1>
        <p className="muted">{pet.breed} · {pet.species} · {pet.gender} · {pet.age} yr{pet.age === 1 ? "" : "s"}</p>
        <p>
          <span className={`badge ${pet.vaccinated ? "ok" : "warn"}`}>{pet.vaccinated ? "Vaccinated" : "Not vaccinated"}</span>
          <span className={`badge ${pet.status === "available" ? "ok" : ""}`}>{pet.status}</span>
        </p>
        {pet.vaccinationDetails && <p><strong>Vaccinations:</strong> {pet.vaccinationDetails}</p>}
        <p>{pet.description || "No description provided."}</p>
        <p className="muted">Listed by {pet.shelter?.shelterName || pet.shelter?.name}</p>

        {user?.role === "adopter" && (
          <button className="btn btn-outline btn-sm" onClick={() => toggleFav(pet._id).catch((e) => alert(e.message))}>
            {favIds.has(pet._id) ? "❤️ Remove favourite" : "🤍 Add to favourites"}
          </button>
        )}

        {pet.status !== "available" ? (
          <p className="error">This pet has already been adopted.</p>
        ) : !user ? (
          <p><Link to="/login">Log in</Link> as an adopter to apply.</p>
        ) : user.role === "adopter" ? (
          <form className="card form" onSubmit={apply}>
            <h3>Apply to adopt {pet.name}</h3>
            <input placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <textarea rows="4" placeholder="Tell the shelter why you'd be a great home…" required
              value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            {msg.text && <p className={msg.type}>{msg.text}</p>}
            <button className="btn">Submit application</button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
