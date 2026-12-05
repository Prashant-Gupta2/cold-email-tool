import { useEffect, useState, useMemo, useCallback } from "react";

import {
  Mail,
  FileText,
  Send,
  AlertCircle,
  Clock,
  Search,
  Eye,
  RefreshCw,
  LoaderCircle
} from "lucide-react";

import api from "../services/api";

import StatusBadge from "../components/StatusBadge";
import EmailPreviewModal from "../components/EmailPreviewModal";

export default function OutreachHistory() {

  const [emails, setEmails] = useState([]);

  const [summary, setSummary] = useState({
    draft: 0,
    sending: 0,
    sent: 0,
    failed: 0
  });

  const [total, setTotal] = useState(0);

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedEmail, setSelectedEmail] = useState(null);

  // Fetch outreach history

  const fetchHistory = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const params = status === "all"
        ? {}
        : { status };

      const { data } = await api.get(
        "/emails/history",
        { params }
      );

      setEmails(data.outreach || []);

      setSummary(data.summary);

      setTotal(data.total);

    } catch (error) {

      setError(
        error.response?.data?.message ||
        "Unable to fetch outreach history"
      );

    } finally {

      setLoading(false);
    }

  }, [status]);

  useEffect(() => {

    fetchHistory();

  }, [fetchHistory]);

  // Search emails

  const filteredEmails = useMemo(() => {

    const keyword = search.trim().toLowerCase();

    return emails.filter(email =>

      [
        email.companyName,
        email.founderName,
        email.subject
      ].some(value =>
        (value || "").toLowerCase().includes(keyword)
      )

    );

  }, [emails, search]);

  const closePreview = useCallback(() => {

    setSelectedEmail(null);

  }, []);

  // Dashboard cards

  const cards = [

    {
      title: "Total Outreach",
      value: total,
      icon: Mail,
      color: "bg-indigo-100 text-indigo-700"
    },

    {
      title: "Drafts",
      value: summary.draft,
      icon: FileText,
      color: "bg-amber-100 text-amber-700"
    },

    {
      title: "Test Emails Sent",
      value: summary.sent,
      icon: Send,
      color: "bg-green-100 text-green-700"
    },

    {
      title: "Sending",
      value: summary.sending,
      icon: Clock,
      color: "bg-blue-100 text-blue-700"
    },

    {
      title: "Failed",
      value: summary.failed,
      icon: AlertCircle,
      color: "bg-red-100 text-red-700"
    }

  ];

  const filters = [

    { label: "All", value: "all" },
    { label: "Draft", value: "draft" },
    { label: "Sending", value: "sending" },
    { label: "Test Sent", value: "sent" },
    { label: "Failed", value: "failed" }

  ];

  const sentPercentage = total > 0
    ? Math.round((summary.sent / total) * 100)
    : 0;

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Outreach History
          </h1>

          <p className="text-slate-500 mt-2">
            Monitor your cold email activity and test sends.
          </p>

        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="flex items-center gap-2 border border-slate-300 bg-white px-4 py-2.5 rounded-xl hover:bg-slate-100"
        >

          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />

          Refresh

        </button>

      </div>

      {/* Statistics cards */}

      <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 gap-4">

        {cards.map(card => {

          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >

              <div className={`
                w-12 h-12 flex items-center
                justify-center rounded-xl
                ${card.color}
              `}>

                <Icon size={24} />

              </div>

              <h2 className="text-3xl font-bold mt-4">

                {loading || error ? "—" : card.value}

              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {card.title}
              </p>

            </div>
          );
        })}

      </div>

      {/* Outreach progress */}

      {!loading && !error && (

        <div className="bg-white border border-slate-200 p-6 rounded-2xl">

          <div className="flex justify-between items-center">

            <div>

              <h2 className="font-bold text-lg">
                Test Outreach Progress
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {summary.sent} of {total} emails test sent
              </p>

            </div>

            <span className="text-2xl font-bold text-indigo-600">

              {sentPercentage}%

            </span>

          </div>

          <div className="h-3 mt-5 rounded-full bg-slate-100 overflow-hidden">

            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{
                width: `${sentPercentage}%`
              }}
            />

          </div>

          <p className="text-xs text-slate-400 mt-3">
            This measures completed test sends, not delivery
            or founder response rates.
          </p>

        </div>

      )}

      {/* Outreach table */}

      <div className="bg-white border border-slate-200 rounded-2xl p-5">

        <h2 className="text-xl font-bold mb-5">
          Email Activity
        </h2>

        {/* Filters */}

        <div className="flex flex-wrap gap-2 mb-5">

          {filters.map(filter => (

            <button
              key={filter.value}
              onClick={() => setStatus(filter.value)}
              className={`
                px-4 py-2 rounded-lg
                text-sm font-medium transition
                ${status === filter.value
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }
              `}
            >

              {filter.label}

            </button>

          ))}

        </div>

        {/* Search */}

        <div className="relative max-w-md mb-5">

          <Search
            size={19}
            className="absolute left-3 top-3.5 text-slate-400"
          />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search company, founder or subject..."
            className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />

        </div>

        {loading ? (

          <LoaderCircle
            size={40}
            className="mx-auto my-16 animate-spin text-indigo-600"
          />

        ) : error ? (

          <div className="bg-red-50 text-red-700 p-4 rounded-xl">

            {error}

          </div>

        ) : !filteredEmails.length ? (

          <div className="text-center py-14">

            <Mail
              size={45}
              className="mx-auto text-slate-300"
            />

            <h3 className="font-semibold mt-4">
              No outreach records found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Generate an email to start tracking your activity.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left min-w-[800px]">

              <thead className="bg-slate-50">

                <tr className="text-xs uppercase text-slate-500">

                  <th className="p-4">Company</th>
                  <th className="p-4">Founder</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Action</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredEmails.map(email => (

                  <tr
                    key={email._id}
                    className="hover:bg-slate-50 transition"
                  >

                    <td className="p-4 font-semibold text-sm">
                      {email.companyName}
                    </td>

                    <td className="p-4 text-sm text-slate-600">
                      {email.founderName}
                    </td>

                    <td className="p-4 text-sm max-w-64">
                      {email.subject}
                    </td>

                    <td className="p-4">

                      <StatusBadge status={email.status} />

                    </td>

                    <td className="p-4 text-sm text-slate-500 whitespace-nowrap">

                      {new Date(
                        email.sentAt || email.createdAt
                      ).toLocaleDateString("en-IN")}

                    </td>

                    <td className="p-4">

                      <button
                        onClick={() => setSelectedEmail(email)}
                        className="flex items-center gap-2 text-indigo-600 font-medium text-sm"
                      >

                        <Eye size={17} />

                        View

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            <p className="text-sm text-slate-500 mt-5">

              Showing {filteredEmails.length} records
              from the latest available activity.

            </p>

          </div>

        )}

      </div>

      {/* Email preview modal */}

      {selectedEmail && (

        <EmailPreviewModal
          email={selectedEmail}
          onClose={closePreview}
        />

      )}

    </div>
  );
}