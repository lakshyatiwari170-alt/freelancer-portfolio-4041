import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import QRCode from 'qrcode';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  EyeOff,
  Globe,
  Loader2,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '../lib/i18n';
import {
  isValidSlugFormat,
  normalizeSlugInput,
  suggestSlugFromName,
} from '../lib/presets';
import type { WorkspaceTab } from '../types/portfolio';

interface QRShareViewProps {
  slug: string;
  publishedSlug?: string;
  claimedSlug?: string;
  suggestedName?: string;
  claimingSlug?: boolean;
  isPublished: boolean;
  publishing: boolean;
  onChangeSlug: (nextSlug: string) => void;
  onClaimSlug: (targetSlug?: string) => Promise<void>;
  onPublish: () => Promise<void>;
  onUnpublish: () => Promise<void>;
  onNavigate: (tab: WorkspaceTab) => void;
}

export function QRShareView({
  slug,
  publishedSlug,
  claimedSlug = '',
  suggestedName = '',
  claimingSlug = false,
  isPublished,
  publishing,
  onChangeSlug,
  onClaimSlug,
  onPublish,
  onUnpublish,
}: QRShareViewProps) {
  const { t } = useTranslation();
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  const suggestedSlug = suggestSlugFromName(suggestedName);
  const activeSlug = isPublished && publishedSlug ? publishedSlug : claimedSlug || slug;
  const hasClaimed = Boolean(publishedSlug || claimedSlug);
  const hasSlugSwitchPending = Boolean(isPublished && publishedSlug && slug && publishedSlug !== slug);
  const hasValidSlug = isValidSlugFormat(activeSlug);
  const publicUrl = hasValidSlug
    ? `${window.location.origin}/p/${activeSlug}`
    : '';

  useEffect(() => {
    if (!publicUrl) {
      setSvgMarkup('');
      setPngDataUrl('');
      return;
    }

    let cancelled = false;
    setQrError(null);

    Promise.all([
      QRCode.toString(publicUrl, {
        type: 'svg',
        margin: 2,
        width: 320,
        color: {
          dark: '#05070e',
          light: '#ffffff',
        },
      }),
      QRCode.toDataURL(publicUrl, {
        margin: 3,
        width: 1024,
        color: {
          dark: '#05070e',
          light: '#ffffff',
        },
      }),
    ])
      .then(([svg, png]) => {
        if (!cancelled) {
          setSvgMarkup(svg);
          setPngDataUrl(png);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQrError(
            err instanceof Error ? err.message : 'Could not generate QR code.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [publicUrl]);

  const handleCopy = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = publicUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const link = document.createElement('a');
    link.href = pngDataUrl;
    link.download = `${activeSlug || 'portfolio'}-qr.png`;
    link.click();
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeSlug || 'portfolio'}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleQuickClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError(null);
    const target = (slug || suggestedSlug).trim().toLowerCase().replace(/-+$/, '');
    try {
      await onClaimSlug(target);
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Could not claim this URL.');
    }
  };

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
            {t('share.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t('share.subtitle')}
          </p>
        </div>
      </motion.div>

      {!hasValidSlug || !hasClaimed ? (
        <motion.form
          onSubmit={handleQuickClaim}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl glass-panel p-8 sm:p-10 max-w-2xl mx-auto space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display-outfit text-base font-semibold text-white">
                {t('share.claimTitle')}
              </h2>
              <p className="text-xs text-slate-400">
                {t('share.claimDesc')}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex flex-1 min-w-0 items-center rounded-xl border border-white/15 bg-[#05070e]/90 px-3.5 py-2.5 text-sm focus-within:border-indigo-400">
              <span className="font-mono-code text-indigo-300 select-none shrink-0">/p/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setClaimError(null);
                  onChangeSlug(normalizeSlugInput(e.target.value));
                }}
                placeholder={suggestedSlug}
                className="ml-1 min-w-0 flex-1 bg-transparent font-mono-code text-white placeholder:text-slate-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={claimingSlug}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
            >
              {claimingSlug ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{claimingSlug ? t('prof.claiming') : t('prof.claimNow')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-mono-code truncate">
              {window.location.origin}/p/{slug || suggestedSlug}
            </span>
            {slug !== suggestedSlug && (
              <button
                type="button"
                onClick={() => onChangeSlug(suggestedSlug)}
                className="text-sky-300 hover:text-sky-200 underline underline-offset-4"
              >
                {t('prof.suggested')} {suggestedSlug}
              </button>
            )}
          </div>

          {claimError && (
            <p className="text-xs text-rose-300" role="alert">
              {claimError}
            </p>
          )}
        </motion.form>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* QR Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38 }}
            className="lg:col-span-5 relative overflow-hidden rounded-2xl glass-panel p-6 flex flex-col items-center text-center space-y-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl"
            />
            <div className="relative rounded-2xl bg-white p-4 shadow-2xl shadow-indigo-950/50 ring-1 ring-white/20">
              {qrError ? (
                <div className="flex h-64 w-64 items-center justify-center text-xs text-rose-600">
                  {qrError}
                </div>
              ) : pngDataUrl ? (
                <img
                  src={pngDataUrl}
                  alt={`QR code linking to ${publicUrl}`}
                  className="h-64 w-64 object-contain"
                />
              ) : (
                <div className="flex h-64 w-64 items-center justify-center text-slate-400">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}
            </div>

            <div className="space-y-1">
              <p className="font-mono-code text-sm font-medium text-white">
                /p/{activeSlug}
              </p>
              <p className="text-xs text-slate-400">
                {isPublished
                  ? 'Active — scanning this code opens your live portfolio.'
                  : 'Reserved! Click Publish Portfolio Live so visitors can view this URL.'}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-3 w-full">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleDownloadPng}
                disabled={!pngDataUrl}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2 text-xs font-medium text-white shadow-md shadow-indigo-500/25 hover:brightness-110 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t('share.downloadPng')}</span>
              </motion.button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!svgMarkup}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#05070e]/85 px-4 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/50 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-indigo-300" />
                <span>{t('share.downloadSvg')}</span>
              </button>
            </div>
          </motion.div>

          {/* Link & Publication Controls */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.08 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="rounded-2xl glass-panel p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display-outfit text-base font-semibold text-white">
                  Public Portfolio Link
                </h2>
                <span
                  className={`text-xs font-medium ${
                    isPublished ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {isPublished ? t('dash.publishedLive') : t('dash.privateDraft')}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  aria-label="Public portfolio URL"
                  className="flex-1 rounded-xl border border-white/10 bg-[#05070e]/90 px-3.5 py-2.5 font-mono-code text-xs text-slate-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0c1122] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>{t('share.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-indigo-300" />
                      <span>{t('share.copyLink')}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onPublish}
                  disabled={publishing}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-5 py-2.5 text-xs font-medium text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60 transition-all"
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
                      ? t('share.updateSite')
                      : t('share.publishSite')}
                  </span>
                </motion.button>

                {isPublished && (
                  <>
                    <a
                      href={`/p/${activeSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#05070e]/80 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-white/25 transition-colors"
                    >
                      <span>{t('share.openPublic')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={onUnpublish}
                      disabled={publishing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/15 disabled:opacity-60 transition-colors"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>{t('share.unpublish')}</span>
                    </button>
                  </>
                )}
              </div>

              {hasSlugSwitchPending && (
                <p className="text-xs text-amber-300">
                  Draft URL updated to <span className="font-mono-code">/p/{slug}</span>. Click &ldquo;{t('share.updateSite')}&rdquo; above to migrate your live link from <span className="font-mono-code">/p/{publishedSlug}</span>.
                </p>
              )}
            </div>

            <div className="rounded-2xl glass-panel p-6 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-300" />
                <h3 className="font-display-outfit text-sm font-semibold text-white">
                  Privacy Guarantee
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Public visitors viewing <span className="font-mono-code text-slate-300">/p/{activeSlug}</span> only see your explicitly published snapshot. Private account details and any unpublished draft edits remain restricted to your signed-in workspace.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
