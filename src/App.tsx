import Nav from './components/Nav'
import MobileCta from './components/MobileCta'
import GitHubActivity from './components/GitHubActivity'
import Hero from './sections/Hero'
import Work from './sections/Work'
import Services from './sections/Services'
import Experience from './sections/Experience'
import TechStack from './sections/TechStack'
import Writing from './sections/Writing'
import About from './sections/About'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import PointerFX from './components/PointerFX'

export default function App() {
  return (
    <div className="grain">
      <Nav />
      <main id="main">
        <Hero />
        <GitHubActivity />
        <Experience />
        <TechStack />
        <Work />
        <Services />
        <Writing />
        <About />
        <Contact />
      </main>
      <Footer />
      <MobileCta />
      <PointerFX />
    </div>
  )
}
