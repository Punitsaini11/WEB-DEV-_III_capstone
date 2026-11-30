import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import PetCard from "../components/PetCard.jsx";

export default function Favourites() {
  const { favIds } = useAuth();
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);

  // re-fetch whenever the favourite set changes so removed pets disappear
  useEffect(() => {
    api("/favourites").then(setFavs).finally(() => setLoading(false));
  }, [favIds]);

  return (
    <>
      <h2>My favourite pets</h2>
      {loading ? <p className="muted">Loading…</p> : favs.length === 0 ? (
        <p className="muted">You haven't favourited any pets yet.</p>
      ) : (
        <div className="grid">{favs.map((f) => <PetCard key={f._id} pet={f.pet} />)}</div>
      )}
    </>
  );
}
