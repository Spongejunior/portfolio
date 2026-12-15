export interface Asset {
  id: string;
  url: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  originalName: string;
  bytes: number;
}

export interface Profile {
  fullName: string;
  titles: string[];
  summary: string;
  about: string;
  highlights: string[];
  email: string;
  phone: string | null;
  altPhone: string | null;
  whatsapp: string | null;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  photo: Asset | null;
  cv: Asset | null;
}

export type ThemeMode = 'LIGHT' | 'DARK' | 'SYSTEM';

export interface Settings {
  siteTitle: string;
  seoTitle: string;
  seoDescription: string;
  accentColor: string;
  defaultTheme: ThemeMode;
  allowThemeToggle: boolean;
  heroGreeting: string | null;
  heroHeading: string | null;
  heroText: string | null;
}

export const CATEGORY_LABELS = {
  DATA_SCIENCE: 'Data Science',
  MACHINE_LEARNING: 'Machine Learning',
  WEB_DEVELOPMENT: 'Web Development',
  INFORMATION_SYSTEMS: 'Information Systems',
  RESEARCH: 'Research',
  DATA_ANALYTICS: 'Data Analytics',
} as const;
export type ProjectCategory = keyof typeof CATEGORY_LABELS;

export const STATUS_LABELS = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  MAINTAINED: 'Live and maintained',
  ARCHIVED: 'Archived',
} as const;
export type ProjectStatus = keyof typeof STATUS_LABELS;

export interface Project {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  role: string | null;
  organization: string | null;
  period: string | null;
  objectives: string[];
  features: string[];
  implementation: string | null;
  category: ProjectCategory;
  status: ProjectStatus | null;
  publishState: 'DRAFT' | 'PUBLISHED';
  featured: boolean;
  projectDate: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  docsUrl: string | null;
  thumbnail: Asset | null;
  technologies: { id: string; name: string; slug: string }[];
  images: { id: string; caption: string | null; asset: Asset }[];
  updatedAt: string;
}

export const PROFICIENCY_LABELS = {
  BASIC: 'Basic',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  EXPERT: 'Expert',
} as const;

export interface Skill {
  id: string;
  name: string;
  categoryId: string;
  proficiency: keyof typeof PROFICIENCY_LABELS | null;
}

export interface SkillCategory {
  id: string;
  name: string;
  icon: string | null;
  skills: Skill[];
}

export interface Experience {
  id: string;
  title: string;
  organization: string;
  department: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  description: string | null;
  responsibilities: string[];
}

export interface Research {
  id: string;
  title: string;
  role: string;
  level: string | null;
  period: string | null;
  description: string | null;
  responsibilities: string[];
  url: string | null;
}

export interface Education {
  id: string;
  qualification: string;
  institution: string;
  location: string | null;
  startYear: number;
  endYear: number | null;
  note: string | null;
  description: string | null;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string | null;
  issueDate: string | null;
  description: string | null;
  credentialUrl: string | null;
  asset: Asset | null;
}

export interface Page<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}
