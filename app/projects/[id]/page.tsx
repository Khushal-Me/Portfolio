import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { projects } from "@/lib/projects-data"
import { SITE_NAME, SITE_URL } from "@/lib/site-config"

export function generateStaticParams() {
  return projects.map((project) => ({ id: project.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const project = projects.find((item) => item.id === id)

  if (!project) {
    return { title: "Project not found" }
  }

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/projects/${project.id}` },
    keywords: project.techStack,
    openGraph: {
      type: "article",
      url: `${SITE_URL}/projects/${project.id}`,
      title: `${project.title} | ${SITE_NAME}`,
      description: project.description,
      images: [{ url: project.imageUrl, alt: `${project.title} project preview` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | ${SITE_NAME}`,
      description: project.description,
      images: [project.imageUrl],
    },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const project = projects.find((item) => item.id === id)

  if (!project) {
    notFound()
  }

  return (
    <main className="page-shell project-page">
      <header className="site-header">
        <a className="site-name" href="/#top">
          Khushal Mehta
        </a>
        <nav aria-label="Project navigation">
          <a href="/#projects">All projects</a>
          <a href="/resume.pdf">Resume (PDF)</a>
        </nav>
      </header>

      <section className="introduction" aria-labelledby="page-title">
        <p className="eyebrow">Project</p>
        <h1 id="page-title">{project.title}</h1>
        <p className="intro-copy">{project.description}</p>
        <p className="inline-links">
          <a href={project.repoUrl} target="_blank" rel="noreferrer">
            Source code
          </a>
          {project.demoUrl && project.demoUrl !== project.repoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noreferrer">
              Live demo
            </a>
          )}
        </p>
      </section>

      <section className="content-section">
        <div className="section-title">
          <span className="section-number">01</span>
          <h2>Overview</h2>
        </div>
        <p>{project.longDescription}</p>
      </section>

      <section className="content-section">
        <div className="section-title">
          <span className="section-number">02</span>
          <h2>What it does</h2>
        </div>
        <ul className="project-impact">
          {project.impact.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="content-section">
        <div className="section-title">
          <span className="section-number">03</span>
          <h2>Tools</h2>
        </div>
        <p>{project.techStack.join(", ")}</p>
      </section>

      <footer className="site-footer">
        <a href="/#projects">← Back to projects</a>
        <a href="/#top">Back to top ↑</a>
      </footer>
    </main>
  )
}
