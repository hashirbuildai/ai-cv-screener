import { InterviewSlot, Job, ScoringResult } from '../types/hireflow';

const SKILL_ALIASES: Record<string, string[]> = {
  React: ['react', 'reactjs', 'react.js', 'next.js', 'nextjs'],
  JavaScript: ['javascript', 'js', 'es6', 'ecmascript', 'vanilla js'],
  TypeScript: ['typescript', 'ts'],
  HTML: ['html', 'html5'],
  CSS: ['css', 'css3', 'tailwind', 'tailwindcss', 'sass', 'scss', 'bootstrap'],
  'Node.js': ['node.js', 'nodejs', 'node js', 'express', 'expressjs'],
  Git: ['git', 'github', 'gitlab', 'bitbucket', 'version control'],
  'REST API': ['rest api', 'restful', 'rest apis', 'api integration', 'apis', 'json api'],
  'B2B Sales': ['b2b sales', 'b2b', 'corporate sales', 'enterprise sales', 'business development'],
  'Cold Calling': ['cold calling', 'cold call', 'outbound calling', 'telesales', 'telemarketing', 'outbound sales'],
  CRM: ['crm', 'hubspot', 'salesforce', 'zoho', 'pipedrive', 'freshdesk'],
  Negotiation: ['negotiation', 'negotiating', 'closing deals', 'deal closing', 'price negotiation'],
  'Lead Generation': ['lead generation', 'lead gen', 'prospecting', 'pipeline generation', 'outbound leads'],
  'Urdu/English Communication': [
    'urdu/english',
    'urdu and english',
    'bilingual',
    'fluent english',
    'urdu',
    'english communication',
    'communication skills',
    'verbal communication',
  ],
  QuickBooks: ['quickbooks', 'quick books', 'qb online', 'qbo'],
  Excel: ['excel', 'ms excel', 'microsoft excel', 'pivot table', 'pivot tables', 'vlookup', 'spreadsheets'],
  Bookkeeping: ['bookkeeping', 'book keeping', 'general ledger', 'accounts payable', 'accounts receivable', 'journal entries'],
  'Tax Filing': ['tax filing', 'taxation', 'fbr', 'income tax', 'sales tax', 'gst', 'withholding tax', 'tax returns'],
  Payroll: ['payroll', 'salary sheet', 'salaries', 'eobi', 'provident fund'],
  Reconciliation: ['reconciliation', 'bank reconciliation', 'account reconciliation', 'reconcile'],
  Figma: ['figma', 'figjam'],
  Photoshop: ['photoshop', 'adobe photoshop', 'ps'],
  Illustrator: ['illustrator', 'adobe illustrator', 'ai vector', 'vector graphics'],
  Branding: ['branding', 'brand identity', 'logo design', 'visual identity', 'brand guidelines'],
  'Social Media Design': ['social media design', 'social media', 'instagram posts', 'carousel', 'ad creatives', 'canva'],
  'UI Design': ['ui design', 'ui/ux', 'ux design', 'wireframe', 'wireframes', 'prototyping', 'interface design'],
  'Customer Support': ['customer support', 'customer service', 'client support', 'helpdesk', 'support agent', 'csr'],
  'English Communication': [
    'english communication',
    'fluent english',
    'written english',
    'verbal english',
    'english proficiency',
    'spoken english',
    'communication',
  ],
  Zendesk: ['zendesk', 'freshdesk', 'intercom', 'ticketing system', 'ticketing'],
  'Problem Solving': ['problem solving', 'troubleshooting', 'issue resolution', 'conflict resolution', 'de-escalation'],
  'Chat Support': ['chat support', 'live chat', 'email support', 'omnichannel', 'ticket handling'],
  'Data Entry': ['data entry', 'data processing', 'data input', 'records management', 'database entry', 'digitizing'],
  'Google Sheets': ['google sheets', 'gsheets', 'google workspace', 'spreadsheet'],
  'Typing Speed': ['typing speed', 'wpm', 'fast typing', 'touch typing', '60 wpm', '50 wpm', '45 wpm', '55 wpm', '70 wpm'],
  'Attention to Detail': ['attention to detail', 'detail oriented', 'detail-oriented', 'accuracy', 'error-free', 'quality check'],
  'MS Word': ['ms word', 'microsoft word', 'word processing', 'google docs', 'documentation'],
};

export function extractYearsFromText(text: string): number {
  const normalized = text.toLowerCase();
  const patterns = [
    /(\d{1,2})\s*\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)/i,
    /experience\s*[:\-]?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/i,
    /(\d{1,2})\s*\+?\s*(?:years?|yrs?)/i,
  ];
  let best = 0;
  for (const regex of patterns) {
    const match = normalized.match(regex);
    if (match) {
      const val = parseInt(match[1], 10);
      if (!Number.isNaN(val) && val > 0 && val <= 25) {
        best = Math.max(best, val);
      }
    }
  }
  return best;
}

