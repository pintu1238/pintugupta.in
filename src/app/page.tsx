import PortfolioNav from '@/components/PortfolioNav';
import Hero from '@/components/Hero';
import ExperienceSection from '@/components/ExperienceSection';
import ProjectsSection from '@/components/ProjectsSection';
import AboutSection from '@/components/AboutSection';
import AchievementsSection from '@/components/AchievementsSection';
import SkillsSection from '@/components/SkillsSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import { PortfolioProvider } from '@/components/PortfolioProvider';
import { getPortfolioContent } from '@/lib/get-portfolio-content';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const content = await getPortfolioContent();

  return (
    <PortfolioProvider content={content}>
      <main className="siteShell">
        <div className="readingProgress" aria-hidden="true" />
        <PortfolioNav />
        <Hero />
        <ExperienceSection />
        <ProjectsSection />
        <AboutSection />
        <AchievementsSection />
        <SkillsSection />
        <ContactSection />
        <Footer />
      </main>
    </PortfolioProvider>
  );
}