export type CandidateStatus =
  | 'Shortlisted'
  | 'Rejected'
  | 'Interview Booked'
  | 'Hired';

export interface Job {
  id: string;
  title: string;
  company: string;
  city: string;
  salaryRange: string;
  type: 'Full-time' | 'Remote hybrid' | 'On-site';
  experience: string;
  minYears: number;
  interviewMode: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
}

export interface InterviewSlot {
  id: string;
  label: string;
  dayLabel: string;
  timeLabel: string;
  isoDate: string;
  mode: string;
}

export interface InterviewBooking {
  slotId: string;
  label: string;
  isoDate: string;
  mode: string;
  referenceCode: string;
  bookedAt: string;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  inputMode: 'cv' | 'form';
  cvText: string;
  yearsExperience: number;
  education: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  status: CandidateStatus;
  createdAt: string;
  interview?: InterviewBooking;
}

export interface ScoringResult {
  score: number;
  skillScore: number;
  experienceBonus: number;
  matchedSkills: string[];
  missingSkills: string[];
  status: 'Shortlisted' | 'Rejected';
  inferredYears: number;
  inferredEducation: string;
}
