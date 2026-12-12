import { motion } from 'framer-motion';
import { Code2, ExternalLink, GraduationCap, Layers, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';
import { SectionHeading } from './SectionHeading';

const PILLARS = [
  {
    icon: Code2,
    title: 'Java & Backend Architecture',
    detail: 'Structured object-oriented services with Java, Spring Boot, FastAPI, and relational/NoSQL persistence.',
  },
  {
    icon: Layers,
    title: 'Typed Full Stack UIs',
    detail: 'Responsive, component-driven web applications built using React.js, TypeScript, HTML5, and CSS3.',
  },
  {
    icon: Sparkles,
    title: 'Applied ML & Data Integrations',
    detail: 'Integrating TensorFlow, Scikit-learn, and live external REST feeds into practical user-facing platforms.',
  },
];

export function AboutSection() {
  const { education } = PORTFOLIO_PROFILE;

  return (
    <section id="about" className="relative z-10 scroll-mt-24 py-20 sm:py-24">
      <ScrollReveal3D className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About Me"
          title="Engineering Mindset & Academic Foundation"
          subtitle="Combining computer science fundamentals with hands-on full-stack and machine learning development."
        />

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Framed Portrait & Education */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6 lg:col-span-5"
          >
            {/* Square 1:1 Portrait Showcase matching 800x800 aspect ratio */}
            <div className="animated-border-card group overflow-hidden bg-white/85 p-3 backdrop-blur-xl dark:bg-[#091124]/78">
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-900">
                <img
                  src={PORTFOLIO_PROFILE.profileImage}
                  alt={PORTFOLIO_PROFILE.profileImageAlt}
                  width={800}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_14%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040814]/90 via-[#040814]/45 to-transparent"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-bold tracking-wider text-white">
                      {PORTFOLIO_PROFILE.displayName}
                    </p>
                    <p className="text-xs font-medium text-cyan-300">
                      {PORTFOLIO_PROFILE.headlineRole}
                    </p>
                  </div>
                  <span className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 font-mono-code text-[11px] font-semibold text-white backdrop-blur-md">
                    Kushinagar, IN
                  </span>
                </div>
              </div>
            </div>

            {/* Education Card */}
            <div className="animated-border-card bg-white/85 p-6 backdrop-blur-xl sm:p-7 dark:bg-[#091124]/75">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/30 dark:bg-indigo-400/10 dark:text-indigo-300">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                    Education &bull; {education.period}
                  </span>
                  <h3 className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    {education.degree} in {education.field}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    {education.institution}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {education.location}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Narrative, Pillars & Contact Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-6 lg:col-span-7"
          >
            <div className="animated-border-card bg-white/85 p-6 backdrop-blur-xl sm:p-8 dark:bg-[#091124]/75">
              <div className="space-y-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {PORTFOLIO_PROFILE.aboutSummary.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/75 p-4 dark:border-slate-800/90 dark:bg-slate-950/60"
                    >
                      <Icon className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                      <h3 className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {pillar.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="animated-border-card bg-white/85 p-6 backdrop-blur-xl sm:p-7 dark:bg-[#091124]/75">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Direct Contact &amp; Profile Details
                  </h3>
                  <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <MapPin className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      <dt className="sr-only">Location</dt>
                      <dd>{PORTFOLIO_PROFILE.location}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      <dt className="sr-only">Email</dt>
                      <dd>
                        <a
                          href={PORTFOLIO_PROFILE.emailHref}
                          className="text-slate-700 transition-colors hover:text-cyan-600 dark:text-slate-300 dark:hover:text-cyan-300"
                        >
                          {PORTFOLIO_PROFILE.email}
                        </a>
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      <dt className="sr-only">Phone</dt>
                      <dd>
                        <a
                          href={PORTFOLIO_PROFILE.phoneHref}
                          className="text-slate-700 transition-colors hover:text-cyan-600 dark:text-slate-300 dark:hover:text-cyan-300"
                        >
                          {PORTFOLIO_PROFILE.phone}
                        </a>
                      </dd>
                    </div>
                  </dl>
                </div>

                <a
                  href={PORTFOLIO_PROFILE.links.existingPortfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-700 transition-colors hover:bg-cyan-500/20 dark:border-cyan-400/30 dark:text-cyan-300"
                >
                  Existing Portfolio
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </ScrollReveal3D>
    </section>
  );
}
