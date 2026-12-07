import { FEATURED_PROJECTS } from './projects';
import { DEFAULT_FIRE_EFFECTS_SETTINGS } from './fireEffects';
import type { FireEffectsSettings } from './fireEffects';

export const PORTFOLIO_BRAND_NAME = "PARTHASARATHY'S PORTFOLIO";
export const PORTFOLIO_TAGLINE = 'AI & DATA SCIENCE DEVELOPER';

/* ───────────── 1. BASIC INFO ───────────── */
export const SITE = {
  name: 'PARTHASARATHY A',
  pageTitle: PORTFOLIO_BRAND_NAME,
  role: PORTFOLIO_TAGLINE,
  email: 'parthaanandhan29@gmail.com',
  emailPlaceholder: 'Add your contact email before publishing',
};

/* ───────────── 2. HERO (top of page) ───────────── */
export type HeroFeatureIcon = 'sparkles' | 'brain' | 'code' | 'database' | 'globe' | 'shield';

export interface HeroFeature {
  id: string;
  icon: HeroFeatureIcon;
  name: string;
  enabled: boolean;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  roles: [string, string];
  tagline: string;
  primaryButton: string;
  primaryButtonLink: string;
  secondaryButton: string;
  secondaryButtonLink: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  showFeatures: boolean;
  features: HeroFeature[];
}

export const HERO: HeroContent = {
  eyebrow: 'ARTIFICIAL INTELLIGENCE · DATA SCIENCE',
  headline: 'PARTHASARATHY A',
  roles: [PORTFOLIO_TAGLINE, ''] as [string, string],
  tagline: 'Turning Data Into Intelligence. Turning Ideas Into Reality.',
  primaryButton: 'ENTER PORTFOLIO',
  primaryButtonLink: '#projects',
  secondaryButton: 'CONTACT',
  secondaryButtonLink: '#contact',
  image: '/assets/hero-red-bg.webp',
  imageAlt: 'Portrait of PARTHASARATHY A in a black court suit',
  imagePosition: '69% center',
  showFeatures: false,
  features: [],
};

/* ───────────── 3. LOADING SCREEN ───────────── */
export const LOADER = {
  statement: 'BUILDING INTELLIGENT SOLUTIONS FOR A SMARTER TOMORROW',
  redWords: ['INTELLIGENT', 'TOMORROW'],
};

/* ───────────── 4. ABOUT ───────────── */
export const ABOUT = {
  eyebrow: 'AI & DATA SCIENCE · STUDENT DEVELOPER',
  portrait: '/assets/parthasarathy-portrait.webp',
  portraitAlt: 'Portrait of PARTHASARATHY A in a black court suit',
  paragraphs: [
    'I am A. Parthasarathy, an AI & Data Science developer pursuing B.Tech in Artificial Intelligence & Data Science at Shree Venkateshwara Hi-Tech Engineering College.',
    'My interests lie in building intelligent systems and real-world applications across machine learning, deep learning, data analysis, and software development.',
    'I approach technology through curiosity, structured problem-solving, and continuous learning.',
  ],
  technologies: [
    'Python',
    'JavaScript',
    'SQL',
    'Pandas',
    'NumPy',
    'Scikit-learn',
    'Machine Learning',
    'Deep Learning',
    'Data Science',
    'HTML',
    'CSS',
    'React.js',
    'Tailwind CSS',
    'Flask',
    'FastAPI',
    'MySQL',
    'Firebase',
    'PostgreSQL',
    'Three.js',
    'GSAP',
  ],
  focus: ['Artificial Intelligence', 'Machine Learning', 'Data Science'],
};

/* ───────────── 5. SOCIAL LINKS (footer) ───────────── */
export const SOCIALS = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/perfect-29' },
  { id: 'linkedin', label: 'LinkedIn · URL pending', href: '' },
] as const;

