import { Check, Eye, Loader2, Save } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ACCENT_THEMES,
  FONT_PAIRINGS,
  TEMPLATE_OPTIONS,
} from '../lib/presets';
import type {
  AccentId,
  FontPairId,
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
} from '../types/portfolio';
import { useTranslation } from '../lib/i18n';
import { PortfolioRenderer } from './PortfolioRenderer';

interface TemplateCustomizerViewProps {
  customization: PortfolioCustomization;
  profile: FreelancerProfile;
  projects: PortfolioProject[];
  slug: string;
  saving: boolean;
  onChangeCustomization: (next: PortfolioCustomization) => void;
  onSaveDraft: () => Promise<void>;
  onOpenPreview: () => void;
}

export function TemplateCustomizerView({
  customization,
  profile,
  projects,
  slug,
  saving,
  onChangeCustomization,
  onSaveDraft,
  onOpenPreview,
}: TemplateCustomizerViewProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h1 className="font-display-outfit text-2xl font-semibold text-white">
            {t('tpl.title')}
          </h1>
          <p className="text-sm text-slate-400">
            Choose from four structurally distinct layouts tailored for developers, designers, freelancers, and general professionals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#090d18] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t('dash.fullPreview')}</span>
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-2.5 text-xs font-medium text-white shadow-[0_0_24px_-6px_rgba(99,102,241,0.55)] hover:from-indigo-400 hover:to-blue-400 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>{saving ? t('prof.savingDraft') : t('tpl.saveTheme')}</span>
          </button>
        </div>
      </div>

      {/* 4 Distinct Layout Cards */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-white">Portfolio Architecture</h2>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {TEMPLATE_OPTIONS.map((tpl) => {
            const active = customization.templateId === tpl.id;
            return (
              <motion.button
                key={tpl.id}
                type="button"
                whileHover={{ y: -3 }}
                onClick={() =>
                  onChangeCustomization({ ...customization, templateId: tpl.id })
                }
                className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors ${
                  active
                    ? 'border-indigo-400 bg-indigo-500/12 shadow-[0_0_28px_-8px_rgba(99,102,241,0.45)]'
                    : 'glass-panel hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-indigo-300">
                      {tpl.audience}
                    </span>
                    {active && <Check className="h-4 w-4 text-indigo-300 shrink-0" />}
                  </div>
                  <h3 className="font-display-outfit text-base font-semibold text-white">
                    {tpl.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {tpl.summary}
                  </p>
                </div>

                {/* Structural Wireframe Preview */}
                <div className="mt-5 rounded-xl border border-slate-800/80 bg-[#05070e] p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-10 rounded bg-slate-700" />
                    <div className="ml-auto h-1.5 w-5 rounded bg-indigo-500/70" />
                  </div>
                  {tpl.id === 'designer' ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="col-span-2 h-8 rounded bg-slate-800/80" />
                      <div className="h-6 rounded bg-slate-800/50" />
                      <div className="h-6 rounded bg-slate-800/50" />
                    </div>
                  ) : tpl.id === 'developer' ? (
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="h-8 rounded bg-slate-800/80" />
                      <div className="h-8 rounded bg-slate-800/80" />
                      <div className="h-8 rounded bg-slate-800/80" />
                    </div>
                  ) : tpl.id === 'freelancer' ? (
                    <div className="space-y-1.5">
                      <div className="mx-auto h-4 w-12 rounded bg-indigo-500/40" />
                      <div className="grid grid-cols-2 gap-1.5">
                        <div className="h-8 rounded bg-slate-800/70" />
                        <div className="h-8 rounded bg-slate-800/45" />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-12 gap-1.5">
                      <div className="col-span-4 h-12 rounded bg-indigo-500/25" />
                      <div className="col-span-8 space-y-1.5">
                        <div className="h-5 rounded bg-slate-800/80" />
                        <div className="h-5 rounded bg-slate-800/50" />
                      </div>
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Accent & Typography Controls */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Accent Color</h2>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(ACCENT_THEMES) as AccentId[]).map((id) => {
              const theme = ACCENT_THEMES[id];
              const active = customization.accentId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    onChangeCustomization({ ...customization, accentId: id })
                  }
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-indigo-400 bg-indigo-500/12'
                      : 'border-slate-800 bg-[#05070e] hover:border-slate-700'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full shrink-0"
                    style={{ backgroundColor: theme.primaryHex }}
                  />
                  <span className="text-xs font-medium text-white truncate">
                    {theme.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Typography Pairing</h2>
          <div className="space-y-2.5">
            {(Object.keys(FONT_PAIRINGS) as FontPairId[]).map((id) => {
              const pair = FONT_PAIRINGS[id];
              const active = customization.fontPairId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    onChangeCustomization({ ...customization, fontPairId: id })
                  }
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-indigo-400 bg-indigo-500/12'
                      : 'border-slate-800 bg-[#05070e] hover:border-slate-700'
                  }`}
                >
                  <div>
                    <p className={`text-sm font-semibold text-white ${pair.headingClass}`}>
                      {pair.name}
                    </p>
                    <p className="text-xs text-slate-400">{pair.subtitle}</p>
                  </div>
                  {active && <Check className="h-4 w-4 text-indigo-300 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Style Check */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Live Theme Preview</h2>
        <div className="h-[480px] overflow-y-auto rounded-xl border border-slate-800 bg-[#05070e]">
          <PortfolioRenderer
            profile={profile}
            projects={projects}
            customization={customization}
            slug={slug}
          />
        </div>
      </section>
    </div>
  );
}
