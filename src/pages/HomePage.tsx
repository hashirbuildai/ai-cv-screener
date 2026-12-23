import React, { useState } from 'react';
import { ArrowRight, Briefcase, Clock, MapPin, MessageSquare } from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { getJobs } from '../utils/storage';
import { Link } from '../utils/router';

const HERO_IMG = '/src/assets/images/hero_hiring_studio_1797995898352.jpg';
const INTERVIEW_IMG = '/src/assets/images/interview_session_office_1797995900362.jpg';

export function HomePage() {
  const jobs = getJobs();
  const [heroErr, setHeroErr] = useState(false);
  const [interviewErr, setInterviewErr] = useState(false);

  const steps = [
    {
      num: '01',
      title: 'Post or select a role',
      desc: 'Define required skills, experience range, city, and PKR salary band once for each opening.',
    },
    {
      num: '02',
      title: 'Candidate pastes CV',
      desc: 'Applicants chat through a guided mobile flow—pasting CV text or entering skills in under 90 seconds.',
    },
    {
      num: '03',
      title: 'AI scores & skill-gap check',
      desc: 'Every submission is evaluated against required competencies with matched and missing skill insights for recruiters.',
    },
    {
      num: '04',
      title: 'Shortlisted auto-book interview',
      desc: 'Qualified candidates immediately pick an upcoming PKT interview slot and receive a confirmation code.',
    },
  ];

  const mobileStickyBar = (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#060B16]/95 backdrop-blur-md border-t border-slate-800/90 px-3 pt-2.5 pb-safe-bottom">
      <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
        <Link
          to="/apply"
          className="min-h-[44px] px-3 rounded-xl bg-emerald-500 active:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center whitespace-nowrap"
        >
          Screen my CV
        </Link>
        <Link
          to="/jobs"
          className="min-h-[44px] px-3 rounded-xl bg-[#0D1526] border border-slate-700/80 text-slate-100 font-medium text-sm flex items-center justify-center whitespace-nowrap"
        >
          View jobs
        </Link>
      </div>
    </div>
  );

  return (
    <PublicLayout stickyCta={mobileStickyBar}>
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 md:pt-16 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-emerald-400 tracking-wide">
              Built for hiring agencies &amp; companies in Pakistan
            </p>
            <h1 className="mt-4 font-display font-bold text-white tracking-tight leading-[1.08] text-[clamp(2.15rem,4.4vw,3.6rem)]">
              Screen 100s of CVs in minutes, not weeks.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Stop sorting through endless email attachments and WhatsApp PDFs. Candidates complete a fast guided chat, get assessed instantly against your role requirements, and strong matches book their own interview slot in PKT.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <Link
                to="/apply"
                className="min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
              >
                Screen My CV
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/jobs"
                className="min-h-[48px] px-4 rounded-xl text-slate-200 hover:text-white border border-slate-700/80 hover:border-slate-500 font-medium text-base inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0"
              >
                Browse 6 Open Roles
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[230px] sm:min-h-[300px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-slate-800/80 bg-[#0D1526]">
              {!heroErr ? (
                <img
                  src={HERO_IMG}
                  alt="Modern recruitment agency boardroom overlooking city skyline at twilight"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroErr(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0D1526] via-[#131C35] to-[#082420] flex flex-col items-center justify-center p-8 text-center">
                  <Briefcase className="w-10 h-10 text-emerald-400/80 mb-3" />
                  <p className="font-display text-lg font-semibold text-slate-100">HireFlow AI</p>
                  <p className="text-sm text-slate-400 mt-1">Structured CV screening &amp; interview scheduling</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#060B16]/80 via-[#060B16]/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
                <p className="text-sm font-medium text-slate-100">
                  Lahore · Karachi · Islamabad · Faisalabad
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Automated screening flows with direct Google Meet and in-office scheduling.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Stats Strip */}
        <div className="mt-10 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-white">6 Roles</p>
            <p className="mt-1 text-sm text-slate-400">Open across tech, sales, finance &amp; ops</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-white">90 sec</p>
            <p className="mt-1 text-sm text-slate-400">Average candidate chat completion</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-emerald-400">10× Faster</p>
            <p className="mt-1 text-sm text-slate-400">Shortlisting vs. manual CV review</p>
          </div>
          <div>
            <p className="font-mono-num text-2xl sm:text-3xl font-semibold text-violet-400">PKT Slots</p>
            <p className="mt-1 text-sm text-slate-400">Self-booked directly after screening</p>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="border-y border-slate-800/80 bg-[#080F1D]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="h-full min-h-[240px] rounded-2xl overflow-hidden border border-slate-800/80 bg-[#0D1526]">
                {!interviewErr ? (
                  <img
                    src={INTERVIEW_IMG}
                    alt="Hiring manager interviewing a candidate across a wooden conference table"
                    referrerPolicy="no-referrer"
                    onError={() => setInterviewErr(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0D1526] to-[#1A1636] flex items-center justify-center p-8">
                    <MessageSquare className="w-10 h-10 text-violet-400" />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col justify-center">
              <p className="text-sm font-medium text-violet-400">The hiring bottleneck</p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
                Recruiters spend hours reading CVs before a single interview happens.
              </h2>
              <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-2xl">
                Every open role in Lahore, Karachi, or Islamabad attracts hundreds of applicants. Manual sorting slows hiring managers down and lets top candidates accept other offers first.
              </p>

              <div className="mt-8 divide-y divide-slate-800/80 border-t border-slate-800/80">
                <div className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                  <span className="font-mono-num text-sm text-slate-400 sm:w-28 shrink-0">Slow review</span>
                  <p className="text-sm sm:text-base text-slate-200">
                    Reading 200+ unstructured PDFs takes 3 to 5 working days per position.
                  </p>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                  <span className="font-mono-num text-sm text-slate-400 sm:w-28 shrink-0">Missed fits</span>
                  <p className="text-sm sm:text-base text-slate-200">
                    Qualified talent gets buried while agencies manually skim inconsistent resume formats.
                  </p>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                  <span className="font-mono-num text-sm text-slate-400 sm:w-28 shrink-0">Call tag</span>
                  <p className="text-sm sm:text-base text-slate-200">
                    Back-and-forth phone calls just to agree on an interview time delay offers by a full week.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 scroll-mt-20">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-400">How it works</p>
          <h2 className="mt-3 font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
            From job post to booked interview in four straightforward steps.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          {steps.map((step) => (
            <div
              key={step.num}
              className="p-6 sm:p-7 rounded-2xl bg-[#0D1526] border border-slate-800/80 hover:border-slate-700 transition-colors"
            >
              <span className="font-mono-num text-sm font-medium text-emerald-400">{step.num}.</span>
              <h3 className="mt-3 font-display text-xl font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Jobs Preview Section (All 6 seeded jobs) */}
      <section className="border-t border-slate-800/80 bg-[#080F1D]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-violet-400">Open positions</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Active roles hiring now
              </h2>
            </div>
            <Link
              to="/jobs"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
            >
              Explore all roles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="flex flex-col p-6 rounded-2xl bg-[#0D1526] border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <h3 className="font-display text-lg font-semibold text-white leading-snug">
                  <Link to={`/jobs/${job.id}`} className="hover:text-emerald-300 transition-colors">
                    {job.title}
                  </Link>
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  {job.company} · {job.city} · {job.type}
                </p>
                <p className="mt-4 font-mono-num text-base font-medium text-emerald-400">
                  {job.salaryRange}
                </p>
                <p className="mt-3 text-sm text-slate-300 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>
                <div className="mt-4 flex items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {job.experience}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.city}
                  </span>
                </div>
                <div className="mt-auto pt-5 flex items-center gap-2.5">
                  <Link
                    to={`/apply?job=${job.id}`}
                    className="flex-1 min-h-[44px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    Apply
                  </Link>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-700/80 hover:border-slate-500 text-slate-200 font-medium text-sm inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#0E1A30] via-[#0D1526] to-[#13142C] border border-slate-800/90 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Ready to screen your CV for an open role?
            </h2>
            <p className="mt-2.5 text-base text-slate-300">
              Start a quick guided chat, share your experience, and pick an interview slot right away if your profile matches.
            </p>
          </div>
          <Link
            to="/apply"
            className="min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
          >
            Start Application Chat
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