export function extractEducationFromText(text: string): string {
  const normalized = text.toLowerCase();
  if (/(ms|m\.s\.|msc|m\.sc|mba|masters?|mphil)/.test(normalized)) {
    return "Master's Degree";
  }
  if (/(bs|b\.s\.|bsc|b\.sc|bba|bcom|b\.com|bachelor|be|b\.e\.|acca|ca inter)/.test(normalized)) {
    return "Bachelor's Degree / Professional Cert";
  }
  if (/(intermediate|fsc|f\.sc|ics|fa|a-levels?|a levels?|diploma)/.test(normalized)) {
    return 'Intermediate / Diploma';
  }
  if (/(matric|o-levels?|o levels?)/.test(normalized)) {
    return 'Matric / O-Levels';
  }
  return 'Not specified';
}

export function scoreCandidateAgainstJob(
  job: Job,
  inputText: string,
  explicitYears?: number,
  explicitEducation?: string
): ScoringResult {
  const haystack = inputText.toLowerCase();
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of job.requiredSkills) {
    const aliases = SKILL_ALIASES[skill] || [skill.toLowerCase()];
    const matched = aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, 'i');
      return re.test(haystack);
    });
    if (matched) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const totalRequired = Math.max(job.requiredSkills.length, 1);
  // Weighted skill score: 85% weight comes from required skill coverage
  const skillScore = Math.round((matchedSkills.length / totalRequired) * 85);

  const inferredYears =
    typeof explicitYears === 'number' && explicitYears >= 0
      ? explicitYears
      : extractYearsFromText(inputText);

  const inferredEducation =
    explicitEducation && explicitEducation.trim().length > 0
      ? explicitEducation.trim()
      : extractEducationFromText(inputText);

  // Experience bonus up to 15 points based on role requirement
  let experienceBonus = 0;
  if (inferredYears >= job.minYears + 2) {
    experienceBonus = 15;
  } else if (inferredYears >= job.minYears) {
    experienceBonus = 12;
  } else if (inferredYears > 0 && job.minYears > 0) {
    experienceBonus = Math.round((inferredYears / job.minYears) * 8);
  } else if (inferredYears >= 1) {
    experienceBonus = 6;
  }

  // Slight safety: if 0 skills matched, keep score low even with experience
  const rawScore = matchedSkills.length === 0 ? Math.min(experienceBonus, 15) : skillScore + experienceBonus;
  const score = Math.max(0, Math.min(100, rawScore));
  const status: 'Shortlisted' | 'Rejected' = score >= 60 ? 'Shortlisted' : 'Rejected';

  return {
    score,
    skillScore,
    experienceBonus,
    matchedSkills,
    missingSkills,
    status,
    inferredYears,
    inferredEducation,
  };
}

export function generateUpcomingSlots(job: Job): InterviewSlot[] {
  const now = new Date();
  const baseDate = new Date(now);
  baseDate.setHours(0, 0, 0, 0);

  const slotTemplates = [
    { offsetDays: 1, hour: 11, minute: 0, dayPrefix: 'Tomorrow' },
    { offsetDays: 1, hour: 15, minute: 0, dayPrefix: 'Tomorrow' },
    { offsetDays: 2, hour: 12, minute: 0, dayPrefix: 'Day after' },
    { offsetDays: 2, hour: 16, minute: 30, dayPrefix: 'Day after' },
    { offsetDays: 3, hour: 11, minute: 30, dayPrefix: '' },
  ];

  const dateFmt = new Intl.DateTimeFormat('en-PK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const timeFmt = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return slotTemplates.map((tpl, idx) => {
    const dt = new Date(baseDate);
    dt.setDate(dt.getDate() + tpl.offsetDays);
    // Shift Sunday to Monday for professional scheduling
    if (dt.getDay() === 0) {
      dt.setDate(dt.getDate() + 1);
    }
    dt.setHours(tpl.hour, tpl.minute, 0, 0);

    const shortDate = dateFmt.format(dt);
    const timeStr = `${timeFmt.format(dt)} PKT`;
    const dayLabel = tpl.dayPrefix ? `${tpl.dayPrefix} (${shortDate})` : shortDate;
    const mode = idx % 2 === 0 ? job.interviewMode : 'Google Meet (Video)';

    return {
      id: `slot-${job.id}-${idx}-${dt.getTime()}`,
      label: `${dayLabel} · ${timeStr}`,
      dayLabel,
      timeLabel: timeStr,
      isoDate: dt.toISOString(),
      mode,
    };
  });
}

export function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `HF-${code}`;
}

export function formatPKTDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const datePart = new Intl.DateTimeFormat('en-PK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
  return `${datePart} · ${timePart} PKT`;
}
