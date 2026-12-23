import React from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, MapPin, Video } from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { getJobById, getJobs } from '../utils/storage';
import { Link } from '../utils/router';

export function JobDetailPage({ jobId }: { jobId: string }) {
  const job = getJobById(jobId);
  const related = getJobs().filter((j) => j.id !== jobId).slice(0, 3);

  if (!job) {
    return (
      <PublicLayout>
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Role not found</h1>
          <p className="mt-3 text-slate-400">
            This position may have closed or the link may be outdated.
          </p>
          <Link
            to="/jobs"
            className="mt-6 min-h-[44px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center"
          >
            Back to Open Roles
          </Link>
        </section>
      </PublicLayout>
    );
  }

  const mobileApplySticky = (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#060B16]/95 backdrop-blur-md border-t border-slate-800 px-4 pt-2.5 pb-safe-bottom">
      <Link
        to={`/apply?job=${job.id}`}
        className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-500 active:bg-emerald-400 text-slate-950 font-semibold text-base flex items-center justify-center gap-2"
      >
        Apply for {job.title}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );

  return (
    <PublicLayout stickyCta={mobileApplySticky}>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All Open Roles
        </Link>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main role content */}
          <div className="lg:col-span-8">
            <p className="text-sm text-emerald-400 font-medium">{job.company}</p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {job.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-500" />
                {job.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-500" />
                {job.experience}
              </span>
              <span>{job.type}</span>
              <span className="inline-flex items-center gap-1.5">
                <Video className="w-4 h-4 text-slate-500" />
                {job.interviewMode}
              </span>
            </div>

            <div className="mt-8 pt-8 border-t border-slate-800/80">
              <h2 className="font-display text-xl font-semibold text-white">About the role</h2>
              <p className="mt-3 text-base text-slate-300 leading-relaxed">{job.description}</p>
            </div>

            <div className="mt-8 pt-8 border-t border-slate-800/80">
              <h2 className="font-display text-xl font-semibold text-white">Key responsibilities</h2>
              <ul className="mt-4 space-y-3">
                {job.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-8 border-t border-slate-800/80">
              <h2 className="font-display text-xl font-semibold text-white">Required skills</h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Highlight these skills when pasting your CV or completing the short application form.
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {job.requiredSkills.map((skill) => (
                  <div
                    key={skill}
                    className="py-2.5 px-3.5 rounded-xl bg-[#0D1526] border border-slate-800 text-sm text-slate-100"
                  >
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right sticky apply summary card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-2xl bg-[#0D1526] border border-slate-800/90">
            <p className="text-xs font-medium text-slate-400">Monthly compensation</p>
            <p className="mt-1 font-mono-num text-xl font-semibold text-emerald-400">
              {job.salaryRange}
            </p>
            <div className="mt-5 pt-5 border-t border-slate-800 space-y-3 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-slate-400">City</span>
                <span className="text-slate-100 font-medium text-right">{job.city}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-slate-400">Work type</span>
                <span className="text-slate-100 font-medium text-right">{job.type}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-slate-400">Experience</span>
                <span className="text-slate-100 font-medium text-right">{job.experience}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-slate-400">Interview</span>
                <span className="text-slate-100 font-medium text-right">{job.interviewMode}</span>
              </div>
            </div>

            <Link
              to={`/apply?job=${job.id}`}
              className="mt-6 w-full min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2 transition-all"
            >
              Apply for This Role
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="mt-3 text-xs text-slate-400 text-center leading-relaxed">
              Takes about 90 seconds. Paste your CV text or enter skills manually.
            </p>
          </aside>
        </div>

        {/* Related jobs */}
        <div className="mt-14 pt-10 border-t border-slate-800/80">
          <h2 className="font-display text-xl font-semibold text-white">Other open roles</h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/jobs/${r.id}`}
                className="p-5 rounded-2xl bg-[#0D1526] border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <p className="font-display font-semibold text-white">{r.title}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {r.company} · {r.city}
                </p>
                <p className="mt-3 font-mono-num text-sm text-emerald-400">{r.salaryRange}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
