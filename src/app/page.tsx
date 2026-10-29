import About from '@/components/ui/About'
import ContactSection from '@/components/ui/ContactSection'
import ExperienceTimeline from '@/components/ui/ExperienceTimeline'
import Footer from '@/components/ui/Footer'
import Hero from '@/components/ui/Hero'
import Nav from '@/components/ui/Nav'
import NeuralBackground from '@/components/ui/NeuralBackground'
import ProjectsSection from '@/components/ui/ProjectsSection'
import SkillsGrid from '@/components/ui/SkillsGrid'

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-lg bg-cyan-glow px-4 py-2 font-mono text-sm text-obsidian focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <NeuralBackground />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <ProjectsSection />
        <ExperienceTimeline />
        <SkillsGrid />
        <ContactSection />
      </main>
      <Footer />
    </>
  )
}
