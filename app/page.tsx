import { projects } from "@/lib/projects-data"
import Image from "next/image"

const featuredProjects = projects.slice(0, 3)
const otherProjects = projects.slice(3)

const publications = [
  {
    title:
      "A Computational Search for Counterexamples to Sun's Sparse-Summand Conjectures: A Counterexample in OEIS A308656",
    organization: "Zenodo",
    date: "Dec 13, 2026",
    description:
      "An exact bitset scan of sixteen sparse-summand conjecture variants identifies OEIS A308656 counterexamples and independently verifies the smallest exception.",
    url: "https://doi.org/10.5281/zenodo.25157553",
  },
  {
    title: "A Multi-modal Framework for Dynamic Interactive Fiction: Integrating Large Language Models and Real-time Visual Synthesis",
    organization: "The University of Western Ontario",
    date: "Jul 22, 2025",
    description:
      "This research presents a novel framework that enhances interactive fiction by dynamically generating both story and visuals.",
    url: "https://zenodo.org/records/25022900",
  },
  {
    title: "Assessing the Impact of Acute Heat Stress on Photosynthetic Capacity and Recovery in Chlamydomonas reinhardtii",
    organization: "The University of Western Ontario",
    date: "Apr 6, 2023",
    description:
      "This study investigates the physiological effects of acute heat stress on the model green alga Chlamydomonas reinhardtii.",
    url: "https://zenodo.org/records/25023529",
  },
]

const experiences = [
  {
    title: "Software Engineer, AI",
    company: "Enterprise Logistics Platform (Stealth)",
    location: "United States (Remote)",
    period: "May 2026 - Present",
    summary: "Connecting enterprise ERP data to LLMs for faster logistics queries.",
    description: [
      "Architected an AI-powered supply chain integration layer connecting enterprise ERP data to an LLM natural language interface, reducing complex logistics query times from hours to under 2 seconds across 1M+ daily data points.",
      "Designed unified data schemas and RAG retrieval pipelines, cutting custom client integration overhead by 40% while maintaining 95%+ retrieval accuracy.",
      "Engineered scalable data pipelines and AI integrations across 10+ enterprise client deployments, processing 2TB+ of daily telemetry data at 99.9% uptime.",
      "Served as primary technical liaison for North American deployments, slashing client onboarding time from 6 weeks to 10 days and accelerating sales deal cycles by 30%.",
    ],
    technologies: ["Python", "LLM", "RAG", "ERP", "AI Integrations", "Data Pipelines"],
  },
  {
    title: "AI Engineer Intern",
    company: "Zintlr AI",
    location: "Remote",
    period: "May 2025 - December 2025",
    summary: "Built and deployed machine learning services on AWS.",
    description: [
      "Engineered a real-time ML optimization pipeline on AWS (SageMaker, EC2, S3), cutting infrastructure costs by 30% via automated scaling.",
      "Developed Python microservices on AWS Lambda and DynamoDB serving AI features, processing 10,000+ daily payloads at sub-second p99 latency.",
      "Built Pytest unit and integration suites (90% coverage) and automated CI/CD with GitHub Actions.",
      "Monitored production AI services with AWS CloudWatch, sustaining 99.9% uptime.",
    ],
    technologies: [
      "Python",
      "AWS SageMaker",
      "AWS EC2",
      "AWS S3",
      "AWS Lambda",
      "DynamoDB",
      "Pytest",
      "GitHub Actions",
      "AWS CloudWatch",
    ],
  },
]

