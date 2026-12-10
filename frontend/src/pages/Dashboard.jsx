import { useEffect, useState } from "react";

import {
  Mail,
  Send,
  FileText,
  Building2,
  ArrowRight,
  UserRound,
  AlertCircle
} from "lucide-react";

import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Dashboard() {

  const { user } = useAuth();

  const [stats, setStats] = useState({
    startups: 0,
    total: 0,
    draft: 0,
    sent: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchDashboard = async () => {

      try {

        const [startups, emails] = await Promise.all([
          api.get("/startups?limit=1"),
          api.get("/emails/history", { params: { summaryOnly: true } })
        ]);

        setStats({
          startups: startups.data.total,
          total: emails.data.total,
          draft: emails.data.summary.draft,
          sent: emails.data.summary.sent
        });

      } catch (error) {

        setError(
          error.response?.data?.message ||
          "Unable to load dashboard statistics"
        );

      } finally {

        setLoading(false);
      }
    };

    fetchDashboard();

  }, []);

  const cards = [
    {
      title: "Available Startups",
      value: stats.startups,
      icon: Building2,
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      title: "Total Outreach",
      value: stats.total,
      icon: Mail,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Email Drafts",
      value: stats.draft,
      icon: FileText,
      color: "bg-amber-100 text-amber-600"
    },
    {
      title: "Test Emails Sent",
      value: stats.sent,
      icon: Send,
      color: "bg-green-100 text-green-600"
    }
  ];

  return (
    <div className="space-y-8">

      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>

        <p className="text-slate-500 mt-2">
          Discover opportunities and manage
          your professional outreach.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-700 p-4 rounded-xl">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Statistics cards */}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {cards.map(card => {

          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
            >

              <div className={`
                w-12 h-12 rounded-xl
                flex items-center justify-center
                ${card.color}
              `}>
                <Icon size={23} />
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

      {/* Main action */}

      <div className="bg-linear-to-r from-indigo-700 to-violet-600 rounded-3xl p-8 md:p-12 text-white">

        <h2 className="text-3xl font-bold">
          Find your next opportunity
        </h2>

        <p className="mt-3 text-indigo-100 max-w-xl">
          Discover startup founders matched to your
          skills, education and professional interests.
          Create personalized emails and start
          meaningful conversations.
        </p>

        <Link
          to="/discover"
          className="inline-flex items-center gap-2 mt-6 bg-white text-indigo-700 font-semibold px-5 py-3 rounded-xl hover:bg-indigo-50"
        >
          Discover Founders

          <ArrowRight size={20} />
        </Link>

      </div>

      {/* Quick actions */}

      <div>

        <h2 className="text-xl font-bold mb-4">
          Quick Actions
        </h2>

        <div className="grid md:grid-cols-3 gap-5">

          {[
            {
              title: "Complete your profile",
              description: "Upload your resume and add skills.",
              icon: UserRound,
              path: "/profile"
            },
            {
              title: "Review email drafts",
              description: "Edit your personalized cold emails.",
              icon: Mail,
              path: "/emails"
            },
            {
              title: "Track outreach",
              description: "View your email activity.",
              icon: Send,
              path: "/outreach"
            }
          ].map(action => {

            const Icon = action.icon;

            return (
              <Link
                key={action.path}
                to={action.path}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-400 hover:shadow-sm transition"
              >

                <Icon
                  className="text-indigo-600 mb-3"
                  size={25}
                />

                <h3 className="font-semibold">
                  {action.title}
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                  {action.description}
                </p>

              </Link>
            );
          })}

        </div>

      </div>

    </div>
  );
}
