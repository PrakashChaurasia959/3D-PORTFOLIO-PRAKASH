export type ThemeMode = 'dark' | 'light';

export type SkillCategoryId =
  | 'all'
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'ai-ml'
  | 'tools';

export type SkillFocusLevel = 'primary' | 'project' | 'ecosystem';

export interface SkillItem {
  name: string;
  category: Exclude<SkillCategoryId, 'all'>;
  focus: SkillFocusLevel;
  contextLabel: string;
  segments: 3 | 4;
}

export interface SkillCategory {
  id: Exclude<SkillCategoryId, 'all'>;
  title: string;
  subtitle: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  technologies: string[];
  features: string[];
  liveUrl: string;
  githubUrl: string;
  accentColor: 'emerald' | 'cyan';
}

export interface InternshipItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  badge: string;
  summary: string;
  focusAreas: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
}

export interface EducationItem {
  degree: string;
  field: string;
  period: string;
  institution: string;
  location: string;
}

export interface PortfolioProfile {
  name: string;
  displayName: string;
  headlineRole: string;
  rotatingRoles: string[];
  location: string;
  phone: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  profileImage: string;
  profileImageAlt: string;
  intro: string;
  aboutSummary: string[];
  links: {
    linkedin: string;
    github: string;
    existingPortfolio: string;
    resumePdf: string;
  };
  education: EducationItem;
}
