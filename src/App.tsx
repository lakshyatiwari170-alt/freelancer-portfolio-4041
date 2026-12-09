import { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  consumeGoogleRedirectResult,
  signInWithGoogle,
  signInWithGoogleRedirect,
  signOutUser,
} from './lib/firebase';
import {
  claimPortfolioSlug,
  deleteDraftProject,
  ensureUserWorkspace,
  loadWorkspaceProjects,
  publishPortfolio,
  saveDraftProject,
  saveWorkspaceDraft,
  unpublishPortfolio,
} from './lib/portfolioService';
import { createEmptyProfile, DEFAULT_CUSTOMIZATION } from './lib/presets';
import type {
  AIRecommendation,
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
  WorkspaceTab,
} from './types/portfolio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { WorkspaceShell } from './components/WorkspaceShell';
import { DashboardView } from './components/DashboardView';
import { ProfileEditor } from './components/ProfileEditor';
import { ProjectEditor } from './components/ProjectEditor';
import { LivePreviewView } from './components/LivePreviewView';
import { TemplateCustomizerView } from './components/TemplateCustomizerView';
import { QRShareView } from './components/QRShareView';
import { AIAdvisorView } from './components/AIAdvisorView';
import { PublicPortfolioPage } from './components/PublicPortfolioPage';

