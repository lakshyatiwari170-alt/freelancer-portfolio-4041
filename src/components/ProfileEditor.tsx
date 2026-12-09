import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Link2,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { uploadPortfolioImage } from '../lib/imageUpload';
import { useTranslation } from '../lib/i18n';
import { checkSlugAvailability } from '../lib/portfolioService';
import {
  isValidHttpUrl,
  isValidPortfolioImageUrl,
  isValidSlugFormat,
  normalizeSlugInput,
  STUDIO_ASSETS,
  suggestSlugFromName,
} from '../lib/presets';
import type {
  EducationEntry,
  ExperienceEntry,
  FreelancerProfile,
} from '../types/portfolio';
import { PortfolioImage } from './PortfolioImage';

interface ProfileEditorProps {
  uid: string;
  displayName?: string;
  profile: FreelancerProfile;
  slug: string;
  claimedSlug?: string;
  claimingSlug?: boolean;
  focusSlugNonce?: number;
  isDirty: boolean;
  saving: boolean;
  onChangeProfile: (next: FreelancerProfile) => void;
  onChangeSlug: (nextSlug: string) => void;
  onClaimSlug: (targetSlug?: string) => Promise<void>;
  onSave: () => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded-xl border border-white/10 bg-[#05070e]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all';

const COMPACT_INPUT_CLASS =
  'w-full rounded-xl border border-white/10 bg-[#080b16] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all';

export function ProfileEditor({
  uid,
  displayName = '',
  profile,
  slug,
  claimedSlug = '',
  claimingSlug = false,
  focusSlugNonce = 0,
  isDirty,
  saving,
  onChangeProfile,
  onChangeSlug,
  onClaimSlug,
  onSave,
}: ProfileEditorProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlSectionRef = useRef<HTMLElement | null>(null);
  const slugInputRef = useRef<HTMLInputElement | null>(null);
  const [skillInput, setSkillInput] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [slugStatus, setSlugStatus] = useState<{
    checking: boolean;
    message?: string;
    available?: boolean;
  }>({ checking: false });

  useEffect(() => {
    if (focusSlugNonce > 0) {
      urlSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        slugInputRef.current?.focus();
      }, 220);
    }
  }, [focusSlugNonce]);

  const suggestedSlug = suggestSlugFromName(profile.fullName || displayName);
  const isCurrentSlugClaimed = Boolean(slug && claimedSlug && slug === claimedSlug);

  const updateField = <K extends keyof FreelancerProfile>(
    key: K,
    value: FreelancerProfile[K]
  ) => {
    onChangeProfile({ ...profile, [key]: value });
  };

  const updateSocial = (
    key: keyof FreelancerProfile['socialLinks'],
    value: string
  ) => {
    onChangeProfile({
      ...profile,
      socialLinks: {
        ...profile.socialLinks,
        [key]: value,
      },
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const { url } = await uploadPortfolioImage(file, 'avatar');
      updateField('avatarUrl', url);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (profile.skills.length >= 30) {
      setValidationErrors((prev) => ({
        ...prev,
        skills: 'Maximum 30 skills allowed.',
      }));
      return;
    }
    if (profile.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkillInput('');
      return;
    }
    updateField('skills', [...profile.skills, trimmed.slice(0, 60)]);
    setSkillInput('');
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next.skills;
      return next;
    });
  };

  const handleRemoveSkill = (skill: string) => {
    updateField(
      'skills',
      profile.skills.filter((s) => s !== skill)
    );
  };

  const handleAddEducation = () => {
    if (profile.education.length >= 12) return;
    const entry: EducationEntry = {
      id: `edu_${Date.now()}`,
      institution: '',
      degree: '',
      period: '',
      details: '',
    };
    updateField('education', [...profile.education, entry]);
  };

