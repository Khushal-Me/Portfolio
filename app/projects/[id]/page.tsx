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
    <main className="page-shell">
      <header className="site-header">
        <a className="site-name" href="/#top">
          Khushal Mehta
        </a>
        <nav aria-label="Project navigation">
          <a href="/projects">All projects</a>
          <a href="/resume.pdf">Resume</a>
        </nav>
      </header>

      <hr />
      <h1>{project.title}</h1>
      <p>{project.description}</p>
      <p>
        <strong>Tools:</strong> {project.techStack.join(", ")}
      </p>
      <p>
        <a href={project.repoUrl} target="_blank" rel="noreferrer">
          Source code
        </a>
        {project.demoUrl && project.demoUrl !== project.repoUrl && (
          <>
            {" · "}
            <a href={project.demoUrl} target="_blank" rel="noreferrer">
              Demo
            </a>
          </>
        )}
      </p>
      <hr />
      <section>
        <h2>Overview</h2>
        <p>{project.longDescription}</p>
      </section>
      {project.impact.length > 0 && (
        <section>
          <h2>Highlights</h2>
          <ul>
            {project.impact.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      <p>
        <a href="/projects">All projects</a>
      </p>
      <hr />
    </main>
  )
}
