import { projects } from "@/lib/projects-data"

const experiences = [
  {
    title: "Software Engineer, AI",
    company: "Enterprise Logistics Platform (Stealth)",
    location: "United States (Remote)",
    period: "May 2026 - Present",
    summary: "Connecting enterprise ERP data to LLMs for faster logistics queries.",
    description: [
      "Architected an AI-powered supply chain integration layer connecting enterprise ERP data to an LLM natural-language interface, reducing complex logistics query times from hours to under 2 seconds across 1M+ daily data points.",
      "Designed unified data schemas and RAG retrieval pipelines, cutting custom client integration overhead by 40% while maintaining 95%+ retrieval accuracy.",
      "Engineered scalable data pipelines and AI integrations across 10+ enterprise client deployments, processing 2TB+ of daily telemetry data at 99.9% uptime.",
      "Served as the primary technical liaison for North American deployments, reducing client onboarding from 6 weeks to 10 days and accelerating sales cycles by 30%.",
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
      "Engineered a real-time ML optimization pipeline on AWS (SageMaker, EC2, S3), cutting infrastructure costs by 30% through automated scaling.",
      "Developed Python microservices on AWS Lambda and DynamoDB serving AI features, processing 10,000+ daily payloads at sub-second p99 latency.",
      "Built Pytest unit and integration suites with 90% coverage and automated CI/CD with GitHub Actions.",
      "Monitored production AI services with AWS CloudWatch, maintaining 99.9% uptime.",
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

      <p className="intro">
        I build AI, machine learning, and full-stack software focused on solving practical problems.
      </p>

      <section id="experience">
        <h2>Experience</h2>
        <ul>
          {experiences.map((experience) => (
            <li key={experience.title}>
              <details open>
                <summary>
                  <strong>{experience.title}</strong> — {experience.company} ({experience.period})
                </summary>
                <p>{experience.summary}</p>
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
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section id="projects">
        <h2>Projects</h2>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <a href={`/projects/${project.id}`}>{project.title}</a>
            </li>
          ))}
        </ul>
      </section>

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

      <footer>© {new Date().getFullYear()} Khushal Mehta</footer>
    </main>
  )
}