export interface ContactMethodSettings {
  value: string;
  enabled: boolean;
  published: boolean;
}

export interface ContactSettings {
  heading: string;
  description: string;
  iconOnly: boolean;
  phone: ContactMethodSettings;
  whatsapp: ContactMethodSettings;
  email: ContactMethodSettings;
  linkedin: ContactMethodSettings;
  github: ContactMethodSettings;
  location: ContactMethodSettings;
}

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  heading: "LET'S BUILD SOMETHING INTELLIGENT.",
  description: 'For project collaborations, opportunities, and intelligent technology ideas.',
  iconOnly: false,
  phone: { value: '', enabled: false, published: false },
  whatsapp: { value: '', enabled: false, published: false },
  email: { value: SITE.email, enabled: true, published: true },
  linkedin: { value: '', enabled: false, published: false },
  github: { value: SOCIALS.find((item) => item.id === 'github')?.href ?? '', enabled: true, published: true },
  location: { value: 'Tamil Nadu, India', enabled: true, published: true },
};

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

export function readContactSettings(value: unknown, fallback = DEFAULT_CONTACT_SETTINGS): ContactSettings {
  if (!isObjectRecord(value)) return fallback;
  const readMethod = (key: keyof Pick<ContactSettings, 'phone' | 'whatsapp' | 'email' | 'linkedin' | 'github' | 'location'>) => {
    const method = value[key];
    if (!isObjectRecord(method)) return { ...fallback[key] };
    return {
      value: typeof method.value === 'string' ? method.value : fallback[key].value,
      enabled: typeof method.enabled === 'boolean' ? method.enabled : fallback[key].enabled,
      published: typeof method.published === 'boolean' ? method.published : fallback[key].published,
    };
  };
  const contactSettings: ContactSettings = {
    heading: typeof value.heading === 'string' ? value.heading : fallback.heading,
    description: typeof value.description === 'string' ? value.description : fallback.description,
    iconOnly: typeof value.iconOnly === 'boolean' ? value.iconOnly : fallback.iconOnly,
    phone: readMethod('phone'),
    whatsapp: readMethod('whatsapp'),
    email: readMethod('email'),
    linkedin: readMethod('linkedin'),
    github: readMethod('github'),
    location: readMethod('location'),
  };
  return isContactSettings(contactSettings) ? contactSettings : fallback;
}

export function isContactSettings(value: unknown): value is ContactSettings {
  if (!isObjectRecord(value) || typeof value.heading !== 'string' || value.heading.length > 80 ||
    typeof value.description !== 'string' || value.description.length > 360 ||
    typeof value.iconOnly !== 'boolean') return false;
  const isHttpUrl = (urlValue: string) => {
    try {
      const url = new URL(urlValue);
      return (url.protocol === 'http:' || url.protocol === 'https:') &&
        Boolean(url.hostname) && !url.username && !url.password;
    } catch {
      return false;
    }
  };
  const validEmail = /^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/;
  const methodKeys = ['phone', 'whatsapp', 'email', 'linkedin', 'github', 'location'] as const;
  for (const key of methodKeys) {
    const method = value[key];
    if (!isObjectRecord(method) || typeof method.value !== 'string' ||
      typeof method.enabled !== 'boolean' || typeof method.published !== 'boolean') return false;
    const { value: methodValue } = method;
    if (methodValue.length > (key === 'location' ? 180 : key === 'email' ? 254 : 2048)) return false;
    if ((key === 'phone' || key === 'whatsapp') && methodValue &&
      !/^\+?[0-9][0-9 ()-]{5,39}$/.test(methodValue)) return false;
    if (key === 'email' && methodValue && !validEmail.test(methodValue)) return false;
    if ((key === 'linkedin' || key === 'github') && methodValue && !isHttpUrl(methodValue)) return false;
  }
  return true;
}

