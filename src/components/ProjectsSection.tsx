import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Expand, ExternalLink, FolderGit2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PORTFOLIO_PROFILE, PROJECTS } from '../data/portfolio';
import type { ProjectItem } from '../types/portfolio';
import { GitHubIcon } from './BrandIcons';
import { ScrollReveal3D } from './ScrollReveal3D';
import { SectionHeading } from './SectionHeading';

export function ProjectsSection() {
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!previewProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProject]);

  return (
    <section id="projects" className="relative z-10 scroll-mt-24 py-20 sm:py-24">
      <ScrollReveal3D className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Featured Projects"
          title="Deployed Full-Stack & AI Platforms"
          subtitle="Production web applications combining typed TypeScript interfaces, backend APIs, machine learning, and live telemetry feeds."
        />

        <div className="grid gap-8 lg:grid-cols-2">
          {PROJECTS.map((project, index) => {
            const accentRing =
              project.accentColor === 'emerald'
                ? 'from-emerald-500/20 via-cyan-500/10 to-transparent'
                : 'from-cyan-500/20 via-indigo-500/10 to-transparent';

            const accentBadge =
              project.accentColor === 'emerald'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300'
                : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/30 dark:text-cyan-300';

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                data-cursor="interactive"
                className="animated-border-card group flex flex-col overflow-hidden bg-white/85 backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1.5 dark:bg-[#091124]/82"
              >
                {/* Unobstructed 16:9 Project Visual Preview */}
                <button
                  type="button"
                  onClick={() => setPreviewProject(project)}
                  aria-label={`Inspect ${project.title} showcase image`}
                  className="relative block aspect-video w-full overflow-hidden border-b border-slate-200/80 bg-[#060B18] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-800/90"
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr ${accentRing} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
                  />
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="pointer-events-none absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/75 px-2.5 py-1 text-[11px] font-medium text-slate-200 opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-3 w-3 text-cyan-300" />
                    Preview
                  </span>
                </button>

                {/* Project Body */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div>
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${accentBadge}`}
                    >
                      {project.subtitle}
                    </span>
                    <h3 className="font-display mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                      {project.title}
                    </h3>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                    {project.description}
                  </p>

                  {/* Key Features */}
                  <div className="mt-5">
                    <p className="font-mono-code text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Core Capabilities
                    </p>
                    <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {project.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech Stack Badges */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-slate-200/90 bg-slate-100/80 px-2.5 py-1 font-mono-code text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Live Demo
                    </a>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      GitHub
                    </a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* GitHub Archive CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45 }}
          className="mt-10 flex justify-center"
        >
          <a
            href={PORTFOLIO_PROFILE.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-xl border border-slate-300 bg-white/85 px-6 py-3 text-sm font-semibold text-slate-800 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-cyan-500/50 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            <FolderGit2 className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            Explore All Repositories on GitHub
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </ScrollReveal3D>

      {/* Lightbox Modal for full-resolution project preview */}
      <AnimatePresence>
        {previewProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewProject(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${previewProject.title} preview`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-[#091124] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <div>
                  <h4 className="font-display text-lg font-bold text-white">
                    {previewProject.title}
                  </h4>
                  <p className="text-xs text-slate-400">{previewProject.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewProject(null)}
                  aria-label="Close project preview"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition-colors hover:border-cyan-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-[#060B18]">
                <img
                  src={previewProject.image}
                  alt={previewProject.imageAlt}
                  width={1280}
                  height={720}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4">
                <span className="text-xs text-slate-400">
                  Press Esc or click outside to close
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href={previewProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live Demo
                  </a>
                  <a
                    href={previewProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
