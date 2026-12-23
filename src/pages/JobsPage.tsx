import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, MapPin, Search } from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { getJobs } from '../utils/storage';
import { Link } from '../utils/router';

export function JobsPage() {
  const allJobs = getJobs();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');

  const cities = useMemo(() => {
    const unique = Array.from(new Set(allJobs.map((j) => j.city)));
    return ['All', ...unique];
  }, [allJobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allJobs.filter((job) => {
      const matchesCity = cityFilter === 'All' || job.city === cityFilter;
      if (!matchesCity) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.city.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [allJobs, cityFilter, query]);

  return (
    <PublicLayout>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-400">Open roles</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Browse active openings across Pakistan
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Select a position to review full requirements, PKR compensation range, and apply directly through our quick guided chat.
          </p>
        </div>

        {/* Search & City Filter Bar */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, skill, or company..."
              aria-label="Search roles"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0D1526] border border-slate-700/80 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by city"
            className="flex flex-wrap items-center gap-2"
          >
            {cities.map((city) => {
              const active = cityFilter === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setCityFilter(city)}
                  className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-300'
                      : 'bg-[#0D1526] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {city === 'All' ? 'All Cities' : city}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-sm text-slate-400 font-mono-num">
          Showing {filtered.length} of {allJobs.length} roles
        </p>

        {filtered.length === 0 ? (
          <div className="mt-6 p-10 rounded-2xl bg-[#0D1526] border border-slate-800 text-center">
            <p className="font-display text-lg font-semibold text-white">No roles match that filter</p>
            <p className="mt-1.5 text-sm text-slate-400">
              Try clearing your search term or switching back to all cities.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCityFilter('All');
              }}
              className="mt-5 min-h-[44px] px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((job) => (
              <article
                key={job.id}
                className="flex flex-col p-6 sm:p-7 rounded-2xl bg-[#0D1526] border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white leading-snug">
                      <Link to={`/jobs/${job.id}`} className="hover:text-emerald-300 transition-colors">
                        {job.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      {job.company} · {job.type}
                    </p>
                  </div>
                  <p className="font-mono-num text-sm sm:text-base font-medium text-emerald-400 sm:text-right shrink-0">
                    {job.salaryRange}
                  </p>
                </div>

                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {job.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {job.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {job.experience}
                  </span>
                  <span className="font-mono-num">
                    {job.requiredSkills.length} key skills
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                  Key skills: <span className="text-slate-200">{job.requiredSkills.join(' · ')}</span>
                </p>

                <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    to={`/apply?job=${job.id}`}
                    className="flex-1 min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    Apply Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="min-h-[44px] px-5 rounded-xl border border-slate-700/80 hover:border-slate-500 text-slate-200 font-medium text-sm inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
