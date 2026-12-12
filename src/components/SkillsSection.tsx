import { motion } from 'framer-motion';
import { Braces, Cpu, Database, Globe, Server, Wrench } from 'lucide-react';
import { useState } from 'react';
import { SKILL_CATEGORIES, TECHNICAL_SKILLS } from '../data/portfolio';
import type { SkillCategoryId, SkillFocusLevel } from '../types/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';
import { SectionHeading } from './SectionHeading';

const CATEGORY_ICONS: Record<Exclude<SkillCategoryId, 'all'>, typeof Braces> = {
  languages: Braces,
  frontend: Globe,
  backend: Server,
  databases: Database,
  'ai-ml': Cpu,
  tools: Wrench,
};

const FOCUS_STYLES: Record<SkillFocusLevel, { badge: string; bar: string }> = {
  primary: {
    badge: 'bg-cyan-500/10 text-cyan-700 border-cyan-500/25 dark:text-cyan-300 dark:border-cyan-400/25',
    bar: 'bg-gradient-to-r from-cyan-400 to-indigo-500',
  },
  project: {
    badge: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300 dark:border-emerald-400/25',
    bar: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
  },
  ecosystem: {
    badge: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/25 dark:text-indigo-300 dark:border-indigo-400/25',
    bar: 'bg-gradient-to-r from-indigo-400 to-sky-400',
  },
};

export function SkillsSection() {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryId>('all');

  const visibleCategories =
    selectedCategory === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.id === selectedCategory);

  return (
    <section id="skills" className="relative z-10 scroll-mt-24 py-20 sm:py-24">
      <ScrollReveal3D className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Technical Skills"
          title="Categorized Engineering Stack"
          subtitle="Core languages, frameworks, data stores, and machine learning tooling organized by domain. Qualitative indicators reflect active role focus and project usage rather than synthetic percentages."
        />

        {/* Filter Bar + Qualitative Indicator Legend */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter technical skills by category"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:text-sm ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                  : 'border border-slate-200 bg-white/80 text-slate-700 hover:border-cyan-500/40 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300'
              }`}
            >
              All Categories ({TECHNICAL_SKILLS.length})
            </button>

            {SKILL_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:text-sm ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                      : 'border border-slate-200 bg-white/80 text-slate-700 hover:border-cyan-500/40 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500" />
              Core Role Stack
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
              Project Deployed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-full bg-gradient-to-r from-indigo-400 to-sky-400" />
              Applied Ecosystem
            </span>
          </div>
        </div>

        {/* Categorized Skill Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((category, categoryIdx) => {
            const Icon = CATEGORY_ICONS[category.id];
            const items = TECHNICAL_SKILLS.filter((skill) => skill.category === category.id);

            return (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: categoryIdx * 0.06 }}
                className="animated-border-card flex flex-col bg-white/85 p-6 backdrop-blur-xl dark:bg-[#091124]/78"
              >
                <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800/80">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {category.subtitle}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:border-cyan-400/25 dark:text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <ul className="space-y-4">
                  {items.map((skill, idx) => {
                    const style = FOCUS_STYLES[skill.focus];
                    return (
                      <li key={skill.name} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {skill.name}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${style.badge}`}
                          >
                            {skill.contextLabel}
                          </span>
                        </div>

                        {/* Segmented qualitative signal indicator (no fake percentages) */}
                        <div
                          aria-label={`${skill.name} focus indicator: ${skill.contextLabel}`}
                          className="grid grid-cols-4 gap-1.5"
                        >
                          {[1, 2, 3, 4].map((segment) => {
                            const active = segment <= skill.segments;
                            return (
                              <motion.span
                                key={segment}
                                initial={{ scaleX: 0 }}
                                whileInView={{ scaleX: 1 }}
                                viewport={{ once: true, amount: 0.4 }}
                                transition={{
                                  duration: 0.35,
                                  delay: idx * 0.05 + segment * 0.04,
                                  ease: 'easeOut',
                                }}
                                className={`h-1.5 origin-left rounded-full ${
                                  active
                                    ? style.bar
                                    : 'bg-slate-200 dark:bg-slate-800/90'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </ScrollReveal3D>
    </section>
  );
}
