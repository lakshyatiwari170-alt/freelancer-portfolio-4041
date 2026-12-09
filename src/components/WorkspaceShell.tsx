import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Palette,
  QrCode,
  Sparkles,
  UserPen,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import type { WorkspaceTab } from '../types/portfolio';
import { useTranslation, LanguageSelector } from '../lib/i18n';
import { PortfolioImage } from './PortfolioImage';

interface WorkspaceShellProps {
  user: User;
  activeTab: WorkspaceTab;
  slug: string;
  hasClaimedSlug?: boolean;
  isPublished: boolean;
  isDirty: boolean;
  publishing: boolean;
  toast: { type: 'success' | 'error'; message: string } | null;
  onDismissToast: () => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  onClaimUrl?: () => void;
  onPublish: () => Promise<void>;
  onSignOut: () => Promise<void>;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: WorkspaceTab;
  labelKey: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', labelKey: 'ws.dashboard', icon: LayoutDashboard },
  { id: 'profile', labelKey: 'ws.profile', icon: UserPen },
  { id: 'projects', labelKey: 'ws.projects', icon: FolderKanban },
  { id: 'preview', labelKey: 'ws.preview', icon: Eye },
  { id: 'templates', labelKey: 'ws.templates', icon: Palette },
  { id: 'ai', labelKey: 'ws.ai', icon: Sparkles },
  { id: 'share', labelKey: 'ws.share', icon: QrCode },
];

export function WorkspaceShell({
  user,
  activeTab,
  slug,
  hasClaimedSlug = false,
  isPublished,
  isDirty,
  publishing,
  toast,
  onDismissToast,
  onSelectTab,
  onClaimUrl,
  onPublish,
  onSignOut,
  children,
}: WorkspaceShellProps) {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab);

  const handleNavClick = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#05070e] text-slate-100 flex">
      {/* Subtle Ambient Workspace Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="animate-ambient-drift-slow absolute -top-36 right-1/4 h-[460px] w-[460px] rounded-full opacity-20 blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.5) 0%, rgba(139,92,246,0.18) 60%, transparent 100%)',
          }}
        />
      </div>

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden lg:flex w-[264px] shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#090d18]/95 backdrop-blur-xl p-5">
        <div className="space-y-8">
          <div className="px-2">
            <a
              href="/"
              className="font-display-sans text-lg font-bold tracking-tight text-white"
            >
              FolioCraft
            </a>
          </div>

          <nav className="space-y-1.5" aria-label="Workspace Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'text-white'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/35'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workspace-nav-active"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-indigo-400/35 bg-gradient-to-r from-indigo-500/20 to-blue-500/10"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 shrink-0 ${
                      active ? 'text-indigo-300' : ''
                    }`}
                  />
                  <span className="relative z-10">{t(item.labelKey)}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account Footer */}
        <div className="space-y-3 border-t border-slate-800/80 pt-4">
          <div className="px-2">
            <LanguageSelector />
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-[#131826]">
              <PortfolioImage
                src={user.photoURL || ''}
                alt={user.displayName || 'Account'}
                variant="avatar"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-white">
                {user.displayName || 'Creator'}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t('ws.signOut')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex lg:hidden bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="flex w-72 flex-col justify-between border-r border-slate-800 bg-[#090d18] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="font-display-sans text-lg font-bold text-white">
                    FolioCraft
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation"
                    className="rounded-lg p-1.5 text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-indigo-500/20 text-white border border-indigo-400/35'
                            : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{t(item.labelKey)}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-3 border-t border-slate-800 pt-4">
                <LanguageSelector />
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex w-full items-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-300 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t('ws.signOut')}</span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Workspace Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#05070e]/85 px-4 sm:px-8 py-3.5 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-slate-800 p-2 text-slate-300 hover:text-white"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500">{t('ws.workspace')}</span>
              <span className="hidden sm:inline text-slate-700">/</span>
              <span className="font-medium text-white truncate">
                {activeNav ? t(activeNav.labelKey) : ''}
              </span>
              {isDirty && (
                <span className="hidden md:inline text-xs text-amber-300">
                  · {t('ws.unsaved')}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <LanguageSelector compact />
            </div>

            {isPublished && slug && (
              <a
                href={`/p/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0b0f1b] px-3 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/50 whitespace-nowrap"
              >
                <span className="font-mono-code">/p/{slug}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </a>
            )}

            <button
              type="button"
              onClick={() =>
                !hasClaimedSlug
                  ? onClaimUrl
                    ? onClaimUrl()
                    : handleNavClick('profile')
                  : onPublish()
              }
              disabled={publishing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 text-xs font-medium text-white shadow-[0_0_22px_-4px_rgba(99,102,241,0.55)] hover:from-indigo-400 hover:to-blue-400 disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
            >
              {publishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              <span>
                {publishing
                  ? t('ws.publishing')
                  : !hasClaimedSlug
                  ? t('ws.claimUrl')
                  : isPublished
                  ? t('ws.syncLive')
                  : t('ws.publishLive')}
              </span>
            </button>
          </div>
        </header>

        {/* Non-blocking Animated Toast Feedback */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mx-4 sm:mx-8 mt-4"
            >
              <div
                role="status"
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium backdrop-blur-md ${
                  toast.type === 'success'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  onClick={onDismissToast}
                  aria-label="Dismiss message"
                  className="opacity-75 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
