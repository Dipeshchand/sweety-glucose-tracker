
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login, clearAuthError } from "../features/auth/authSlice";
import { Droplets, ArrowRight } from "lucide-react";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) dispatch(clearAuthError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(login(form));

    if (login.fulfilled.match(result)) {
      navigate("/");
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

      <main className="mx-auto flex max-w-[1440px] justify-center px-2 pb-16 pt-12 sm:pt-20">
        <div className="w-full max-w-[440px]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
            Welcome back
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-[#171717]">
            Sign in<span className="text-blue-600">.</span>
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            Access your personal glucose tracking dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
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
                placeholder="Enter your password"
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
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Create account
            </Link>
          </p>

          <p className="mt-16 text-center text-xs text-slate-400">
            © 2026 Sweety. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
