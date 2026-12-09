import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, GlobeLock, SearchX } from 'lucide-react';
import { fetchPublicPortfolio } from '../lib/portfolioService';
import { useTranslation } from '../lib/i18n';
import type { PublishedPortfolioData } from '../types/portfolio';
import { PortfolioRenderer } from './PortfolioRenderer';

interface PublicPortfolioPageProps {
  slug: string;
  onNavigateHome: () => void;
}

export function PublicPortfolioPage({
  slug,
  onNavigateHome,
}: PublicPortfolioPageProps) {
  const { t } = useTranslation();
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'found'; data: PublishedPortfolioData }
    | { status: 'not_found' }
    | { status: 'unpublished' }
    | { status: 'error'; message: string }
  >({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });

    fetchPublicPortfolio(slug)
      .then((res) => {
        if (cancelled) return;
        if (res.status === 'found') {
          setState({ status: 'found', data: res.data });
          document.title = `${res.data.profile.fullName || slug} — Portfolio`;
        } else {
          setState({ status: res.status });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setState({
          status: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Unable to load this portfolio right now.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen bg-[#05070e] p-8">
        <div className="mx-auto max-w-5xl space-y-8 animate-pulse">
          <div className="h-14 w-full rounded-2xl glass-panel" />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 h-64 rounded-2xl glass-panel" />
            <div className="lg:col-span-4 h-64 rounded-2xl glass-panel" />
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="h-56 rounded-2xl glass-panel" />
            <div className="h-56 rounded-2xl glass-panel" />
            <div className="h-56 rounded-2xl glass-panel" />
          </div>
        </div>
      </div>
    );
  }

  if (state.status !== 'found') {
    const isUnpublished = state.status === 'unpublished';
    const isError = state.status === 'error';

    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05070e] px-6 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/15 blur-[120px]"
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative w-full max-w-md rounded-2xl glass-panel p-8 space-y-5"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
            {isUnpublished ? (
              <GlobeLock className="h-6 w-6" />
            ) : (
              <SearchX className="h-6 w-6" />
            )}
          </div>

          <div className="space-y-2">
            <p className="font-mono-code text-xs text-slate-500">/p/{slug}</p>
            <h1 className="font-display-outfit text-xl font-semibold text-white">
              {isUnpublished
                ? t('pub.private')
                : isError
                ? 'Could not load portfolio'
                : t('pub.notFound')}
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              {isUnpublished
                ? 'The creator has unpublished this portfolio or has not made it public yet.'
                : isError
                ? state.message
                : 'No published portfolio exists at this URL. Check the spelling or ask the creator for their updated link.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-5 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('pub.backHome')}</span>
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <PortfolioRenderer
      profile={state.data.profile}
      projects={state.data.projects}
      customization={state.data.customization}
      slug={state.data.slug}
      isPublicPage
    />
  );
}
