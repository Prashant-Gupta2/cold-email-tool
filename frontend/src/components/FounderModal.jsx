import { useEffect, useState } from "react";

import {
  X,
  Building2,
  GraduationCap,
  BriefcaseBusiness,
  ExternalLink,
  LoaderCircle
} from "lucide-react";

import api from "../services/api";

export default function FounderModal({
  selected,
  onClose
}) {

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    const fetchFounder = async () => {

      setLoading(true);
      setError("");

      try {

        const { data } = await api.get(
          `/startups/${selected.startupId}/founders/${selected.founderId}`
        );

        if (active) setDetails(data);

      } catch (error) {

        if (active) {
          setError(
            error.response?.data?.message ||
            "Unable to fetch founder profile"
          );
        }

      } finally {

        if (active) setLoading(false);
      }
    };

    fetchFounder();

    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {

      active = false;

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };

  }, [selected.startupId, selected.founderId, onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4"
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="founder-title"
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto"
      >

        <div className="flex justify-between items-center mb-6">

          <h2 id="founder-title" className="text-xl font-bold">
            Founder Profile
          </h2>

          <button
            onClick={onClose}
            aria-label="Close profile"
            className="p-2 rounded-lg hover:bg-slate-100"
          >

            <X size={22} />

          </button>

        </div>

        {loading ? (

          <LoaderCircle
            className="animate-spin text-indigo-600 mx-auto"
            size={36}
          />

        ) : error ? (

          <p className="text-red-600">{error}</p>

        ) : details && (

          <div className="space-y-6">

            <div>

              <h2 className="text-2xl font-bold">
                {details.founder.name}
              </h2>

              <p className="text-slate-500">
                {details.founder.designation}
                {" "}at {details.company.companyName}
              </p>

              <p className="text-green-700 font-semibold mt-2">
                {selected.matchScore}% profile match
              </p>

            </div>

            <section>

              <h3 className="flex items-center gap-2 font-semibold">

                <Building2 size={20} />

                About Company

              </h3>

              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {details.company.description}
              </p>

              {/ ^https?:\/\//i.test(details.company.website?.trim() || "") && null}

              {/^https?:\/\//i.test(details.company.website || "") && (

                <a
                  href={details.company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-indigo-600 text-sm mt-3"
                >
                  Visit website
                  <ExternalLink size={15} />
                </a>

              )}

            </section>

            <section>

              <h3 className="flex items-center gap-2 font-semibold">

                <GraduationCap size={20} />

                Education

              </h3>

              {details.founder.education?.length ? (

                details.founder.education.map((item, i) => (

                  <p key={i} className="text-sm text-slate-600 mt-2">
                    {item}
                  </p>

                ))

              ) : (

                <p className="text-sm text-slate-400 mt-2">
                  Education information unavailable.
                </p>

              )}

            </section>

            <section>

              <h3 className="flex items-center gap-2 font-semibold">

                <BriefcaseBusiness size={20} />

                Experience

              </h3>

              {details.founder.experience?.length ? (

                details.founder.experience.map((item, i) => (

                  <p key={i} className="text-sm text-slate-600 mt-2">
                    {item}
                  </p>

                ))

              ) : (

                <p className="text-sm text-slate-400 mt-2">
                  Experience information unavailable.
                </p>

              )}

            </section>

            {details.founder.bio && (

              <section>
                <h3 className="font-semibold">Biography</h3>
                <p className="text-sm text-slate-600 mt-2">
                  {details.founder.bio}
                </p>
              </section>

            )}

          </div>

        )}

      </div>

    </div>
  );
}