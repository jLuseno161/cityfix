import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/login", form);
      login(res.data);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">Log in</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input className="w-full rounded border px-3 py-2" name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input className="w-full rounded border px-3 py-2" name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded bg-teal-600 py-2 text-white">Log in</button>
      </form>
      <p className="mt-4 text-sm">No account? <Link to="/register" className="text-teal-700">Sign up</Link></p>
    </main>
  );
}