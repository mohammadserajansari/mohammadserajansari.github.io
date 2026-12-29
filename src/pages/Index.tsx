import { Navbar } from '@/components/Navbar';
import { Story } from '@/components/Story';
import { About } from '@/components/About';
import { Experience } from '@/components/Experience';
import { Projects } from '@/components/Projects';
import { Skills } from '@/components/Skills';
import { Education } from '@/components/Education';
import { Contact } from '@/components/Contact';

const Index = () => (
  <>
    <Navbar />
    <main>
      <Story />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Education />
      <Contact />
    </main>
  </>
);

export default Index;
