export type TemplateId = 'developer' | 'designer' | 'freelancer' | 'general';
export type AccentId = 'indigo' | 'cobalt' | 'violet' | 'emerald';
export type FontPairId = 'editorial' | 'geometric' | 'technical';

export type WorkspaceTab =
  | 'dashboard'
  | 'profile'
  | 'projects'
  | 'preview'
  | 'templates'
  | 'ai'
  | 'share';

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  period: string;
  details: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  website: string;
  twitter: string;
  dribbble: string;
}

export interface FreelancerProfile {
  fullName: string;
  headline: string;
  bio: string;
  location: string;
  avatarUrl: string;
  publicEmail: string;
  availability: string;
  socialLinks: SocialLinks;
  skills: string[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
}

export interface PortfolioCustomization {
  templateId: TemplateId;
  accentId: AccentId;
  fontPairId: FontPairId;
}

export interface PortfolioProject {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  technologies: string[];
  imageUrl: string;
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WorkspaceData {
  ownerId: string;
  slug: string;
  activeSlug?: string;
  isPublished: boolean;
  profile: FreelancerProfile;
  customization: PortfolioCustomization;
  createdAt?: unknown;
  updatedAt?: unknown;
  lastPublishedAt?: unknown;
}

export interface PublishedPortfolioData {
  ownerId: string;
  slug: string;
  isPublished: boolean;
  profile: FreelancerProfile;
  customization: PortfolioCustomization;
  projects: PortfolioProject[];
  publishedAt?: unknown;
  updatedAt?: unknown;
}

export interface AIRecommendation {
  id: string;
  targetType: 'headline' | 'bio' | 'skills' | 'project' | 'general';
  targetId?: string;
  title: string;
  impactArea: string;
  rationale: string;
  currentValue?: string;
  suggestedValue: string;
}

export interface AIRecommendationsResponse {
  summary: string;
  recommendations: AIRecommendation[];
}