/* ───────────── 6. TECHNICAL SKILLS ───────────── */
export const SKILL_CARDS: { name: string; category: string; level: string }[] = [
  { name: 'Python', category: 'Programming', level: 'SKILL' },
  { name: 'JavaScript', category: 'Programming', level: 'SKILL' },
  { name: 'SQL', category: 'Programming', level: 'SKILL' },
  { name: 'Machine Learning', category: 'AI & Data', level: 'SKILL' },
  { name: 'Deep Learning', category: 'AI & Data', level: 'SKILL' },
  { name: 'Data Science', category: 'AI & Data', level: 'SKILL' },
  { name: 'Pandas', category: 'AI & Data', level: 'SKILL' },
  { name: 'NumPy', category: 'AI & Data', level: 'SKILL' },
  { name: 'Scikit-learn', category: 'AI & Data', level: 'SKILL' },
  { name: 'HTML', category: 'Web', level: 'SKILL' },
  { name: 'CSS', category: 'Web', level: 'SKILL' },
  { name: 'React.js', category: 'Web', level: 'SKILL' },
  { name: 'Tailwind CSS', category: 'Web', level: 'SKILL' },
  { name: 'Flask', category: 'Web & Backend', level: 'SKILL' },
  { name: 'FastAPI', category: 'Web & Backend', level: 'SKILL' },
  { name: 'MySQL', category: 'Database', level: 'SKILL' },
  { name: 'Firebase', category: 'Database', level: 'SKILL' },
  { name: 'PostgreSQL', category: 'Database', level: 'SKILL' },
  { name: 'Three.js', category: 'Creative Development', level: 'SKILL' },
  { name: 'GSAP', category: 'Creative Development', level: 'SKILL' },
  { name: 'Blender', category: 'Creative Development', level: 'SKILL' },
  { name: 'Unity', category: 'Creative Development', level: 'SKILL' },
  { name: 'Unreal Engine 5', category: 'Creative Development', level: 'SKILL' },
];

export const TECH_STACK: string[] = [
  'Python',
  'JavaScript',
  'SQL',
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Pandas',
  'NumPy',
  'Scikit-learn',
  'HTML',
  'CSS',
  'React.js',
  'Tailwind CSS',
  'Flask',
  'FastAPI',
  'MySQL',
  'Firebase',
  'PostgreSQL',
  'Three.js',
  'GSAP',
  'Blender',
  'Unity',
  'Unreal Engine 5',
];

/* ───────────── 7. PROJECTS ───────────── */
export interface Project {
  id: string;
  published?: boolean;
  displayOrder?: number;
  title: string;
  category: string;
  subtitle: string;
  status: 'Completed' | 'In Development' | 'Concept' | 'Academic Project';
  videoUrl?: string;
  embedUrl?: string;
  driveUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  kind?: 'video' | 'software';
  poster?: string;
  description?: string;
  tags?: string[];
  problem?: string;
  objectives?: string[];
  solution?: string;
  implementation?: string;
  features?: string[];
  applications?: string[];
}

export interface SkillEntry {
  id?: string;
  published?: boolean;
  displayOrder?: number;
  name: string;
  category: string;
  level: string;
}

export interface EducationEntry {
  id: string;
  published?: boolean;
  displayOrder?: number;
  degree: string;
  institution: string;
  period: string;
  status: string;
}

export type ExperienceSourceType =
  | 'projects'
  | 'achievements'
  | 'skills'
  | 'internships'
  | 'workshops'
  | 'certifications'
  | 'publications'
  | 'education';

export interface ExperienceEntry extends ManagedEntry {
  id: string;
  published?: boolean;
  displayOrder?: number;
  title: string;
  description: string;
  sourceType?: ExperienceSourceType;
  sourceRecordId?: string;
  organization?: string;
  date?: string;
  category?: string;
  technologies?: string[];
  generatedDescription?: string;
}

