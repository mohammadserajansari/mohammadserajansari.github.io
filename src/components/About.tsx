import { Github, Linkedin } from 'lucide-react';
import { links } from '@/data/portfolio';

export function About() {
  return (
    <section id="about" className="section about">
      <img src="/portrait.jpg" width="720" height="720" alt="Portrait of Mohammad Seraj" loading="lazy" />
      <div>
        <h2>
          I started in biotechnology, moved into machine learning, and now build AI for work that has to be right.
        </h2>
        <p>
          Most of my projects sit where language models meet strict domains: clinical trials, export rules, scanned
          records, molecules. I care about grounding answers in sources, measuring retrieval, and guardrails that hold.
        </p>
        <div className="actions">
          <a className="button" href="#contact">
            Get in touch
          </a>
          <a className="text-link" href={links.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={18} aria-hidden="true" /> LinkedIn
          </a>
          <a className="text-link" href={links.github} target="_blank" rel="noopener noreferrer">
            <Github size={18} aria-hidden="true" /> GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
