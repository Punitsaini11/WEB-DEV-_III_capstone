import { useEffect, useState } from "react";
import { api } from "../api.js";
import PetCard from "../components/PetCard.jsx";

const empty = { search: "", species: "", breed: "", minAge: "", maxAge: "", vaccinated: false };

export default function Home() {
  const [filters, setFilters] = useState(empty);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ pets: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // debounce filters so we don't hit the API on every keystroke
  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true); setError("");
      const params = new URLSearchParams({ page });
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      try { setData(await api(`/pets?${params}`)); }
      catch (e) { setError(e.message); }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page]);

  const set = (k) => (e) => {
    setPage(1);
    setFilters({ ...filters, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  };

  return (
    <>
      <section className="hero">
        <h1>Find your new best friend 🐶🐱</h1>
        <p>Browse pets from verified shelters and apply to adopt in minutes.</p>
      </section>

      <div className="card filters">
        <input placeholder="Search by name…" value={filters.search} onChange={set("search")} />
        <select value={filters.species} onChange={set("species")}>
          <option value="">All species</option>
          {["dog", "cat", "rabbit", "bird", "other"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input placeholder="Breed" value={filters.breed} onChange={set("breed")} />
        <input type="number" min="0" placeholder="Min age" value={filters.minAge} onChange={set("minAge")} />
        <input type="number" min="0" placeholder="Max age" value={filters.maxAge} onChange={set("maxAge")} />
        <label className="check"><input type="checkbox" checked={filters.vaccinated} onChange={set("vaccinated")} /> Vaccinated only</label>
        <button className="btn btn-outline btn-sm" onClick={() => { setFilters(empty); setPage(1); }}>Reset</button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Loading pets…</p> : data.pets.length === 0 ? (
        <p className="muted">No pets match your filters.</p>
      ) : (
        <div className="grid">{data.pets.map((p) => <PetCard key={p._id} pet={p} />)}</div>
      )}

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn btn-sm btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn btn-sm btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
    </>
  );
}
