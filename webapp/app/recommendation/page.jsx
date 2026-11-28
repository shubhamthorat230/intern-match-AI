"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import MatchCard from "../../components/MatchCard";
import { fetchRecommendations } from "../../lib/api";
import { useSessionGuard } from "../../lib/auth-guard";

const initialForm = {
  techStack: "",
  domains: "",
  experience: "Beginner",
  remoteOnly: true,
  paidOnly: false,
  gsocOnly: false,
  keywords: "",
  resume: ""
};

const experienceOptions = ["Beginner", "Intermediate", "Advanced"];

export default function RecommendationPage() {
  const { checking } = useSessionGuard("/login");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState([]);

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="rounded-3xl border border-white/10 px-6 py-4 text-white/70">
          Verifying session...
        </div>
      </main>
    );
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const buildPreferences = () => ({
    tech_stack: splitCsv(form.techStack),
    domains: splitCsv(form.domains),
    experience: form.experience,
    remote_only: form.remoteOnly,
    paid_only: form.paidOnly,
    gsoc_only: form.gsocOnly,
    keywords: splitCsv(form.keywords)
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = {
        preferences: buildPreferences(),
        resume_text: form.resume || undefined
      };
      const response = await fetchRecommendations(payload);
      setMatches(response.matches || []);
      toast.success(`Found ${response.total} internships`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black px-4 py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 lg:flex-row">
        <form
          onSubmit={handleSubmit}
          className="w-full rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-glass backdrop-blur-2xl lg:max-w-md"
        >
          <p className="text-sm uppercase tracking-[0.35em] text-white/60">
            InternMatch AI
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Find your perfect internship
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Select your preferences and let the recommendation engine surface the best
            opportunities.
          </p>

          <div className="mt-6 space-y-4">
            <Field
              label="Tech stack"
              placeholder="JavaScript, Python, React"
              name="techStack"
              value={form.techStack}
              onChange={handleChange}
            />
            <Field
              label="Preferred domains"
              placeholder="Web Development, AI/ML"
              name="domains"
              value={form.domains}
              onChange={handleChange}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">
                Experience level
              </label>
              <select
                name="experience"
                value={form.experience}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white"
              >
                {experienceOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">
                Keywords
              </label>
              <input
                type="text"
                name="keywords"
                placeholder="startup, fintech"
                value={form.keywords}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/40"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">
                Resume summary (optional)
              </label>
              <textarea
                name="resume"
                rows={3}
                placeholder="Paste relevant highlights..."
                value={form.resume}
                onChange={handleChange}
                className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/40"
              />
            </div>

            <div className="space-y-2 text-sm text-white/80">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="remoteOnly"
                  checked={form.remoteOnly}
                  onChange={handleChange}
                />
                Remote only
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="paidOnly"
                  checked={form.paidOnly}
                  onChange={handleChange}
                />
                Paid positions only
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="gsocOnly"
                  checked={form.gsocOnly}
                  onChange={handleChange}
                />
                GSoC opportunities only
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-2xl bg-white py-3 font-semibold text-slate-900 shadow-lg shadow-brand-indigo/30 transition hover:-translate-y-0.5 disabled:opacity-70"
          >
            {loading ? "Generating recommendations..." : "Run recommendation"}
          </button>
        </form>

        <section className="w-full space-y-4">
          <div className="rounded-[32px] border border-white/10 bg-white/5 px-6 py-4 text-white/80 backdrop-blur-2xl">
            {matches.length === 0
              ? "Fill the form to view personalized matches."
              : `Showing ${matches.length} opportunities.`}
          </div>

          <div className="space-y-4">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-white/80">{label}</label>
      <input
        {...props}
        className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/40"
      />
    </div>
  );
}

function splitCsv(value) {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

