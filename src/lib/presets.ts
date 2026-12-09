import type {
  AccentId,
  FontPairId,
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
  TemplateId,
} from '../types/portfolio';

export const STUDIO_ASSETS = {
  heroWorkspace: '/src/assets/images/hero_studio_workspace_1796799105459.jpg',
  heroShowcase: '/src/assets/images/hero_mobile_showcase_1796800685389.jpg',
  studioShowcase: '/src/assets/images/studio_hero_showcase_1796797175690.jpg',
  abstractPrism: '/src/assets/images/abstract_glass_prism_1796799106968.jpg',
  avatarPreset: '/src/assets/images/preset_avatar_creator.svg',
  avatarPhoto: '/src/assets/images/preset_avatar_creator_1796797175293.jpg',
  projectCovers: [
    {
      label: 'Developer Console UI',
      url: '/src/assets/images/showcase_dev_console_1796799105863.jpg',
    },
    {
      label: 'Product UI Showcase',
      url: '/src/assets/images/hero_mobile_showcase_1796800685389.jpg',
    },
    {
      label: 'Creative Brand Monograph',
      url: '/src/assets/images/showcase_creative_monograph_1796799106505.jpg',
    },
  ],
  templateThumbs: {
    developer: '/src/assets/images/preset_project_saas_1796797177029.jpg',
    designer: '/src/assets/images/template_designer_ui_1796800686186.jpg',
    freelancer: '/src/assets/images/preset_project_brand_1796797175688.jpg',
    general: '/src/assets/images/template_professional_desk_1796800685257.jpg',
  },
} as const;

export const TEMPLATE_OPTIONS: {
  id: TemplateId;
  name: string;
  audience: string;
  summary: string;
  highlights: string[];
}[] = [
  {
    id: 'developer',
    name: 'Terminal & Systems',
    audience: 'For Developers',
    summary:
      'Architectural split hero with live stack matrix, structured repository cards, and technical timeline rows.',
    highlights: ['Monospace Stack Index', 'Code-First Project Grid', 'Quick Repo & Demo Bar'],
  },
  {
    id: 'designer',
    name: 'Editorial Monograph',
    audience: 'For UI/UX Designers',
    summary:
      'Large serif display typography, asymmetric bento project showcase, and gallery-first visual storytelling.',
    highlights: ['Oversized Display Hero', 'Featured Bento Showcase', 'Lightbox Case Viewer'],
  },
  {
    id: 'freelancer',
    name: 'Independent Studio',
    audience: 'For Creative Freelancers',
    summary:
      'Client-conversion layout featuring centered portrait framing, availability callouts, and interactive service showcase.',
    highlights: ['Client Conversion CTA', 'Service & Skill Matrix', 'Availability Highlight'],
  },
  {
    id: 'general',
    name: 'Executive Dossier',
    audience: 'For General Professionals',
    summary:
      'Crisp two-column resume and portfolio hybrid prioritizing credentials, experience chronology, and selected deliverables.',
    highlights: ['2-Column Dossier Grid', 'Chronological Credentials', 'Compact Print-Ready Flow'],
  },
];

export const ACCENT_THEMES: Record<
  AccentId,
  {
    name: string;
    primaryHex: string;
    secondaryHex: string;
    softBg: string;
    border: string;
    text: string;
    buttonBg: string;
    buttonHover: string;
    glow: string;
  }
> = {
  indigo: {
    name: 'Electric Indigo',
    primaryHex: '#6366F1',
    secondaryHex: '#8B5CF6',
    softBg: 'bg-indigo-500/15',
    border: 'border-indigo-400/40',
    text: 'text-indigo-300',
    buttonBg: 'bg-indigo-500',
    buttonHover: 'hover:bg-indigo-400',
    glow: 'shadow-[0_0_30px_-6px_rgba(99,102,241,0.55)]',
  },
  cobalt: {
    name: 'Electric Cobalt',
    primaryHex: '#3B82F6',
    secondaryHex: '#6366F1',
    softBg: 'bg-blue-500/15',
    border: 'border-blue-400/40',
    text: 'text-blue-300',
    buttonBg: 'bg-blue-500',
    buttonHover: 'hover:bg-blue-400',
    glow: 'shadow-[0_0_30px_-6px_rgba(59,130,246,0.55)]',
  },
  violet: {
    name: 'Luminous Violet',
    primaryHex: '#8B5CF6',
    secondaryHex: '#EC4899',
    softBg: 'bg-violet-500/15',
    border: 'border-violet-400/40',
    text: 'text-violet-300',
    buttonBg: 'bg-violet-500',
    buttonHover: 'hover:bg-violet-400',
    glow: 'shadow-[0_0_30px_-6px_rgba(139,92,246,0.55)]',
  },
  emerald: {
    name: 'Signal Emerald',
    primaryHex: '#10B981',
    secondaryHex: '#3B82F6',
    softBg: 'bg-emerald-500/15',
    border: 'border-emerald-400/40',
    text: 'text-emerald-300',
    buttonBg: 'bg-emerald-500',
    buttonHover: 'hover:bg-emerald-400',
    glow: 'shadow-[0_0_30px_-6px_rgba(16,185,129,0.55)]',
  },
};

