import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Rocket,
  Eye,
  EyeOff,
  CheckCircle,
  LoaderCircle
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {

    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {

      await login(form);

      toast.success("Login successful");

      navigate("/dashboard");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Login failed"
      );

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">

      {/* Left section */}

      <div className="hidden lg:flex flex-col justify-between bg-indigo-700 p-16 text-white">

        <div className="flex items-center gap-3">
          <Rocket size={36} />

          <h1 className="text-2xl font-bold">
            StartupConnect
          </h1>
        </div>

        <div>
          <h2 className="text-5xl font-bold leading-tight">
            Your next opportunity starts
            with a conversation.
          </h2>

          <p className="mt-6 text-lg text-indigo-200">
            Discover relevant founders and build
            meaningful professional connections.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Intelligent founder matching",
              "Personalized cold emails",
              "Track your outreach"
            ].map(item => (
              <div
                key={item}
                className="flex items-center gap-3"
              >
                <CheckCircle size={20} />

                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-indigo-200">
          StartupConnect — Find. Connect. Grow.
        </p>
      </div>

      {/* Right section */}

      <div className="flex items-center justify-center bg-white p-6">

        <div className="w-full max-w-md">

          <div className="mb-8">

            <h2 className="text-3xl font-bold text-slate-900">
              Welcome back
            </h2>

            <p className="mt-2 text-slate-500">
              Sign in to your StartupConnect account.
            </p>

          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="email"
                className="block mb-2 text-sm font-medium"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>

              <label
                htmlFor="password"
                className="block mb-2 text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-4 top-3.5 text-slate-500"
                >
                  {showPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />
                  }
                </button>

              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading && (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              )}

              {loading ? "Signing in..." : "Sign in"}

            </button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-500">

            Don't have an account?{" "}

            <Link
              to="/register"
              className="font-semibold text-indigo-600"
            >
              Sign up
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}