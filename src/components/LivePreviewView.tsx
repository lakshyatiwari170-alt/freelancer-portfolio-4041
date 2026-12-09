import { useState } from 'react';
import {
  ArrowUpRight,
  Globe,
  Loader2,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACCENT_THEMES,
  TEMPLATE_OPTIONS,
} from '../lib/presets';
import type {
  AccentId,
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
  TemplateId,
} from '../types/portfolio';
import { useTranslation } from '../lib/i18n';
import { PortfolioRenderer } from './PortfolioRenderer';

interface LivePreviewViewProps {
  profile: FreelancerProfile;
  projects: PortfolioProject[];
  customization: PortfolioCustomization;
  slug: string;
  publishedSlug?: string;
  isPublished: boolean;
  publishing: boolean;
  onChangeCustomization: (next: PortfolioCustomization) => void;
  onPublish: () => Promise<void>;
}

export function LivePreviewView({
  profile,
  projects,
  customization,
  slug,
  publishedSlug,
  isPublished,
  publishing,
  onChangeCustomization,
  onPublish,
}: LivePreviewViewProps) {
  const { t } = useTranslation();
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const liveSlug = isPublished && publishedSlug ? publishedSlug : slug;

  return (
    <div className="space-y-6">
      {/* Preview Toolbar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <h1 className="font-display-outfit text-lg font-semibold text-white">
              {t('dash.livePreview')}
            </h1>
            <p className="text-xs text-slate-400">
              Synchronized with your draft workspace without altering your published site until you publish.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Desktop / Mobile Segmented Control */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#05070e] p-1">
            <button
              type="button"
              onClick={() => setViewportMode('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewportMode === 'desktop'
                  ? 'bg-[#171e32] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewportMode === 'mobile'
                  ? 'bg-[#171e32] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          {/* Quick Template Switch */}
          <select
            aria-label="Template layout"
            value={customization.templateId}
            onChange={(e) =>
              onChangeCustomization({
                ...customization,
                templateId: e.target.value as TemplateId,
              })
            }
            className="rounded-lg border border-slate-800 bg-[#05070e] px-3 py-2 text-xs font-medium text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            {TEMPLATE_OPTIONS.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                Layout: {tpl.name}
              </option>
            ))}
          </select>

          {/* Quick Accent Swatches */}
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#05070e] px-2.5 py-1.5">
            {(Object.keys(ACCENT_THEMES) as AccentId[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-label={`Use ${ACCENT_THEMES[id].name} accent`}
                onClick={() =>
                  onChangeCustomization({ ...customization, accentId: id })
                }
                className={`h-4 w-4 rounded-full transition-transform ${
                  customization.accentId === id
                    ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#05070e]'
                    : 'opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: ACCENT_THEMES[id].primaryHex }}
              />
            ))}
          </div>

          {slug && (
            <button
              type="button"
              onClick={onPublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 text-xs font-medium text-white hover:from-indigo-400 hover:to-blue-400 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {publishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              <span>
                {publishing
                  ? t('ws.publishing')
                  : isPublished
                  ? t('ws.syncLive')
                  : t('ws.publishLive')}
              </span>
            </button>
          )}

          {isPublished && liveSlug && (
            <a
              href={`/p/${liveSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
            >
              <span>Live Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Animated Preview Frame */}
      <div className="flex justify-center rounded-2xl border border-slate-800/80 bg-[#03050a] p-4 sm:p-6">
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className={`overflow-hidden rounded-2xl border border-slate-800 bg-[#05070e] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] ${
            viewportMode === 'mobile' ? 'w-full max-w-[390px]' : 'w-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0b0f1b] px-4 py-2.5">
            <span className="font-mono-code text-xs text-slate-400 truncate">
              {slug ? `${window.location.origin}/p/${slug}` : 'draft-preview.local'}
            </span>
            <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
              {viewportMode === 'mobile' ? '390px Mobile' : 'Desktop Viewport'}
            </span>
          </div>

          <div className="max-h-[75vh] overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${customization.templateId}-${customization.accentId}-${customization.fontPairId}-${viewportMode}`}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.18 }}
              >
                <PortfolioRenderer
                  profile={profile}
                  projects={projects}
                  customization={customization}
                  slug={slug}
                  viewportMode={viewportMode}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
