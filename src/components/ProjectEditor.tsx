import { useState, useRef } from 'react';
import {
  Edit3,
  ExternalLink,
  FolderPlus,
  Github,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { uploadPortfolioImage } from '../lib/imageUpload';
import { useTranslation } from '../lib/i18n';
import { isValidHttpUrl, isValidPortfolioImageUrl, STUDIO_ASSETS } from '../lib/presets';
import type { PortfolioProject } from '../types/portfolio';
import { PortfolioImage } from './PortfolioImage';

interface ProjectEditorProps {
  projects: PortfolioProject[];
  loading: boolean;
  onSaveProject: (
    project: Omit<PortfolioProject, 'id' | 'ownerId'> & { id?: string }
  ) => Promise<void>;
  onDeleteProject: (projectId: string) => Promise<void>;
}

interface ProjectFormState {
  id?: string;
  title: string;
  description: string;
  technologiesText: string;
  imageUrl: string;
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  order: number;
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  description: '',
  technologiesText: '',
  imageUrl: STUDIO_ASSETS.projectCovers[0].url,
  githubUrl: '',
  liveUrl: '',
  featured: true,
  order: 0,
};

export function ProjectEditor({
  projects,
  loading,
  onSaveProject,
  onDeleteProject,
}: ProjectEditorProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const openCreateModal = () => {
    const nextOrder = projects.reduce((max, p) => Math.max(max, (p.order ?? 0) + 1), 0);
    setForm({
      ...EMPTY_FORM,
      order: nextOrder,
      imageUrl:
        STUDIO_ASSETS.projectCovers[projects.length % STUDIO_ASSETS.projectCovers.length]
          .url,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (project: PortfolioProject) => {
    setForm({
      id: project.id,
      title: project.title,
      description: project.description,
      technologiesText: project.technologies.join(', '),
      imageUrl: project.imageUrl,
      githubUrl: project.githubUrl,
      liveUrl: project.liveUrl,
      featured: project.featured,
      order: project.order,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.imageUrl;
      return next;
    });
    try {
      const { url } = await uploadPortfolioImage(file, 'project');
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        imageUrl: err instanceof Error ? err.message : 'Cover upload failed.',
      }));
    } finally {
      setUploadingCover(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Project title is required.';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Add a brief description of what you built and achieved.';
    }
    if (form.imageUrl.trim() && !isValidPortfolioImageUrl(form.imageUrl)) {
      nextErrors.imageUrl = 'Enter a valid https:// image URL or upload a screenshot.';
    }
    if (form.githubUrl.trim() && !isValidHttpUrl(form.githubUrl)) {
      nextErrors.githubUrl = 'Enter a valid https:// GitHub URL.';
    }
    if (form.liveUrl.trim() && !isValidHttpUrl(form.liveUrl)) {
      nextErrors.liveUrl = 'Enter a valid https:// Live Demo URL.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const technologies = form.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 15);

    setSubmitting(true);
    try {
      await onSaveProject({
        id: form.id,
        title: form.title.trim(),
        description: form.description.trim(),
        technologies,
        imageUrl: form.imageUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        liveUrl: form.liveUrl.trim(),
        featured: form.featured,
        order: form.order,
      });
      setModalOpen(false);
    } catch (err) {
      setErrors({
        submit: err instanceof Error ? err.message : 'Failed to save project.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (projectId: string) => {
    if (deletingId) return;
    setDeletingId(projectId);
    try {
      await onDeleteProject(projectId);
      setConfirmDeleteId(null);
    } catch {
      // Error surfaced via workspace toast
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleFeatured = async (project: PortfolioProject) => {
    if (togglingId) return;
    setTogglingId(project.id);
    try {
      await onSaveProject({
        ...project,
        featured: !project.featured,
      });
    } catch {
      // Error surfaced via workspace toast
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h1 className="font-display-outfit text-2xl font-semibold text-white">
            {t('proj.title')}
          </h1>
          <p className="text-sm text-slate-400">
            {t('proj.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(99,102,241,0.55)] hover:from-indigo-400 hover:to-blue-400 transition-all whitespace-nowrap shrink-0"
        >
          <FolderPlus className="h-4 w-4" />
          <span>{t('proj.add')}</span>
        </button>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-slate-800/80 bg-[#0b0f1b]"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <FolderPlus className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-white">No projects added yet</h2>
            <p className="mx-auto max-w-md text-sm text-slate-400">
              {t('proj.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-400"
          >
            <FolderPlus className="h-4 w-4" />
            <span>{t('proj.createFirst')}</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              whileHover={{ y: -4 }}
              className="glass-panel group flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-indigo-400/40"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111626]">
                <PortfolioImage
                  src={project.imageUrl}
                  alt={project.title}
                  title={project.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0f1b]/75 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(project)}
                  disabled={togglingId === project.id}
                  className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium backdrop-blur-md transition-colors disabled:opacity-60 ${
                    project.featured
                      ? 'border-indigo-400/50 bg-indigo-500/85 text-white'
                      : 'border-slate-700 bg-[#05070e]/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Star
                    className={`h-3 w-3 ${project.featured ? 'fill-current' : ''}`}
                  />
                  <span>{project.featured ? 'Featured' : 'Feature'}</span>
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div className="space-y-2">
                  <h2 className="font-display-outfit text-lg font-semibold text-white">
                    {project.title}
                  </h2>
                  <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/70">
                  {project.technologies.length > 0 && (
                    <p className="truncate font-mono-code text-xs text-slate-400">
                      {project.technologies.join(' · ')}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-300 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Demo</span>
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Repo</span>
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#090d18] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400/50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === project.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(project.id)}
                            disabled={deletingId === project.id}
                            className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-60"
                          >
                            {deletingId === project.id ? '...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-slate-700 px-2 py-1.5 text-xs text-slate-400 hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Animated Add / Edit Project Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label={form.id ? 'Edit Project' : 'Add Project'}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#0b0f1b] shadow-2xl overflow-hidden my-8"
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
                <h2 className="font-display-outfit text-lg font-semibold text-white">
                  {form.id ? 'Edit Project' : 'Add Portfolio Project'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                {errors.submit && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                    {errors.submit}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="proj-title" className="block text-xs font-medium text-slate-300">
                    Project Title *
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    maxLength={120}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Pulseboard — Real-Time SaaS Analytics"
                    className="w-full rounded-xl border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                  />
                  {errors.title && <p className="text-xs text-rose-300">{errors.title}</p>}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="proj-desc" className="block text-xs font-medium text-slate-300">
                      Description & Impact *
                    </label>
                    <span className="font-mono-code text-xs text-slate-500 tabular-nums">
                      {form.description.length} / 2500
                    </span>
                  </div>
                  <textarea
                    id="proj-desc"
                    rows={4}
                    maxLength={2500}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe the problem solved, your role, architecture choices, and measurable outcomes..."
                    className="w-full rounded-xl border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                  />
                  {errors.description && (
                    <p className="text-xs text-rose-300">{errors.description}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="proj-tech" className="block text-xs font-medium text-slate-300">
                    Technologies Used (comma-separated)
                  </label>
                  <input
                    id="proj-tech"
                    type="text"
                    value={form.technologiesText}
                    onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                    placeholder="React, TypeScript, Tailwind CSS, Firebase"
                    className="w-full rounded-xl border border-slate-800 bg-[#05070e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-medium text-slate-300">
                    Project Cover Image
                  </label>
                  <div className="grid gap-4 sm:grid-cols-12 items-center">
                    <div className="sm:col-span-5 aspect-[16/10] overflow-hidden rounded-xl border border-slate-800 bg-[#111626]">
                      <PortfolioImage
                        src={form.imageUrl}
                        alt="Project cover preview"
                        title={form.title || 'Project Preview'}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7 space-y-2.5">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingCover}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111626] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-indigo-400/60"
                      >
                        {uploadingCover ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>{uploadingCover ? 'Uploading...' : 'Upload Screenshot'}</span>
                      </button>

                      <div className="flex flex-wrap gap-2">
                        {STUDIO_ASSETS.projectCovers.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setForm({ ...form, imageUrl: preset.url })}
                            className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                              form.imageUrl === preset.url
                                ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                                : 'border-slate-800 bg-[#05070e] text-slate-400 hover:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={form.imageUrl}
                        onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                        placeholder="Or paste image URL..."
                        className="w-full rounded-lg border border-slate-800 bg-[#05070e] px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  {errors.imageUrl && (
                    <p className="text-xs text-rose-300">{errors.imageUrl}</p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="proj-github" className="block text-xs font-medium text-slate-300">
                      GitHub Repository URL
                    </label>
                    <input
                      id="proj-github"
                      type="url"
                      maxLength={300}
                      value={form.githubUrl}
                      onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                      placeholder="https://github.com/user/repo"
                      className="w-full rounded-xl border border-slate-800 bg-[#05070e] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                    />
                    {errors.githubUrl && (
                      <p className="text-xs text-rose-300">{errors.githubUrl}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-live" className="block text-xs font-medium text-slate-300">
                      Live Demo URL
                    </label>
                    <input
                      id="proj-live"
                      type="url"
                      maxLength={300}
                      value={form.liveUrl}
                      onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                      placeholder="https://demo.example.com"
                      className="w-full rounded-xl border border-slate-800 bg-[#05070e] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                    />
                    {errors.liveUrl && (
                      <p className="text-xs text-rose-300">{errors.liveUrl}</p>
                    )}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-700 bg-[#05070e] text-indigo-500 focus:ring-indigo-500"
                  />
                  <span>Mark as featured project (highlighted first on portfolio)</span>
                </label>

                <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-2 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>
                      {submitting
                        ? 'Saving...'
                        : form.id
                        ? 'Update Project'
                        : 'Create Project'}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