  const handleUpdateEducation = (
    id: string,
    field: keyof EducationEntry,
    value: string
  ) => {
    updateField(
      'education',
      profile.education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveEducation = (id: string) => {
    updateField(
      'education',
      profile.education.filter((item) => item.id !== id)
    );
  };

  const handleAddExperience = () => {
    if (profile.experience.length >= 15) return;
    const entry: ExperienceEntry = {
      id: `exp_${Date.now()}`,
      role: '',
      organization: '',
      period: '',
      summary: '',
    };
    updateField('experience', [...profile.experience, entry]);
  };

  const handleUpdateExperience = (
    id: string,
    field: keyof ExperienceEntry,
    value: string
  ) => {
    updateField(
      'experience',
      profile.experience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveExperience = (id: string) => {
    updateField(
      'experience',
      profile.experience.filter((item) => item.id !== id)
    );
  };

  const handleCheckSlug = async () => {
    const clean = slug.trim().toLowerCase().replace(/-+$/, '');
    if (!clean) {
      setSlugStatus({
        checking: false,
        available: false,
        message: 'Enter a slug first (e.g., alex-rivera).',
      });
      return;
    }
    if (clean !== slug) {
      onChangeSlug(clean);
    }
    setSlugStatus({ checking: true });
    const result = await checkSlugAvailability(clean, uid);
    setSlugStatus({
      checking: false,
      available: result.available,
      message: result.available
        ? result.ownedByMe
          ? 'This URL is already claimed by your account.'
          : `/p/${clean} is available! Click "Claim URL" to reserve it.`
        : result.reason,
    });
  };

  const handleClaimUrlClick = async () => {
    const candidate = (slug || suggestedSlug).trim().toLowerCase().replace(/-+$/, '');
    if (!isValidSlugFormat(candidate)) {
      setSlugStatus({
        checking: false,
        available: false,
        message: 'Use 3–48 lowercase letters, numbers, or hyphens (cannot start/end with hyphen).',
      });
      return;
    }
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next.slug;
      return next;
    });
    try {
      await onClaimSlug(candidate);
      setSlugStatus({
        checking: false,
        available: true,
        message: `Claimed! /p/${candidate} is now reserved for your portfolio.`,
      });
    } catch (err) {
      setSlugStatus({
        checking: false,
        available: false,
        message: err instanceof Error ? err.message : 'Unable to claim this URL.',
      });
    }
  };

  const handleValidateAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!profile.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (!profile.headline.trim()) {
      errors.headline = 'Professional headline is required.';
    }
    if (
      profile.publicEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.publicEmail.trim())
    ) {
      errors.publicEmail = 'Enter a valid email address.';
    }
    if (slug.trim() && !isValidSlugFormat(slug.trim())) {
      errors.slug =
        'Slug must be 3–48 lowercase letters, numbers, or hyphens (cannot start or end with hyphen).';
    }

    if (profile.avatarUrl.trim() && !isValidPortfolioImageUrl(profile.avatarUrl)) {
      errors.avatarUrl = 'Enter a valid https:// image URL or upload an image.';
    }

    const socialKeys: (keyof FreelancerProfile['socialLinks'])[] = [
      'github',
      'linkedin',
      'website',
      'twitter',
      'dribbble',
    ];
    socialKeys.forEach((key) => {
      const val = profile.socialLinks[key];
      if (val.trim() && !isValidHttpUrl(val)) {
        errors[`social_${key}`] = 'Include full https:// or http:// URL.';
      }
    });

    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    await onSave();
  };

