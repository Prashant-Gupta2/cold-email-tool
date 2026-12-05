import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Rocket, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

export default function Register() {

  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {

    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    if (form.password.length < 8) {
      return toast.error(
        "Password must contain at least 8 characters"
      );
    }

    setLoading(true);

    try {

      await register({
        name: form.name,
        email: form.email,
        password: form.password
      });

      toast.success("Account created successfully");

      navigate("/profile");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Registration failed"
      );

    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      label: "Full name",
      name: "name",
      type: "text",
      autoComplete: "name"
    },
    {
      label: "Email address",
      name: "email",
      type: "email",
      autoComplete: "email"
    },
    {
      label: "Password",
      name: "password",
      type: "password",
      autoComplete: "new-password"
    },
    {
      label: "Confirm password",
      name: "confirmPassword",
      type: "password",
      autoComplete: "new-password"
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">

      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-sm p-8 md:p-10">

        <div className="flex justify-center text-indigo-600 mb-4">
          <Rocket size={42} />
        </div>

        <h1 className="text-center text-3xl font-bold">
          Create your account
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Start connecting with startup founders.
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {fields.map(field => (

            <div key={field.name}>

              <label
                htmlFor={field.name}
                className="block mb-2 text-sm font-medium"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                type={field.type}
                name={field.name}
                autoComplete={field.autoComplete}
                value={form[field.name]}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
              />

            </div>

          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-semibold"
          >

            {loading && (
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
            )}

            {loading
              ? "Creating account..."
              : "Create account"
            }

          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-500">

          Already have an account?{" "}

          <Link
            to="/login"
            className="text-indigo-600 font-semibold"
          >
            Sign in
          </Link>

        </p>

      </div>
    </div>
  );
}