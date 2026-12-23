import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Eye,
  Lock,
  LogOut,
  Mail,
  Phone,
  RotateCcw,
  Search,
  Video,
  X,
} from 'lucide-react';
import { Candidate, CandidateStatus } from '../types/hireflow';
import { formatPKTDateTime } from '../utils/scoring';
import {
  getAdminAuthenticated,
  getJobs,
  loadCandidates,
  resetDemoData,
  setAdminAuthenticated,
  updateCandidateStatus,
} from '../utils/storage';
import { Link } from '../utils/router';

const STATUS_OPTIONS: CandidateStatus[] = [
  'Shortlisted',
  'Interview Booked',
  'Hired',
  'Rejected',
];

const STATUS_BADGE: Record<CandidateStatus, string> = {
  Shortlisted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  'Interview Booked': 'bg-violet-500/15 text-violet-300 border-violet-500/35',
  Hired: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
};

export function AdminPage() {
  const jobs = getJobs();
  const jobMap = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);

  const [authenticated, setAuthenticated] = useState<boolean>(() => getAdminAuthenticated());
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [candidates, setCandidates] = useState<Candidate[]>(() => loadCandidates());
  const [activeTab, setActiveTab] = useState<'candidates' | 'interviews'>('candidates');
  const [jobFilter, setJobFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | CandidateStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  // Close modal with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCandidateId(null);
        setConfirmReset(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Re-sync candidates from localStorage on mount
  useEffect(() => {
    setCandidates(loadCandidates());
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin123') {
      setAdminAuthenticated(true);
      setAuthenticated(true);
      setAuthError('');
      setPasswordInput('');
      setCandidates(loadCandidates());
    } else {
      setAuthError('Incorrect password. Try again.');
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    setAuthenticated(false);
    setSelectedCandidateId(null);
  };

  const handleStatusChange = (id: string, nextStatus: CandidateStatus) => {
    const updated = updateCandidateStatus(id, nextStatus);
    setCandidates(updated);
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setCandidates(fresh);
    setConfirmReset(false);
    setSelectedCandidateId(null);
    setJobFilter('All');
    setStatusFilter('All');
    setSearchQuery('');
  };

  // Dashboard metrics
  const stats = useMemo(() => {
    const total = candidates.length;
    const shortlisted = candidates.filter(
      (c) => c.status === 'Shortlisted' || c.status === 'Interview Booked' || c.status === 'Hired'
    ).length;
    const rejected = candidates.filter((c) => c.status === 'Rejected').length;
    const booked = candidates.filter((c) => Boolean(c.interview)).length;
    const avgScore =
      total > 0 ? Math.round(candidates.reduce((sum, c) => sum + c.score, 0) / total) : 0;
    return { total, shortlisted, rejected, booked, avgScore };
  }, [candidates]);

  // Filtered & strictly ranked descending by score
  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...candidates]
      .filter((c) => {
        if (jobFilter !== 'All' && c.jobId !== jobFilter) return false;
        if (statusFilter !== 'All' && c.status !== statusFilter) return false;
        if (q) {
          const role = jobMap.get(c.jobId)?.title.toLowerCase() || '';
          return (
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            role.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt));
  }, [candidates, jobFilter, statusFilter, searchQuery, jobMap]);

  // Booked interviews sorted chronologically ascending
  const sortedInterviews = useMemo(() => {
    return candidates
      .filter((c) => Boolean(c.interview))
      .sort((a, b) => {
        const ta = new Date(a.interview!.isoDate).getTime();
        const tb = new Date(b.interview!.isoDate).getTime();
        return ta - tb;
      });
  }, [candidates]);

  if (!authenticated) {
    return (
      <div className="min-h-dvh bg-[#060B16] text-slate-100 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm p-7 rounded-2xl bg-[#0D1526] border border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
              <Lock className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-500">localStorage demo</span>
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-white tracking-tight">
            Recruiter CRM
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Enter your admin password to view ranked candidates and booked interviews.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-sm text-slate-300 mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Enter password"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#060B16] border border-slate-700 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
              />
            </div>
            {authError && <p className="text-sm text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full min-h-[48px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base transition-all"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
            <Link to="/" className="text-sm text-slate-400 hover:text-white transition-colors">
              Return to HireFlow AI
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#060B16] text-slate-100 overflow-x-clip flex flex-col">
      {/* Compact Admin Header */}
      <header className="sticky top-0 z-30 bg-[#060B16]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-base sm:text-lg font-bold text-white whitespace-nowrap shrink-0">
              HireFlow AI
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-sm text-slate-300 whitespace-nowrap hidden sm:inline">
              Recruiter CRM
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/70 hidden sm:inline-flex items-center whitespace-nowrap"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/70 inline-flex items-center gap-1.5 whitespace-nowrap"
              title="Reset demo data"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-rose-300 hover:bg-slate-800/70 inline-flex items-center gap-1.5 whitespace-nowrap"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Inline reset confirmation banner */}
        {confirmReset && (
          <div className="mb-6 p-4 rounded-2xl bg-[#1A1320] border border-rose-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-200">
              Reset all candidates and interview bookings back to the 8 seeded demo records?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetDemo}
                className="min-h-[44px] px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-semibold"
              >
                Reset Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-700 text-slate-200 text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Candidate Pipeline
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Ranked by AI screening score descending · {jobs.length} active roles · localStorage demo
            </p>
          </div>
        </div>

        {/* 5 Dashboard KPI Stats */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800/90">
            <p className="text-xs text-slate-400">Total Candidates</p>
            <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-semibold text-white">
              {stats.total}
            </p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800/90">
            <p className="text-xs text-slate-400">Shortlisted</p>
            <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-semibold text-emerald-400">
              {stats.shortlisted}
            </p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800/90">
            <p className="text-xs text-slate-400">Rejected</p>
            <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-semibold text-rose-400">
              {stats.rejected}
            </p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800/90">
            <p className="text-xs text-slate-400">Interviews Booked</p>
            <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-semibold text-violet-400">
              {stats.booked}
            </p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800/90 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-400">Average Score</p>
            <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-semibold text-white">
              {stats.avgScore}%
            </p>
          </div>
        </div>

        {/* Tab switcher: Candidates vs Interview Schedule */}
        <div className="mt-8 flex items-center gap-2 border-b border-slate-800/80 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('candidates')}
            className={`min-h-[44px] px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'candidates'
                ? 'border-emerald-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Ranked Candidates ({candidates.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('interviews')}
            className={`min-h-[44px] px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'interviews'
                ? 'border-violet-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Interview Schedule ({sortedInterviews.length})
          </button>
        </div>

        {activeTab === 'candidates' ? (
          <div className="mt-6 space-y-5">
            {/* Filters & Search */}
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or email..."
                  aria-label="Search candidates"
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0D1526] border border-slate-700/80 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                />
              </div>

              <select
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                aria-label="Filter by job"
                className="min-h-[44px] px-3.5 rounded-xl bg-[#0D1526] border border-slate-700/80 text-white text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              >
                <option value="All">All Roles</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.city})
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-2">
                {(['All', 'Shortlisted', 'Interview Booked', 'Hired', 'Rejected'] as const).map(
                  (st) => {
                    const active = statusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-300'
                            : 'bg-[#0D1526] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {filteredCandidates.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#0D1526] border border-slate-800 text-center">
                <p className="font-display text-lg font-semibold text-white">No candidates found</p>
                <p className="mt-1 text-sm text-slate-400">
                  Adjust your search or filter selections to view applicants.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setJobFilter('All');
                    setStatusFilter('All');
                  }}
                  className="mt-4 min-h-[44px] px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                {/* Desktop ranked table */}
                <div className="hidden md:block rounded-2xl bg-[#0D1526] border border-slate-800/90 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-[#0A1120]">
                          <th className="py-3 px-4">#</th>
                          <th className="py-3 px-4">Candidate</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Experience</th>
                          <th className="py-3 px-4 text-right">Score</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Skills</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 text-sm">
                        {filteredCandidates.map((cand, idx) => {
                          const role = jobMap.get(cand.jobId);
                          return (
                            <tr
                              key={cand.id}
                              onClick={() => setSelectedCandidateId(cand.id)}
                              className="hover:bg-[#121D33] cursor-pointer transition-colors"
                            >
                              <td className="py-3.5 px-4 font-mono-num text-slate-500">
                                {idx + 1}
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-medium text-white">{cand.name}</p>
                                <p className="text-xs text-slate-400">{cand.email}</p>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="text-slate-200">{role?.title || cand.jobId}</p>
                                <p className="text-xs text-slate-500">{role?.city}</p>
                              </td>
                              <td className="py-3.5 px-4 font-mono-num text-slate-300">
                                {cand.yearsExperience} yr{cand.yearsExperience === 1 ? '' : 's'}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <span
                                  className={`font-mono-num font-semibold ${
                                    cand.score >= 80
                                      ? 'text-emerald-400'
                                      : cand.score >= 60
                                      ? 'text-violet-300'
                                      : 'text-rose-400'
                                  }`}
                                >
                                  {cand.score}%
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-flex px-2.5 py-1 rounded-lg border text-xs font-medium whitespace-nowrap ${
                                    STATUS_BADGE[cand.status]
                                  }`}
                                >
                                  {cand.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 font-mono-num text-xs text-slate-400">
                                {cand.matchedSkills.length}/
                                {cand.matchedSkills.length + cand.missingSkills.length} matched
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedCandidateId(cand.id);
                                  }}
                                  className="min-h-[44px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium inline-flex items-center gap-1.5"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile stacked candidate cards */}
                <div className="md:hidden space-y-3">
                  {filteredCandidates.map((cand, idx) => {
                    const role = jobMap.get(cand.jobId);
                    return (
                      <article
                        key={cand.id}
                        className="p-4 rounded-2xl bg-[#0D1526] border border-slate-800/90"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-mono-num text-slate-500">Rank #{idx + 1}</p>
                            <h3 className="font-display text-base font-semibold text-white truncate">
                              {cand.name}
                            </h3>
                            <p className="text-xs text-slate-400 truncate">
                              {role?.title || cand.jobId} · {role?.city}
                            </p>
                          </div>
                          <span
                            className={`font-mono-num text-lg font-bold shrink-0 ${
                              cand.score >= 80
                                ? 'text-emerald-400'
                                : cand.score >= 60
                                ? 'text-violet-300'
                                : 'text-rose-400'
                            }`}
                          >
                            {cand.score}%
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-lg border font-medium ${
                              STATUS_BADGE[cand.status]
                            }`}
                          >
                            {cand.status}
                          </span>
                          <span className="font-mono-num text-slate-400">
                            {cand.matchedSkills.length}/
                            {cand.matchedSkills.length + cand.missingSkills.length} skills ·{' '}
                            {cand.yearsExperience}y exp
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedCandidateId(cand.id)}
                          className="mt-3 w-full min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium inline-flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          View Profile &amp; CV
                        </button>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ) : (
          /* Interview Schedule Section */
          <div className="mt-6">
            {sortedInterviews.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#0D1526] border border-slate-800 text-center">
                <p className="font-display text-lg font-semibold text-white">No interviews booked yet</p>
                <p className="mt-1 text-sm text-slate-400">
                  Shortlisted candidates who pick a time slot in the application chat will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedInterviews.map((cand) => {
                  const role = jobMap.get(cand.jobId);
                  const iv = cand.interview!;
                  return (
                    <article
                      key={cand.id}
                      className="p-5 rounded-2xl bg-[#0D1526] border border-slate-800/90 flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono-num text-xs font-medium text-violet-300 inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>{formatPKTDateTime(iv.isoDate)}</span>
                          </p>
                          <h3 className="mt-1.5 font-display text-lg font-semibold text-white truncate">
                            {cand.name}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {role?.title || cand.jobId} · {role?.company}
                          </p>
                        </div>
                        <span className="font-mono-num text-sm font-semibold text-emerald-400 shrink-0">
                          {cand.score}%
                        </span>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5 text-slate-400" />
                          {iv.mode}
                        </span>
                        <span className="font-mono-num text-slate-400">Ref: {iv.referenceCode}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedCandidateId(cand.id)}
                        className="mt-1 min-h-[44px] px-4 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-100 text-sm font-medium transition-colors"
                      >
                        Open Candidate Profile
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/70 py-5 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>HireFlow AI Recruiter CRM</span>
          <span>localStorage demo</span>
        </div>
      </footer>

      {/* Candidate Detail Modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedCandidateId(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0D1526] border border-slate-700/80 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-[#0D1526]/95 backdrop-blur-md px-5 py-4 border-b border-slate-800 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="candidate-modal-title"
                  className="font-display text-xl font-bold text-white truncate"
                >
                  {selectedCandidate.name}
                </h2>
                <p className="text-sm text-slate-400">
                  {jobMap.get(selectedCandidate.jobId)?.title || selectedCandidate.jobId} ·{' '}
                  {jobMap.get(selectedCandidate.jobId)?.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCandidateId(null)}
                aria-label="Close candidate details"
                className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Score & Progress */}
              <div className="p-4 rounded-2xl bg-[#060B16] border border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">AI match score</p>
                    <p className="mt-0.5 font-mono-num text-3xl font-bold text-white">
                      {selectedCandidate.score}%
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                      STATUS_BADGE[selectedCandidate.status]
                    }`}
                  >
                    {selectedCandidate.status}
                  </span>
                </div>
                <div className="mt-3 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      selectedCandidate.score >= 80
                        ? 'bg-emerald-400'
                        : selectedCandidate.score >= 60
                        ? 'bg-violet-400'
                        : 'bg-rose-400'
                    }`}
                    style={{ width: `${selectedCandidate.score}%` }}
                  />
                </div>
              </div>

              {/* Status update buttons */}
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">Update pipeline status</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STATUS_OPTIONS.map((status) => {
                    const active = selectedCandidate.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => handleStatusChange(selectedCandidate.id, status)}
                        className={`min-h-[44px] px-2.5 rounded-xl text-xs font-medium border transition-colors ${
                          active
                            ? STATUS_BADGE[status]
                            : 'bg-[#060B16] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact & Background */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-400">Contact</p>
                  <p className="text-slate-100 inline-flex items-center gap-2 break-all">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    {selectedCandidate.email}
                  </p>
                  <p className="text-slate-100 inline-flex items-center gap-2 font-mono-num">
                    <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                    {selectedCandidate.phone}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-400">Background</p>
                  <p className="text-slate-100">
                    Experience:{' '}
                    <span className="font-mono-num font-medium">
                      {selectedCandidate.yearsExperience} yr
                      {selectedCandidate.yearsExperience === 1 ? '' : 's'}
                    </span>
                  </p>
                  <p className="text-slate-100">Education: {selectedCandidate.education}</p>
                </div>
              </div>

              {/* Interview booking info if present */}
              {selectedCandidate.interview && (
                <div className="p-4 rounded-2xl bg-[#131229] border border-violet-500/35 text-sm space-y-1">
                  <p className="text-xs font-medium text-violet-300">Booked Interview</p>
                  <p className="font-mono-num text-white font-medium">
                    {formatPKTDateTime(selectedCandidate.interview.isoDate)}
                  </p>
                  <p className="text-slate-300">
                    {selectedCandidate.interview.mode} · Ref{' '}
                    <span className="font-mono-num text-violet-200">
                      {selectedCandidate.interview.referenceCode}
                    </span>
                  </p>
                </div>
              )}

              {/* Skill gap chips (matched vs missing) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-400 mb-2">
                    Matched skills ({selectedCandidate.matchedSkills.length})
                  </p>
                  {selectedCandidate.matchedSkills.length === 0 ? (
                    <p className="text-xs text-slate-500">None detected</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCandidate.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-rose-400 mb-2">
                    Missing skills ({selectedCandidate.missingSkills.length})
                  </p>
                  {selectedCandidate.missingSkills.length === 0 ? (
                    <p className="text-xs text-slate-500">All required skills matched</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCandidate.missingSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-500/10 border border-rose-500/25 text-rose-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Submitted CV Text */}
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">
                  Submitted CV text ({selectedCandidate.inputMode === 'cv' ? 'pasted CV' : 'quick form'})
                </p>
                <div className="p-4 rounded-xl bg-[#060B16] border border-slate-800 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {selectedCandidate.cvText}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
