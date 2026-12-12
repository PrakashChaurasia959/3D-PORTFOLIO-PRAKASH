import { ArrowUp, ExternalLink, Mail } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-200/80 bg-white/60 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#040814]/80">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <p className="font-display text-base font-bold tracking-[0.14em] text-slate-900 dark:text-white">
            {PORTFOLIO_PROFILE.displayName}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            &copy; {CURRENT_YEAR} {PORTFOLIO_PROFILE.displayName}. Built with React, TypeScript, Tailwind CSS &amp; Three.js.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="/account"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            Account
          </a>
          <a
            href={PORTFOLIO_PROFILE.links.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>
          <a
            href={PORTFOLIO_PROFILE.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            <LinkedInIcon className="h-4 w-4" />
          </a>
          <a
            href={PORTFOLIO_PROFILE.emailHref}
            aria-label="Email"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            <Mail className="h-4 w-4" />
          </a>
          <a
            href={PORTFOLIO_PROFILE.links.existingPortfolio}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Existing Netlify Portfolio"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
          <a
            href="#top"
            aria-label="Back to top"
            className="ml-1 flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </a>
        </div>
      </div>
    </footer>
  );
}
