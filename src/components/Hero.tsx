import { ABOUT, LINKS, PROFILE } from '@/data/portfolio';

export function Hero() {
  return (
    <section id="home" className="hero">
      <h1>{PROFILE.name}</h1>
      <p className="hero-line">{ABOUT.title}</p>
      <div className="hero-foot">
        <div className="hero-role">
          <p>{PROFILE.role}</p>
          <p className="soft">{PROFILE.credential}</p>
        </div>
        <p className="hero-intro">{PROFILE.intro}</p>
        <div className="hero-do">
          <div>
            <a className="button" href="#projects">Explore Projects</a>
            <a className="button quiet" href="#contact">Initiate a Conversation</a>
          </div>
          <p>
            <a href={LINKS.resume} download>Download Resume</a>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </p>
        </div>
      </div>
    </section>
  );
}
