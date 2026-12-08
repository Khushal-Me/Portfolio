import { projects } from "@/lib/projects-data"

const experiences = [
  {
    title: "Software Engineer, AI",
    company: "Enterprise Logistics Platform (Stealth)",
    period: "May 2026 – Present",
    summary: "Connecting enterprise ERP data to LLMs for faster logistics queries.",
    description: [
      "Architected an AI-powered supply chain integration layer connecting enterprise ERP data to a natural-language interface, reducing logistics query times from hours to under 2 seconds across 1M+ daily data points.",
      "Designed unified data schemas and RAG retrieval pipelines, cutting custom client integration overhead by 40% while maintaining 95%+ retrieval accuracy.",
      "Built data pipelines and AI integrations across 10+ client deployments, processing 2TB+ of daily telemetry at 99.9% uptime.",
    ],
    technologies: ["Python", "LLMs", "RAG", "ERP", "Data pipelines"],
  },
  {
    title: "AI Engineer Intern",
    company: "Zintlr AI",
    period: "May 2025 – December 2025",
    summary: "Built and deployed machine learning services on AWS.",
    description: [
      "Engineered a real-time ML optimization pipeline on AWS, cutting infrastructure costs by 30% through automated scaling.",
      "Developed Python microservices serving AI features and processing 10,000+ daily payloads at sub-second p99 latency.",
      "Built automated tests and CI/CD workflows, and monitored production services at 99.9% uptime.",
    ],
    technologies: ["Python", "AWS", "Pytest", "GitHub Actions"],
  },
]

export default function Home() {
  return (
    <main className="page-shell" id="top">
      <header className="site-header">
        <a className="site-name" href="#top">
          Khushal Mehta
        </a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
          <a href="/resume.pdf">Resume (PDF)</a>
        </nav>
      </header>

      <section className="introduction" aria-labelledby="page-title">
        <p className="eyebrow">AI Engineer · Software Developer</p>
        <h1 id="page-title">Building useful things with thoughtful technology.</h1>
        <p className="intro-copy">
          I work across machine learning, language models, and full-stack software, with a focus on practical tools that
          make complex work simpler.
        </p>
        <p className="inline-links">
          <a href="mailto:khushaldemehta@gmail.com">Email</a>
          <a href="https://github.com/Khushal-Me" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/khushal-mehta/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
      </section>

      <section className="content-section" id="about">
        <div className="section-title">
          <span className="section-number">01</span>
          <h2>About</h2>
        </div>
        <p>
          I build AI systems and software that solve real problems. Recently, I’ve been connecting enterprise data to
          language models; before that, I developed and deployed machine learning services on AWS.
        </p>
      </section>

      <section className="content-section" id="experience">
        <div className="section-title">
          <span className="section-number">02</span>
          <h2>Experience</h2>
        </div>
        <div className="entry-list">
          {experiences.map((experience) => (
            <details className="entry" key={experience.title}>
              <summary>
                <span className="entry-heading">
                  <strong>{experience.title}</strong>
                  <span>{experience.company}</span>
                </span>
                <span className="entry-period">{experience.period}</span>
              </summary>
              <div className="entry-details">
                <p>{experience.summary}</p>
                <ul>
                  {experience.description.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p>
                  <strong>Tools:</strong> {experience.technologies.join(", ")}
                </p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="content-section" id="projects">
        <div className="section-title">
          <span className="section-number">03</span>
          <h2>Projects</h2>
        </div>
        <p className="section-intro">A selection of things I’ve built. Open an entry for more information.</p>
        <div className="entry-list">
          {projects.map((project, index) => (
            <details className="entry project-entry" key={project.id}>
              <summary>
                <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="entry-heading">
                  <strong>{project.title}</strong>
                  <span>{project.description}</span>
                </span>
              </summary>
              <div className="entry-details project-details">
                <p>{project.longDescription}</p>
                <p>
                  <strong>Built with:</strong> {project.techStack.join(", ")}
                </p>
                {project.impact.length > 0 && (
                  <ul>
                    {project.impact.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                <p className="inline-links">
                  <a href={project.repoUrl} target="_blank" rel="noreferrer">
                    Source code
                  </a>
                  {project.demoUrl && project.demoUrl !== project.repoUrl && (
                    <a href={project.demoUrl} target="_blank" rel="noreferrer">
                      Live demo
                    </a>
                  )}
                  <a href={`/projects/${project.id}`}>Project details</a>
                </p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="content-section contact-section" id="contact">
        <div className="section-title">
          <span className="section-number">04</span>
          <h2>Contact</h2>
        </div>
        <p>For projects, opportunities, or a good conversation:</p>
        <a href="mailto:khushaldemehta@gmail.com">khushaldemehta@gmail.com</a>
      </section>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Khushal Mehta</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  )
}