  return (
    <form onSubmit={handleValidateAndSave} className="space-y-8">
      {/* Header Row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6"
      >
        <div>
          <h1 className="font-display-outfit text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            {t('prof.title')}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t('prof.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="text-xs font-medium text-amber-300">
              {t('ws.unsaved')}
            </span>
          )}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? t('prof.savingDraft') : t('prof.saveDraft')}</span>
          </motion.button>
        </div>
      </motion.div>

      {Object.keys(validationErrors).length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          Please fix the highlighted fields below ({Object.values(validationErrors)[0]}) before saving your profile draft.
        </div>
      )}

      {/* Photo & Basic Identity */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.05 }}
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-4 rounded-2xl glass-panel p-6 space-y-5">
          <div>
            <h2 className="font-display-outfit text-base font-semibold text-white">
              Profile Photo
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Upload a portrait or select the studio sample portrait.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#05070e] shadow-inner">
              <PortfolioImage
                src={profile.avatarUrl}
                alt="Profile avatar preview"
                variant="avatar"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#05070e]/90 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/50 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {uploadingPhoto ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-indigo-300" />
                )}
                <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateField('avatarUrl', STUDIO_ASSETS.avatarPreset)}
                  className="text-xs text-indigo-300 hover:text-indigo-200 hover:underline"
                >
                  Use studio portrait
                </button>
                {profile.avatarUrl && (
                  <>
                    <span className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={() => updateField('avatarUrl', '')}
                      className="text-xs text-slate-400 hover:text-rose-300 transition-colors"
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {photoError && (
            <p className="text-xs text-rose-300" role="alert">
              {photoError}
            </p>
          )}

          <div className="space-y-1.5">
            <label htmlFor="avatar-url" className="block text-xs font-medium text-slate-400">
              Or paste hosted photo URL
            </label>
            <input
              id="avatar-url"
              type="text"
              value={profile.avatarUrl}
              onChange={(e) => updateField('avatarUrl', e.target.value)}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
            {validationErrors.avatarUrl && (
              <p className="text-xs text-rose-300">{validationErrors.avatarUrl}</p>
            )}
          </div>
        </div>

        {/* Core Identity Fields */}
        <div className="lg:col-span-8 rounded-2xl glass-panel p-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="full-name" className="block text-xs font-medium text-slate-300">
                Full Name *
              </label>
              <input
                id="full-name"
                type="text"
                maxLength={100}
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Your Full Name"
                className={INPUT_CLASS}
              />
              {validationErrors.fullName && (
                <p className="text-xs text-rose-300">{validationErrors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="location" className="block text-xs font-medium text-slate-300">
                Location
              </label>
              <input
                id="location"
                type="text"
                maxLength={100}
                value={profile.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="Bengaluru, India · Remote"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="headline" className="block text-xs font-medium text-slate-300">
              Professional Headline *
            </label>
            <input
              id="headline"
              type="text"
              maxLength={140}
              value={profile.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              placeholder="Full-Stack CS Senior building accessible React & TypeScript products"
              className={INPUT_CLASS}
            />
            {validationErrors.headline && (
              <p className="text-xs text-rose-300">{validationErrors.headline}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="bio" className="block text-xs font-medium text-slate-300">
                About & Value Proposition
              </label>
              <span className="font-mono-code text-xs text-slate-500 tabular-nums">
                {profile.bio.length} / 2000
              </span>
            </div>
            <textarea
              id="bio"
              rows={4}
              maxLength={2000}
              value={profile.bio}
              onChange={(e) => updateField('bio', e.target.value)}
              placeholder="Share what you build, industries you help, and what freelance or internship opportunities you are looking for..."
              className={`${INPUT_CLASS} leading-relaxed`}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="availability" className="block text-xs font-medium text-slate-300">
                Availability Status
              </label>
              <input
                id="availability"
                type="text"
                maxLength={80}
                value={profile.availability}
                onChange={(e) => updateField('availability', e.target.value)}
                placeholder="Open for freelance & internships"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="public-email" className="block text-xs font-medium text-slate-300">
                Public Contact Email
              </label>
              <input
                id="public-email"
                type="email"
                maxLength={254}
                value={profile.publicEmail}
                onChange={(e) => updateField('publicEmail', e.target.value)}
                placeholder="hello@yourdomain.com"
                className={INPUT_CLASS}
              />
              {validationErrors.publicEmail && (
                <p className="text-xs text-rose-300">{validationErrors.publicEmail}</p>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Public URL Slug Claim */}
      <motion.section
        ref={urlSectionRef}
        id="claim-url-section"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.1 }}
        className="rounded-2xl glass-panel border-indigo-400/25 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
              <Link2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display-outfit text-base font-semibold text-white">
                {t('prof.urlTitle')}
              </h2>
              <p className="text-xs text-slate-400">
                {t('prof.urlDesc')}
              </p>
            </div>
          </div>

          {isCurrentSlugClaimed && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t('prof.claimedBadge')}</span>
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex flex-1 min-w-0 items-center rounded-xl border border-white/15 bg-[#05070e]/90 px-3.5 py-2.5 text-sm focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
            <span className="font-mono-code text-indigo-300 select-none shrink-0">
              /p/
            </span>
            <input
              ref={slugInputRef}
              id="portfolio-slug-input"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugStatus({ checking: false });
                onChangeSlug(normalizeSlugInput(e.target.value));
              }}
              placeholder={suggestedSlug}
              className="ml-1 min-w-0 flex-1 bg-transparent font-mono-code text-white placeholder:text-slate-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCheckSlug}
              disabled={slugStatus.checking || claimingSlug}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0c1122] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {slugStatus.checking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5 text-indigo-300" />
              )}
              <span>{t('prof.checkAvailability')}</span>
            </button>

            <button
              type="button"
              onClick={handleClaimUrlClick}
              disabled={claimingSlug || slugStatus.checking}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60 transition-all whitespace-nowrap"
            >
              {claimingSlug ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{claimingSlug ? t('prof.claiming') : t('prof.claimNow')}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="font-mono-code text-slate-400 truncate max-w-full">
            {window.location.origin}/p/{slug || suggestedSlug}
          </p>
          {slug !== suggestedSlug && (
            <button
              type="button"
              onClick={() => {
                setSlugStatus({ checking: false });
                onChangeSlug(suggestedSlug);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-sky-200 transition-colors"
            >
              <span>{t('prof.suggested')}</span>
              <span className="font-mono-code underline underline-offset-4">{suggestedSlug}</span>
              <span className="text-slate-400">({t('prof.useSuggested')})</span>
            </button>
          )}
        </div>

        {validationErrors.slug && (
          <p className="text-xs text-rose-300">{validationErrors.slug}</p>
        )}
        {slugStatus.message && (
          <p
            className={`text-xs font-medium ${
              slugStatus.available ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {slugStatus.message}
          </p>
        )}
      </motion.section>

      {/* Skills */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.14 }}
        className="rounded-2xl glass-panel p-6 space-y-4"
      >
        <div>
          <h2 className="font-display-outfit text-base font-semibold text-white">
            Skills & Technologies
          </h2>
          <p className="text-xs text-slate-400">
            Add programming languages, design tools, frameworks, and core strengths (up to 30).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSkill();
              }
            }}
            placeholder="e.g., React, Figma, TypeScript, Node.js"
            className={`${INPUT_CLASS} flex-1`}
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0c1122] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 text-indigo-300" />
            <span>Add Skill</span>
          </button>
        </div>

        {validationErrors.skills && (
          <p className="text-xs text-rose-300">{validationErrors.skills}</p>
        )}

        {profile.skills.length === 0 ? (
          <p className="text-xs text-slate-500">No skills added yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            <AnimatePresence initial={false}>
              {profile.skills.map((skill) => (
                <motion.div
                  key={skill}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#05070e]/85 px-3 py-2 text-xs text-slate-200"
                >
                  <span className="truncate">{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="text-slate-500 hover:text-rose-300 shrink-0 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.section>

      {/* Experience & Education */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.18 }}
        className="grid gap-6 lg:grid-cols-2"
      >
        {/* Experience */}
        <div className="rounded-2xl glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display-outfit text-base font-semibold text-white">
                Experience
              </h2>
              <p className="text-xs text-slate-400">
                Internships, freelance work, or campus roles.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddExperience}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0c1122] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 text-indigo-300" />
              <span>Add Role</span>
            </button>
          </div>

          {profile.experience.length === 0 ? (
            <p className="text-xs text-slate-500">
              No experience added yet. Click &ldquo;Add Role&rdquo; to include internships or freelance engagements.
            </p>
          ) : (
            <div className="space-y-4">
              {profile.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-xl border border-white/10 bg-[#05070e]/75 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-indigo-300">Role Entry</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(exp.id)}
                      aria-label="Delete experience entry"
                      className="text-slate-500 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={120}
                      value={exp.role}
                      onChange={(e) =>
                        handleUpdateExperience(exp.id, 'role', e.target.value)
                      }
                      placeholder="Role (e.g., Frontend Intern)"
                      className={COMPACT_INPUT_CLASS}
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={exp.organization}
                      onChange={(e) =>
                        handleUpdateExperience(exp.id, 'organization', e.target.value)
                      }
                      placeholder="Company / Client"
                      className={COMPACT_INPUT_CLASS}
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={exp.period}
                    onChange={(e) =>
                      handleUpdateExperience(exp.id, 'period', e.target.value)
                    }
                    placeholder="May 2025 – Aug 2025"
                    className={COMPACT_INPUT_CLASS}
                  />
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={exp.summary}
                    onChange={(e) =>
                      handleUpdateExperience(exp.id, 'summary', e.target.value)
                    }
                    placeholder="Key outcomes, shipped features, or client impact..."
                    className={COMPACT_INPUT_CLASS}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Education */}
        <div className="rounded-2xl glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display-outfit text-base font-semibold text-white">
                Education
              </h2>
              <p className="text-xs text-slate-400">
                Degrees, bootcamps, or academic honors.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddEducation}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0c1122] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 text-indigo-300" />
              <span>Add Education</span>
            </button>
          </div>

          {profile.education.length === 0 ? (
            <p className="text-xs text-slate-500">
              No education entries added yet. Click &ldquo;Add Education&rdquo; to list your university or coursework.
            </p>
          ) : (
            <div className="space-y-4">
              {profile.education.map((ed) => (
                <div
                  key={ed.id}
                  className="rounded-xl border border-white/10 bg-[#05070e]/75 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-indigo-300">Education Entry</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEducation(ed.id)}
                      aria-label="Delete education entry"
                      className="text-slate-500 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={120}
                      value={ed.degree}
                      onChange={(e) =>
                        handleUpdateEducation(ed.id, 'degree', e.target.value)
                      }
                      placeholder="B.Tech in Computer Science"
                      className={COMPACT_INPUT_CLASS}
                    />
                    <input
                      type="text"
                      maxLength={120}
                      value={ed.institution}
                      onChange={(e) =>
                        handleUpdateEducation(ed.id, 'institution', e.target.value)
                      }
                      placeholder="University / School"
                      className={COMPACT_INPUT_CLASS}
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={ed.period}
                    onChange={(e) =>
                      handleUpdateEducation(ed.id, 'period', e.target.value)
                    }
                    placeholder="2022 – 2026"
                    className={COMPACT_INPUT_CLASS}
                  />
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={ed.details}
                    onChange={(e) =>
                      handleUpdateEducation(ed.id, 'details', e.target.value)
                    }
                    placeholder="Relevant coursework, GPA, design club, or honors..."
                    className={COMPACT_INPUT_CLASS}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* Social Links */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.22 }}
        className="rounded-2xl glass-panel p-6 space-y-4"
      >
        <div>
          <h2 className="font-display-outfit text-base font-semibold text-white">
            Social & Portfolio Links
          </h2>
          <p className="text-xs text-slate-400">
            Include full https:// links so visitors can inspect your code, design shots, or resume.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/username' },
              { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/username' },
              { key: 'website', label: 'Personal Website', placeholder: 'https://yourdomain.com' },
              { key: 'dribbble', label: 'Dribbble / Behance', placeholder: 'https://dribbble.com/username' },
              { key: 'twitter', label: 'X / Twitter URL', placeholder: 'https://x.com/username' },
            ] as const
          ).map((item) => (
            <div key={item.key} className="space-y-1.5">
              <label
                htmlFor={`social-${item.key}`}
                className="block text-xs font-medium text-slate-300"
              >
                {item.label}
              </label>
              <input
                id={`social-${item.key}`}
                type="url"
                maxLength={300}
                value={profile.socialLinks[item.key]}
                onChange={(e) => updateSocial(item.key, e.target.value)}
                placeholder={item.placeholder}
                className={INPUT_CLASS}
              />
              {validationErrors[`social_${item.key}`] && (
                <p className="text-xs text-rose-300">
                  {validationErrors[`social_${item.key}`]}
                </p>
              )}
            </div>
          ))}
        </div>
      </motion.section>

      <div className="flex items-center justify-end gap-3 pt-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60 transition-all"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? t('prof.savingDraft') : t('prof.saveDraft')}</span>
        </motion.button>
      </div>
    </form>
  );
}
