import { useEffect, useState } from "react";

import {
  UserRound,
  Save,
  LoaderCircle,
  ArrowRight
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import TagInput from "../components/TagInput";
import ResumeUpload from "../components/ResumeUpload";

export default function Profile() {

  const { user } = useAuth();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState({

    fullName: user?.name || "",
    education: [],
    skills: [],
    experience: "",
    previousCompanies: [],
    interests: [],
    preferredRole: "",
    location: "",
    portfolio: "",
    github: ""

  });

  // Fetch saved profile

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const { data } = await api.get("/profile");

        setForm(prev => ({

          ...prev,

          fullName: data.profile.fullName || "",
          education: data.profile.education || [],
          skills: data.profile.skills || [],
          experience: data.profile.experience || "",
          previousCompanies:
            data.profile.previousCompanies || [],
          interests: data.profile.interests || [],
          preferredRole: data.profile.preferredRole || "",
          location: data.profile.location || "",
          portfolio: data.profile.portfolio || "",
          github: data.profile.github || ""

        }));

      } catch (error) {

        // A new user may not have a profile yet
        if (error.response?.status !== 404) {

          setLoadError("Unable to load your profile");

          toast.error("Unable to load profile");
        }

      } finally {

        setLoading(false);
      }
    };

    fetchProfile();

  }, []);

  // Handle normal input fields

  const handleChange = (e) => {

    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Handle array fields

  const updateField = (field, value) => {

    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Merge extracted resume information

  const handleExtract = (data) => {

    setForm(prev => ({

      ...prev,

      skills: [...new Set([
        ...prev.skills,
        ...(data.skills || [])
      ])],

      education: [...new Set([
        ...prev.education,
        ...(data.education || [])
      ])],

      github: prev.github || data.github || "",

      portfolio:
        prev.portfolio || data.portfolio || "",

      preferredRole:
        prev.preferredRole || data.preferredRole || ""

    }));
  };

  // Save profile in MongoDB

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!form.fullName.trim()) {
      return toast.error("Full name is required");
    }

    if (!form.preferredRole.trim()) {
      return toast.error("Enter your preferred role");
    }

    if (!form.skills.length) {
      return toast.error("Add at least one technical skill");
    }

    setSaving(true);

    try {

      await api.put("/profile", form);

      toast.success("Profile saved successfully");

      navigate("/discover");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to save profile"
      );

    } finally {

      setSaving(false);
    }
  };

  if (loading) {

    return (
      <div className="flex justify-center py-24">

        <LoaderCircle
          size={40}
          className="animate-spin text-indigo-600"
        />

      </div>
    );
  }

  if (loadError) {

    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">

        <p>{loadError}</p>

        <button
          onClick={() => window.location.reload()}
          className="mt-3 underline font-medium"
        >
          Retry
        </button>

      </div>
    );
  }

  const inputClass =
    "w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500";

  const fields = [

    {
      name: "fullName",
      label: "Full name",
      placeholder: "Enter your full name"
    },

    {
      name: "preferredRole",
      label: "Preferred role",
      placeholder: "e.g. Backend Developer"
    },

    {
      name: "location",
      label: "Location",
      placeholder: "e.g. Bengaluru, India"
    },

    {
      name: "experience",
      label: "Experience",
      placeholder: "e.g. Fresher or 1 year"
    },

    {
      name: "github",
      label: "GitHub profile",
      placeholder: "https://github.com/username"
    },

    {
      name: "portfolio",
      label: "Portfolio website",
      placeholder: "https://yourportfolio.com"
    }

  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Page heading */}

      <div className="flex items-center gap-4">

        <div className="bg-indigo-100 text-indigo-600 rounded-2xl p-4">

          <UserRound size={30} />

        </div>

        <div>

          <h1 className="text-3xl font-bold">
            My Profile
          </h1>

          <p className="text-slate-500 mt-1">
            Build your profile to receive personalized
            founder recommendations.
          </p>

        </div>

      </div>

      {/* Resume upload */}

      <ResumeUpload onExtract={handleExtract} />

      {/* Profile form */}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-7"
      >

        <div>

          <h2 className="text-xl font-bold">
            Professional Information
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Review and update your information before saving.
          </p>

        </div>

        <div className="grid md:grid-cols-2 gap-5">

          {fields.map(field => (

            <div key={field.name}>

              <label
                htmlFor={field.name}
                className="block text-sm font-medium mb-2"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                type="text"
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={
                  field.name === "fullName" ||
                  field.name === "preferredRole"
                }
                className={inputClass}
              />

            </div>

          ))}

        </div>

        <TagInput
          label="Technical Skills"
          values={form.skills}
          onChange={value =>
            updateField("skills", value)
          }
          placeholder="e.g. Node.js"
        />

        <TagInput
          label="Education"
          values={form.education}
          onChange={value =>
            updateField("education", value)
          }
          placeholder="e.g. B.Sc Information Technology"
        />

        <TagInput
          label="Previous Companies"
          values={form.previousCompanies}
          onChange={value =>
            updateField("previousCompanies", value)
          }
          placeholder="Enter previous company name"
        />

        <TagInput
          label="Professional Interests"
          values={form.interests}
          onChange={value =>
            updateField("interests", value)
          }
          placeholder="e.g. Artificial Intelligence"
        />

        {/* Save button */}

        <div className="border-t border-slate-200 pt-6 flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl"
          >

            {saving
              ? <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              : <Save size={20} />
            }

            {saving
              ? "Saving..."
              : "Save & Discover Founders"
            }

            {!saving && <ArrowRight size={18} />}

          </button>

        </div>

      </form>

    </div>
  );
}