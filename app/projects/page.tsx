import type { Metadata } from "next"
import { projects } from "@/lib/projects-data"

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects by Khushal Mehta.",
  alternates: { canonical: "/projects" },
}

export default function ProjectsPage() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <a href="/#top">Khushal Mehta</a>
        {" | "}
        <a href="/">Home</a>
      </header>

      <hr />
      <h1>Projects</h1>
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <a href={`/projects/${project.id}`}>{project.title}</a>
          </li>
        ))}
      </ul>
      <hr />
    </main>
  )
}
