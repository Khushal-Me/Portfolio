import { experiences } from "@/lib/experience-data"

export default function Home() {
  return (
    <main className="page-shell" id="top">
      <header className="site-header">
        <h1>Khushal Mehta</h1>
        <p>AI Engineer</p>
        <p className="intro">I build backend and AI systems.</p>
      </header>

      <hr />
      <section id="experience">
        <h2>Experience</h2>
        <ul>
          {experiences.map((experience) => (
            <li key={experience.title}>
              <strong>
                <a href={`/experience/${experience.id}`}>{experience.title}</a>
              </strong>{" "}
              — {experience.company} ({experience.period})
              <br />
              {experience.summary}
            </li>
          ))}
        </ul>
      </section>

      <hr />
      <section id="projects">
        <h2>Projects</h2>
        <ul>
          <li>
            <a href="/projects/codearena">CodeArena</a> — Distributed code execution
          </li>
          <li>
            <a href="/projects/equityher">EquityHer</a> — AI-powered investment learning
          </li>
          <li>
            <a href="/projects/simulated-souls">Simulated Souls</a> — AI storytelling and image generation
          </li>
        </ul>
        <p>
          <a href="/projects">All projects</a>
        </p>
      </section>

      <hr />
      <section id="contact">
        <p>
          <a href="mailto:khushaldemehta@gmail.com">Email</a>
          {" | "}
          <a href="https://github.com/Khushal-Me" target="_blank" rel="noreferrer">
            GitHub
          </a>
          {" | "}
          <a href="https://www.linkedin.com/in/khushal-mehta/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          {" | "}
          <a href="https://x.com/khushalcodes" target="_blank" rel="noreferrer">
            X
          </a>
          {" | "}
          <a href="/resume.pdf">Resume</a>
        </p>
      </section>

      <hr />
      <footer>© {new Date().getFullYear()} Khushal Mehta</footer>
    </main>
  )
}
