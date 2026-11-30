import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";

const blank = { name: "", species: "dog", breed: "", age: "", gender: "male", vaccinated: false, vaccinationDetails: "", photoUrl: "", description: "" };

export default function PetForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  useEffect(() => { if (id) api(`/pets/${id}`).then((p) => setForm({ ...blank, ...p })).catch((e) => setError(e.message)); }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api(id ? `/pets/${id}` : "/pets", { method: id ? "PUT" : "POST", body: { ...form, age: Number(form.age) } });
      navigate("/shelter/pets");
    } catch (err) { setError(err.message); }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>{id ? "Edit pet" : "Add a new pet"}</h2>
      <input placeholder="Name" required value={form.name} onChange={set("name")} />
      <div className="two-col">
        <select value={form.species} onChange={set("species")}>
          {["dog", "cat", "rabbit", "bird", "other"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={form.gender} onChange={set("gender")}><option>male</option><option>female</option></select>
      </div>
      <input placeholder="Breed" required value={form.breed} onChange={set("breed")} />
      <input type="number" min="0" step="0.5" placeholder="Age (years)" required value={form.age} onChange={set("age")} />
      <label className="check"><input type="checkbox" checked={form.vaccinated} onChange={set("vaccinated")} /> Vaccinated</label>
      {form.vaccinated && <input placeholder="Vaccination details (e.g. Rabies, DHPP)" value={form.vaccinationDetails} onChange={set("vaccinationDetails")} />}
      <input placeholder="Photo URL" value={form.photoUrl} onChange={set("photoUrl")} />
      {form.photoUrl && <img className="preview" src={form.photoUrl} alt="preview" onError={(e) => (e.target.style.display = "none")} />}
      <textarea rows="4" placeholder="Description" value={form.description} onChange={set("description")} />
      {error && <p className="error">{error}</p>}
      <button className="btn">{id ? "Save changes" : "Create listing"}</button>
    </form>
  );
}