export interface AchievementEntry extends ManagedEntry {
  id: string;
  [key: string]: unknown;
  title: string;
  issuer: string;
  date: string;
  description: string;
  certificateUrl?: string;
  organization?: string;
  category?: string;
  proofUrl?: string;
  featured?: boolean;
  credentialId?: string;
  credentialUrl?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  published?: boolean;
}

export interface ManagedEntry {
  id: string;
  published?: boolean;
  displayOrder?: number;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  [key: string]: unknown;
}

export interface CertificationEntry extends ManagedEntry {
  title: string;
  organization: string;
  issueDate: string;
  category: string;
  credentialId: string;
  credentialUrl: string;
  certificateUrl: string;
}

export interface InternshipEntry extends ManagedEntry {
  company: string;
  role: string;
  duration: string;
  startDate: string;
  endDate: string;
  description: string;
  skills: string[];
  certificateUrl: string;
}

export interface WorkshopEntry extends ManagedEntry {
  title: string;
  institution: string;
  date: string;
  category?: string;
  description: string;
  certificateUrl: string;
  imageUrl: string;
  url: string;
  certificateFileName?: string;
  certificateFileType?: string;
  certificateFileSize?: number;
  imageFileName?: string;
  imageFileType?: string;
  imageFileSize?: number;
}

export interface CodingProfileEntry extends ManagedEntry {
  platform: string;
  username: string;
  profileUrl: string;
}

export interface PublicationEntry extends ManagedEntry {
  title: string;
  abstract: string;
  publicationDate: string;
  venue: string;
  doi: string;
  publicationUrl: string;
  pdfUrl: string;
}

export interface ResumeEntry extends ManagedEntry {
  title: string;
  fileUrl: string;
  uploadedAt: string;
}

export { FEATURED_PROJECTS as PORTFOLIO_PROJECTS };

/* ───────────── 8. EDUCATION ───────────── */
export const EDUCATION = {
  degree: 'B.Tech',
  institution: 'Shree Venkateshwara Hi-Tech Engineering College',
  period: 'Department of Artificial Intelligence and Data Science',
};

export const SERVICES_PRICING: {
  id: string;
  title: string;
  priceLabel: string;
  price: string;
  featured?: boolean;
}[] = [];

/* ───────────── 9. HEADLINE NUMBERS (under hero) ───────────── */
export const CLIENT_STATS = [
  { id: 'stat-1', value: 6, suffix: '', label: 'Projects showcased' },
  { id: 'stat-2', value: 25, suffix: '', label: 'Skills & technologies' },
  { id: 'stat-3', value: 3, suffix: '', label: 'Verified learning experiences' },
] as const;