function ProjectEntry({ project }: { project: (typeof projects)[number] }) {
  return (
    <article className="entry project" id={project.id}>
      <details>
        <summary>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </summary>
        <div className="project-content">
          <p>{project.longDescription}</p>
          <h4>Impact</h4>
          <ul>
            {project.impact.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>
            <strong>Tech stack:</strong> {project.techStack.join(", ")}
          </p>
          <p className="project-links">
            <a href={project.repoUrl} target="_blank" rel="noreferrer">
              Source code
            </a>
          </p>
          <figure>
            <Image
              src={project.imageUrl}
              alt={`${project.title} preview`}
              width={1200}
              height={675}
              sizes="(max-width: 52rem) calc(100vw - 2rem), 800px"
              loading="lazy"
            />
            <figcaption>{project.title} preview</figcaption>
          </figure>
          {project.screenshots.length > 0 && (
            <div className="screenshots" aria-label={`${project.title} screenshots`}>
              {project.screenshots.map((screenshot, index) => (
                <figure key={screenshot}>
                  <Image
                    src={screenshot}
                    alt={`${project.title} screenshot ${index + 1}`}
                    width={1200}
                    height={675}
                    sizes="(max-width: 52rem) calc(100vw - 2rem), 800px"
                    loading="lazy"
                  />
                  <figcaption>
                    {project.title} screenshot {index + 1}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </details>
    </article>
  )
}

export default function Home() {
  return (
    <main className="page">
      <header className="site-header">
        <nav aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#publications">Publications</a>
          <a href="#contact">Contact</a>
          <a href="/resume.pdf">Resume</a>
        </nav>
      </header>

      <section className="intro" id="top">
        <h1>Khushal Mehta, AI Engineer</h1>
        <p>Building human-first AI</p>
      </section>

      <section id="about">
        <h2>About Me</h2>
        <p>
          AI Engineer working across machine learning, NLP, and full-stack development. Currently building LLM and RAG
          integrations for enterprise logistics; previously developed AWS-based ML services at Zintlr AI.
        </p>
      </section>

      <section id="experience">
        <h2>Experience</h2>
        {experiences.map((experience) => (
          <article className="entry experience" key={experience.title}>
            <details>
              <summary>
                <h3>{experience.title}</h3>
                <p>
                  <strong>{experience.company}</strong> · {experience.period} — {experience.summary}
                </p>
              </summary>
              <div className="experience-content">
                <p>
                  <strong>Location:</strong> {experience.location}
                </p>
                <ul>
                  {experience.description.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p>
                  <strong>Technologies:</strong> {experience.technologies.join(", ")}
                </p>
              </div>
            </details>
          </article>
        ))}
      </section>

      <section id="projects">
        <h2>Projects</h2>
        <p>Selected work in AI, web development, and innovative solutions.</p>
        {featuredProjects.map((project) => (
          <ProjectEntry key={project.id} project={project} />
        ))}
        {otherProjects.length > 0 && (
          <details className="more-projects">
            <summary>More projects ({otherProjects.length})</summary>
            {otherProjects.map((project) => (
              <ProjectEntry key={project.id} project={project} />
            ))}
          </details>
        )}
      </section>

      <section id="publications">
        <h2>Publications</h2>
        {publications.map((publication) => (
          <article className="entry publication" key={publication.url}>
            <h3>
              <a href={publication.url} target="_blank" rel="noreferrer">
                {publication.title}
              </a>
            </h3>
            <p>
              <strong>{publication.organization}</strong> · {publication.date}
            </p>
            <p>{publication.description}</p>
            <p>
              <a href={publication.url} target="_blank" rel="noreferrer">
                View publication
              </a>
            </p>
          </article>
        ))}
      </section>

      <section id="contact">
        <h2>Get In Touch</h2>
        <p>I&apos;m always open to discussing new projects, opportunities, or partnerships. Feel free to reach out!</p>
        <ul className="contact-links">
          <li>
            <a href="mailto:khushaldemehta@gmail.com">khushaldemehta@gmail.com</a>
          </li>
          <li>
            <a href="https://github.com/Khushal-Me" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href="https://scholar.google.com/citations?user=W_yGiR8AAAAJ&hl=en&authuser=1" target="_blank" rel="noreferrer">
              Google Scholar
            </a>
          </li>
          <li>
            <a href="https://www.linkedin.com/in/khushal-mehta/" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href="https://x.com/khushalcodes" target="_blank" rel="noreferrer">
              X
            </a>
          </li>
        </ul>
      </section>

      <footer>
        <p>© {new Date().getFullYear()} Khushal Mehta. All rights reserved.</p>
        <p>Built with Next.js and Tailwind CSS</p>
      </footer>
    </main>
  )
}
