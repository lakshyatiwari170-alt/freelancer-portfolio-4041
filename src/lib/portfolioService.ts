import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  createEmptyProfile,
  DEFAULT_CUSTOMIZATION,
  isValidSlugFormat,
} from './presets';
import type {
  FreelancerProfile,
  PortfolioCustomization,
  PortfolioProject,
  PublishedPortfolioData,
  WorkspaceData,
} from '../types/portfolio';

function sanitizeProfile(p: FreelancerProfile): FreelancerProfile {
  return {
    fullName: (p.fullName || '').trim().slice(0, 100),
    headline: (p.headline || '').trim().slice(0, 140),
    bio: (p.bio || '').trim().slice(0, 2000),
    location: (p.location || '').trim().slice(0, 100),
    avatarUrl: (p.avatarUrl || '').trim().slice(0, 500),
    publicEmail: (p.publicEmail || '').trim().slice(0, 254),
    availability: (p.availability || '').trim().slice(0, 80),
    socialLinks: {
      github: (p.socialLinks?.github || '').trim().slice(0, 300),
      linkedin: (p.socialLinks?.linkedin || '').trim().slice(0, 300),
      website: (p.socialLinks?.website || '').trim().slice(0, 300),
      twitter: (p.socialLinks?.twitter || '').trim().slice(0, 300),
      dribbble: (p.socialLinks?.dribbble || '').trim().slice(0, 300),
    },
    skills: (Array.isArray(p.skills) ? p.skills : [])
      .map((s) => String(s).trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 30),
    education: (Array.isArray(p.education) ? p.education : []).slice(0, 12).map((ed) => ({
      id: String(ed.id || ''),
      institution: String(ed.institution || '').trim().slice(0, 120),
      degree: String(ed.degree || '').trim().slice(0, 120),
      period: String(ed.period || '').trim().slice(0, 60),
      details: String(ed.details || '').trim().slice(0, 300),
    })),
    experience: (Array.isArray(p.experience) ? p.experience : []).slice(0, 15).map((ex) => ({
      id: String(ex.id || ''),
      role: String(ex.role || '').trim().slice(0, 120),
      organization: String(ex.organization || '').trim().slice(0, 120),
      period: String(ex.period || '').trim().slice(0, 60),
      summary: String(ex.summary || '').trim().slice(0, 400),
    })),
  };
}

function sanitizeCustomization(c: PortfolioCustomization): PortfolioCustomization {
  return {
    templateId: ['developer', 'designer', 'freelancer', 'general'].includes(c.templateId)
      ? c.templateId
      : 'developer',
    accentId: ['indigo', 'cobalt', 'violet', 'emerald'].includes(c.accentId)
      ? c.accentId
      : 'indigo',
    fontPairId: ['editorial', 'geometric', 'technical'].includes(c.fontPairId)
      ? c.fontPairId
      : 'geometric',
  };
}

export async function ensureUserWorkspace(user: User): Promise<WorkspaceData> {
  const userPath = `users/${user.uid}`;
  const workspacePath = `workspaces/${user.uid}`;
  let activeSlug = '';

  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: (user.email || '').slice(0, 254),
        displayName: (user.displayName || 'Creator').slice(0, 100),
        activeSlug: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const userData = userSnap.data();
      activeSlug = typeof userData?.activeSlug === 'string' ? userData.activeSlug : '';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const wsRef = doc(db, 'workspaces', user.uid);
    const wsSnap = await getDoc(wsRef);

    if (wsSnap.exists()) {
      const data = wsSnap.data() as WorkspaceData;
      return {
        ...data,
        activeSlug: activeSlug || data.slug || '',
        profile: sanitizeProfile(data.profile),
        customization: sanitizeCustomization(data.customization),
      };
    }

    // Do not auto-expose private Google account email as publicEmail unless user chooses to add one.
    const initialProfile = createEmptyProfile(user.displayName || '', '');
    const initialWorkspace: WorkspaceData = {
      ownerId: user.uid,
      slug: '',
      isPublished: false,
      profile: initialProfile,
      customization: DEFAULT_CUSTOMIZATION,
    };

    await setDoc(wsRef, {
      ...initialWorkspace,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      ...initialWorkspace,
      activeSlug: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, workspacePath);
  }
}

