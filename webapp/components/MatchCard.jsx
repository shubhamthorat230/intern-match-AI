"use client";

export default function MatchCard({ match }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg shadow-black/30 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-white/60">
            {match.source || "Dataset"}
          </p>
          <h3 className="mt-1 text-2xl font-semibold text-white">{match.company}</h3>
          <p className="text-white/70">{match.position}</p>
        </div>
        <div className="rounded-2xl bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200">
          {match.experience_level}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-sm text-white/70">
        <span className="rounded-2xl border border-white/15 px-3 py-1">
          {match.location}
        </span>
        <span className="rounded-2xl border border-white/15 px-3 py-1">
          {match.duration}
        </span>
        <span className="rounded-2xl border border-white/15 px-3 py-1">
          {match.stipend}
        </span>
      </div>

      <div className="mt-4 text-sm text-white/80">
        {match.description}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {match.required_tech?.map((tech) => (
          <span
            key={tech}
            className="rounded-xl bg-white/10 px-3 py-1 text-xs font-semibold text-white/80"
          >
            {tech}
          </span>
        ))}
      </div>

      {match.url && match.url !== "#" ? (
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={match.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5"
          >
            Apply now
          </a>
        </div>
      ) : null}
    </div>
  );
}

