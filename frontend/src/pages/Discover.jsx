import {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef
} from "react";

import {
  Users,
  Mail,
  Send,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

import { Link } from "react-router-dom";

import toast from "react-hot-toast";
import api from "../services/api";

import FounderCard from "../components/FounderCard";
import FounderModal from "../components/FounderModal";
import EmailEditor from "../components/EmailEditor";

export default function Discover() {

  const [founders, setFounders] = useState([]);
  const [profile, setProfile] = useState(null);

  const [totalFounders, setTotalFounders] = useState(null);

  const [summary, setSummary] = useState(null);
  const [matchRevision, setMatchRevision] = useState(0);
  const [summaryRevision, setSummaryRevision] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsProfile, setNeedsProfile] = useState(false);

  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("");
  const [sortOrder, setSortOrder] = useState("highest");

  const [draft, setDraft] = useState(null);
  const [generatingId, setGeneratingId] = useState(null);
  const [editorBusy, setEditorBusy] = useState(false);

  const [selectedFounder, setSelectedFounder] =
    useState(null);

  const editorRef = useRef(null);

  const busy = Boolean(generatingId) || editorBusy;
  const hasResults = totalFounders !== null;

  useEffect(() => {
    const controller = new AbortController();
    api.get("/emails/history", {
      params: { summaryOnly: true },
      signal: controller.signal
    }).then(({ data }) => {
      if (!controller.signal.aborted) setSummary(data.summary);
    }).catch(() => {
      if (!controller.signal.aborted) setSummary(null);
    });
    return () => controller.abort();
  }, [matchRevision, summaryRevision]);

  useEffect(() => {
    const controller = new AbortController();
    const loadMatches = async () => {
      setLoading(true);
      setError("");
      setNeedsProfile(false);

      try {
        const { data } = await api.get("/startups/match", {
          params: { limit: 100 },
          // The backend waits up to 90 seconds for the ranking service.
          timeout: 120_000,
          signal: controller.signal
        });
        if (controller.signal.aborted) return;
        setFounders(data.recommendations);
        setTotalFounders(data.total);
        if (data.profile !== undefined) {
          setProfile(data.profile);
        } else {
          // The previous API serves the profile separately during a rolling deployment.
          setLoading(false);
          const fallback = await api.get("/profile", { signal: controller.signal })
            .catch(() => null);
          if (fallback && !controller.signal.aborted) setProfile(fallback.data.profile);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        const response = error.response;
        if (response?.data?.profile) setProfile(response.data.profile);
        if (response?.status === 404 || response?.status === 400) {
          setNeedsProfile(true);
          setProfile(response.data.profile ?? null);
          setFounders([]);
          setTotalFounders(null);
        } else {
          setError(response?.data?.message || "Unable to load recommendations");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadMatches();
    return () => controller.abort();
  }, [matchRevision]);

  // Industries available in recommendations

  const industries = useMemo(() => {

    return [...new Set(
      founders.map(item => item.industry)
    )].filter(Boolean).sort();

  }, [founders]);

  // Search, filtering and sorting

  const filteredFounders = useMemo(() => {

    const keyword = search.trim().toLowerCase();

    return founders

      .filter(founder => {

        const matchesSearch = [
          founder.companyName,
          founder.founderName,
          founder.industry
        ].some(value =>
          (value || "").toLowerCase().includes(keyword)
        );

        const matchesIndustry =
          !industry || founder.industry === industry;

        return matchesSearch && matchesIndustry;

      })

      .sort((a, b) => {

        return sortOrder === "highest"

          ? b.matchScore - a.matchScore

          : a.matchScore - b.matchScore;
      });

  }, [founders, search, industry, sortOrder]);

  // Generate cold email for selected founder

  const generateColdEmail = async (founder) => {

    if (busy) return;

    if (draft && draft.status !== "sent") {

      const confirmed = window.confirm(
        "Generate another email? Any unsaved changes in the current editor will be lost."
      );

      if (!confirmed) return;
    }

    setGeneratingId(founder.founderId);

    try {

      const { data } = await api.post(
        "/emails/generate",
        {
          startupId: founder.startupId,
          founderId: founder.founderId
        }
      );

      setDraft(data.outreach);

      toast.success("Personalized email generated");

      setSummaryRevision(value => value + 1);

      editorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to generate email"
      );

    } finally {

      setGeneratingId(null);
    }
  };

  // Update editor after saving or sending

  const handleDraftUpdate = (updatedDraft) => {

    setDraft(updatedDraft);

    setSummaryRevision(value => value + 1);
  };

  const closeFounderModal = useCallback(() => {

    setSelectedFounder(null);

  }, []);

  const stats = [

    {
      title: "Recommended Founders",
      value: totalFounders,
      icon: Users,
      color: "bg-indigo-50 text-indigo-700 border-indigo-100"
    },

    {
      title: "Email Drafts",
      value: summary?.draft,
      icon: Mail,
      color: "bg-amber-50 text-amber-700 border-amber-100"
    },

    {
      title: "Test Emails Sent",
      value: summary?.sent,
      icon: Send,
      color: "bg-green-50 text-green-700 border-green-100"
    }

  ];

  return (
    <div className="space-y-6">

      {/* Heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Discover relevant founders
          </h1>

          <p className="text-slate-500 mt-2">
            Get matched with Indian startup founders
            based on your professional profile.
          </p>

        </div>

        <button
          onClick={() => setMatchRevision(value => value + 1)}
          disabled={loading || busy}
          className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-xl bg-white hover:bg-slate-100"
        >

          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Matches

        </button>

      </div>

      {/* Statistics */}

      <div className="grid sm:grid-cols-3 gap-4">

        {stats.map(item => {

          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`border rounded-2xl p-5 flex items-center gap-4 ${item.color}`}
            >

              <Icon size={32} />

              <div>

                <h2 className="text-3xl font-bold">
                  {item.value ?? "—"}
                </h2>

                <p className="text-sm">
                  {item.title}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* Candidate profile summary */}

      {profile && (

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center gap-5">

          <div className="w-14 h-14 flex items-center justify-center bg-indigo-100 text-indigo-700 font-bold text-xl rounded-full">

            {profile.fullName?.charAt(0).toUpperCase()}

          </div>

          <div>

            <h3 className="font-bold">
              Your Profile
            </h3>

            <p className="text-sm text-slate-500">
              {profile.fullName}
            </p>

          </div>

          <div className="flex-1">

            <p className="text-sm">

              <strong>Preferred Role:</strong>
              {" "}{profile.preferredRole}

            </p>

            <div className="flex flex-wrap gap-2 mt-2">

              {profile.skills?.slice(0, 6).map(skill => (

                <span
                  key={skill}
                  className="bg-indigo-50 text-indigo-700 rounded-lg px-2 py-1 text-xs"
                >
                  {skill}
                </span>

              ))}

            </div>

          </div>

          <Link
            to="/profile"
            className="text-indigo-600 font-semibold text-sm"
          >
            Edit Profile
          </Link>

        </div>

      )}

      {/* Missing candidate profile */}

      {needsProfile && (

        <div className="bg-indigo-50 border border-indigo-200 p-8 rounded-2xl text-center">

          <h2 className="text-xl font-bold">
            Complete your profile first
          </h2>

          <p className="text-slate-600 mt-2">
            Add your skills and education to receive
            personalized founder recommendations.
          </p>

          <Link
            to="/profile"
            className="inline-block mt-5 bg-indigo-600 text-white px-6 py-3 rounded-xl"
          >
            Complete Profile
          </Link>

        </div>

      )}

      {/* Error message */}

      {error && (

        <div className="flex items-center gap-3 bg-red-50 text-red-700 p-4 rounded-xl">

          <AlertCircle size={22} />

          {error}{hasResults && " Showing your previous matches."}

        </div>

      )}

      {/* Main layout */}

      {!needsProfile && (!error || hasResults) && (

        <div className="grid grid-cols-1 2xl:grid-cols-[1.4fr_1fr] gap-6 items-start">

          {/* Left column */}

          <section className="space-y-5 min-w-0">

            {/* Search and filter */}

            <div className="flex flex-wrap gap-3">

              <div className="relative flex-1 min-w-48">

                <Search
                  size={19}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search company or founder..."
                  aria-label="Search founders"
                  className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />

              </div>

              <select
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                aria-label="Filter by industry"
                className="bg-white border border-slate-300 px-3 py-3 rounded-xl text-sm"
              >

                <option value="">
                  All Industries
                </option>

                {industries.map(item => (

                  <option key={item} value={item}>
                    {item}
                  </option>

                ))}

              </select>

              <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
                aria-label="Sort by match score"
                className="bg-white border border-slate-300 px-3 py-3 rounded-xl text-sm"
              >

                <option value="highest">
                  Highest Match
                </option>

                <option value="lowest">
                  Lowest Match
                </option>

              </select>

            </div>

            {/* Recommendations */}

            {loading && hasResults && (
              <p role="status" className="text-sm text-slate-500">
                Refreshing matches…
              </p>
            )}

            {loading && !hasResults ? (

              <div className="flex flex-col items-center py-24 gap-4">

                <LoaderCircle
                  size={40}
                  className="animate-spin text-indigo-600"
                />

                <p className="text-sm text-slate-500">
                  Finding relevant founders...
                </p>

              </div>

            ) : !filteredFounders.length ? (

              <div className="bg-white border border-slate-200 p-10 text-center rounded-2xl">

                <Users size={38} className="mx-auto text-slate-400" />

                <h3 className="font-bold mt-4">
                  No founders found
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                  Try changing your search or filters.
                </p>

              </div>

            ) : (

              <>

                <p className="text-sm text-slate-500">
                  Showing {filteredFounders.length}
                  {" "}founder {filteredFounders.length === 1 ? "recommendation" : "recommendations"}
                </p>

                {filteredFounders.map((founder, index) => (

                  <FounderCard
                    key={founder.founderId}
                    founder={founder}
                    rank={index + 1}
                    onGenerate={generateColdEmail}
                    onView={setSelectedFounder}
                    generating={
                      generatingId === founder.founderId
                    }
                    selected={
                      draft?.founderId === founder.founderId
                    }
                  />

                ))}

              </>

            )}

          </section>

          {/* Right column */}

          <section
            ref={editorRef}
            className="min-w-0 2xl:sticky 2xl:top-6"
          >

            <EmailEditor
              draft={draft}
              onUpdate={handleDraftUpdate}
              busy={busy}
              onBusyChange={setEditorBusy}
            />

          </section>

        </div>

      )}

      {/* Founder details modal */}

      {selectedFounder && (

        <FounderModal
          selected={selectedFounder}
          onClose={closeFounderModal}
        />

      )}

    </div>
  );
}
