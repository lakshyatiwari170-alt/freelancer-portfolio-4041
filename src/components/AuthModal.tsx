import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowUpRight, Loader2, Lock, ShieldCheck, X } from 'lucide-react';
import { useTranslation } from '../lib/i18n';

interface AuthModalProps {
  open: boolean;
  authLoading: boolean;
  authError: string | null;
  authPopupBlocked: boolean;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleRedirectSignIn: () => Promise<void>;
}

function GoogleGIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export { GoogleGIcon };

export function AuthModal({
  open,
  authLoading,
  authError,
  authPopupBlocked,
  onClose,
  onGoogleSignIn,
  onGoogleRedirectSignIn,
}: AuthModalProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !authLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, authLoading, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => {
            if (!authLoading) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative w-full max-w-md overflow-hidden rounded-2xl p-6 sm:p-8 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9)]"
          >
            {/* Subtle top accent glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl"
            />

            <div className="relative flex items-center justify-between">
              <span className="font-display-sans text-base font-bold tracking-tight text-white">
                FolioCraft
              </span>
              <button
                type="button"
                onClick={onClose}
                disabled={authLoading}
                aria-label="Close sign-in modal"
                className="rounded-lg border border-white/10 bg-[#05070e]/70 p-2 text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-6 space-y-2">
              <h2
                id="auth-modal-title"
                className="font-display-outfit text-2xl font-semibold tracking-tight text-white"
              >
                {t('auth.welcome')}
              </h2>
              <p className="text-sm leading-relaxed text-slate-400">
                {t('auth.subtitle')}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="relative mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                <div className="space-y-2">
                  <p>{authError}</p>
                  {authPopupBlocked && (
                    <button
                      type="button"
                      onClick={onGoogleRedirectSignIn}
                      disabled={authLoading}
                      className="inline-flex items-center gap-1.5 font-medium text-indigo-300 hover:text-indigo-200 underline underline-offset-4"
                    >
                      <span>Continue with redirect sign-in instead</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="relative mt-6 space-y-4">
              <motion.button
                whileHover={{ scale: authLoading ? 1 : 1.01 }}
                whileTap={{ scale: authLoading ? 1 : 0.99 }}
                type="button"
                onClick={onGoogleSignIn}
                disabled={authLoading}
                className="flex min-h-[46px] w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-indigo-950/40 hover:bg-slate-100 disabled:opacity-70 transition-all"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                    <span>{t('hero.connecting')}</span>
                  </>
                ) : (
                  <>
                    <GoogleGIcon />
                    <span>{t('auth.continueGoogle')}</span>
                  </>
                )}
              </motion.button>

              <div className="rounded-xl border border-white/10 bg-[#05070e]/75 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <ShieldCheck className="h-4 w-4 text-indigo-300 shrink-0" />
                  <span>{t('auth.privacyTitle')}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">
                  {t('auth.privacyDesc')}
                </p>
              </div>
            </div>

            <div className="relative mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <Lock className="h-3 w-3" />
              <span>{t('auth.securedBy')}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
