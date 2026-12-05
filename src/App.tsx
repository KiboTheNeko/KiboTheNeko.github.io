import Navigation from './sections/Navigation';
import Hero from './sections/Hero';
import AboutMe from './sections/AboutMe';
import GerberViewer from './sections/GerberViewer';
import Projects from './sections/Projects';
import Certificates from './sections/Certificates';
import CADViewer from './sections/CADViewer';
import Store from './sections/Store';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import NekoChatbot from './components/NekoChatbot';

function HomePage() {
  return (
    <div
      style={{
        background: '#050505',
        minHeight: '100vh',
        overflowX: 'hidden',
      }}
    >
      <Navigation />
      <main>
        <Hero />
        <AboutMe />
        <GerberViewer />
        <Projects />
        <Certificates />
        <CADViewer />
        <Store />
        <Contact />
        <Footer />
      </main>
      <NekoChatbot />
    </div>
  );
}

export default function App() {
  return <HomePage />;
}
