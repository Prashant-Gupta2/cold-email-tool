import { useEffect, useState, useMemo } from "react";

import {
  Mail,
  Search,
  Trash2,
  Pencil,
  LoaderCircle,
  RefreshCw,
  Plus,
  AlertCircle
} from "lucide-react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import api from "../services/api";
import EmailEditor from "../components/EmailEditor";

export default function EmailDrafts() {

  const [drafts, setDrafts] = useState([]);
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [status, setStatus] = useState("draft");
  const [summary, setSummary] = useState(null);
  const [revision, setRevision] = useState(0);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editorBusy, setEditorBusy] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const busy = editorBusy || Boolean(deletingId);

  const refreshDrafts = () => setRevision(value => value + 1);

  useEffect(() => {
    const controller = new AbortController();

    const loadDrafts = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/emails/history", {
          params: { status },
          signal: controller.signal
        });
        if (controller.signal.aborted) return;
        setDrafts(data.outreach);
        setSummary(data.summary);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.response?.data?.message || "Unable to load emails");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadDrafts();
    return () => controller.abort();
  }, [status, revision]);

  // Search drafts

  const filteredDrafts = useMemo(() => {

    const keyword = search.trim().toLowerCase();

    return drafts.filter(draft => draft.status === status &&
      [
        draft.companyName,
        draft.founderName,
        draft.subject
      ].some(value =>
        (value || "").toLowerCase().includes(keyword)
      )

    );

  }, [drafts, search, status]);

  // Select a saved draft

  const selectDraft = (draft) => {

    if (busy) return;

    if (
      selectedDraft &&
      selectedDraft._id !== draft._id &&
      selectedDraft.status !== "sent"
    ) {

      const confirmed = window.confirm(
        "Switch drafts? Unsaved changes may be lost."
      );

      if (!confirmed) return;
    }

    setSelectedDraft(draft);
  };

  // Update draft after save or send

  const handleDraftUpdate = (updatedDraft) => {
    setSelectedDraft(updatedDraft);
    refreshDrafts();
  };

  // Delete draft

  const deleteDraft = async (id) => {

    if (busy) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this draft?"
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {

      await api.delete(`/emails/${id}`);

      refreshDrafts();

      if (selectedDraft?._id === id) {
        setSelectedDraft(null);
      }

      toast.success("Draft deleted successfully");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to delete draft"
      );

    } finally {

      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* Heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Email Drafts
          </h1>

          <p className="text-slate-500 mt-2">
            Review and manage your personalized cold emails.
          </p>

        </div>

        <div className="flex gap-3">

          <button
            onClick={refreshDrafts}
            disabled={loading || busy}
            className="flex items-center gap-2 bg-white border border-slate-300 px-4 py-2.5 rounded-xl"
          >

            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

          <Link
            to="/discover"
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl"
          >

            <Plus size={18} />

            New Email

          </Link>

        </div>

      </div>

      {error && (

        <div className="flex items-center gap-2 bg-red-50 text-red-700 p-4 rounded-xl">

          <AlertCircle size={20} />

          {error}

        </div>

      )}

      {/* Main layout */}

      <div className="grid xl:grid-cols-[1fr_1.3fr] gap-6 items-start">

        {/* Saved drafts */}

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">

          <div role="group" aria-label="Email status" className="flex flex-wrap gap-2">
            {[
              { value: "draft", label: "Drafts" },
              { value: "failed", label: "Failed sends" }
            ].map(item => (
              <button
                key={item.value}
                type="button"
                aria-pressed={status === item.value}
                disabled={busy}
                onClick={() => setStatus(item.value)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  status === item.value
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {item.label} ({summary?.[item.value] ?? "—"})
              </button>
            ))}
          </div>

          {/* Search */}

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label={status === "draft" ? "Search drafts" : "Search failed sends"}
              placeholder={status === "draft" ? "Search drafts..." : "Search failed sends..."}
              className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />

          </div>

          {!loading && !error && summary?.[status] > drafts.length && (
            <p className="text-sm text-slate-500">
              Showing the latest {drafts.length} of {summary[status]} {status === "draft" ? "drafts" : "failed sends"}.
              Search covers these {drafts.length} records.
            </p>
          )}

          {loading ? (

            <LoaderCircle
              size={36}
              className="animate-spin text-indigo-600 mx-auto my-10"
            />

          ) : error ? (

            <p className="text-sm text-red-600 text-center py-6">
              Could not load drafts.
            </p>

          ) : !filteredDrafts.length ? (

            <div className="text-center py-10">

              <Mail
                size={40}
                className="mx-auto text-slate-300"
              />

              <h3 className="font-semibold mt-4">
                {status === "draft" ? "No drafts found" : "No failed sends found"}
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                {search.trim()
                  ? "Try a different company, founder, or subject."
                  : status === "draft"
                    ? "Generate an email from Discover Founders."
                    : "Emails that fail to send will appear here for retry."}
              </p>

            </div>

          ) : (

            filteredDrafts.map(draft => (

              <article
                key={draft._id}
                className={`
                  border rounded-xl p-4 transition
                  ${selectedDraft?._id === draft._id
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:border-indigo-300"
                  }
                `}
              >

                <div className="flex justify-between items-start gap-3">

                  <h3 className="font-bold">
                    {draft.companyName}
                  </h3>

                  <span className={`
                    text-xs font-medium px-2 py-1 rounded-lg
                    ${draft.status === "failed"
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-700"
                    }
                  `}>

                    {draft.status}

                  </span>

                </div>

                <p className="text-sm text-slate-500 mt-1">
                  To: {draft.founderName}
                </p>

                <p className="text-sm font-medium mt-3">
                  {draft.subject}
                </p>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {draft.emailBody}
                </p>

                <p className="text-xs text-slate-400 mt-3">

                  {new Date(
                    draft.updatedAt || draft.createdAt
                  ).toLocaleDateString("en-IN")}

                </p>

                <div className="flex justify-between mt-4">

                  <button
                    disabled={busy}
                    onClick={() => selectDraft(draft)}
                    className="flex items-center gap-2 text-indigo-600 font-medium text-sm"
                  >

                    <Pencil size={16} />

                    {status === "failed" ? "Review and retry" : "Edit Draft"}

                  </button>

                  <button
                    disabled={busy}
                    onClick={() => deleteDraft(draft._id)}
                    aria-label={`Delete draft for ${draft.companyName}`}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >

                    {deletingId === draft._id
                      ? <LoaderCircle size={18} className="animate-spin" />
                      : <Trash2 size={18} />
                    }

                  </button>

                </div>

              </article>

            ))

          )}

        </section>

        {/* Reuse existing email editor */}

        <section className="min-w-0 xl:sticky xl:top-6">

          <EmailEditor
            draft={selectedDraft}
            onUpdate={handleDraftUpdate}
            busy={busy}
            onBusyChange={setEditorBusy}
          />

        </section>

      </div>

    </div>
  );
}
