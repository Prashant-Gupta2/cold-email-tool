import {
  Building2,
  Mail,
  UserRound,
  Sparkles,
  Target,
  LoaderCircle
} from "lucide-react";

export default function FounderCard({
  founder,
  rank,
  onGenerate,
  onView,
  generating,
  selected
}) {

  const initials = founder.founderName
    .split(" ")
    .slice(0, 2)
    .map(name => name[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`
        bg-white border rounded-2xl p-5
        transition hover:shadow-md
        ${selected
          ? "border-indigo-500 ring-1 ring-indigo-500"
          : "border-slate-200"
        }
      `}
    >

      <div className="flex flex-wrap items-center gap-4">

        {/* Rank */}

        <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg text-xs font-bold">
          #{rank}
        </span>

        {/* Founder avatar */}

        <div className="w-14 h-14 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">
          {initials}
        </div>

        {/* Founder information */}

        <div className="flex-1 min-w-0">

          <h2 className="font-bold text-lg">
            {founder.founderName}
          </h2>

          <p className="text-sm text-slate-500">
            {founder.designation} at {founder.companyName}
          </p>

          <div className="flex flex-wrap gap-2 mt-2">

            <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md text-xs">
              <Building2 size={13} />
              {founder.companyName}
            </span>

            <span className="bg-slate-100 px-2 py-1 rounded-md text-xs">
              {founder.industry}
            </span>

          </div>

        </div>

        {/* Match score */}

        <div className="bg-green-50 text-green-700 rounded-xl px-4 py-3 text-center">

          <div className="flex items-center justify-center gap-1 text-xs">
            <Target size={15} />
            Match Score
          </div>

       <h3 className="text-2xl font-bold mt-1">
       {Math.round(founder.matchScore * 100)}%
       </h3>

        </div>

      </div>

      {/* Matching reasons */}

      <div className="mt-4 bg-indigo-50 rounded-xl p-4">

        <div className="flex items-center gap-2 font-semibold text-sm text-indigo-700">

          <Sparkles size={17} />

          Why this match?

        </div>

        <div className="mt-2 space-y-1">

          {founder.reasons?.map((reason, index) => (

            <p
              key={index}
              className="text-sm text-slate-600"
            >
              • {reason}
            </p>

          ))}

        </div>

      </div>

      {/* Common skills */}

      {!!founder.commonSkills?.length && (

        <div className="flex flex-wrap gap-2 mt-4">

          {founder.commonSkills.map(skill => (

            <span
              key={skill}
              className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-700"
            >
              {skill}
            </span>

          ))}

        </div>

      )}

      {/* Buttons */}

      <div className="flex flex-wrap gap-3 mt-5">

        <button
          onClick={() => onView(founder)}
          className="flex-1 flex items-center justify-center gap-2 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
        >

          <UserRound size={17} />

          View Profile

        </button>

        <button
          disabled={generating}
          onClick={() => onGenerate(founder)}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2.5 text-sm font-medium"
        >

          {generating
            ? <LoaderCircle size={17} className="animate-spin" />
            : <Mail size={17} />
          }

          {generating ? "Generating..." : "Generate Email"}

        </button>

      </div>

    </div>
  );
}