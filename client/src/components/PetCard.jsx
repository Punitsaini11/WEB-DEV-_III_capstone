import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function PetCard({ pet }) {
  const { user, favIds, toggleFav } = useAuth();
  const navigate = useNavigate();
  const isFav = favIds.has(pet._id);

  const onFav = async () => {
    if (!user) return navigate("/login");
    try { await toggleFav(pet._id); } catch (e) { alert(e.message); }
  };

  return (
    <div className="card pet-card">
      <img src={pet.photoUrl || "https://placehold.co/600x400?text=No+Photo"} alt={pet.name} />
      <div className="card-body">
        <div className="row-between">
          <h3>{pet.name}</h3>
          {user?.role === "adopter" && (
            <button className="icon-btn" onClick={onFav} title="Favourite">{isFav ? "❤️" : "🤍"}</button>
          )}
        </div>
        <p className="muted">{pet.breed} · {pet.species} · {pet.age} yr{pet.age === 1 ? "" : "s"}</p>
        <p>
          <span className={`badge ${pet.vaccinated ? "ok" : "warn"}`}>{pet.vaccinated ? "Vaccinated" : "Not vaccinated"}</span>
          {pet.status === "adopted" && <span className="badge">Adopted</span>}
        </p>
        <Link className="btn btn-sm" to={`/pets/${pet._id}`}>View details</Link>
      </div>
    </div>
  );
}
