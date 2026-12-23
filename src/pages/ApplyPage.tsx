import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Video,
} from 'lucide-react';
import { PublicLayout } from '../components/Layout';
import { Candidate, InterviewBooking, InterviewSlot, Job } from '../types/hireflow';
import {
  generateReferenceCode,
  generateUpcomingSlots,
  scoreCandidateAgainstJob,
} from '../utils/scoring';
import { addCandidate, attachInterviewBooking, getJobById, getJobs } from '../utils/storage';
import { Link, useRouter } from '../utils/router';

type Step =
  | 'select_job'
  | 'name'
  | 'contact'
  | 'input_mode'
  | 'cv_input'
  | 'form_input'
  | 'analyzing'
  | 'result_slot'
  | 'confirmed'
  | 'result_decline';

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user';
  text: string;
}

const EXP_OPTIONS = [
  { label: '0–1 year', years: 0 },
  { label: '1–2 years', years: 1 },
  { label: '2–3 years', years: 2 },
  { label: '3–5 years', years: 4 },
  { label: '5+ years', years: 6 },
];

const EDU_OPTIONS = [
  'Matric / O-Levels',
  'Intermediate / Diploma',
  "Bachelor's Degree",
  "Master's / Professional Cert",
];

function makeId() {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ApplyPage() {
  const { search } = useRouter();
  const jobs = getJobs();

  const preselectedJob = useMemo(() => {
    const params = new URLSearchParams(search);
    const id = params.get('job');
    return id ? getJobById(id) : undefined;
  }, [search]);

  const [step, setStep] = useState<Step>(() => (preselectedJob ? 'name' : 'select_job'));
  const [selectedJob, setSelectedJob] = useState<Job | null>(() => preselectedJob || null);
  const [candidateName, setCandidateName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [contactError, setContactError] = useState('');
  const [nameError, setNameError] = useState('');

  const [cvText, setCvText] = useState('');
  const [cvError, setCvError] = useState('');

  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [customSkillsList, setCustomSkillsList] = useState<string[]>([]);
  const [selectedExp, setSelectedExp] = useState<number | null>(null);
  const [selectedEdu, setSelectedEdu] = useState<string>('');
  const [formError, setFormError] = useState('');

  const [savedCandidateId, setSavedCandidateId] = useState<string | null>(null);
  const [friendlyStrengths, setFriendlyStrengths] = useState<string[]>([]);
  const [upcomingSlots, setUpcomingSlots] = useState<InterviewSlot[]>([]);
  const [booking, setBooking] = useState<InterviewBooking | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (preselectedJob) {
      return [
        {
          id: 'greet-1',
          sender: 'agent',
          text: `Hi! Welcome to HireFlow AI. Let’s walk through your application for ${preselectedJob.title} at ${preselectedJob.company} (${preselectedJob.city}). It only takes about a minute.`,
        },
        {
          id: 'greet-2',
          sender: 'agent',
          text: 'First, what is your full name?',
        },
      ];
    }
    return [
      {
        id: 'greet-1',
        sender: 'agent',
        text: 'Hi! Welcome to HireFlow AI. I can help you apply for an open role and schedule your interview right away if it’s a good fit.',
      },
      {
        id: 'greet-2',
        sender: 'agent',
        text: 'Which position would you like to apply for today?',
      },
    ];
  });

  const endRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, step]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const pushMessages = (items: Omit<ChatMessage, 'id'>[]) => {
    setMessages((prev) => [...prev, ...items.map((item) => ({ ...item, id: makeId() }))]);
  };

  const resetChat = (keepJob = false) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setCandidateName('');
    setEmail('');
    setPhone('');
    setNameError('');
    setContactError('');
    setCvText('');
    setCvError('');
    setSelectedSkills([]);
    setCustomSkill('');
    setCustomSkillsList([]);
    setSelectedExp(null);
    setSelectedEdu('');
    setFormError('');
    setSavedCandidateId(null);
    setFriendlyStrengths([]);
    setUpcomingSlots([]);
    setBooking(null);

    if (keepJob && selectedJob) {
      setStep('name');
      setMessages([
        {
          id: makeId(),
          sender: 'agent',
          text: `Let’s start fresh for ${selectedJob.title} at ${selectedJob.company}.`,
        },
        {
          id: makeId(),
          sender: 'agent',
          text: 'What is your full name?',
        },
      ]);
    } else {
      setSelectedJob(null);
      setStep('select_job');
      setMessages([
        {
          id: makeId(),
          sender: 'agent',
          text: 'Hi! Let’s pick a role to get started.',
        },
        {
          id: makeId(),
          sender: 'agent',
          text: 'Which position would you like to apply for today?',
        },
      ]);
    }
  };

  const handleSelectJob = (job: Job) => {
    setSelectedJob(job);
    setSelectedSkills([]);
    setCustomSkillsList([]);
    pushMessages([
      { sender: 'user', text: `${job.title} — ${job.city}` },
      {
        sender: 'agent',
        text: `Great choice! ${job.title} at ${job.company} (${job.salaryRange}). What is your full name?`,
      },
    ]);
    setStep('name');
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = candidateName.trim();
    if (cleaned.length < 2) {
      setNameError('Please enter your full name.');
      return;
    }
    setNameError('');
    setCandidateName(cleaned);
    pushMessages([
      { sender: 'user', text: cleaned },
      {
        sender: 'agent',
        text: `Nice to meet you, ${cleaned.split(' ')[0]}! Where can the hiring team reach you? Please share your phone number and email.`,
      },
    ]);
    setStep('contact');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 9) {
      setContactError('Please enter a valid phone number (e.g. 0300 1234567).');
      return;
    }
    setContactError('');
    setEmail(cleanEmail);
    setPhone(cleanPhone);
    pushMessages([
      { sender: 'user', text: `${cleanPhone} · ${cleanEmail}` },
      {
        sender: 'agent',
        text: 'How would you like to share your background? You can paste your CV text or tap through a quick skill checklist.',
      },
    ]);
    setStep('input_mode');
  };

  const handleChooseInputMode = (mode: 'cv' | 'form') => {
    if (mode === 'cv') {
      pushMessages([
        { sender: 'user', text: 'Paste my CV text' },
        {
          sender: 'agent',
          text: 'Paste your CV summary, work experience, skills, and education below. No special formatting needed.',
        },
      ]);
      setStep('cv_input');
    } else {
      pushMessages([
        { sender: 'user', text: 'Fill a quick form' },
        {
          sender: 'agent',
          text: `Tap the skills you have experience with for ${selectedJob?.title || 'this role'}, then choose your experience and education.`,
        },
      ]);
      setStep('form_input');
    }
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!customSkillsList.includes(trimmed)) {
      setCustomSkillsList((prev) => [...prev, trimmed]);
    }
    setCustomSkill('');
  };

  const runScreening = (
    mode: 'cv' | 'form',
    text: string,
    explicitYears?: number,
    explicitEdu?: string
  ) => {
    if (!selectedJob) return;
    setStep('analyzing');

    timerRef.current = window.setTimeout(() => {
      const result = scoreCandidateAgainstJob(selectedJob, text, explicitYears, explicitEdu);
      const id = `cand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const candidateRecord: Candidate = {
        id,
        jobId: selectedJob.id,
        name: candidateName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        inputMode: mode,
        cvText: text,
        yearsExperience: result.inferredYears,
        education: result.inferredEducation,
        score: result.score,
        matchedSkills: result.matchedSkills,
        missingSkills: result.missingSkills,
        status: result.status,
        createdAt: new Date().toISOString(),
      };

      addCandidate(candidateRecord);
      setSavedCandidateId(id);

      const firstName = candidateName.trim().split(' ')[0];

      if (result.status === 'Shortlisted') {
        const slots = generateUpcomingSlots(selectedJob);
        setFriendlyStrengths(result.matchedSkills);
        setUpcomingSlots(slots);
        pushMessages([
          {
            sender: 'agent',
            text: `Great news, ${firstName}! Your experience looks like a strong fit for our ${selectedJob.title} opening at ${selectedJob.company}.`,
          },
          {
            sender: 'agent',
            text: 'Please choose an interview time below (Pakistan Standard Time) to confirm your spot.',
          },
        ]);
        setStep('result_slot');
      } else {
        setFriendlyStrengths([]);
        pushMessages([
          {
            sender: 'agent',
            text: `Thank you for taking the time to apply, ${firstName}. We have received your application for ${selectedJob.title} and will keep your CV on file for future opportunities that align closely with your background.`,
          },
          {
            sender: 'agent',
            text: 'You are also welcome to explore our other open roles across Pakistan.',
          },
        ]);
        setStep('result_decline');
      }
    }, 1500);
  };

  const handleCvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cvText.trim();
    if (cleaned.length < 20) {
      setCvError('Please paste a brief summary of your skills and experience (at least 20 characters).');
      return;
    }
    setCvError('');
    const snippet = cleaned.length > 140 ? `${cleaned.slice(0, 140)}…` : cleaned;
    pushMessages([{ sender: 'user', text: snippet }]);
    runScreening('cv', cleaned);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSkills.length === 0 && customSkillsList.length === 0) {
      setFormError('Please select at least one skill or add your own.');
      return;
    }
    if (selectedExp === null) {
      setFormError('Please select your years of experience.');
      return;
    }
    if (!selectedEdu) {
      setFormError('Please select your highest education.');
      return;
    }
    setFormError('');
    const allSkills = [...selectedSkills, ...customSkillsList];
    const expLabel = EXP_OPTIONS.find((o) => o.years === selectedExp)?.label || `${selectedExp} years`;
    const compiledText = `Skills: ${allSkills.join(', ')}. Experience: ${expLabel} (${selectedExp} years). Education: ${selectedEdu}.`;

    pushMessages([
      {
        sender: 'user',
        text: `${allSkills.slice(0, 4).join(', ')}${allSkills.length > 4 ? ` +${allSkills.length - 4} more` : ''} · ${expLabel} · ${selectedEdu}`,
      },
    ]);
    runScreening('form', compiledText, selectedExp, selectedEdu);
  };

  const handleBookSlot = (slot: InterviewSlot) => {
    if (!savedCandidateId) return;
    const referenceCode = generateReferenceCode();
    const newBooking: InterviewBooking = {
      slotId: slot.id,
      label: slot.label,
      isoDate: slot.isoDate,
      mode: slot.mode,
      referenceCode,
      bookedAt: new Date().toISOString(),
    };
    attachInterviewBooking(savedCandidateId, newBooking);
    setBooking(newBooking);
    pushMessages([
      { sender: 'user', text: slot.label },
      {
        sender: 'agent',
        text: 'Your interview is booked! Keep the confirmation card below for your records.',
      },
    ]);
    setStep('confirmed');
  };

  return (
    <PublicLayout hideFooter>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-16">
        {/* Compact chat header */}
        <div className="pb-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={selectedJob ? `/jobs/${selectedJob.id}` : '/jobs'}
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {selectedJob ? selectedJob.title : 'Back to open roles'}
              </span>
            </Link>
          </div>
          <button
            type="button"
            onClick={() => resetChat(false)}
            className="min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-slate-800/70 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Start over
          </button>
        </div>

        {/* Chat transcript */}
        <div className="mt-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex hf-rise ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[78%] px-4 py-3 rounded-2xl text-[15px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-500 text-slate-950 font-medium rounded-br-md'
                    : 'bg-[#0D1526] border border-slate-800/90 text-slate-100 rounded-bl-md'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Analyzing state */}
          {step === 'analyzing' && (
            <div className="flex justify-start hf-rise">
              <div className="px-4 py-3.5 rounded-2xl rounded-bl-md bg-[#0D1526] border border-slate-800/90 flex items-center gap-3">
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 hf-dot-1" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400 hf-dot-2" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400 hf-dot-3" />
                </div>
                <span className="text-sm text-slate-300">Reviewing your background and strengths…</span>
              </div>
            </div>
          )}

          {/* Friendly strengths summary (NO percentage, NO score, NO missing skills) */}
          {(step === 'result_slot' || step === 'confirmed') && friendlyStrengths.length > 0 && (
            <div className="flex justify-start hf-rise">
              <div className="max-w-[92%] sm:max-w-[82%] p-4 rounded-2xl rounded-bl-md bg-[#0B1F1B] border border-emerald-500/30">
                <p className="text-xs font-medium text-emerald-300">
                  Strengths highlighted from your profile
                </p>
                <p className="mt-1.5 text-sm text-slate-100 leading-relaxed">
                  {friendlyStrengths.join(' · ')}
                </p>
              </div>
            </div>
          )}

          {/* Step-specific interactive controls */}
          <div className="pt-2">
            {/* Step 1: Job Selection Buttons */}
            {step === 'select_job' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 hf-rise">
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => handleSelectJob(job)}
                    className="min-h-[60px] p-4 text-left rounded-2xl bg-[#0D1526] hover:bg-[#131F38] border border-slate-700/80 hover:border-emerald-400/70 transition-all active:scale-[0.99]"
                  >
                    <p className="font-display font-semibold text-white text-base">{job.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {job.city} · {job.salaryRange}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Step 2: Name input */}
            {step === 'name' && (
              <form onSubmit={handleNameSubmit} className="hf-rise space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    autoFocus
                    value={candidateName}
                    onChange={(e) => {
                      setCandidateName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Enter your full name"
                    aria-label="Full name"
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0D1526] border border-slate-700 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    className="min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {nameError && <p className="text-sm text-rose-400">{nameError}</p>}
                {preselectedJob && (
                  <button
                    type="button"
                    onClick={() => resetChat(false)}
                    className="min-h-[44px] text-sm text-slate-400 hover:text-white underline underline-offset-4"
                  >
                    Apply for a different role instead
                  </button>
                )}
              </form>
            )}

            {/* Step 3: Phone & Email */}
            {step === 'contact' && (
              <form
                onSubmit={handleContactSubmit}
                className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800 space-y-3 hf-rise"
              >
                <div>
                  <label htmlFor="hf-phone" className="block text-sm text-slate-300 mb-1.5">
                    Phone / WhatsApp number
                  </label>
                  <input
                    id="hf-phone"
                    type="tel"
                    autoFocus
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (contactError) setContactError('');
                    }}
                    placeholder="+92 300 1234567"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#060B16] border border-slate-700 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="hf-email" className="block text-sm text-slate-300 mb-1.5">
                    Email address
                  </label>
                  <input
                    id="hf-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (contactError) setContactError('');
                    }}
                    placeholder="you@example.com"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#060B16] border border-slate-700 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                  />
                </div>
                {contactError && <p className="text-sm text-rose-400">{contactError}</p>}
                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Step 4: Choose CV paste or Form toggle buttons */}
            {step === 'input_mode' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 hf-rise">
                <button
                  type="button"
                  onClick={() => handleChooseInputMode('cv')}
                  className="min-h-[76px] p-5 text-left rounded-2xl bg-[#0D1526] hover:bg-[#131F38] border border-emerald-500/50 hover:border-emerald-400 transition-all"
                >
                  <p className="font-display font-semibold text-white text-base">Paste my CV text</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Quickest if your resume text is ready to copy
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleChooseInputMode('form')}
                  className="min-h-[76px] p-5 text-left rounded-2xl bg-[#0D1526] hover:bg-[#131F38] border border-slate-700/80 hover:border-violet-400/70 transition-all"
                >
                  <p className="font-display font-semibold text-white text-base">Fill a quick form</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Tap your skills, experience, and education
                  </p>
                </button>
              </div>
            )}

            {/* Step 5a: Paste CV textarea */}
            {step === 'cv_input' && (
              <form
                onSubmit={handleCvSubmit}
                className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800 space-y-3 hf-rise"
              >
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="hf-cv-text" className="text-sm font-medium text-slate-200">
                    Your CV text
                  </label>
                  <button
                    type="button"
                    onClick={() => handleChooseInputMode('form')}
                    className="min-h-[44px] px-2 text-xs sm:text-sm text-violet-300 hover:text-violet-200 underline underline-offset-4 whitespace-nowrap"
                  >
                    Switch to quick form
                  </button>
                </div>
                <textarea
                  id="hf-cv-text"
                  autoFocus
                  rows={7}
                  value={cvText}
                  onChange={(e) => {
                    setCvText(e.target.value);
                    if (cvError) setCvError('');
                  }}
                  placeholder="Paste your experience, skills, tools, and education here…"
                  className="w-full p-4 rounded-xl bg-[#060B16] border border-slate-700 text-white placeholder:text-slate-500 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500"
                />
                {cvError && <p className="text-sm text-rose-400">{cvError}</p>}
                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2"
                >
                  Submit Application
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Step 5b: Quick form with toggle buttons */}
            {step === 'form_input' && selectedJob && (
              <form
                onSubmit={handleFormSubmit}
                className="p-4 sm:p-5 rounded-2xl bg-[#0D1526] border border-slate-800 space-y-5 hf-rise"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-200">Select your skills</p>
                  <button
                    type="button"
                    onClick={() => handleChooseInputMode('cv')}
                    className="min-h-[44px] px-2 text-xs sm:text-sm text-violet-300 hover:text-violet-200 underline underline-offset-4 whitespace-nowrap"
                  >
                    Paste CV instead
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedJob.requiredSkills.map((skill) => {
                    const active = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        aria-pressed={active}
                        className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium border inline-flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-[#060B16] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        {skill}
                      </button>
                    );
                  })}
                  {customSkillsList.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() =>
                        setCustomSkillsList((prev) => prev.filter((s) => s !== skill))
                      }
                      className="min-h-[44px] px-3.5 rounded-xl text-sm font-medium border bg-violet-500/20 border-violet-400 text-violet-200 inline-flex items-center gap-1.5"
                    >
                      {skill} ×
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                    placeholder="Add another skill (optional)"
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#060B16] border border-slate-700 text-white placeholder:text-slate-500 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                  />
                  <button
                    type="button"
                    onClick={addCustomSkill}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium whitespace-nowrap"
                  >
                    Add
                  </button>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-200 mb-2">Years of experience</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {EXP_OPTIONS.map((opt) => {
                      const active = selectedExp === opt.years;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setSelectedExp(opt.years)}
                          className={`min-h-[44px] px-3 rounded-xl text-sm font-medium border transition-colors ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-[#060B16] border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-200 mb-2">Education</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {EDU_OPTIONS.map((edu) => {
                      const active = selectedEdu === edu;
                      return (
                        <button
                          key={edu}
                          type="button"
                          onClick={() => setSelectedEdu(edu)}
                          className={`min-h-[44px] px-3 rounded-xl text-sm font-medium border transition-colors ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-[#060B16] border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          {edu}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formError && <p className="text-sm text-rose-400">{formError}</p>}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2"
                >
                  Submit Application
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Step 6a: Interview Slot Buttons */}
            {step === 'result_slot' && (
              <div className="space-y-2.5 hf-rise">
                {upcomingSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleBookSlot(slot)}
                    className="w-full min-h-[60px] p-4 rounded-2xl bg-[#0D1526] hover:bg-[#13233A] border border-slate-700/90 hover:border-emerald-400 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all active:scale-[0.99]"
                  >
                    <div>
                      <p className="font-display font-semibold text-white text-base inline-flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{slot.dayLabel}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400 inline-flex items-center gap-1.5 ml-6">
                        <Video className="w-3.5 h-3.5" />
                        {slot.mode}
                      </p>
                    </div>
                    <span className="ml-6 sm:ml-0 font-mono-num text-sm font-medium text-emerald-300 whitespace-nowrap shrink-0">
                      {slot.timeLabel}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Step 6b: Booking Confirmation Card */}
            {step === 'confirmed' && booking && selectedJob && (
              <div className="p-6 rounded-2xl bg-[#0D1526] border border-emerald-500/40 hf-rise">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Interview confirmed
                    </h2>
                    <p className="mt-1 text-sm text-slate-300">
                      We’ve saved your booking. Our hiring team will share the meeting details before your session.
                    </p>
                  </div>
                </div>

                <dl className="mt-6 pt-5 border-t border-slate-800 space-y-3 text-sm">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <dt className="text-slate-400">Candidate</dt>
                    <dd className="text-white font-medium">{candidateName}</dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <dt className="text-slate-400">Role</dt>
                    <dd className="text-white font-medium">
                      {selectedJob.title} · {selectedJob.company}
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <dt className="text-slate-400">Date &amp; time</dt>
                    <dd className="font-mono-num text-emerald-300 font-medium">{booking.label}</dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                    <dt className="text-slate-400">Mode</dt>
                    <dd className="text-white font-medium inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {booking.mode}
                    </dd>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 pt-3 border-t border-slate-800/80">
                    <dt className="text-slate-400">Reference code</dt>
                    <dd className="font-mono-num text-base font-semibold text-violet-300">
                      {booking.referenceCode}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                  <Link
                    to="/jobs"
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center justify-center transition-colors"
                  >
                    Browse Other Roles
                  </Link>
                  <button
                    type="button"
                    onClick={() => resetChat(false)}
                    className="min-h-[48px] px-5 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-200 font-medium text-sm inline-flex items-center justify-center transition-colors"
                  >
                    Apply Again
                  </button>
                </div>
              </div>
            )}

            {/* Step 6c: Polite Decline (NO score, NO %, NO 'rejected' wording) */}
            {step === 'result_decline' && (
              <div className="flex flex-col sm:flex-row gap-2.5 hf-rise">
                <Link
                  to="/jobs"
                  className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Explore Other Open Roles
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => resetChat(false)}
                  className="min-h-[48px] px-5 rounded-xl bg-[#0D1526] border border-slate-700 hover:border-slate-500 text-slate-100 font-medium text-base inline-flex items-center justify-center transition-colors"
                >
                  Try Another Role
                </button>
              </div>
            )}
          </div>

          <div ref={endRef} className="h-4" />
        </div>
      </div>
    </PublicLayout>
  );
}
