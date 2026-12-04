import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/register", form);
      const res = await api.post("/auth/login", { email: form.email, password: form.password });
      login(res.data);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">Create an account</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className="w-full rounded border px-3 py-2" name="name" placeholder="Full name" value={form.name} onChange={handleChange} required />
        <input className="w-full rounded border px-3 py-2" name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input className="w-full rounded border px-3 py-2" name="password" type="password" placeholder="Password (8+ characters)" value={form.password} onChange={handleChange} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded bg-teal-600 py-2 text-white">Sign up</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link to="/login" className="text-teal-700">Log in</Link></p>
    </main>
  );
}