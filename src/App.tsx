import { MotionConfig } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { AboutSection } from './components/AboutSection';
import { AccountPage } from './components/AccountPage';
import { AdminDashboard } from './components/AdminDashboard';
import { CertificationsSection } from './components/CertificationsSection';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InternshipsSection } from './components/InternshipsSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollProgress } from './components/ScrollProgress';
import { SkillsSection } from './components/SkillsSection';
import { ThemeProvider } from './context/ThemeContext';

const InteractiveBackground3D = lazy(() =>
  import('./components/InteractiveBackground3D').then((mod) => ({
    default: mod.InteractiveBackground3D,
  })),
);

export function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        {window.location.pathname.startsWith('/account') ? (
          <AccountPage />
        ) : window.location.pathname.startsWith('/admin') ? (
          <AdminDashboard />
        ) : (
        <div className="relative min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#040814] dark:text-slate-100">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Skip to main content
          </a>

          {/* Architectural background grid */}
          <div aria-hidden="true" className="bg-grid-pattern pointer-events-none fixed inset-0 z-0" />

          {/* Interactive Three.js 3D particles & wireframe lattice */}
          <Suspense fallback={null}>
            <InteractiveBackground3D />
          </Suspense>

          <ScrollProgress />
          <CustomCursor />
          <Navbar />

          <main id="main-content" className="relative z-10">
            <HeroSection />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection />
            <InternshipsSection />
            <CertificationsSection />
            <ContactSection />
          </main>

          <Footer />
        </div>
        )}
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
