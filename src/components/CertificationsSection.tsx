import { motion } from 'framer-motion';
import { Award, ExternalLink, GraduationCap, ShieldCheck } from 'lucide-react';
import { CERTIFICATIONS, PORTFOLIO_PROFILE } from '../data/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { ScrollReveal3D } from './ScrollReveal3D';
import { SectionHeading } from './SectionHeading';

export function CertificationsSection() {
  return (
    <section id="certifications" className="relative z-10 scroll-mt-24 py-20 sm:py-24">
      <ScrollReveal3D className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Certifications & Credentials"
          title="Verified Academic & Credential Hub"
          subtitle="Authentic academic records, internship documentation, and public credential verification links."
        />

        {CERTIFICATIONS.length > 0 && (
          <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CERTIFICATIONS.map((cert, index) => (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="animated-border-card flex flex-col justify-between bg-white/85 p-6 backdrop-blur-xl dark:bg-[#091124]/78"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:border-cyan-400/25 dark:text-cyan-300">
                    <Award className="h-5 w-5" />
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{cert.issuer}</p>
                  <p className="mt-1 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                    Issued {cert.issueDate}
                  </p>
                </div>

                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
                  >
                    Verify Credential
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </motion.article>
            ))}
          </div>
        )}

        {/* Strictly verified credential & academic verification cards (no fabricated certificates) */}
        <div className="grid gap-6 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="animated-border-card flex flex-col justify-between bg-white/85 p-6 backdrop-blur-xl dark:bg-[#091124]/78"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-600 dark:border-cyan-400/25 dark:text-cyan-300">
                <LinkedInIcon className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-slate-900 dark:text-white">
                LinkedIn Certifications &amp; Badges
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Inspect verified licenses, technical certifications, and internship credentials directly on my LinkedIn profile.
              </p>
            </div>
            <a
              href={PORTFOLIO_PROFILE.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
            >
              Open LinkedIn Credentials
              <ExternalLink className="h-4 w-4" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="animated-border-card flex flex-col justify-between bg-white/85 p-6 backdrop-blur-xl dark:bg-[#091124]/78"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:border-indigo-400/25 dark:text-indigo-300">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-slate-900 dark:text-white">
                B.Tech CSE Academic Track
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Pursuing {PORTFOLIO_PROFILE.education.degree} in {PORTFOLIO_PROFILE.education.field} ({PORTFOLIO_PROFILE.education.period}) at {PORTFOLIO_PROFILE.education.institution}, Lucknow.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-2 font-mono-code text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Active Undergraduate Cohort
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="animated-border-card flex flex-col justify-between bg-white/85 p-6 backdrop-blur-xl dark:bg-[#091124]/78"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:border-emerald-400/25 dark:text-emerald-300">
                <GitHubIcon className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Source Code &amp; Live Builds
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Review commit history, repository documentation, and deployed production releases across AgriTech AI and EarthWatch.
              </p>
            </div>
            <a
              href={PORTFOLIO_PROFILE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
            >
              Verify on GitHub
              <ExternalLink className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </ScrollReveal3D>
    </section>
  );
}
