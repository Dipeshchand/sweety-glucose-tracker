
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { register, clearAuthError } from "../features/auth/authSlice";
import { Droplets, ArrowRight } from "lucide-react";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) dispatch(clearAuthError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(register(form));

    if (register.fulfilled.match(result)) {
      navigate("/login", {
        state: { message: "Account created successfully. Please sign in." },
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] px-6">
      <header className="mx-auto flex max-w-[1440px] items-center py-7 sm:px-6 lg:px-16">
        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-xl bg-[#171717] p-2.5 text-white">
            <Droplets size={21} />
          </div>
          <span className="text-xl font-bold tracking-tight">sweety.</span>
        </Link>
      </header>

      <main className="mx-auto flex max-w-[1440px] justify-center px-2 pb-16 pt-10 sm:pt-14">
        <div className="w-full max-w-[440px]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
            Get started
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-[#171717]">
            Create account<span className="text-blue-600">.</span>
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            Create your account to start tracking your glucose readings.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                minLength={2}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                minLength={8}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-4 text-sm font-medium text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign in
            </Link>
          </p>

          <p className="mt-12 text-center text-xs text-slate-400">
            © 2026 Sweety. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
