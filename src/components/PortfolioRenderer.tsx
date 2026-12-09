import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  QrCode,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ACCENT_THEMES, FONT_PAIRINGS, safeExternalHttpUrl } from '../lib/presets';
import { LanguageSelector, useTranslation } from '../lib/i18n';
import type {
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
} from '../types/portfolio';
import { PortfolioImage } from './PortfolioImage';

interface PortfolioRendererProps {
  profile: FreelancerProfile;
  projects: PortfolioProject[];
  customization: PortfolioCustomization;
  slug?: string;
  viewportMode?: 'desktop' | 'mobile';
  isPublicPage?: boolean;
}

export function PortfolioRenderer({
  profile,
  projects,
  customization,
  slug,
  viewportMode = 'desktop',
  isPublicPage = false,
}: PortfolioRendererProps) {
  const { t } = useTranslation();
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [projectFilter, setProjectFilter] = useState<'all' | 'featured'>('all');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrPngUrl, setQrPngUrl] = useState('');

  const accent = ACCENT_THEMES[customization.accentId] || ACCENT_THEMES.indigo;
  const fonts = FONT_PAIRINGS[customization.fontPairId] || FONT_PAIRINGS.geometric;
  const isMobilePreview = viewportMode === 'mobile';
  const templateId = customization.templateId || 'developer';

  const displayName = profile.fullName.trim() || 'Your Name';
  const headline =
    profile.headline.trim() || 'Early-Career Product Designer & Full-Stack Developer';
  const bio =
    profile.bio.trim() ||
    'Add your bio in the Profile Editor to introduce your work, creative approach, and target collaborations.';

  const safeProjects = projects.map((p) => ({
    ...p,
    liveUrl: safeExternalHttpUrl(p.liveUrl) || '',
    githubUrl: safeExternalHttpUrl(p.githubUrl) || '',
  }));

  const featuredProjects = safeProjects.filter((p) => p.featured);
  const visibleProjects =
    projectFilter === 'featured' && featuredProjects.length > 0
      ? featuredProjects
      : safeProjects;

  const socialEntries = [
    { label: 'GitHub', url: safeExternalHttpUrl(profile.socialLinks?.github), icon: Github },
    { label: 'LinkedIn', url: safeExternalHttpUrl(profile.socialLinks?.linkedin), icon: Linkedin },
    { label: 'Website', url: safeExternalHttpUrl(profile.socialLinks?.website), icon: Globe },
    { label: 'Dribbble', url: safeExternalHttpUrl(profile.socialLinks?.dribbble), icon: ExternalLink },
    { label: 'X / Twitter', url: safeExternalHttpUrl(profile.socialLinks?.twitter), icon: ExternalLink },
  ].filter((item): item is { label: string; url: string; icon: typeof Github } => Boolean(item.url));

  const publicPortfolioUrl =
    slug && typeof window !== 'undefined' ? `${window.location.origin}/p/${slug}` : '';

  useEffect(() => {
    if (!publicPortfolioUrl) {
      setQrPngUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(publicPortfolioUrl, {
      margin: 2,
      width: 512,
      color: { dark: '#05070e', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrPngUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrPngUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [publicPortfolioUrl]);

  const containerPadding = isMobilePreview ? 'px-5 py-8' : 'px-6 sm:px-10 lg:px-14 py-12';

  const renderProjectFilterBar = () =>
    featuredProjects.length > 0 && (
      <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0b0f1b] p-1">
        <button
          type="button"
          onClick={() => setProjectFilter('all')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            projectFilter === 'all'
              ? 'bg-[#171e32] text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {t('pub.allWork')} ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setProjectFilter('featured')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            projectFilter === 'featured'
              ? 'bg-[#171e32] text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {t('pub.featured')} ({featuredProjects.length})
        </button>
      </div>
    );

  const renderEmptyProjects = () => (
    <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0b0f1b]/60 p-10 text-center">
      <p className="text-sm font-medium text-slate-300">No projects added yet</p>
      <p className="mt-1 text-xs text-slate-500">
        Projects created in the Project Editor will appear here with cover previews and live links.
      </p>
    </div>
  );

  const renderBackgroundChronology = () => (
    <section
      id="background"
      className={`grid gap-8 border-t border-slate-800/70 pt-12 ${
        isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-2'
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Briefcase className={`h-4 w-4 ${accent.text}`} />
          <h2 className={`text-xl font-semibold text-white ${fonts.headingClass}`}>
            {t('pub.experience')}
          </h2>
        </div>

        {profile.experience.length === 0 ? (
          <p className="text-sm text-slate-500">No experience entries added yet.</p>
        ) : (
          <div className="space-y-3.5">
            {profile.experience.map((exp) => (
              <div
                key={exp.id}
                className="rounded-xl border border-slate-800/80 bg-[#0b0f1b] p-5 space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-medium text-white">{exp.role}</h3>
                  {exp.period && (
                    <span className="font-mono-code text-xs text-slate-400">
                      {exp.period}
                    </span>
                  )}
                </div>
                <p className={`text-sm font-medium ${accent.text}`}>
                  {exp.organization}
                </p>
                {exp.summary && (
                  <p className="pt-1 text-sm leading-relaxed text-slate-400">
                    {exp.summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <GraduationCap className={`h-4 w-4 ${accent.text}`} />
          <h2 className={`text-xl font-semibold text-white ${fonts.headingClass}`}>
            {t('pub.education')}
          </h2>
        </div>

        {profile.education.length === 0 ? (
          <p className="text-sm text-slate-500">No education entries added yet.</p>
        ) : (
          <div className="space-y-3.5">
            {profile.education.map((ed) => (
              <div
                key={ed.id}
                className="rounded-xl border border-slate-800/80 bg-[#0b0f1b] p-5 space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-medium text-white">{ed.degree}</h3>
                  {ed.period && (
                    <span className="font-mono-code text-xs text-slate-400">
                      {ed.period}
                    </span>
                  )}
                </div>
                <p className={`text-sm font-medium ${accent.text}`}>
                  {ed.institution}
                </p>
                {ed.details && (
                  <p className="pt-1 text-sm leading-relaxed text-slate-400">
                    {ed.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  const renderContactBand = () => (
    <section
      id="contact"
      className="glass-panel rounded-2xl p-8 sm:p-10"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <p className={`text-xs font-medium ${accent.text}`}>Let’s Collaborate</p>
          <h2 className={`text-2xl sm:text-3xl font-semibold text-white ${fonts.headingClass}`}>
            Available for freelance projects and internships.
          </h2>
          <p className="text-sm text-slate-400">
            Reach out directly via email or explore my work across platforms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {profile.publicEmail && (
            <a
              href={`mailto:${profile.publicEmail}`}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 ${accent.buttonBg} ${accent.buttonHover} ${accent.glow}`}
            >
              <Mail className="h-4 w-4" />
              <span>{profile.publicEmail}</span>
            </a>
          )}
          {socialEntries.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#05070e]/70 px-4 py-2.5 text-sm text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                <span>{link.label}</span>
              </a>
            );
          })}
          {isPublicPage && publicPortfolioUrl && (
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#05070e]/70 px-4 py-2.5 text-sm text-slate-200 hover:border-indigo-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              <QrCode className="h-4 w-4 text-indigo-300" />
              <span>{t('pub.shareQr')}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <div
      className={`relative min-h-full bg-[#05070e] text-slate-100 ${fonts.bodyClass}`}
      style={{ letterSpacing: '0.005em' }}
    >
      {/* Subtle Template-Aware Atmospheric Glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-25"
        style={{
          background: `radial-gradient(ellipse 70% 60% at 50% 0%, ${accent.primaryHex}55 0%, transparent 100%)`,
        }}
      />

      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#05070e]/85 backdrop-blur-xl">
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-6 ${
            isMobilePreview ? 'px-5 py-3.5' : 'px-6 sm:px-10 lg:px-14 py-4'
          }`}
        >
          <a
            href="#top"
            className={`text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0 ${fonts.headingClass}`}
          >
            {displayName}
          </a>

          {!isMobilePreview && (
            <nav className="hidden md:flex items-center gap-7 text-sm text-slate-400">
              <a href="#work" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                {t('pub.work')}
              </a>
              <a href="#skills" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                {t('pub.capabilities')}
              </a>
              <a href="#background" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                {t('pub.background')}
              </a>
              <a href="#contact" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                {t('pub.contact')}
              </a>
            </nav>
          )}

          <div className="shrink-0">
            <a
              href={profile.publicEmail ? `mailto:${profile.publicEmail}` : '#contact'}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white transition-all whitespace-nowrap shrink-0 ${accent.buttonBg} ${accent.buttonHover}`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{profile.publicEmail ? 'Get in Touch' : 'Connect'}</span>
            </a>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* TEMPLATE 4: GENERAL PROFESSIONALS — EXECUTIVE DOSSIER (2-COLUMN)  */}
      {/* ================================================================= */}
      {templateId === 'general' && !isMobilePreview ? (
        <main id="top" className={`relative z-10 mx-auto max-w-6xl ${containerPadding}`}>
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Sticky Left Dossier Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 glass-panel rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b0f1b]">
                  <PortfolioImage
                    src={profile.avatarUrl}
                    alt={`${displayName} portrait`}
                    variant="avatar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h1 className={`text-xl font-semibold text-white truncate ${fonts.headingClass}`}>
                    {displayName}
                  </h1>
                  {profile.location && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{profile.location}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-800/80 pt-5">
                <p className={`text-xs font-medium ${accent.text}`}>
                  {profile.availability || 'Available for opportunities'}
                </p>
                <p className="text-sm font-medium leading-snug text-slate-100">
                  {headline}
                </p>
              </div>

              <div id="skills" className="space-y-3 border-t border-slate-800/80 pt-5">
                <h2 className="text-xs font-semibold tracking-wide text-slate-400">
                  Core Competencies
                </h2>
                {profile.skills.length === 0 ? (
                  <p className="text-xs text-slate-500">No skills added yet.</p>
                ) : (
                  <p className="text-sm leading-relaxed text-slate-300">
                    {profile.skills.join(' · ')}
                  </p>
                )}
              </div>

              <div id="contact" className="space-y-3 border-t border-slate-800/80 pt-5">
                <h2 className="text-xs font-semibold tracking-wide text-slate-400">
                  Direct Links
                </h2>
                <div className="flex flex-col gap-2">
                  {profile.publicEmail && (
                    <a
                      href={`mailto:${profile.publicEmail}`}
                      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium text-white ${accent.buttonBg} ${accent.buttonHover}`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span className="truncate">{profile.publicEmail}</span>
                    </a>
                  )}
                  {socialEntries.map((link) => {
                    const Icon = link.icon;
                    return (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between rounded-lg border border-slate-800 bg-[#05070e]/70 px-3.5 py-2 text-xs text-slate-200 hover:border-slate-600"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5 text-slate-400" />
                          {link.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
                      </a>
                    );
                  })}
                  {isPublicPage && publicPortfolioUrl && (
                    <button
                      type="button"
                      onClick={() => setQrModalOpen(true)}
                      className="inline-flex items-center justify-between rounded-lg border border-slate-800 bg-[#05070e]/70 px-3.5 py-2 text-xs text-slate-200 hover:border-indigo-400/50"
                    >
                      <span className="inline-flex items-center gap-2">
                        <QrCode className="h-3.5 w-3.5 text-indigo-300" />
                        Portfolio QR Code
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Right Main Dossier Column */}
            <div className="lg:col-span-8 space-y-12">
              <section className="space-y-4">
                <p className={`text-xs font-medium ${accent.text}`}>Executive Summary</p>
                <p className="text-base leading-relaxed text-slate-300">{bio}</p>
              </section>

              <section id="work" className="space-y-6 border-t border-slate-800/70 pt-10">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className={`text-2xl font-semibold text-white ${fonts.headingClass}`}>
                    Selected Deliverables
                  </h2>
                  {renderProjectFilterBar()}
                </div>

                {visibleProjects.length === 0 ? (
                  renderEmptyProjects()
                ) : (
                  <div className="space-y-4">
                    {visibleProjects.map((project) => (
                      <article
                        key={project.id}
                        className="group grid sm:grid-cols-12 gap-5 rounded-2xl border border-slate-800/80 bg-[#0b0f1b] p-4 hover:border-slate-700 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="sm:col-span-5 aspect-[16/10] overflow-hidden rounded-xl bg-[#111626]"
                        >
                          <PortfolioImage
                            src={project.imageUrl}
                            alt={project.title}
                            title={project.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>
                        <div className="sm:col-span-7 flex flex-col justify-between space-y-3 py-1">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className={`text-left text-lg font-semibold text-white hover:underline ${fonts.headingClass}`}
                              >
                                {project.title}
                              </button>
                              {project.featured && (
                                <Star className={`h-4 w-4 fill-current shrink-0 ${accent.text}`} />
                              )}
                            </div>
                            <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">
                              {project.description}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/60 text-xs">
                            <span className="font-mono-code text-slate-400 truncate max-w-[24ch]">
                              {project.technologies.join(' · ')}
                            </span>
                            <div className="flex items-center gap-3">
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`hover:underline ${accent.text}`}
                                >
                                  Live
                                </a>
                              )}
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-slate-300 hover:text-white"
                                >
                                  Source
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {renderBackgroundChronology()}
            </div>
          </div>
        </main>
      ) : (
        /* ================================================================= */
        /* TEMPLATES 1, 2, 3 (AND MOBILE FALLBACK FOR ALL TEMPLATES)         */
        /* ================================================================= */
        <main id="top" className={`relative z-10 mx-auto max-w-6xl ${containerPadding} space-y-16`}>
          {/* HERO VARIANT BY TEMPLATE */}
          {templateId === 'freelancer' ? (
            /* Creative Freelancer: Centered Atmospheric Studio Hero */
            <section className="mx-auto max-w-3xl text-center space-y-6 pt-4">
              <div className="mx-auto h-28 w-28 overflow-hidden rounded-3xl border border-indigo-400/35 bg-[#0b0f1b] shadow-2xl">
                <PortfolioImage
                  src={profile.avatarUrl}
                  alt={`${displayName} portrait`}
                  variant="avatar"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
                {profile.availability && (
                  <span className={`font-medium ${accent.text}`}>{profile.availability}</span>
                )}
                {profile.availability && profile.location && <span aria-hidden="true">·</span>}
                {profile.location && <span>{profile.location}</span>}
              </div>

              <h1
                className={`text-balance leading-[1.08] font-semibold tracking-tight text-white ${fonts.headingClass} ${
                  isMobilePreview ? 'text-3xl' : 'text-4xl sm:text-5xl'
                }`}
              >
                {headline}
              </h1>

              <p className="mx-auto max-w-2xl text-[15px] leading-relaxed text-slate-300">
                {bio}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={profile.publicEmail ? `mailto:${profile.publicEmail}` : '#work'}
                  className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-white transition-all ${accent.buttonBg} ${accent.buttonHover} ${accent.glow}`}
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                {socialEntries.slice(0, 3).map((link) => {
                  const Icon = link.icon;
                  return (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0b0f1b] px-4 py-3 text-sm text-slate-300 hover:border-slate-600 hover:text-white"
                    >
                      <Icon className="h-4 w-4 text-slate-400" />
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>
            </section>
          ) : templateId === 'designer' ? (
            /* UI/UX Designer: Editorial Monograph Split Hero */
            <section
              className={`grid gap-10 items-center ${
                isMobilePreview ? 'grid-cols-1' : 'lg:grid-cols-12'
              }`}
            >
              <div className={isMobilePreview ? 'space-y-5' : 'lg:col-span-7 space-y-6'}>
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
                  <span className={`font-medium ${accent.text}`}>
                    {profile.availability || 'Selected Works & Design Systems'}
                  </span>
                  {profile.location && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{profile.location}</span>
                    </>
                  )}
                </div>
                <h1
                  className={`text-balance leading-[1.05] font-semibold tracking-tight text-white ${fonts.headingClass} ${
                    isMobilePreview ? 'text-3xl' : 'text-4xl sm:text-6xl'
                  }`}
                >
                  {headline}
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-300">{bio}</p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#work"
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white ${accent.buttonBg} ${accent.buttonHover}`}
                  >
                    <span>View Case Studies</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  {socialEntries.slice(0, 3).map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-slate-300 underline decoration-slate-700 underline-offset-4 hover:text-white hover:decoration-indigo-400 px-2 py-2"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className={isMobilePreview ? '' : 'lg:col-span-5'}>
                <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-[#0b0f1b] aspect-[4/5] max-h-[420px] w-full">
                  <PortfolioImage
                    src={profile.avatarUrl}
                    alt={`${displayName} portrait`}
                    variant="avatar"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070e]/90 via-[#05070e]/35 to-transparent p-6">
                    <p className={`text-lg font-medium text-white ${fonts.headingClass}`}>
                      {displayName}
                    </p>
                    {slug && <p className="font-mono-code text-xs text-slate-400">/p/{slug}</p>}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* Developer (Default): Terminal & Systems Split Spec Hero */
            <section
              className={`grid gap-8 items-stretch ${
                isMobilePreview ? 'grid-cols-1' : 'lg:grid-cols-12'
              }`}
            >
              <div
                className={`flex flex-col justify-between space-y-6 ${
                  isMobilePreview ? '' : 'lg:col-span-8'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
                    {profile.availability && (
                      <span className={`font-medium ${accent.text}`}>
                        {profile.availability}
                      </span>
                    )}
                    {profile.availability && profile.location && <span aria-hidden="true">·</span>}
                    {profile.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                        {profile.location}
                      </span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-code text-slate-400">
                      {projects.length} {projects.length === 1 ? 'Repository' : 'Projects'}
                    </span>
                  </div>

                  <h1
                    className={`text-balance leading-[1.1] font-semibold tracking-tight text-white ${fonts.headingClass} ${
                      isMobilePreview ? 'text-3xl' : 'text-4xl sm:text-[2.9rem]'
                    }`}
                  >
                    {headline}
                  </h1>

                  <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300">
                    {bio}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#work"
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white transition-all whitespace-nowrap shrink-0 ${accent.buttonBg} ${accent.buttonHover} ${accent.glow}`}
                  >
                    <span>Explore Selected Work</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  {socialEntries.slice(0, 3).map((link) => {
                    const Icon = link.icon;
                    return (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0b0f1b] px-4 py-2.5 text-sm text-slate-300 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <Icon className="h-4 w-4 text-slate-400" />
                        <span>{link.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className={isMobilePreview ? '' : 'lg:col-span-4'}>
                <div className="glass-panel relative h-full min-h-[270px] overflow-hidden rounded-2xl">
                  <PortfolioImage
                    src={profile.avatarUrl}
                    alt={`${displayName} portrait`}
                    variant="avatar"
                    className="h-full w-full object-cover min-h-[270px] max-h-[360px]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070e]/95 via-[#05070e]/50 to-transparent p-5">
                    <p className="text-sm font-semibold text-white">{displayName}</p>
                    {slug && (
                      <p className="font-mono-code text-xs text-slate-400">/p/{slug}</p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* PROJECTS SECTION (DISTINCT LAYOUT PER TEMPLATE) */}
          <section id="work" className="space-y-6 border-t border-slate-800/70 pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className={`text-xs font-medium ${accent.text}`}>
                  {templateId === 'designer'
                    ? 'Curated Case Studies'
                    : templateId === 'freelancer'
                    ? 'Client & Studio Work'
                    : 'Engineering Index'}
                </p>
                <h2 className={`text-2xl sm:text-3xl font-semibold tracking-tight text-white ${fonts.headingClass}`}>
                  {t('pub.selectedProjects')}
                </h2>
              </div>
              {renderProjectFilterBar()}
            </div>

            {visibleProjects.length === 0 ? (
              renderEmptyProjects()
            ) : templateId === 'freelancer' && !isMobilePreview ? (
              /* Creative Freelancer: Horizontal Split Case-Study Rows */
              <div className="space-y-6">
                {visibleProjects.map((project, idx) => (
                  <article
                    key={project.id}
                    className="glass-panel group grid lg:grid-cols-12 overflow-hidden rounded-2xl transition-colors hover:border-indigo-400/40"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className={`lg:col-span-6 aspect-[16/10] overflow-hidden bg-[#111626] ${
                        idx % 2 === 1 ? 'lg:order-2' : ''
                      }`}
                    >
                      <PortfolioImage
                        src={project.imageUrl}
                        alt={project.title}
                        title={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                    <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 space-y-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code text-xs text-slate-500">
                            0{idx + 1}.
                          </span>
                          {project.featured && (
                            <span className={`inline-flex items-center gap-1 text-xs font-medium ${accent.text}`}>
                              <Star className="h-3.5 w-3.5 fill-current" />
                              Featured
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className={`text-left text-2xl font-semibold text-white hover:underline ${fonts.headingClass}`}
                        >
                          {project.title}
                        </button>
                        <p className="text-sm leading-relaxed text-slate-300">
                          {project.description}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-4 text-xs font-medium">
                        <span className="font-mono-code text-slate-400">
                          {project.technologies.join(' · ')}
                        </span>
                        <div className="flex items-center gap-4">
                              {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1 hover:underline ${accent.text}`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              {t('pub.liveDemo')}
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                            >
                              <Github className="h-3.5 w-3.5" />
                              {t('pub.sourceCode')}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              /* Developer (3-col Grid) & Designer (2-col Asymmetric Bento) */
              <div
                className={`grid gap-6 ${
                  isMobilePreview
                    ? 'grid-cols-1'
                    : templateId === 'designer'
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {visibleProjects.map((project, index) => {
                  const isBentoHero =
                    templateId === 'designer' &&
                    !isMobilePreview &&
                    index === 0 &&
                    (project.featured || visibleProjects.length % 2 === 1);

                  return (
                    <article
                      key={project.id}
                      className={`glass-panel group flex flex-col overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:border-indigo-400/40 ${
                        isBentoHero ? 'md:col-span-2' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className={`relative w-full overflow-hidden bg-[#111626] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                          isBentoHero ? 'aspect-[21/10]' : 'aspect-[16/10]'
                        }`}
                      >
                        <PortfolioImage
                          src={project.imageUrl}
                          alt={project.title}
                          title={project.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070e]/75 via-transparent to-transparent" />
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className={`text-left text-lg font-semibold text-white hover:underline ${fonts.headingClass}`}
                            >
                              {project.title}
                            </button>
                            {project.featured && (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${accent.text}`}
                              >
                                <Star className="h-3.5 w-3.5 fill-current" />
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">
                            {project.description}
                          </p>
                        </div>

                        <div className="space-y-3 pt-2 border-t border-slate-800/60">
                          {project.technologies.length > 0 && (
                            <p className="font-mono-code text-xs text-slate-400 truncate">
                              {project.technologies.join(' · ')}
                            </p>
                          )}
                          <div className="flex items-center gap-4 text-xs font-medium">
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1 hover:underline whitespace-nowrap shrink-0 ${accent.text}`}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                {t('pub.liveDemo')}
                              </a>
                            )}
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                              >
                                <Github className="h-3.5 w-3.5" />
                                {t('pub.sourceCode')}
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="ml-auto text-slate-400 hover:text-white whitespace-nowrap shrink-0"
                            >
                              {t('pub.details')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Skills & Capabilities */}
          <section id="skills" className="space-y-6 border-t border-slate-800/70 pt-12">
            <div className="space-y-1">
              <p className={`text-xs font-medium ${accent.text}`}>Technical & Creative Stack</p>
              <h2 className={`text-2xl font-semibold tracking-tight text-white ${fonts.headingClass}`}>
                {t('pub.skillsTools')}
              </h2>
            </div>

            {profile.skills.length === 0 ? (
              <p className="text-sm text-slate-500">
                No skills listed yet. Add skills in the Profile Editor.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {profile.skills.map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-800/80 bg-[#0b0f1b] px-4 py-3 text-sm text-slate-200"
                  >
                    <Code2 className={`h-4 w-4 shrink-0 ${accent.text}`} />
                    <span className="truncate">{skill}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {renderBackgroundChronology()}
          {renderContactBand()}
        </main>
      )}

      {/* Footer */}
      <footer className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10 lg:px-14 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-6 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} {displayName}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            {isPublicPage && <LanguageSelector compact />}
            {isPublicPage && publicPortfolioUrl && (
              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{t('pub.shareQr')}</span>
              </button>
            )}
            {isPublicPage && (
              <a href="/" className="text-slate-400 hover:text-white transition-colors">
                {t('pub.builtWith')}
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* Project Detail Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.title}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0b0f1b] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#05070e]/85 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="aspect-[16/9] w-full bg-[#111626]">
                <PortfolioImage
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  title={selectedProject.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-4 p-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    {selectedProject.featured && (
                      <span className={`font-medium ${accent.text}`}>Featured Work</span>
                    )}
                    {selectedProject.featured && selectedProject.technologies.length > 0 && (
                      <span aria-hidden="true">·</span>
                    )}
                    {selectedProject.technologies.length > 0 && (
                      <span className="font-mono-code">
                        {selectedProject.technologies.join(' · ')}
                      </span>
                    )}
                  </div>
                  <h3 className={`text-2xl font-semibold text-white ${fonts.headingClass}`}>
                    {selectedProject.title}
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                  {selectedProject.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white ${accent.buttonBg} ${accent.buttonHover}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Open Live Demo</span>
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500"
                    >
                      <Github className="h-4 w-4" />
                      <span>View Repository</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Public Portfolio Scannable QR Modal */}
      <AnimatePresence>
        {qrModalOpen && qrPngUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio QR Code"
            onClick={() => setQrModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#0b0f1b] p-6 text-center space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Scan Portfolio QR</span>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(false)}
                  aria-label="Close QR dialog"
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mx-auto w-fit rounded-2xl bg-white p-3">
                <img
                  src={qrPngUrl}
                  alt={`QR code for ${publicPortfolioUrl}`}
                  className="h-52 w-52 object-contain"
                />
              </div>
              <p className="font-mono-code text-xs text-slate-400 truncate">
                {publicPortfolioUrl}
              </p>
              <a
                href={qrPngUrl}
                download={`${slug || 'portfolio'}-qr.png`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-medium text-white hover:bg-indigo-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t('pub.downloadQr')}</span>
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
