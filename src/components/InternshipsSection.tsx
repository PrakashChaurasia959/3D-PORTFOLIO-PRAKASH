import { motion } from 'framer-motion';
import { Briefcase, Calendar, MapPin } from 'lucide-react';
import { INTERNSHIPS } from '../data/portfolio';
import { ScrollReveal3D } from './ScrollReveal3D';
import { SectionHeading } from './SectionHeading';

export function InternshipsSection() {
  return (
    <section id="internships" className="relative z-10 scroll-mt-24 py-20 sm:py-24">
      <ScrollReveal3D className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Experience"
          title="Internships & Industry Training"
          subtitle="Practical software engineering and full-stack MERN development experience."
        />

        <div className="relative space-y-6 before:absolute before:bottom-6 before:left-5 before:top-6 before:hidden before:w-px before:bg-gradient-to-b before:from-cyan-500/60 before:via-indigo-500/40 before:to-transparent md:before:block">
          {INTERNSHIPS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.48, delay: idx * 0.1 }}
              className="relative md:pl-14"
            >
              {/* Timeline node */}
              <div
                aria-hidden="true"
                className="absolute left-2.5 top-7 hidden h-5 w-5 items-center justify-center rounded-full border-2 border-cyan-400 bg-white shadow-[0_0_12px_rgba(34,211,238,0.5)] md:flex dark:bg-[#040814]"
              >
                <span className="h-2 w-2 rounded-full bg-cyan-500 dark:bg-cyan-400" />
              </div>

              <div className="animated-border-card bg-white/85 p-6 backdrop-blur-xl sm:p-7 dark:bg-[#091124]/78">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:border-cyan-400/25 dark:text-cyan-300">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="inline-flex items-center rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:border-indigo-400/25 dark:text-indigo-300">
                        {item.badge}
                      </span>
                      <h3 className="font-display mt-2 text-xl font-bold text-slate-900 dark:text-white">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-base font-medium text-cyan-700 dark:text-cyan-300">
                        {item.organization}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 sm:flex-col sm:items-end dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-800 dark:bg-slate-950/70">
                      <Calendar className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                      {item.period}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.location}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {item.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-lg border border-slate-200/90 bg-slate-100/80 px-2.5 py-1 font-mono-code text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </ScrollReveal3D>
    </section>
  );
}