function extractPublicSlug(pathname: string): string | null {
  const match = pathname.match(/^\/p\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authPopupBlocked, setAuthPopupBlocked] = useState(false);

  // Workspace State
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [projectsLoading, setProjectsLoading] = useState(false);

  const [profile, setProfile] = useState<FreelancerProfile>(() =>
    createEmptyProfile()
  );
  const [customization, setCustomization] = useState<PortfolioCustomization>(
    DEFAULT_CUSTOMIZATION
  );
  const [slug, setSlug] = useState('');
  const [publishedSlug, setPublishedSlug] = useState('');
  const [reservedSlug, setReservedSlug] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);

  const [isDirty, setIsDirty] = useState(false);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [claimingSlug, setClaimingSlug] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [focusSlugNonce, setFocusSlugNonce] = useState(0);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
    },
    []
  );

  // Listen to browser navigation (/p/:slug vs /)
  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToPath = (nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setPathname(nextPath);
  };

  // Warn before closing tab if unsaved draft changes exist
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Auth Readiness Gate + Redirect Fallback Result Check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setAuthError(null);
        setAuthPopupBlocked(false);
      }
      setAuthReady(true);
    });

    consumeGoogleRedirectResult().then((outcome) => {
      if (!outcome) return;
      if (outcome.status === 'error') {
        setAuthError(outcome.message);
      }
    });

    return unsubscribe;
  }, []);

  // Load workspace & projects when authenticated on workspace routes
  const publicSlug = extractPublicSlug(pathname);

  useEffect(() => {
    if (!authReady || !user || publicSlug) return;

    let cancelled = false;
    setWorkspaceLoading(true);
    setProjectsLoading(true);

    ensureUserWorkspace(user)
      .then((ws) => {
        if (cancelled) return;
        const liveSlug = ws.isPublished ? ws.activeSlug || ws.slug || '' : '';
        const draftSlug = ws.slug || ws.activeSlug || '';
        setProfile(ws.profile);
        setCustomization(ws.customization);
        setSlug(draftSlug);
        setPublishedSlug(liveSlug);
        setReservedSlug(draftSlug);
        setIsPublished(Boolean(ws.isPublished));
        setIsDirty(false);
        setHasUnpublishedChanges(
          Boolean(ws.isPublished && liveSlug && draftSlug && liveSlug !== draftSlug)
        );
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(
            'error',
            err instanceof Error ? err.message : 'Failed to load workspace.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setWorkspaceLoading(false);
      });

    loadWorkspaceProjects(user.uid)
      .then((loaded) => {
        if (!cancelled) setProjects(loaded);
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(
            'error',
            err instanceof Error ? err.message : 'Failed to load projects.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setProjectsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, publicSlug, showToast]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthPopupBlocked(false);
    try {
      const outcome = await signInWithGoogle();
      if (outcome.status === 'cancelled') {
        // Silent cancellation: keep signed out with no red error banner.
        return;
      }
      if (outcome.status === 'popup_blocked') {
        setAuthPopupBlocked(true);
        setAuthError(outcome.message);
        return;
      }
      if (outcome.status === 'error') {
        setAuthError(outcome.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthPopupBlocked(false);
    try {
      const outcome = await signInWithGoogleRedirect();
      if (outcome.status === 'error') {
        setAuthError(outcome.message);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setProfile(createEmptyProfile());
    setCustomization(DEFAULT_CUSTOMIZATION);
    setSlug('');
    setPublishedSlug('');
    setReservedSlug('');
    setIsPublished(false);
    setHasUnpublishedChanges(false);
    setProjects([]);
    setIsDirty(false);
    setToast(null);
  };

  const handleClaimSlug = async (candidateSlug?: string) => {
    if (!user || claimingSlug) return;
    const raw = (candidateSlug ?? slug).trim();
    if (!raw) {
      showToast('error', 'Enter a short portfolio handle (at least 3 characters) to claim.');
      throw new Error('Enter a short portfolio handle (at least 3 characters) to claim.');
    }
    setClaimingSlug(true);
    try {
      const { claimedSlug } = await claimPortfolioSlug(
        user.uid,
        raw,
        customization,
        reservedSlug || publishedSlug
      );
      setSlug(claimedSlug);
      setReservedSlug(claimedSlug);
      if (isPublished && publishedSlug !== claimedSlug) {
        setHasUnpublishedChanges(true);
      }
      showToast('success', `Claimed /p/${claimedSlug} — your portfolio URL is reserved!`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to claim portfolio URL.';
      showToast('error', message);
      throw err;
    } finally {
      setClaimingSlug(false);
    }
  };

  const handleGoToClaimUrl = () => {
    setActiveTab('profile');
    setFocusSlugNonce((n) => n + 1);
  };

  const handleSaveDraft = async () => {
    if (!user || savingDraft) return;
    setSavingDraft(true);
    try {
      const { reservedSlug: nextReserved } = await saveWorkspaceDraft(
        user.uid,
        slug,
        profile,
        customization,
        reservedSlug || publishedSlug
      );
      setReservedSlug(nextReserved);
      setIsDirty(false);
      if (isPublished) setHasUnpublishedChanges(true);
      showToast('success', 'Draft saved to your cloud workspace.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to save draft.'
      );
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSaveProject = async (
    projectInput: Omit<PortfolioProject, 'id' | 'ownerId'> & { id?: string }
  ) => {
    if (!user) return;
    try {
      const saved = await saveDraftProject(user.uid, projectInput);
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const next = exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
        return next.sort((a, b) => a.order - b.order);
      });
      if (isPublished) setHasUnpublishedChanges(true);
      showToast(
        'success',
        projectInput.id ? 'Project updated.' : 'Project added to workspace.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to save project.'
      );
      throw err;
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user) return;
    try {
      await deleteDraftProject(user.uid, projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      if (isPublished) setHasUnpublishedChanges(true);
      showToast('success', 'Project removed from workspace.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to remove project.'
      );
      throw err;
    }
  };

  const handlePublish = async () => {
    if (!user || publishing) return;
    if (!slug.trim()) {
      setActiveTab('profile');
      showToast('error', 'Claim a public portfolio URL slug before publishing.');
      return;
    }

    setPublishing(true);
    try {
      await publishPortfolio(
        user.uid,
        publishedSlug,
        slug,
        profile,
        customization,
        projects,
        reservedSlug
      );
      setPublishedSlug(slug);
      setReservedSlug(slug);
      setIsPublished(true);
      setIsDirty(false);
      setHasUnpublishedChanges(false);
      showToast('success', `Portfolio published live at /p/${slug}`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to publish portfolio.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    const targetSlug = publishedSlug || (isPublished ? slug : '');
    if (!user || !targetSlug || publishing) return;
    setPublishing(true);
    try {
      await unpublishPortfolio(user.uid, targetSlug);
      setIsPublished(false);
      setPublishedSlug('');
      setHasUnpublishedChanges(false);
      showToast('success', 'Portfolio is now private.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to unpublish portfolio.'
      );
    } finally {
      setPublishing(false);
    }
  };

  const handleApplyRecommendation = async (rec: AIRecommendation) => {
    if (!user) return;
    try {
      if (rec.targetType === 'headline') {
        const nextProfile = {
          ...profile,
          headline: rec.suggestedValue.slice(0, 140),
        };
        setProfile(nextProfile);
        const { reservedSlug: nextReserved } = await saveWorkspaceDraft(
          user.uid,
          slug,
          nextProfile,
          customization,
          reservedSlug || publishedSlug
        );
        setReservedSlug(nextReserved);
        setIsDirty(false);
        showToast('success', 'Applied AI headline suggestion to draft.');
      } else if (rec.targetType === 'bio') {
        const nextProfile = {
          ...profile,
          bio: rec.suggestedValue.slice(0, 2000),
        };
        setProfile(nextProfile);
        const { reservedSlug: nextReserved } = await saveWorkspaceDraft(
          user.uid,
          slug,
          nextProfile,
          customization,
          reservedSlug || publishedSlug
        );
        setReservedSlug(nextReserved);
        setIsDirty(false);
        showToast('success', 'Applied AI bio suggestion to draft.');
      } else if (rec.targetType === 'skills') {
        const incomingSkills = rec.suggestedValue
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const merged = [...profile.skills];
        incomingSkills.forEach((skill) => {
          if (!merged.some((m) => m.toLowerCase() === skill.toLowerCase())) {
            merged.push(skill);
          }
        });
        const nextProfile = {
          ...profile,
          skills: merged.slice(0, 30),
        };
        setProfile(nextProfile);
        const { reservedSlug: nextReserved } = await saveWorkspaceDraft(
          user.uid,
          slug,
          nextProfile,
          customization,
          reservedSlug || publishedSlug
        );
        setReservedSlug(nextReserved);
        setIsDirty(false);
        showToast('success', 'Added suggested skills to draft.');
      } else if (rec.targetType === 'project' && rec.targetId) {
        const target = projects.find((p) => p.id === rec.targetId);
        if (!target) {
          throw new Error('Could not find the matching project to update.');
        }
        const updated = await saveDraftProject(user.uid, {
          ...target,
          description: rec.suggestedValue.slice(0, 2500),
        });
        setProjects((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
        showToast('success', `Updated "${target.title}" description in draft.`);
      }
      if (isPublished) setHasUnpublishedChanges(true);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to apply AI suggestion.'
      );
      throw err;
    }
  };

  // Public Portfolio Route (/p/:slug) — works for all visitors without login
  if (publicSlug) {
    return (
      <ErrorBoundary>
        <PublicPortfolioPage
          slug={publicSlug}
          onNavigateHome={() => navigateToPath('/')}
        />
      </ErrorBoundary>
    );
  }

  // Auth Readiness Loading Screen
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070910] text-slate-400">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs">Loading FolioCraft Studio...</p>
        </div>
      </div>
    );
  }

  // Signed-Out Landing Experience
  if (!user) {
    return (
      <ErrorBoundary>
        <LandingView
          onSignIn={handleSignIn}
          onRedirectSignIn={handleRedirectSignIn}
          onClearAuthError={() => {
            setAuthError(null);
            setAuthPopupBlocked(false);
          }}
          onVisitSlug={(s) => navigateToPath(`/p/${s}`)}
          authLoading={authLoading}
          authError={authError}
          authPopupBlocked={authPopupBlocked}
        />
      </ErrorBoundary>
    );
  }

  // Authenticated Private Workspace
  return (
    <ErrorBoundary>
      <WorkspaceShell
        user={user}
        activeTab={activeTab}
        slug={publishedSlug || reservedSlug || slug}
        hasClaimedSlug={Boolean(publishedSlug || reservedSlug)}
        isPublished={isPublished}
        isDirty={isDirty}
        publishing={publishing}
        toast={toast}
        onDismissToast={() => setToast(null)}
        onSelectTab={setActiveTab}
        onClaimUrl={handleGoToClaimUrl}
        onPublish={handlePublish}
        onSignOut={handleSignOut}
      >
        {workspaceLoading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-36 rounded-2xl bg-[#0d111d]" />
            <div className="grid gap-6 md:grid-cols-3">
              <div className="h-44 rounded-2xl bg-[#0d111d]" />
              <div className="h-44 rounded-2xl bg-[#0d111d]" />
              <div className="h-44 rounded-2xl bg-[#0d111d]" />
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                displayName={user.displayName || 'Creator'}
                slug={slug}
                claimedSlug={publishedSlug || reservedSlug}
                isPublished={isPublished}
                hasUnpublishedChanges={hasUnpublishedChanges}
                profile={profile}
                projects={projects}
                customization={customization}
                publishing={publishing}
                onNavigate={setActiveTab}
                onGoToClaimUrl={handleGoToClaimUrl}
                onPublish={handlePublish}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileEditor
                uid={user.uid}
                displayName={user.displayName || ''}
                profile={profile}
                slug={slug}
                claimedSlug={publishedSlug || reservedSlug}
                claimingSlug={claimingSlug}
                focusSlugNonce={focusSlugNonce}
                isDirty={isDirty}
                saving={savingDraft}
                onChangeProfile={(next) => {
                  setProfile(next);
                  setIsDirty(true);
                }}
                onChangeSlug={(nextSlug) => {
                  setSlug(nextSlug);
                  setIsDirty(true);
                }}
                onClaimSlug={handleClaimSlug}
                onSave={handleSaveDraft}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectEditor
                projects={projects}
                loading={projectsLoading}
                onSaveProject={handleSaveProject}
                onDeleteProject={handleDeleteProject}
              />
            )}

            {activeTab === 'preview' && (
              <LivePreviewView
                profile={profile}
                projects={projects}
                customization={customization}
                slug={slug}
                publishedSlug={publishedSlug}
                isPublished={isPublished}
                publishing={publishing}
                onChangeCustomization={(next) => {
                  setCustomization(next);
                  setIsDirty(true);
                }}
                onPublish={handlePublish}
              />
            )}

            {activeTab === 'templates' && (
              <TemplateCustomizerView
                customization={customization}
                profile={profile}
                projects={projects}
                slug={slug}
                saving={savingDraft}
                onChangeCustomization={(next) => {
                  setCustomization(next);
                  setIsDirty(true);
                }}
                onSaveDraft={handleSaveDraft}
                onOpenPreview={() => setActiveTab('preview')}
              />
            )}

            {activeTab === 'ai' && (
              <AIAdvisorView
                profile={profile}
                projects={projects}
                customization={customization}
                onApplyRecommendation={handleApplyRecommendation}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'share' && (
              <QRShareView
                slug={slug}
                publishedSlug={publishedSlug}
                claimedSlug={publishedSlug || reservedSlug}
                suggestedName={profile.fullName || user.displayName || ''}
                claimingSlug={claimingSlug}
                isPublished={isPublished}
                publishing={publishing}
                onChangeSlug={(nextSlug) => {
                  setSlug(nextSlug);
                  setIsDirty(true);
                }}
                onClaimSlug={handleClaimSlug}
                onPublish={handlePublish}
                onUnpublish={handleUnpublish}
                onNavigate={setActiveTab}
              />
            )}
          </>
        )}
      </WorkspaceShell>
    </ErrorBoundary>
  );
}