export const FONT_PAIRINGS: Record<
  FontPairId,
  {
    name: string;
    subtitle: string;
    headingClass: string;
    bodyClass: string;
  }
> = {
  editorial: {
    name: 'Editorial Serif & Sans',
    subtitle: 'Fraunces display + DM Sans prose',
    headingClass: 'font-display-serif',
    bodyClass: 'font-sans',
  },
  geometric: {
    name: 'Geometric Studio',
    subtitle: 'Outfit headings + Plus Jakarta Sans',
    headingClass: 'font-display-outfit',
    bodyClass: 'font-display-sans',
  },
  technical: {
    name: 'Technical Precision',
    subtitle: 'Manrope headings + JetBrains Mono accents',
    headingClass: 'font-display-manrope',
    bodyClass: 'font-sans',
  },
};

export function createEmptyProfile(displayName = '', publicEmail = ''): FreelancerProfile {
  return {
    fullName: displayName.slice(0, 100),
    headline: '',
    bio: '',
    location: '',
    avatarUrl: '',
    publicEmail: publicEmail.slice(0, 254),
    availability: 'Open for freelance & internships',
    socialLinks: {
      github: '',
      linkedin: '',
      website: '',
      twitter: '',
      dribbble: '',
    },
    skills: [],
    education: [],
    experience: [],
  };
}

export const DEFAULT_CUSTOMIZATION: PortfolioCustomization = {
  templateId: 'developer',
  accentId: 'indigo',
  fontPairId: 'geometric',
};

export interface CompletionBreakdown {
  percentage: number;
  completedCount: number;
  totalCount: number;
  missingItems: string[];
}

export function calculateProfileCompletion(
  profile: FreelancerProfile,
  projects: PortfolioProject[],
  slug: string
): CompletionBreakdown {
  const checks = [
    { label: 'Full name & headline', done: Boolean(profile.fullName.trim() && profile.headline.trim()) },
    { label: 'Profile portrait photo', done: Boolean(profile.avatarUrl.trim()) },
    { label: 'About bio (30+ chars)', done: profile.bio.trim().length >= 30 },
    { label: 'Location & availability', done: Boolean(profile.location.trim()) },
    { label: 'At least 3 skills', done: profile.skills.length >= 3 },
    { label: 'Education or experience entry', done: profile.education.length > 0 || profile.experience.length > 0 },
    {
      label: 'Contact or social link',
      done: Boolean(
        profile.publicEmail.trim() ||
          profile.socialLinks.github.trim() ||
          profile.socialLinks.linkedin.trim() ||
          profile.socialLinks.website.trim()
      ),
    },
    { label: 'At least 1 portfolio project', done: projects.length >= 1 },
    { label: 'Custom public URL slug', done: /^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/.test(slug) },
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const totalCount = checks.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const missingItems = checks.filter((c) => !c.done).map((c) => c.label);

  return { percentage, completedCount, totalCount, missingItems };
}

export function normalizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, 48);
}

export function suggestSlugFromName(name: string): string {
  const cleaned = normalizeSlugInput(name).replace(/-+$/, '');
  if (cleaned.length >= 3) return cleaned.slice(0, 40);
  return 'creator-studio';
}

export function isValidSlugFormat(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/.test(slug);
}

export function isValidHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function safeExternalHttpUrl(url?: string): string | undefined {
  const trimmed = (url || '').trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isValidPortfolioImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/uploads/')) {
    return true;
  }
  if (/^fc-media:\/\/[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}
