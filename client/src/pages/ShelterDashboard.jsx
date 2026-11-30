import { useEffect, useState } from "react";
import { api } from "../api.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Lightweight CSS bar chart (no chart library needed)
function Bars({ items, labelKey, valueKey, format = (x) => x }) {
  const max = Math.max(1, ...items.map((i) => i[valueKey]));
  if (!items.length) return <p className="muted">No data yet.</p>;
  return (
    <div className="bars">
      {items.map((i, idx) => (
        <div className="bar-row" key={idx}>
          <span className="bar-label">{format(i[labelKey], i)}</span>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(i[valueKey] / max) * 100}%` }} /></div>
          <span className="bar-val">{i[valueKey]}</span>
        </div>
      ))}
    </div>
  );
}

export default function ShelterDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/stats/shelter").then(setStats).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading…</p>;

  const pending = stats.applicationsByStatus.find((a) => a.status === "pending")?.count || 0;

  return (
    <>
      <h2>Shelter dashboard</h2>
      <div className="stats">
        <div className="card stat"><b>{stats.totalPets}</b><span>Total pets</span></div>
        <div className="card stat"><b>{stats.available}</b><span>Available</span></div>
        <div className="card stat"><b>{stats.adopted}</b><span>Adopted</span></div>
        <div className="card stat"><b>{pending}</b><span>Pending applications</span></div>
      </div>
      <div className="two-col">
        <div className="card pad">
          <h3>Adoptions per month</h3>
          <Bars items={stats.adoptionsPerMonth} labelKey="month" valueKey="count" format={(m, i) => `${MONTHS[m - 1]} ${i.year}`} />
        </div>
        <div className="card pad">
          <h3>Pets by species</h3>
          <Bars items={stats.petsBySpecies} labelKey="species" valueKey="count" />
        </div>
      </div>
    </>
  );
}
