import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, Download, ExternalLink, Mail, MapPin, Terminal } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { PORTFOLIO_PROFILE } from '../data/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

export function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PORTFOLIO_PROFILE.rotatingRoles.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const cardScrollY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const heroFade = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  // Subtle 3D tilt for the hero engineering portrait card
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 200,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 200,
    damping: 22,
  });

  const handleCardMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleCardLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden pb-16 pt-28 sm:pt-32"
    >
      {/* Atmospheric subtle radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/4 h-[30rem] w-[30rem] rounded-full bg-cyan-500/10 blur-[130px] dark:bg-cyan-500/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 h-[26rem] w-[26rem] rounded-full bg-indigo-500/10 blur-[130px] dark:bg-indigo-600/15"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Core Introduction */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: textScrollY, opacity: heroFade }}
          className="lg:col-span-7"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-slate-200/90 bg-white/80 px-4 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300"
          >
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            <MapPin className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{PORTFOLIO_PROFILE.location}</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="text-lg font-medium text-slate-700 sm:text-xl dark:text-slate-300"
          >
            Hi, I&apos;m
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="font-display mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-[3.85rem] lg:leading-[1.06] dark:text-white"
          >
            <span className="bg-gradient-to-r from-slate-900 via-cyan-700 to-indigo-700 bg-clip-text text-transparent dark:from-white dark:via-cyan-300 dark:to-indigo-400">
              {PORTFOLIO_PROFILE.displayName}
            </span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            <span className="font-display text-xl font-semibold text-slate-800 sm:text-2xl dark:text-slate-100">
              {PORTFOLIO_PROFILE.headlineRole}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-slate-300 sm:inline-block dark:bg-slate-700"
            />
            <div className="relative inline-flex h-9 min-w-[235px] items-center overflow-hidden rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 dark:border-cyan-400/30 dark:bg-cyan-400/10">
              <Terminal className="mr-2 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-300" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={PORTFOLIO_PROFILE.rotatingRoles[roleIndex]}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="font-mono-code text-sm font-semibold text-cyan-700 sm:text-base dark:text-cyan-300"
                >
                  {PORTFOLIO_PROFILE.rotatingRoles[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300/90"
          >
            {PORTFOLIO_PROFILE.intro}
          </motion.p>

          {/* Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <a
              href={PORTFOLIO_PROFILE.links.resumePdf}
              download="Prakash_Chaurasia_Resume.pdf"
              className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-cyan-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Download className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              Download Resume
            </a>

            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-800 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-500/50 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
            >
              View Projects
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <div className="flex items-center gap-2.5 pl-1">
              <a
                href={PORTFOLIO_PROFILE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Prakash Chaurasia GitHub Profile"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/85 text-slate-700 transition-all hover:-translate-y-0.5 hover:border-cyan-500/50 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
              >
                <GitHubIcon className="h-5 w-5" />
              </a>
              <a
                href={PORTFOLIO_PROFILE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Prakash Chaurasia LinkedIn Profile"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/85 text-slate-700 transition-all hover:-translate-y-0.5 hover:border-cyan-500/50 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
              >
                <LinkedInIcon className="h-5 w-5" />
              </a>
              <a
                href={PORTFOLIO_PROFILE.emailHref}
                aria-label="Email Prakash Chaurasia"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/85 text-slate-700 transition-all hover:-translate-y-0.5 hover:border-cyan-500/50 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </motion.div>
        </motion.div>

        {/* Right: 3D Tilt Engineering Portrait & Identity Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="lg:col-span-5"
          style={prefersReducedMotion ? { perspective: 1100 } : { perspective: 1100, y: cardScrollY }}
        >
          <motion.div
            onMouseMove={handleCardMove}
            onMouseLeave={handleCardLeave}
            style={{ rotateX, rotateY }}
            data-cursor="interactive"
            className="animated-border-card bg-white/88 p-6 shadow-2xl shadow-slate-900/10 backdrop-blur-xl sm:p-7 dark:bg-[#091124]/85 dark:shadow-black/50"
          >
            {/* Card Terminal Chrome */}
            <div className="mb-5 flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-slate-800/90">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/85" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
              </div>
              <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                developer.profile.ts
              </span>
            </div>

            {/* Profile Portrait Header */}
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <div
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-emerald-400 opacity-65 blur-[4px]"
                />
                <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-white/30 bg-slate-900 sm:h-28 sm:w-28">
                  <img
                    src={PORTFOLIO_PROFILE.profileImage}
                    alt={PORTFOLIO_PROFILE.profileImageAlt}
                    width={800}
                    height={800}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_14%]"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  B.Tech CSE ({PORTFOLIO_PROFILE.education.period})
                </span>
                <h2 className="font-display mt-2 text-xl font-bold tracking-wide text-slate-900 dark:text-white">
                  {PORTFOLIO_PROFILE.displayName}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                  {PORTFOLIO_PROFILE.headlineRole}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="font-mono-code text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Primary Stack
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Java &bull; Spring Boot
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="font-mono-code text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Frontend &amp; APIs
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    React &bull; TS &bull; FastAPI
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="font-mono-code text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Academic Base
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {PORTFOLIO_PROFILE.education.institution}, Lucknow
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs dark:border-slate-800/90">
                <span className="text-slate-500 dark:text-slate-400">
                  Previous Portfolio Archive
                </span>
                <a
                  href={PORTFOLIO_PROFILE.links.existingPortfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-cyan-700 hover:underline dark:text-cyan-300"
                >
                  Netlify Site
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