export interface PortfolioContent {
  site: typeof SITE;
  hero: typeof HERO;
  loader: typeof LOADER;
  about: typeof ABOUT;
  socials: { id: string; label: string; href: string; published?: boolean; displayOrder?: number }[];
  contactSettings: ContactSettings;
  skills: SkillEntry[];
  techStack: string[];
  projects: Project[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  achievements: AchievementEntry[];
  certifications: CertificationEntry[];
  internships: InternshipEntry[];
  workshops: WorkshopEntry[];
  codingProfiles: CodingProfileEntry[];
  publications: PublicationEntry[];
  resumes: ResumeEntry[];
  stats: { id: string; value: number; suffix: string; label: string }[];
  resumeUrl: string;
  fireEffects: FireEffectsSettings;
}

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  site: SITE,
  hero: HERO,
  loader: LOADER,
  about: ABOUT,
  socials: [...SOCIALS],
  contactSettings: {
    ...DEFAULT_CONTACT_SETTINGS,
    phone: { ...DEFAULT_CONTACT_SETTINGS.phone },
    whatsapp: { ...DEFAULT_CONTACT_SETTINGS.whatsapp },
    email: { ...DEFAULT_CONTACT_SETTINGS.email },
    linkedin: { ...DEFAULT_CONTACT_SETTINGS.linkedin },
    github: { ...DEFAULT_CONTACT_SETTINGS.github },
    location: { ...DEFAULT_CONTACT_SETTINGS.location },
  },
  skills: [...SKILL_CARDS],
  techStack: [...TECH_STACK],
  projects: [...FEATURED_PROJECTS],
  education: [{ id: 'svhec-btech', ...EDUCATION, status: 'B.Tech · Tamil Nadu, India' }],
  experience: [{
    id: 'crescent-infotech-ds',
    title: 'Data Science Internship',
    organization: 'Crescent Infotech',
    date: '17 June 2026 – 1 July 2026',
    category: 'Data Science',
    description: 'Verified internship experience in data science.',
  }, {
    id: 'brainery-spot-ml-internship',
    title: 'Machine Learning Internship',
    organization: 'Brainery Spot Technology',
    date: '16 December 2025 – 30 December 2025',
    category: 'Machine Learning',
    description: 'Verified internship experience in machine learning.',
  }, {
    id: 'brainery-spot-ml-workshop',
    title: 'Machine Learning Workshop',
    organization: 'Brainery Spot Technology',
    date: '16 December 2025 – 30 December 2025',
    category: 'Machine Learning',
    description: 'Verified workshop experience in machine learning.',
  }],
  achievements: [],
  certifications: [],
  internships: [{
    id: 'crescent-infotech-data-science',
    company: 'Crescent Infotech',
    role: 'Data Science Intern',
    duration: '17 June 2026 – 1 July 2026',
    startDate: '17 June 2026',
    endDate: '1 July 2026',
    description: 'Verified data science internship.',
    skills: ['Data Science'],
    certificateUrl: '',
  }, {
    id: 'brainery-spot-machine-learning',
    company: 'Brainery Spot Technology',
    role: 'Machine Learning Intern',
    duration: '16 December 2025 – 30 December 2025',
    startDate: '16 December 2025',
    endDate: '30 December 2025',
    description: 'Verified machine learning internship.',
    skills: ['Machine Learning'],
    certificateUrl: '',
  }],
  workshops: [{
    id: 'brainery-spot-ml-workshop',
    title: 'Machine Learning Workshop',
    institution: 'Brainery Spot Technology',
    date: '16 December 2025 – 30 December 2025',
    description: 'Verified machine learning workshop.',
    certificateUrl: '',
    imageUrl: '',
    url: '',
  }, {
    id: 'elect-era-industrial-40',
    title: 'Industrial 4.0 Workshop',
    institution: "Elect-ERA'25",
    date: 'Verified date pending',
    description: 'Verified workshop participation.',
    certificateUrl: '',
    imageUrl: '',
    url: '',
  }, {
    id: 'nandha-queuing-models',
    title: 'Queuing Models Seminar',
    institution: 'Nandha College',
    date: 'Verified date pending',
    description: 'Verified seminar participation.',
    certificateUrl: '',
    imageUrl: '',
    url: '',
  }, {
    id: 'jct-sdg-hackathon',
    title: 'JCT SDG Hackathon 2026',
    institution: 'JCT',
    date: 'Verified date pending',
    description: 'Verified hackathon participation.',
    certificateUrl: '',
    imageUrl: '',
    url: '',
  }, {
    id: 'ecosync-exhibition',
    title: 'ECOSYNC Project Exhibition',
    institution: 'SVHEC',
    date: 'Verified date pending',
    description: 'Verified project exhibition participation.',
    certificateUrl: '',
    imageUrl: '',
    url: '',
  }],
  codingProfiles: [],
  publications: [],
  resumes: [],
  stats: CLIENT_STATS.map((stat) => ({ ...stat })),
  resumeUrl: '',
  fireEffects: { ...DEFAULT_FIRE_EFFECTS_SETTINGS, colors: [...DEFAULT_FIRE_EFFECTS_SETTINGS.colors] },
};
