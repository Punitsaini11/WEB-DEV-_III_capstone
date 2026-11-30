import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { homeFor } from "./Login.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "adopter", shelterName: "" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(form);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) { setError(err.message); }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>Create your account</h2>
      <select value={form.role} onChange={set("role")}>
        <option value="adopter">I want to adopt a pet</option>
        <option value="shelter">I run a shelter</option>
      </select>
      <input placeholder="Full name" required value={form.name} onChange={set("name")} />
      {form.role === "shelter" && <input placeholder="Shelter name" required value={form.shelterName} onChange={set("shelterName")} />}
      <input type="email" placeholder="Email" required value={form.email} onChange={set("email")} />
      <input type="password" placeholder="Password (min 6 chars)" required minLength="6" value={form.password} onChange={set("password")} />
      {error && <p className="error">{error}</p>}
      <button className="btn">Sign up</button>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
