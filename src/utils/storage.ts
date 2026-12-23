import { SEEDED_CANDIDATES, SEEDED_JOBS } from '../data/seedData';
import { Candidate, CandidateStatus, InterviewBooking, Job } from '../types/hireflow';

const STORAGE_KEY_CANDIDATES = 'hireflow_candidates_v1';
const STORAGE_KEY_ADMIN_AUTH = 'hireflow_admin_auth_v1';

export function getJobs(): Job[] {
  return SEEDED_JOBS;
}

export function getJobById(id: string): Job | undefined {
  return SEEDED_JOBS.find((j) => j.id === id);
}

export function loadCandidates(): Candidate[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CANDIDATES);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY_CANDIDATES, JSON.stringify(SEEDED_CANDIDATES));
      return [...SEEDED_CANDIDATES];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.setItem(STORAGE_KEY_CANDIDATES, JSON.stringify(SEEDED_CANDIDATES));
      return [...SEEDED_CANDIDATES];
    }
    return parsed as Candidate[];
  } catch {
    return [...SEEDED_CANDIDATES];
  }
}

export function saveCandidates(candidates: Candidate[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_CANDIDATES, JSON.stringify(candidates));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function addCandidate(candidate: Candidate): Candidate[] {
  const existing = loadCandidates();
  const updated = [candidate, ...existing];
  saveCandidates(updated);
  return updated;
}

export function updateCandidateStatus(id: string, status: CandidateStatus): Candidate[] {
  const existing = loadCandidates();
  const updated = existing.map((c) => (c.id === id ? { ...c, status } : c));
  saveCandidates(updated);
  return updated;
}

export function attachInterviewBooking(id: string, booking: InterviewBooking): Candidate[] {
  const existing = loadCandidates();
  const updated = existing.map((c) =>
    c.id === id
      ? {
          ...c,
          status: 'Interview Booked' as CandidateStatus,
          interview: booking,
        }
      : c
  );
  saveCandidates(updated);
  return updated;
}

export function resetDemoData(): Candidate[] {
  const fresh = SEEDED_CANDIDATES.map((c) => ({
    ...c,
    matchedSkills: [...c.matchedSkills],
    missingSkills: [...c.missingSkills],
    interview: c.interview ? { ...c.interview } : undefined,
  }));
  saveCandidates(fresh);
  return fresh;
}

export function getAdminAuthenticated(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY_ADMIN_AUTH) === 'true';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(val: boolean): void {
  try {
    if (val) {
      window.sessionStorage.setItem(STORAGE_KEY_ADMIN_AUTH, 'true');
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY_ADMIN_AUTH);
    }
  } catch {
    // Ignore storage restriction
  }
}
