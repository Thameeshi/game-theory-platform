export type Role = 'student' | 'instructor' | 'admin';

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  nickname: string;
  indexNumber: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
  lastLoginAt?: string | null;
}

export interface ConceptMatrix {
  rowPlayer: string;
  colPlayer: string;
  rows: string[];
  cols: string[];
  cells: string[][];
  note: string;
}

export interface ConceptCard {
  title: string;
  tag: string;
  summary: string;
  bullets?: string[];
  matrix?: ConceptMatrix;
}

export interface GameSpec {
  slug: string;
  title: string;
  subtitle: string;
  duration: string;
  desc: string;
  weekId?: string;
  weekNum?: number;
  majorTopic?: string;
  accent?: string;
  isPrimary?: boolean;
  bestScore?: number | null;
  plays?: number;
}

export interface WeekMaterial {
  id: number;
  week_id: string;
  author_id?: number;
  title: string;
  kind: 'note' | 'slides' | 'pdf' | 'video' | 'link';
  description: string;
  url: string;
  author_name?: string;
  author_role?: string;
  created_at?: string;
}

export interface WeekSpec {
  id: string;
  num: number;
  majorTopic: string;
  shortTag: string;
  title: string;
  aim: string;
  clos: number[];
  minutes: number;
  accent: 'emerald' | 'indigo' | 'amber' | 'rose';
  isPublished?: boolean;
  windowStatus?: 'open' | 'scheduled' | 'closed';
  dropinSchedule?: string;
  dropinUrl?: string;
  recordingNote?: string;
  materialCount?: number;
  materials?: WeekMaterial[];
  game: GameSpec;
  secondaryGame?: GameSpec;
  lab: { slug: string; title: string; desc: string };
  quizId?: string;
  recapQuizId?: string;
  midtestId?: string;
  diagnosticId?: string;
  journal?: { id: 'j1' | 'j2'; title: string; prompt: string };
  wikiTask?: { title: string; prompt: string };
  capstone?: { title: string; scenarios: { id: string; label: string }[] };
  reflectPrompts: string[];
  concepts: ConceptCard[];
  forumPrompt: string;
  poll?: { id: string; title: string; options: string[] };
}

export interface CourseOverview {
  meta: {
    moduleCode: string;
    moduleName: string;
    credits?: string;
    courseTitle: string;
    shortTitle: string;
    tagline: string;
    degree: string;
    department?: string;
    institution: string;
    examiner: string;
    durationWeeks: number;
    weeklyHours: string;
    deliveryMode: string;
    members: { name: string; index: string; weeks: string; focus: string }[];
  };
  clos: { id: number; bloom: string; weeks: number[]; text: string }[];
  assessments: { id: string; name: string; weight: number; when: string; rule: string }[];
  soloRubric: { level: string; scorePct: number; desc: string }[];
  learningTheories: { stage: string; theory: string; taxonomy: string; modality: string }[];
  badges: { id: string; title: string; code: string; accent: string; criteria: string }[];
  weeks: WeekSpec[];
}

export interface ProgressSummary {
  completedStages: Record<string, string>;
  badges: { badge_id: string; earned_at: string }[];
  completion: { done: number; total: number; pct: number };
  grade: {
    total: number;
    breakdown: {
      quizzes: { weight: number; earned: number; avgPct: number; perQuiz: Record<string, number | null> };
      journals: { weight: number; earned: number; j1: number | null; j2: number | null };
      forums: { weight: number; earned: number; posts: number; pct: number };
      midtest: { weight: number; earned: number; pct: number | null };
      wiki: { weight: number; earned: number; score: number | null };
      capstone: { weight: number; earned: number; score: number | null };
    };
    diagnostic: { prePct: number | null; postPct: number | null; gain: number | null };
  };
}
