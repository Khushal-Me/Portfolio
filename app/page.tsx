import { experiences } from "@/lib/experience-data"

export default function Home() {
  return (
    <main className="page-shell" id="top">
      <header className="site-header">
        <h1>Khushal Mehta</h1>
        <p>AI Engineer</p>
        <nav aria-label="Main navigation">
          <a href="#experience">Experience</a>
          {" | "}
          <a href="#projects">Projects</a>
          {" | "}
          <a href="#contact">Contact</a>
          {" | "}
          <a href="/resume.pdf">Resume</a>
        </nav>
      </header>

      <hr />
      <p className="intro">
        I build AI, machine learning, and full-stack software focused on solving practical problems.
      </p>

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
            </li>
          ))}
        </ul>
      </section>

      <hr />
      <section id="projects">
        <h2>
          <a href="/projects">Projects</a>
        </h2>
      </section>

      <hr />
      <section id="contact">
        <h2>Contact</h2>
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
        </p>
      </section>

      <hr />
      <footer>© {new Date().getFullYear()} Khushal Mehta</footer>
    </main>
  )
}