export async function loadWorkspaceProjects(uid: string): Promise<PortfolioProject[]> {
  const path = `workspaces/${uid}/projects`;
  try {
    const q = query(
      collection(db, 'workspaces', uid, 'projects'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioProject, 'id'>),
    }));
    return items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWorkspaceDraft(
  uid: string,
  slug: string,
  profile: FreelancerProfile,
  customization: PortfolioCustomization,
  previousSlug = ''
): Promise<{ reservedSlug: string }> {
  const path = `workspaces/${uid}`;
  const trimmedSlug = slug.trim();
  if (trimmedSlug && !isValidSlugFormat(trimmedSlug)) {
    throw new Error(
      'Slug must be 3–48 lowercase letters, numbers, or hyphens (cannot start or end with hyphen).'
    );
  }

  const cleanSlug = trimmedSlug && isValidSlugFormat(trimmedSlug) ? trimmedSlug : '';
  const cleanCustom = sanitizeCustomization(customization);

  if (cleanSlug) {
    const availability = await checkSlugAvailability(cleanSlug, uid);
    if (!availability.available) {
      throw new Error(
        availability.reason || 'This portfolio URL is already reserved by another creator.'
      );
    }
  }

  const batch = writeBatch(db);
  let nextActiveSlug = previousSlug;

  try {
    batch.update(doc(db, 'workspaces', uid), {
      slug: cleanSlug,
      profile: sanitizeProfile(profile),
      customization: cleanCustom,
      updatedAt: serverTimestamp(),
    });

    // Atomically reserve the chosen slug in /portfolios/{cleanSlug} (kept private with empty public snapshot)
    if (cleanSlug) {
      const targetSnap = await getDoc(doc(db, 'portfolios', cleanSlug));
      if (!targetSnap.exists()) {
        batch.set(doc(db, 'portfolios', cleanSlug), {
          ownerId: uid,
          slug: cleanSlug,
          isPublished: false,
          profile: createEmptyProfile(),
          customization: cleanCustom,
          publishedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Release an older unpublished slug reservation if user switched/cleared their draft slug
    if (previousSlug && previousSlug !== cleanSlug) {
      const prevSnap = await getDoc(doc(db, 'portfolios', previousSlug));
      if (prevSnap.exists() && prevSnap.data()?.ownerId === uid && !prevSnap.data()?.isPublished) {
        const oldProjectsSnap = await getDocs(
          query(collection(db, 'portfolios', previousSlug, 'projects'), limit(50))
        );
        oldProjectsSnap.docs.forEach((d) => batch.delete(d.ref));
        batch.delete(doc(db, 'portfolios', previousSlug));
        nextActiveSlug = cleanSlug;
      } else if (!prevSnap.exists()) {
        nextActiveSlug = cleanSlug;
      }
    } else if (!previousSlug) {
      nextActiveSlug = cleanSlug;
    }

    if (nextActiveSlug !== previousSlug) {
      batch.update(doc(db, 'users', uid), {
        activeSlug: nextActiveSlug,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { reservedSlug: cleanSlug || nextActiveSlug };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function claimPortfolioSlug(
  uid: string,
  rawSlug: string,
  customization: PortfolioCustomization,
  previousSlug = ''
): Promise<{ claimedSlug: string }> {
  const cleanSlug = rawSlug.trim().toLowerCase().replace(/-+$/, '');
  if (!isValidSlugFormat(cleanSlug)) {
    throw new Error(
      'Slug must be 3–48 lowercase letters, numbers, or hyphens (cannot start or end with hyphen).'
    );
  }

  const availability = await checkSlugAvailability(cleanSlug, uid);
  if (!availability.available) {
    throw new Error(
      availability.reason || 'This portfolio URL is already claimed by another creator.'
    );
  }

  const cleanCustom = sanitizeCustomization(customization);
  const path = `portfolios/${cleanSlug}`;

  try {
    const batch = writeBatch(db);
    const wsRef = doc(db, 'workspaces', uid);
    const wsSnap = await getDoc(wsRef);

    if (wsSnap.exists()) {
      batch.update(wsRef, {
        slug: cleanSlug,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(wsRef, {
        ownerId: uid,
        slug: cleanSlug,
        isPublished: false,
        profile: createEmptyProfile(),
        customization: cleanCustom,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const targetRef = doc(db, 'portfolios', cleanSlug);
    const targetSnap = await getDoc(targetRef);
    if (!targetSnap.exists()) {
      batch.set(targetRef, {
        ownerId: uid,
        slug: cleanSlug,
        isPublished: false,
        profile: createEmptyProfile(),
        customization: cleanCustom,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    let shouldUpdateUserActiveSlug = !previousSlug;
    if (previousSlug && previousSlug !== cleanSlug) {
      const prevSnap = await getDoc(doc(db, 'portfolios', previousSlug));
      if (prevSnap.exists() && prevSnap.data()?.ownerId === uid && !prevSnap.data()?.isPublished) {
        const oldProjectsSnap = await getDocs(
          query(collection(db, 'portfolios', previousSlug, 'projects'), limit(50))
        );
        oldProjectsSnap.docs.forEach((d) => batch.delete(d.ref));
        batch.delete(doc(db, 'portfolios', previousSlug));
        shouldUpdateUserActiveSlug = true;
      } else if (!prevSnap.exists()) {
        shouldUpdateUserActiveSlug = true;
      }
    }

    if (shouldUpdateUserActiveSlug) {
      batch.update(doc(db, 'users', uid), {
        activeSlug: cleanSlug,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { claimedSlug: cleanSlug };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDraftProject(
  uid: string,
  project: Omit<PortfolioProject, 'id' | 'ownerId'> & { id?: string }
): Promise<PortfolioProject> {
  const isNew = !project.id;
  const projectId =
    project.id || `proj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `workspaces/${uid}/projects/${projectId}`;

  const sanitized = {
    title: project.title.trim().slice(0, 120),
    description: project.description.trim().slice(0, 2500),
    technologies: project.technologies
      .map((t) => t.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 15),
    imageUrl: project.imageUrl.trim().slice(0, 500),
    githubUrl: project.githubUrl.trim().slice(0, 300),
    liveUrl: project.liveUrl.trim().slice(0, 300),
    featured: Boolean(project.featured),
    order: Math.max(0, Math.min(1000, Math.round(project.order ?? 0))),
  };

  try {
    const ref = doc(db, 'workspaces', uid, 'projects', projectId);
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: projectId,
      ownerId: uid,
      ...sanitized,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function deleteDraftProject(uid: string, projectId: string): Promise<void> {
  const path = `workspaces/${uid}/projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'workspaces', uid, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkSlugAvailability(
  slug: string,
  currentUid: string
): Promise<{ available: boolean; ownedByMe: boolean; reason?: string }> {
  if (!isValidSlugFormat(slug)) {
    return {
      available: false,
      ownedByMe: false,
      reason: 'Use 3–48 lowercase letters, numbers, or hyphens (cannot start/end with hyphen).',
    };
  }

  try {
    const snap = await getDoc(doc(db, 'portfolios', slug));
    if (!snap.exists()) {
      return { available: true, ownedByMe: false };
    }
    const data = snap.data();
    if (data.ownerId === currentUid) {
      return { available: true, ownedByMe: true };
    }
    return {
      available: false,
      ownedByMe: false,
      reason: 'This portfolio URL is already claimed by another creator.',
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('permission')) {
      return {
        available: false,
        ownedByMe: false,
        reason: 'This portfolio URL is reserved by another creator.',
      };
    }
    return {
      available: false,
      ownedByMe: false,
      reason: 'Unable to verify URL availability right now.',
    };
  }
}

export async function publishPortfolio(
  uid: string,
  previousSlug: string,
  targetSlug: string,
  profile: FreelancerProfile,
  customization: PortfolioCustomization,
  projects: PortfolioProject[],
  staleReservedSlug = ''
): Promise<void> {
  if (!isValidSlugFormat(targetSlug)) {
    throw new Error('Choose a valid public URL slug before publishing.');
  }

  const availability = await checkSlugAvailability(targetSlug, uid);
  if (!availability.available) {
    throw new Error(availability.reason || 'This portfolio URL is unavailable.');
  }

  const cleanProfile = sanitizeProfile(profile);
  const cleanCustom = sanitizeCustomization(customization);
  const batch = writeBatch(db);

  try {
    const targetRef = doc(db, 'portfolios', targetSlug);
    const targetSnap = await getDoc(targetRef);

    const slugsToRelease = Array.from(
      new Set([previousSlug, staleReservedSlug].filter((s) => s && s !== targetSlug))
    );

    for (const oldSlug of slugsToRelease) {
      const prevSnap = await getDoc(doc(db, 'portfolios', oldSlug));
      if (prevSnap.exists() && prevSnap.data()?.ownerId === uid) {
        const oldProjectsSnap = await getDocs(
          query(collection(db, 'portfolios', oldSlug, 'projects'), limit(50))
        );
        oldProjectsSnap.docs.forEach((d) => {
          batch.delete(d.ref);
        });
        batch.delete(doc(db, 'portfolios', oldSlug));
      }
    }

    if (targetSnap.exists()) {
      batch.update(targetRef, {
        isPublished: true,
        profile: cleanProfile,
        customization: cleanCustom,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(targetRef, {
        ownerId: uid,
        slug: targetSlug,
        isPublished: true,
        profile: cleanProfile,
        customization: cleanCustom,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const existingPublicProjectsSnap = targetSnap.exists()
      ? await getDocs(query(collection(db, 'portfolios', targetSlug, 'projects'), limit(50)))
      : null;

    const currentIds = new Set(projects.map((p) => p.id));
    if (existingPublicProjectsSnap) {
      existingPublicProjectsSnap.docs.forEach((d) => {
        if (!currentIds.has(d.id)) {
          batch.delete(d.ref);
        }
      });
    }

    const existingMap = new Map(
      existingPublicProjectsSnap?.docs.map((d) => [d.id, d.data()]) ?? []
    );

    projects.slice(0, 50).forEach((proj, idx) => {
      const pubProjRef = doc(db, 'portfolios', targetSlug, 'projects', proj.id);
      const existingData = existingMap.get(proj.id);
      const baseFields = {
        title: proj.title.trim().slice(0, 120),
        description: proj.description.trim().slice(0, 2500),
        technologies: (Array.isArray(proj.technologies) ? proj.technologies : [])
          .map((t) => String(t).trim().slice(0, 120))
          .filter(Boolean)
          .slice(0, 15),
        imageUrl: proj.imageUrl.trim().slice(0, 500),
        githubUrl: proj.githubUrl.trim().slice(0, 300),
        liveUrl: proj.liveUrl.trim().slice(0, 300),
        featured: Boolean(proj.featured),
        order: idx,
        updatedAt: serverTimestamp(),
      };

      if (existingData) {
        batch.update(pubProjRef, baseFields);
      } else {
        batch.set(pubProjRef, {
          ownerId: uid,
          portfolioSlug: targetSlug,
          ...baseFields,
          createdAt: serverTimestamp(),
        });
      }
    });

    batch.update(doc(db, 'workspaces', uid), {
      slug: targetSlug,
      isPublished: true,
      profile: cleanProfile,
      customization: cleanCustom,
      updatedAt: serverTimestamp(),
      lastPublishedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      activeSlug: targetSlug,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `portfolios/${targetSlug}`);
  }
}

export async function unpublishPortfolio(uid: string, slug: string): Promise<void> {
  const batch = writeBatch(db);
  try {
    if (slug && isValidSlugFormat(slug)) {
      const pubRef = doc(db, 'portfolios', slug);
      const pubSnap = await getDoc(pubRef);
      if (pubSnap.exists() && pubSnap.data()?.ownerId === uid) {
        batch.update(pubRef, {
          isPublished: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    batch.update(doc(db, 'workspaces', uid), {
      isPublished: false,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `portfolios/${slug || uid}`);
  }
}

export async function fetchPublicPortfolio(
  slug: string
): Promise<{ status: 'found'; data: PublishedPortfolioData } | { status: 'not_found' | 'unpublished' }> {
  if (!isValidSlugFormat(slug)) {
    return { status: 'not_found' };
  }

  try {
    const snap = await getDoc(doc(db, 'portfolios', slug));
    if (!snap.exists()) {
      return { status: 'not_found' };
    }

    const data = snap.data();
    if (!data.isPublished) {
      return { status: 'unpublished' };
    }

    const projSnap = await getDocs(
      query(collection(db, 'portfolios', slug, 'projects'), limit(50))
    );
    const projects = projSnap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PortfolioProject, 'id'>),
      }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return {
      status: 'found',
      data: {
        ownerId: data.ownerId,
        slug: data.slug,
        isPublished: Boolean(data.isPublished),
        profile: data.profile as FreelancerProfile,
        customization: data.customization as PortfolioCustomization,
        projects,
        publishedAt: data.publishedAt,
        updatedAt: data.updatedAt,
      },
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('permission')) {
      return { status: 'unpublished' };
    }
    throw error;
  }
}
