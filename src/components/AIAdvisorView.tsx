import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  RefreshCw,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useTranslation } from '../lib/i18n';
import type {
  AIRecommendation,
  AIRecommendationsResponse,
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
  WorkspaceTab,
} from '../types/portfolio';

interface AIAdvisorViewProps {
  profile: FreelancerProfile;
  projects: PortfolioProject[];
  customization: PortfolioCustomization;
  onApplyRecommendation: (rec: AIRecommendation) => Promise<void>;
  onNavigate?: (tab: WorkspaceTab) => void;
}

export function AIAdvisorView({
  profile,
  projects,
  customization,
  onApplyRecommendation,
  onNavigate,
}: AIAdvisorViewProps) {
  const { t, language } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIRecommendationsResponse | null>(null);
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, projects, customization, language }),
        signal: controller.signal,
      });

      const text = await response.text();
      let payload: Record<string, unknown> = {};
      try {
        payload = text ? (JSON.parse(text) as Record<string, unknown>) : {};
      } catch {
        payload = {};
      }

      if (!response.ok) {
        const message =
          typeof payload.error === 'string' && payload.error.trim()
            ? payload.error
            : `AI request failed (${response.status}). Please try again.`;
        throw new Error(message);
      }

      setResult(payload as unknown as AIRecommendationsResponse);
      setAppliedIds({});
      setDismissedIds({});
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('The AI request took too long to respond. Please try again.');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not reach AI recommendation service.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleApprove = async (rec: AIRecommendation) => {
    setApplyingId(rec.id);
    setError(null);
    try {
      await onApplyRecommendation(rec);
      setAppliedIds((prev) => ({ ...prev, [rec.id]: true }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save the applied suggestion to your workspace.'
      );
    } finally {
      setApplyingId(null);
    }
  };

  const visibleRecs =
    result?.recommendations.filter((r) => !dismissedIds[r.id]) ?? [];
  const hasAnyApplied = Object.values(appliedIds).some(Boolean);

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6"
      >
        <div>
          <h1 className="font-display-outfit text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            {t('ai.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t('ai.subtitle')}
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleAnalyze}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : result ? (
            <RefreshCw className="h-4 w-4" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>
            {loading
              ? t('ai.analyzing')
              : result
              ? t('ai.reanalyze')
              : t('ai.analyze')}
          </span>
        </motion.button>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200 backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-300 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium">{t('ai.errorTitle')}</p>
              <p className="text-xs leading-relaxed text-rose-200/90">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500/30 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t('ai.retry')}</span>
          </button>
        </motion.div>
      )}

      {!result && !loading && !error && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38 }}
          className="relative overflow-hidden rounded-2xl glass-panel p-10 sm:p-12 text-center space-y-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl"
          />
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300 shadow-lg shadow-indigo-500/10">
            <Wand2 className="h-6 w-6" />
          </div>
          <div className="relative space-y-2">
            <h2 className="font-display-outfit text-lg font-semibold text-white">
              {t('ai.readyTitle')}
            </h2>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-400">
              {t('ai.readyDesc')}
            </p>
          </div>
          <div className="relative pt-1">
            <button
              type="button"
              onClick={handleAnalyze}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t('ai.analyze')}</span>
            </button>
          </div>
        </motion.div>
      )}

      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 rounded-2xl glass-panel relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {result && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          <div className="rounded-2xl glass-panel border-indigo-400/30 bg-gradient-to-br from-indigo-500/10 via-[#0d1224]/80 to-violet-500/5 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
                {t('ai.summary')}
              </p>
              {hasAnyApplied && onNavigate && (
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('profile')}
                    className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200"
                  >
                    <span>{t('ws.profile')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('preview')}
                    className="inline-flex items-center gap-1 font-medium text-indigo-300 hover:text-indigo-200"
                  >
                    <span>{t('ws.preview')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-200">
              {result.summary}
            </p>
          </div>

          {visibleRecs.length === 0 ? (
            <p className="text-sm text-slate-400">
              All suggestions have been reviewed. Run another analysis after editing your portfolio.
            </p>
          ) : (
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {visibleRecs.map((rec, idx) => {
                  const isApplied = Boolean(appliedIds[rec.id]);
                  const isActionable =
                    rec.targetType === 'headline' ||
                    rec.targetType === 'bio' ||
                    rec.targetType === 'skills' ||
                    (rec.targetType === 'project' &&
                      Boolean(rec.targetId) &&
                      projects.some((p) => p.id === rec.targetId));

                  return (
                    <motion.div
                      key={rec.id}
                      layout
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.28, delay: idx * 0.05 }}
                      className="rounded-2xl glass-panel p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-indigo-300">
                            {rec.impactArea} · {rec.targetType}
                          </p>
                          <h3 className="font-display-outfit text-base font-semibold text-white">
                            {rec.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          {isApplied ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                              <Check className="h-4 w-4" />
                              {t('ai.applied')}
                            </span>
                          ) : (
                            <>
                              {isActionable && (
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  type="button"
                                  onClick={() => handleApprove(rec)}
                                  disabled={applyingId === rec.id}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-3.5 py-2 text-xs font-medium text-white shadow-md shadow-indigo-500/20 hover:brightness-110 disabled:opacity-60 whitespace-nowrap"
                                >
                                  {applyingId === rec.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Check className="h-3.5 w-3.5" />
                                  )}
                                  <span>{t('ai.apply')}</span>
                                </motion.button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setDismissedIds((prev) => ({
                                    ...prev,
                                    [rec.id]: true,
                                  }))
                                }
                                aria-label={t('ai.dismiss')}
                                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#05070e]/70 px-3 py-2 text-xs text-slate-300 hover:border-white/25 transition-colors"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>{t('ai.dismiss')}</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-400">
                        {rec.rationale}
                      </p>

                      <div className="grid gap-4 md:grid-cols-2">
                        {rec.currentValue !== undefined && rec.currentValue !== '' && (
                          <div className="rounded-xl border border-white/10 bg-[#05070e]/85 p-4 space-y-1.5">
                            <p className="text-xs font-medium text-slate-500">
                              {t('ai.current')}
                            </p>
                            <p className="text-xs leading-relaxed text-slate-400 whitespace-pre-line">
                              {rec.currentValue}
                            </p>
                          </div>
                        )}
                        <div
                          className={`rounded-xl border border-indigo-400/25 bg-indigo-500/[0.08] p-4 space-y-1.5 ${
                            !rec.currentValue ? 'md:col-span-2' : ''
                          }`}
                        >
                          <p className="text-xs font-medium text-indigo-300">
                            {t('ai.suggested')}
                          </p>
                          <p className="text-xs leading-relaxed text-slate-100 whitespace-pre-line">
                            {rec.suggestedValue}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
