import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Eye,
  FolderKanban,
  Globe,
  Palette,
  QrCode,
  Sparkles,
  UserPen,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslation } from '../lib/i18n';
import { calculateProfileCompletion, STUDIO_ASSETS } from '../lib/presets';
import type {
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
  WorkspaceTab,
} from '../types/portfolio';
import { PortfolioImage } from './PortfolioImage';
import { PortfolioRenderer } from './PortfolioRenderer';

interface DashboardViewProps {
  displayName: string;
  slug: string;
  claimedSlug?: string;
  isPublished: boolean;
  hasUnpublishedChanges: boolean;
  profile: FreelancerProfile;
  projects: PortfolioProject[];
  customization: PortfolioCustomization;
  publishing: boolean;
  onNavigate: (tab: WorkspaceTab) => void;
  onGoToClaimUrl: () => void;
  onPublish: () => Promise<void>;
}

export function DashboardView({
  displayName,
  slug,
  claimedSlug = '',
  isPublished,
  hasUnpublishedChanges,
  profile,
  projects,
  customization,
  publishing,
  onNavigate,
  onGoToClaimUrl,
  onPublish,
}: DashboardViewProps) {
  const { t } = useTranslation();
  const activeSlug = claimedSlug || slug;
  const completion = calculateProfileCompletion(profile, projects, activeSlug);
  const featuredCount = projects.filter((p) => p.featured).length;
  const firstName = (profile.fullName || displayName || 'Creator').split(' ')[0];
  const hasBasicIdentity = Boolean(profile.fullName.trim() && profile.headline.trim());
  const hasClaimed = Boolean(claimedSlug);

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (completion.percentage / 100) * circumference;

  return (
    <div className="space-y-8">
      {/* Atmospheric Personalized Welcome Hero */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8"
      >
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.7) 0%, transparent 70%)',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="hidden sm:block h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-indigo-400/30 bg-[#070910]">
              <PortfolioImage
                src={profile.avatarUrl || STUDIO_ASSETS.abstractPrism}
                alt={firstName}
                variant="avatar"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-medium text-indigo-300">
                FolioCraft Studio · Private Workspace
              </p>
              <h1 className="font-display-outfit text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                {t('dash.welcome')}, {firstName}.
              </h1>
              <p className="text-sm leading-relaxed text-slate-400">
                {t('dash.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#090d18] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 hover:text-white transition-all whitespace-nowrap shrink-0"
            >
              <UserPen className="h-3.5 w-3.5 text-indigo-300" />
              <span>{t('dash.editProfile')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2.5 text-xs font-medium text-white shadow-[0_0_24px_-6px_rgba(99,102,241,0.6)] hover:from-indigo-400 hover:to-blue-400 transition-all whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t('dash.livePreview')}</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Simple 3-Step Launch Guide */}
      {!isPublished && (
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4 border-indigo-400/25">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display-outfit text-sm sm:text-base font-semibold text-white">
              {t('dash.quickGuideTitle')}
            </h2>
            <span className="font-mono-code text-xs text-indigo-300">
              {[hasBasicIdentity, hasClaimed, isPublished].filter(Boolean).length}/3
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18]/90 px-4 py-3 text-left hover:border-indigo-400/50 transition-colors"
            >
              {hasBasicIdentity ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-indigo-400 shrink-0" />
              )}
              <span className="text-xs font-medium text-slate-100">1. {t('dash.step1')}</span>
            </button>

            <button
              type="button"
              onClick={onGoToClaimUrl}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18]/90 px-4 py-3 text-left hover:border-indigo-400/50 transition-colors"
            >
              {hasClaimed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-indigo-400 shrink-0" />
              )}
              <span className="text-xs font-medium text-slate-100">2. {t('dash.step2')}</span>
            </button>

            <button
              type="button"
              onClick={() => (hasClaimed ? void onPublish() : onNavigate('share'))}
              disabled={publishing}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18]/90 px-4 py-3 text-left hover:border-indigo-400/50 disabled:opacity-60 transition-colors"
            >
              {isPublished ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-indigo-400 shrink-0" />
              )}
              <span className="text-xs font-medium text-slate-100">3. {t('dash.step3')}</span>
            </button>
          </div>
        </section>
      )}

      {/* Quick Action Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            tab: 'profile' as WorkspaceTab,
            icon: UserPen,
            title: 'Profile & Bio',
            desc: 'Photo, headline, skills & credentials',
          },
          {
            tab: 'projects' as WorkspaceTab,
            icon: FolderKanban,
            title: 'Case Studies',
            desc: `${projects.length} total · ${featuredCount} featured`,
          },
          {
            tab: 'templates' as WorkspaceTab,
            icon: Palette,
            title: 'Layout & Theme',
            desc: '4 distinct templates & typography',
          },
          {
            tab: 'ai' as WorkspaceTab,
            icon: Sparkles,
            title: 'AI Advisor',
            desc: 'Review Gemini editorial suggestions',
          },
        ].map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.tab}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              onClick={() => onNavigate(card.tab)}
              className="glass-panel group rounded-2xl p-5 text-left transition-colors hover:border-indigo-400/45"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/12 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-300" />
              </div>
              <h2 className="mt-4 text-sm font-semibold text-white">{card.title}</h2>
              <p className="mt-1 text-xs text-slate-400">{card.desc}</p>
            </motion.button>
          );
        })}
      </section>

      {/* Metrics & Publication Status Row */}
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {/* Animated Radial Profile Completion Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="glass-panel rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Profile Completion</p>
              <p className="font-mono-code text-3xl font-semibold text-white tabular-nums">
                {completion.percentage}%
              </p>
              <p className="font-mono-code text-xs text-slate-400 tabular-nums">
                {completion.completedCount} / {completion.totalCount} milestones
              </p>
            </div>

            <svg className="h-20 w-20 -rotate-90 shrink-0" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke="rgba(148,163,184,0.16)"
                strokeWidth="6"
                fill="none"
              />
              <motion.circle
                cx="40"
                cy="40"
                r={radius}
                stroke="#6366F1"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            </svg>
          </div>

          {completion.missingItems.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>All core portfolio sections are ready for clients.</span>
            </div>
          ) : (
            <div className="space-y-2 border-t border-slate-800/70 pt-3">
              <p className="text-xs font-medium text-slate-400">Next recommended steps:</p>
              <ul className="space-y-1.5">
                {completion.missingItems.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-300">
                    <Circle className="h-3 w-3 text-indigo-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>

        {/* Publication Status */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-400">{t('dash.pubStatus')}</p>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  isPublished ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                {isPublished ? t('dash.publishedLive') : t('dash.privateDraft')}
              </span>
            </div>

            {hasClaimed ? (
              <p className="font-mono-code text-sm text-white truncate">/p/{activeSlug}</p>
            ) : (
              <p className="text-sm text-slate-300">{t('dash.noSlug')}</p>
            )}

            <p className="text-xs leading-relaxed text-slate-400">
              {isPublished
                ? hasUnpublishedChanges
                  ? 'You have draft changes not yet pushed to your public URL.'
                  : 'Your public page matches your latest saved workspace.'
                : 'Claim a unique slug and publish in one click when ready to share.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {hasClaimed ? (
              <button
                type="button"
                onClick={onPublish}
                disabled={publishing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <span>
                  {publishing
                    ? t('ws.publishing')
                    : isPublished
                    ? t('ws.syncLive')
                    : t('ws.publishLive')}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToClaimUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-400 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('dash.claimPublicUrl')}</span>
              </button>
            )}

            {isPublished && activeSlug && (
              <>
                <a
                  href={`/p/${activeSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
                >
                  <span>Visit</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('share')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>QR Code</span>
                </button>
              </>
            )}
          </div>
        </motion.div>

        {/* Project Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.22 }}
          className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-5 md:col-span-2 xl:col-span-1"
        >
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-400">Portfolio Metrics</p>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800/80 bg-[#070910]/70 p-3">
                <p className="font-mono-code text-xl font-semibold text-white tabular-nums">
                  {projects.length}
                </p>
                <p className="text-[11px] text-slate-400">Projects</p>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-[#070910]/70 p-3">
                <p className="font-mono-code text-xl font-semibold text-indigo-300 tabular-nums">
                  {featuredCount}
                </p>
                <p className="text-[11px] text-slate-400">Featured</p>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-[#070910]/70 p-3">
                <p className="font-mono-code text-xl font-semibold text-white tabular-nums">
                  {profile.skills.length}
                </p>
                <p className="text-[11px] text-slate-400">Skills</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Highlight flagship projects as featured so recruiters and clients see your strongest work immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090d18] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Manage Projects</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/35 bg-indigo-500/12 px-3.5 py-2 text-xs font-medium text-indigo-200 hover:bg-indigo-500/20 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Run AI Review</span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Bottom Split: Recent Projects & Live Mini-Preview */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Recent Projects</h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-indigo-300 hover:text-indigo-200"
            >
              View All
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#05070e]/70 p-6 text-center space-y-3">
              <p className="text-sm text-slate-300">No projects created yet</p>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-400"
              >
                Add First Project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="flex w-full items-center gap-3.5 rounded-xl border border-slate-800/80 bg-[#090d18]/80 p-3 text-left hover:border-indigo-400/40 transition-colors"
                >
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#05070e]">
                    <PortfolioImage
                      src={project.imageUrl}
                      alt={project.title}
                      title={project.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {project.title}
                    </p>
                    <p className="truncate font-mono-code text-xs text-slate-400">
                      {project.featured ? 'Featured' : 'Standard'}
                      {project.technologies.length > 0
                        ? ` · ${project.technologies.slice(0, 3).join(', ')}`
                        : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Portfolio Mini-Preview */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-white">Live Portfolio Preview</h2>
              <p className="text-xs text-slate-400">
                Real-time preview reflecting your active template and draft content
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 whitespace-nowrap shrink-0"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Full Preview</span>
            </button>
          </div>

          <div className="relative h-[340px] overflow-hidden rounded-xl border border-slate-800 bg-[#05070e]">
            <div className="pointer-events-none origin-top-left scale-[0.55] w-[181.8%] h-[181.8%]">
              <PortfolioRenderer
                profile={profile}
                projects={projects}
                customization={customization}
                slug={slug}
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b0f1b] to-transparent" />
          </div>
        </div>
      </section>
    </div>
  );
}
