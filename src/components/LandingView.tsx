import { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  ExternalLink,
  Eye,
  FolderGit2,
  Layers,
  Mail,
  Monitor,
  Palette,
  QrCode,
  Search,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  normalizeSlugInput,
  STUDIO_ASSETS,
  TEMPLATE_OPTIONS,
} from '../lib/presets';
import type { TemplateId } from '../types/portfolio';
import { LanguageSelector, useTranslation } from '../lib/i18n';
import { AuthModal, GoogleGIcon } from './AuthModal';
import { PortfolioImage } from './PortfolioImage';

interface LandingViewProps {
  onSignIn: () => Promise<void>;
  onRedirectSignIn: () => Promise<void>;
  onClearAuthError: () => void;
  onVisitSlug: (slug: string) => void;
  authLoading: boolean;
  authError: string | null;
  authPopupBlocked: boolean;
}

interface HeroShowcasePreset {
  id: TemplateId;
  label: string;
  sampleHandle: string;
  sampleTitle: string;
  roleLabel: string;
  availability: string;
  headline: string;
  bio: string;
  skills: string[];
  projects: {
    title: string;
    summary: string;
    stack: string;
    image: string;
  }[];
}

const HERO_SHOWCASE_PRESETS: HeroShowcasePreset[] = [
  {
    id: 'developer',
    label: 'Developer',
    sampleHandle: 'your-name',
    sampleTitle: 'Sample Developer Portfolio',
    roleLabel: 'Full-Stack Engineering Showcase',
    availability: 'Customizable template',
    headline: 'Build and present production software with clarity.',
    bio: 'Replace this sample intro with your engineering background, shipped systems, live deployment demos, and GitHub repositories.',
    skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    projects: [
      {
        title: 'Sample Cloud Analytics App',
        summary: 'Showcase real-time metrics dashboards, API architecture, and test coverage.',
        stack: 'React · TypeScript · Cloud API',
        image: STUDIO_ASSETS.projectCovers[0].url,
      },
      {
        title: 'Sample Product Workspace',
        summary: 'Highlight interactive UI engineering, responsive grids, and live demo links.',
        stack: 'Next.js · Tailwind · REST',
        image: STUDIO_ASSETS.heroShowcase,
      },
    ],
  },
  {
    id: 'designer',
    label: 'UI/UX',
    sampleHandle: 'design-studio',
    sampleTitle: 'Sample UI/UX Portfolio',
    roleLabel: 'Product Design Showcase',
    availability: 'Customizable template',
    headline: 'Tell the full visual story behind every case study.',
    bio: 'Pair oversized editorial typography with high-resolution interface galleries, wireframes, and interactive lightbox views.',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research'],
    projects: [
      {
        title: 'Sample Design System Tokens',
        summary: 'Present component architecture, color scales, and accessibility standards.',
        stack: 'Figma · Tokens · Storybook',
        image: STUDIO_ASSETS.heroShowcase,
      },
      {
        title: 'Sample Editorial Brand Book',
        summary: 'Frame visual identity explorations, typographic scales, and art direction.',
        stack: 'Art Direction · Grid · Print',
        image: STUDIO_ASSETS.projectCovers[2].url,
      },
    ],
  },
  {
    id: 'freelancer',
    label: 'Freelancer',
    sampleHandle: 'studio-work',
    sampleTitle: 'Sample Freelancer Portfolio',
    roleLabel: 'Independent Client Studio',
    availability: 'Customizable template',
    headline: 'Turn visitors into discovery calls and booked projects.',
    bio: 'Lead with your core client services, clear availability status, outcome-driven deliverables, and one-click contact links.',
    skills: ['Brand Strategy', 'Web Launches', 'Motion UI', 'Advisory'],
    projects: [
      {
        title: 'Sample Brand Identity Launch',
        summary: 'Demonstrate before-and-after positioning and high-converting web design.',
        stack: 'Identity · Web · Launch',
        image: STUDIO_ASSETS.projectCovers[2].url,
      },
      {
        title: 'Sample Studio Showcase',
        summary: 'Organize client deliverables into visual case cards with live outcomes.',
        stack: 'React · Framer Motion · Copy',
        image: STUDIO_ASSETS.studioShowcase,
      },
    ],
  },
  {
    id: 'general',
    label: 'Professional',
    sampleHandle: 'career-dossier',
    sampleTitle: 'Sample Professional Dossier',
    roleLabel: 'Career & Deliverables Layout',
    availability: 'Customizable template',
    headline: 'Combine your resume chronology with selected work.',
    bio: 'Present education, internships, leadership roles, and measurable deliverables in a crisp two-column executive dossier.',
    skills: ['Product Strategy', 'Data Analysis', 'Roadmapping', 'Research'],
    projects: [
      {
        title: 'Sample Growth Case Study',
        summary: 'Document product discovery, funnel metrics, and cross-team execution.',
        stack: 'SQL · Analytics · GTM',
        image: STUDIO_ASSETS.studioShowcase,
      },
      {
        title: 'Sample Operations Console',
        summary: 'Summarize workflow automation, stakeholder alignment, and delivery speed.',
        stack: 'Process Design · Metrics',
        image: STUDIO_ASSETS.projectCovers[0].url,
      },
    ],
  },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function LandingView({
  onSignIn,
  onRedirectSignIn,
  onClearAuthError,
  onVisitSlug,
  authLoading,
  authError,
  authPopupBlocked,
}: LandingViewProps) {
  const { t } = useTranslation();
  const [slugLookup, setSlugLookup] = useState('');
  const [lookupHint, setLookupHint] = useState<string | null>(null);
  const [activePresetIdx, setActivePresetIdx] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const desktopParallaxY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const mobileParallaxY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const badgeParallaxY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  const activePreset = HERO_SHOWCASE_PRESETS[activePresetIdx];

  const handleOpenAuthModal = () => {
    onClearAuthError();
    setAuthModalOpen(true);
  };

  const handleCloseAuthModal = () => {
    setAuthModalOpen(false);
    onClearAuthError();
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeSlugInput(slugLookup).replace(/-+$/, '');
    if (!cleaned || cleaned.length < 3) {
      setLookupHint('Enter a valid handle (at least 3 letters, numbers, or hyphens).');
      return;
    }
    setLookupHint(null);
    onVisitSlug(cleaned);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-b from-[#070b18] via-[#0a1126] to-[#070b18] text-slate-100">
      {/* Global Atmospheric Midnight Navy & Indigo Lighting */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="animate-ambient-drift absolute -top-48 -left-40 h-[620px] w-[620px] rounded-full opacity-40 blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(59,130,246,0.42) 0%, rgba(99,102,241,0.22) 55%, transparent 100%)',
          }}
        />
        <div
          className="animate-ambient-drift-slow absolute top-1/4 -right-44 h-[680px] w-[680px] rounded-full opacity-35 blur-[150px]"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.42) 0%, rgba(59,130,246,0.16) 60%, transparent 100%)',
          }}
        />
        <div className="studio-grid-bg absolute inset-0 opacity-65" />
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-indigo-400/15 bg-[#080d1e]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="/"
            className="font-display-sans text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            FolioCraft
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a
              href="#features"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.features')}
            </a>
            <a
              href="#explore"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.templates')}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.howItWorks')}
            </a>
            <a
              href="#lookup"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.explore')}
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSelector />
            <motion.button
              whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              type="button"
              onClick={handleOpenAuthModal}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 px-4 py-2 text-xs font-medium text-white shadow-[0_0_24px_-4px_rgba(99,102,241,0.6)] hover:brightness-110 transition-all whitespace-nowrap shrink-0"
            >
              <span>{t('nav.getStarted')}</span>
            </motion.button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* SECTION 1: HERO (Deep Midnight Navy Radial Stage) */}
        <section
          ref={heroRef}
          className="relative overflow-hidden bg-gradient-to-b from-[#070b18]/40 via-[#0d1532]/75 to-[#0b132b]/90 pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
        >
          {/* Localized Hero Spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 left-1/2 h-[440px] w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-[130px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(99,102,241,0.45) 0%, rgba(59,130,246,0.22) 55%, transparent 100%)',
            }}
          />

          <div className="relative mx-auto max-w-7xl px-6">
            <div className="grid gap-12 lg:grid-cols-12 items-center">
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-5 space-y-6">
                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="text-xs font-medium tracking-wide text-sky-300"
                >
                  {t('hero.eyebrow')}
                </motion.p>

                <motion.h1
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT }}
                  className="font-display-outfit text-balance text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight text-white leading-[1.07]"
                >
                  {t('hero.titlePre')}{' '}
                  <span className="animate-gradient-text bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                    {t('hero.titleHighlight')}
                  </span>{' '}
                  {t('hero.titlePost')}
                </motion.h1>

                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT }}
                  className="max-w-xl text-base leading-relaxed text-slate-300"
                >
                  {t('hero.subtitle')}
                </motion.p>

                {authError && !authModalOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100 space-y-2"
                  >
                    <p>{authError}</p>
                    {authPopupBlocked && (
                      <button
                        type="button"
                        onClick={onRedirectSignIn}
                        disabled={authLoading}
                        className="inline-flex items-center gap-1.5 font-medium text-sky-300 hover:text-sky-200 underline underline-offset-4"
                      >
                        <span>Continue with redirect sign-in instead</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </motion.div>
                )}

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.2, ease: EASE_OUT }}
                  className="space-y-3 pt-1"
                >
                  <div className="flex flex-wrap items-center gap-3.5">
                    <motion.button
                      whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.01 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                      type="button"
                      onClick={handleOpenAuthModal}
                      className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_38px_-8px_rgba(79,70,229,0.75)] hover:shadow-[0_16px_44px_-6px_rgba(99,102,241,0.9)] hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                    >
                      <span>{t('hero.ctaPrimary')}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </motion.button>

                    <motion.a
                      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                      href="#explore"
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-indigo-400/25 bg-[#0f1734]/85 px-5 py-3 text-sm font-medium text-slate-100 hover:border-sky-400/50 hover:bg-[#141f45] transition-all whitespace-nowrap shrink-0"
                    >
                      <span>{t('hero.ctaSecondary')}</span>
                    </motion.a>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={onSignIn}
                      disabled={authLoading}
                      className="inline-flex items-center gap-2 py-1 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-60 transition-colors"
                    >
                      <GoogleGIcon />
                      <span>
                        {authLoading
                          ? t('hero.connecting')
                          : t('hero.googleDirect')}
                      </span>
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.28 }}
                  className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-400"
                >
                  <span>Cloud Firestore Sync</span>
                  <span aria-hidden="true">·</span>
                  <span>4 Distinct Templates</span>
                  <span aria-hidden="true">·</span>
                  <span>Real QR Export</span>
                  <span aria-hidden="true">·</span>
                  <span>Gemini AI Review</span>
                </motion.div>
              </div>

              {/* Right Centerpiece: Desktop Portfolio Preview + Overlapping Mobile Preview + Floating Workspace Widgets */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.14, ease: EASE_OUT }}
                style={shouldReduceMotion ? undefined : { y: desktopParallaxY }}
                className="lg:col-span-7 relative pb-8 md:pb-12"
              >
                {/* Floating Workspace Completion Indicator (Top Right) */}
                <motion.div
                  style={shouldReduceMotion ? undefined : { y: badgeParallaxY }}
                  animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-3 absolute -top-5 -right-2 lg:-right-4 z-30 rounded-2xl border border-indigo-400/30 bg-[#101836]/95 px-4 py-3 shadow-2xl backdrop-blur-xl"
                >
                  <div className="relative flex h-10 w-10 items-center justify-center shrink-0">
                    <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="rgba(148,163,184,0.18)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="url(#heroRing)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray="94.25"
                        strokeDashoffset="11.3"
                      />
                      <defs>
                        <linearGradient id="heroRing" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="absolute font-mono-code text-[10px] font-semibold text-white">
                      88%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-white whitespace-nowrap">
                      Profile Checklist
                    </p>
                    <p className="text-[10px] text-sky-300 whitespace-nowrap">
                      Projects · Bio · Public URL
                    </p>
                  </div>
                </motion.div>

                {/* Desktop Sample Portfolio Website Frame */}
                <div className="glass-panel relative z-10 overflow-hidden rounded-2xl shadow-[0_32px_90px_-18px_rgba(3,7,24,0.9)]">
                  {/* Browser Bar & Interactive Template Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-400/15 bg-[#0b1126]/95 px-4 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                      </div>
                      <span className="font-mono-code truncate rounded-md border border-indigo-400/15 bg-[#070b18] px-2.5 py-1 text-[11px] text-slate-300">
                        foliocraft.studio/p/{activePreset.sampleHandle}
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Sample portfolio layout switcher"
                      className="flex items-center gap-1 rounded-lg border border-indigo-400/15 bg-[#070b18] p-0.5 overflow-x-auto"
                    >
                      {HERO_SHOWCASE_PRESETS.map((preset, idx) => (
                        <button
                          key={preset.id}
                          type="button"
                          role="tab"
                          aria-selected={activePresetIdx === idx}
                          onClick={() => setActivePresetIdx(idx)}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                            activePresetIdx === idx
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-sm'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Desktop Rendered Portfolio Content (Clearly Labelled Sample Showcase) */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePreset.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="bg-gradient-to-b from-[#0b1128] to-[#080d1e] p-5 sm:p-6 space-y-5"
                    >
                      {/* Portfolio Site Top Bar */}
                      <div className="flex items-center justify-between gap-4 border-b border-indigo-400/15 pb-3.5">
                        <span
                          className={`text-sm font-semibold text-white ${
                            activePreset.id === 'designer'
                              ? 'font-display-serif'
                              : activePreset.id === 'developer'
                              ? 'font-mono-code'
                              : 'font-display-outfit'
                          }`}
                        >
                          Your Name · Sample
                        </span>
                        <div className="hidden sm:flex items-center gap-5 text-[11px] text-slate-400">
                          <span>Work</span>
                          <span>Experience</span>
                          <span>Contact</span>
                        </div>
                        <span className="text-[11px] font-medium text-sky-300 whitespace-nowrap">
                          {activePreset.sampleTitle}
                        </span>
                      </div>

                      {/* Portfolio Hero Intro */}
                      <div className="space-y-2.5 max-w-xl">
                        <p className="text-[11px] font-medium text-indigo-300">
                          {activePreset.roleLabel} · {activePreset.availability}
                        </p>
                        <h2
                          className={`text-lg sm:text-xl font-semibold text-white leading-snug ${
                            activePreset.id === 'designer'
                              ? 'font-display-serif'
                              : 'font-display-outfit'
                          }`}
                        >
                          {activePreset.headline}
                        </h2>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {activePreset.bio}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-mono-code text-sky-200/90">
                          {activePreset.skills.map((skill, sIdx) => (
                            <span key={skill}>
                              {skill}
                              {sIdx < activePreset.skills.length - 1 && (
                                <span className="ml-2 text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* 2-Card Project Showcase Grid */}
                      <div className="grid gap-3.5 sm:grid-cols-2">
                        {activePreset.projects.map((proj) => (
                          <div
                            key={proj.title}
                            className="group overflow-hidden rounded-xl border border-indigo-400/15 bg-[#0f1734]/85 transition-all hover:border-sky-400/45"
                          >
                            <div className="relative aspect-[16/9] overflow-hidden bg-[#070b18]">
                              <PortfolioImage
                                src={proj.image}
                                alt={proj.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f1734] via-transparent to-transparent" />
                            </div>
                            <div className="p-3.5 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="text-xs font-semibold text-white truncate">
                                  {proj.title}
                                </h3>
                                <div className="flex items-center gap-2 text-slate-400 shrink-0">
                                  <FolderGit2 className="h-3 w-3" />
                                  <ExternalLink className="h-3 w-3" />
                                </div>
                              </div>
                              <p className="text-[11px] leading-relaxed text-slate-300 line-clamp-2">
                                {proj.summary}
                              </p>
                              <p className="font-mono-code text-[10px] text-sky-300 pt-0.5">
                                {proj.stack}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Bottom Builder Action Hint */}
                      <div className="flex items-center justify-between border-t border-indigo-400/15 pt-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3 w-3 text-sky-300" />
                          <span>Sample preview — ready to personalize</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleOpenAuthModal}
                          className="font-medium text-sky-300 hover:text-sky-200 transition-colors"
                        >
                          Build yours →
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Overlapping Responsive Mobile Preview (md+ overlaps cleanly; mobile stacks cleanly) */}
                <motion.div
                  style={shouldReduceMotion ? undefined : { y: mobileParallaxY }}
                  animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="mt-4 md:mt-0 md:absolute md:-bottom-4 md:-right-3 lg:-right-5 z-20 mx-auto w-full max-w-[240px] rounded-[24px] border border-indigo-400/35 bg-[#090f24]/95 p-3 shadow-[0_24px_60px_-10px_rgba(3,7,24,0.95)] backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between border-b border-indigo-400/15 pb-2 text-[10px] text-slate-400">
                    <span className="font-mono-code text-sky-300">Mobile 390px</span>
                    <Smartphone className="h-3 w-3 text-violet-300" />
                  </div>
                  <div className="mt-2.5 space-y-2">
                    <p className="text-[11px] font-semibold text-white truncate">
                      {activePreset.sampleTitle}
                    </p>
                    <p className="text-[10px] leading-snug text-slate-300 line-clamp-2">
                      {activePreset.headline}
                    </p>
                    <div className="overflow-hidden rounded-lg border border-indigo-400/20 bg-[#0d1532]">
                      <div className="aspect-[16/9] overflow-hidden">
                        <PortfolioImage
                          src={activePreset.projects[0].image}
                          alt="Mobile portfolio preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-2 flex items-center justify-between text-[9px]">
                        <span className="font-medium text-white truncate">
                          {activePreset.projects[0].title}
                        </span>
                        <ArrowUpRight className="h-3 w-3 text-sky-300 shrink-0" />
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Floating Skill Stack Micro-Card (Bottom Left on md+) */}
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="hidden md:flex items-center gap-2.5 absolute -bottom-2 -left-4 z-20 rounded-xl border border-indigo-400/25 bg-[#101836]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-xl"
                >
                  <Sparkles className="h-3.5 w-3.5 text-violet-300 shrink-0" />
                  <span className="font-mono-code text-[11px] text-slate-200 whitespace-nowrap">
                    {activePreset.skills.slice(0, 3).join(' · ')}
                  </span>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SECTION 2: BENTO FEATURES (Distinct Elevated Navy Band) */}
        <section
          id="features"
          className="relative border-y border-indigo-400/15 bg-[#0d1532]/75 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 space-y-12">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="max-w-2xl space-y-3"
            >
              <p className="text-xs font-medium text-sky-300">Crafted for Modern Creators</p>
              <h2 className="font-display-outfit text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                One studio from rough draft to client-ready launch.
              </h2>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-12 items-stretch">
              {/* Wide Feature Card 01: Synchronized Desktop & Mobile Preview */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="glass-panel lg:col-span-7 overflow-hidden rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 group hover:border-sky-400/40 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
                      <Eye className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <Monitor className="h-3.5 w-3.5 text-sky-300" />
                      <span>Desktop</span>
                      <span aria-hidden="true">·</span>
                      <Smartphone className="h-3.5 w-3.5 text-violet-300" />
                      <span>Mobile</span>
                    </div>
                  </div>
                  <h3 className="font-display-outfit text-xl font-semibold text-white">
                    01. Synchronized Desktop &amp; Mobile Preview
                  </h3>
                  <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                    Every edit to your bio, skills, or project cards updates your live preview instantaneously—while keeping your public portfolio isolated until you click Publish.
                  </p>
                </div>

                {/* High-Res Studio Workspace Visual */}
                <div className="relative pt-1">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-indigo-400/20 bg-[#070b18]">
                    <PortfolioImage
                      src={STUDIO_ASSETS.heroWorkspace}
                      alt="FolioCraft studio workstation with live portfolio preview"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091026]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
                      <span className="font-mono-code">Desktop &amp; Mobile Draft Sync</span>
                      <span className="hidden sm:inline text-sky-300">Cloud Saved</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Stacked Right Column */}
              <div className="lg:col-span-5 grid gap-6">
                {/* Feature Card 02: Human-Approved AI Review */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-blue-400/40 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/15 text-blue-300">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      02. Human-Approved AI Review
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      Gemini evaluates your actual profile and case studies to suggest sharper headlines and project framing—applied only when you approve.
                    </p>
                  </div>

                  {/* Interactive Editorial Diff Illustration */}
                  <div className="rounded-xl border border-indigo-400/20 bg-[#080d1e]/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-sky-300">Headline Refinement</span>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                        <Check className="h-3 w-3" />
                        <span>Approve &amp; Apply</span>
                      </span>
                    </div>
                    <p className="rounded-lg border border-white/5 bg-[#0c142e] px-3 py-2 text-xs text-slate-400 line-through">
                      Student developer looking for projects
                    </p>
                    <p className="rounded-lg border border-sky-400/30 bg-blue-500/12 px-3 py-2 text-xs text-slate-100">
                      Full-Stack TypeScript Engineer shipping accessible React &amp; Cloud apps
                    </p>
                  </div>
                </motion.div>

                {/* Feature Card 03: Scannable QR & Clean Slug URLs */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-violet-400/40 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-300">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      03. Scannable QR &amp; Clean Slug URLs
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      Claim a memorable <span className="font-mono-code text-sky-200">/p/your-name</span> handle and download high-resolution PNG or SVG QR codes for resumes.
                    </p>
                  </div>

                  {/* Live QR & Handle Readout Illustration */}
                  <div className="flex items-center gap-4 rounded-xl border border-indigo-400/20 bg-[#080d1e]/90 p-3.5">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 shadow-md">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 32 32"
                        className="h-full w-full text-[#070b18]"
                        fill="currentColor"
                      >
                        <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6zm14-4h10v10H20V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6zM2 20h10v10H2V20zm2 2v6h6v-6H4zm2 2h2v2H6v-2zm8-10h4v2h-4v-2zm0 4h2v4h-2v-4zm4 2h4v2h-4v-2zm-4 6h4v4h-4v-4zm6-4h2v2h-2v-2zm4 0h4v4h-4v-4zm-4 6h4v2h-4v-2zm6 2h2v2h-2v-2zm-14-14h2v4h-2V8zm2-4h2v2h-2V4zm0 10h2v2h-2v-2z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-mono-code truncate text-xs font-medium text-white">
                        foliocraft.studio/p/your-name
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Export PNG · Vector SVG · One-Click Copy
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: 4 DISTINCT TEMPLATE PREVIEWS (Deep Navy-Violet Stage) */}
        <section
          id="explore"
          className="relative overflow-hidden bg-gradient-to-b from-[#090f24] via-[#0f1738] to-[#0a1026] py-20 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[140px]"
            style={{
              background:
                'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(59,130,246,0.2) 60%, transparent 100%)',
            }}
          />

          <div className="relative mx-auto max-w-7xl px-6 space-y-12">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="flex flex-wrap items-end justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-sky-300">Distinct Architectural Templates</p>
                <h2 className="font-display-outfit text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                  Designed around how your discipline is evaluated.
                </h2>
              </div>
              <button
                type="button"
                onClick={handleOpenAuthModal}
                className="inline-flex items-center gap-2 text-sm font-medium text-sky-300 hover:text-sky-200 transition-colors"
              >
                <span>Customize any layout in studio</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {/* Template 1: Developers */}
              <motion.button
                type="button"
                onClick={handleOpenAuthModal}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0, ease: EASE_OUT }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                className="glass-panel group flex flex-col justify-between overflow-hidden rounded-2xl text-left transition-all hover:border-blue-400/55 hover:shadow-[0_20px_55px_-14px_rgba(59,130,246,0.35)]"
              >
                <div>
                  <div className="border-b border-indigo-400/15 bg-[#080d1e] p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono-code text-[10px] text-slate-400">
                      <span className="text-sky-300">~/portfolio</span>
                      <Code2 className="h-3.5 w-3.5 text-blue-300" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono-code text-xs font-semibold text-white">
                        Full-Stack Systems
                      </p>
                      <p className="font-mono-code text-[10px] text-slate-400">
                        TypeScript · Go · Postgres
                      </p>
                    </div>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-indigo-400/15 bg-[#070b18]">
                      <PortfolioImage
                        src={STUDIO_ASSETS.templateThumbs.developer}
                        alt="Developer portfolio preview showing SaaS telemetry interface"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080d1e] via-transparent to-transparent" />
                      <span className="absolute bottom-2 left-2.5 font-mono-code text-[10px] text-sky-200">
                        Live Demo · Repo
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-medium text-sky-300">
                      {TEMPLATE_OPTIONS[0].audience}
                    </p>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      {TEMPLATE_OPTIONS[0].name}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {TEMPLATE_OPTIONS[0].summary}
                    </p>
                  </div>
                </div>
                <div className="border-t border-indigo-400/15 px-5 py-3.5 text-[11px] font-mono-code text-slate-400">
                  {TEMPLATE_OPTIONS[0].highlights.join(' · ')}
                </div>
              </motion.button>

              {/* Template 2: UI/UX Designers */}
              <motion.button
                type="button"
                onClick={handleOpenAuthModal}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.07, ease: EASE_OUT }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                className="glass-panel group flex flex-col justify-between overflow-hidden rounded-2xl text-left transition-all hover:border-indigo-400/55 hover:shadow-[0_20px_55px_-14px_rgba(99,102,241,0.35)]"
              >
                <div>
                  <div className="border-b border-indigo-400/15 bg-[#090f22] p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-display-serif text-xs text-white">Design Index</span>
                      <Palette className="h-3.5 w-3.5 text-indigo-300" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display-serif text-sm font-medium text-white leading-tight">
                        Case studies &amp; system craft.
                      </p>
                    </div>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-indigo-400/15 bg-[#070b18]">
                      <PortfolioImage
                        src={STUDIO_ASSETS.templateThumbs.designer}
                        alt="UI/UX designer wireframe and design token showcase"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090f22] via-transparent to-transparent" />
                      <span className="absolute bottom-2 left-2.5 text-[10px] font-medium text-indigo-200">
                        Design Systems · Lightbox
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-medium text-indigo-300">
                      {TEMPLATE_OPTIONS[1].audience}
                    </p>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      {TEMPLATE_OPTIONS[1].name}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {TEMPLATE_OPTIONS[1].summary}
                    </p>
                  </div>
                </div>
                <div className="border-t border-indigo-400/15 px-5 py-3.5 text-[11px] font-mono-code text-slate-400">
                  {TEMPLATE_OPTIONS[1].highlights.join(' · ')}
                </div>
              </motion.button>

              {/* Template 3: Creative Freelancers */}
              <motion.button
                type="button"
                onClick={handleOpenAuthModal}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                className="glass-panel group flex flex-col justify-between overflow-hidden rounded-2xl text-left transition-all hover:border-violet-400/55 hover:shadow-[0_20px_55px_-14px_rgba(139,92,246,0.35)]"
              >
                <div>
                  <div className="border-b border-indigo-400/15 bg-[#090e21] p-4 space-y-3">
                    <div className="text-center space-y-1">
                      <p className="text-[10px] font-medium text-violet-300">
                        Client Retainers Open
                      </p>
                      <p className="font-display-outfit text-xs font-semibold text-white">
                        Independent Creative Practice
                      </p>
                    </div>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-indigo-400/15 bg-[#070b18]">
                      <PortfolioImage
                        src={STUDIO_ASSETS.templateThumbs.freelancer}
                        alt="Creative freelancer architectural identity monograph"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090e21] via-transparent to-transparent" />
                      <span className="absolute bottom-2 right-2.5 rounded bg-violet-500/90 px-2 py-0.5 text-[10px] font-medium text-white">
                        Get in Touch
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-medium text-violet-300">
                      {TEMPLATE_OPTIONS[2].audience}
                    </p>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      {TEMPLATE_OPTIONS[2].name}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {TEMPLATE_OPTIONS[2].summary}
                    </p>
                  </div>
                </div>
                <div className="border-t border-indigo-400/15 px-5 py-3.5 text-[11px] font-mono-code text-slate-400">
                  {TEMPLATE_OPTIONS[2].highlights.join(' · ')}
                </div>
              </motion.button>

              {/* Template 4: General Professionals */}
              <motion.button
                type="button"
                onClick={handleOpenAuthModal}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: 0.21, ease: EASE_OUT }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                className="glass-panel group flex flex-col justify-between overflow-hidden rounded-2xl text-left transition-all hover:border-sky-400/55 hover:shadow-[0_20px_55px_-14px_rgba(56,189,248,0.3)]"
              >
                <div>
                  <div className="border-b border-indigo-400/15 bg-[#080d1e] p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-display-manrope font-semibold text-white">
                        Career Dossier
                      </span>
                      <Briefcase className="h-3.5 w-3.5 text-sky-300" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display-manrope text-xs font-semibold text-white">
                        Credentials &amp; Impact
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Experience · Education · Work
                      </p>
                    </div>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-indigo-400/15 bg-[#070b18]">
                      <PortfolioImage
                        src={STUDIO_ASSETS.templateThumbs.general}
                        alt="Professional product strategy and career portfolio workspace"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080d1e] via-transparent to-transparent" />
                      <span className="absolute bottom-2 left-2.5 text-[10px] font-medium text-sky-200">
                        2-Column Executive Layout
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-medium text-sky-300">
                      {TEMPLATE_OPTIONS[3].audience}
                    </p>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      {TEMPLATE_OPTIONS[3].name}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {TEMPLATE_OPTIONS[3].summary}
                    </p>
                  </div>
                </div>
                <div className="border-t border-indigo-400/15 px-5 py-3.5 text-[11px] font-mono-code text-slate-400">
                  {TEMPLATE_OPTIONS[3].highlights.join(' · ')}
                </div>
              </motion.button>
            </div>
          </div>
        </section>

        {/* SECTION 4: HOW IT WORKS (Elevated Slate-Navy Workflow Band) */}
        <section
          id="how-it-works"
          className="border-y border-indigo-400/15 bg-[#0d1532]/75 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 space-y-12">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="max-w-xl space-y-2"
            >
              <p className="text-xs font-medium text-sky-300">Three-Step Workflow</p>
              <h2 className="font-display-outfit text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                From blank profile to published link in minutes.
              </h2>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Assemble Your Profile & Work',
                  desc: 'Upload your portrait, add education and internships, organize core skills, and publish project case studies with screenshots and repo links.',
                  meta: 'Profile Editor · Project Editor',
                },
                {
                  step: '02',
                  title: 'Style & Review With AI',
                  desc: 'Switch between Developer, UI/UX Designer, Creative Freelancer, or Executive Dossier layouts, verify mobile views, and refine copy with Gemini.',
                  meta: '4 Templates · Gemini Advisor',
                },
                {
                  step: '03',
                  title: 'Publish & Share Everywhere',
                  desc: 'Claim your custom /p/handle route, publish an isolated public snapshot, and download a scannable QR code for resumes and pitch decks.',
                  meta: 'Custom Slug · PNG / SVG QR',
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: EASE_OUT }}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all hover:border-sky-400/40"
                >
                  <div className="space-y-3">
                    <span className="font-mono-code text-sm font-semibold text-sky-300">
                      {item.step}.
                    </span>
                    <h3 className="font-display-outfit text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">{item.desc}</p>
                  </div>
                  <p className="border-t border-indigo-400/15 pt-4 font-mono-code text-[11px] text-slate-400">
                    {item.meta}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: PUBLIC PORTFOLIO DIRECTORY LOOKUP & FOOTER */}
        <section className="bg-gradient-to-b from-[#090f24] to-[#060916] pt-20 pb-14 space-y-20">
          <div className="mx-auto max-w-7xl px-6">
            <motion.div
              id="lookup"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="glass-panel rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
            >
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2 text-xs font-medium text-sky-300">
                  <Layers className="h-4 w-4" />
                  <span>{t('lookup.badge')}</span>
                </div>
                <h2 className="font-display-outfit text-2xl sm:text-3xl font-semibold text-white">
                  {t('lookup.title')}
                </h2>
                <p className="text-sm text-slate-300">
                  {t('lookup.subtitle')}
                </p>
              </div>

              <div className="w-full lg:w-auto lg:min-w-[420px] space-y-2">
                <form
                  onSubmit={handleLookupSubmit}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <div className="flex flex-1 items-center rounded-xl border border-indigo-400/25 bg-[#070b18] px-3.5 py-3 text-sm focus-within:border-sky-400 transition-colors">
                    <Search className="mr-2 h-4 w-4 text-slate-400 shrink-0" />
                    <span className="font-mono-code text-slate-400 select-none">/p/</span>
                    <input
                      type="text"
                      value={slugLookup}
                      onChange={(e) => {
                        setSlugLookup(e.target.value);
                        if (lookupHint) setLookupHint(null);
                      }}
                      placeholder="creator-handle"
                      aria-label="Creator portfolio handle"
                      className="ml-0.5 flex-1 bg-transparent font-mono-code text-white placeholder:text-slate-600 focus:outline-none"
                    />
                  </div>
                  <motion.button
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-3 text-xs font-medium text-white shadow-lg shadow-indigo-900/40 hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                  >
                    {t('lookup.button')}
                  </motion.button>
                </form>
                {lookupHint && (
                  <p className="text-xs text-amber-300">{lookupHint}</p>
                )}
              </div>
            </motion.div>
          </div>

          {/* Polished Footer */}
          <footer className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-indigo-400/15 pt-8 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="font-display-sans font-semibold text-white">
                FolioCraft
              </span>
              <span aria-hidden="true">·</span>
              <span>Freelancer Portfolio Studio</span>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
              <a href="#features" className="hover:text-white transition-colors">
                {t('nav.features')}
              </a>
              <a href="#explore" className="hover:text-white transition-colors">
                {t('nav.templates')}
              </a>
              <a href="#how-it-works" className="hover:text-white transition-colors">
                {t('nav.howItWorks')}
              </a>
              <a href="#lookup" className="hover:text-white transition-colors">
                {t('nav.explore')}
              </a>
              <button
                type="button"
                onClick={handleOpenAuthModal}
                className="font-medium text-sky-300 hover:text-sky-200 transition-colors"
              >
                {t('nav.signIn')}
              </button>
            </nav>
          </footer>
        </section>
      </main>

      {/* Dark Glassmorphic Google Authentication Modal */}
      <AuthModal
        open={authModalOpen}
        authLoading={authLoading}
        authError={authError}
        authPopupBlocked={authPopupBlocked}
        onClose={handleCloseAuthModal}
        onGoogleSignIn={onSignIn}
        onGoogleRedirectSignIn={onRedirectSignIn}
      />
    </div>
  );
}
