import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { experiences } from "@/lib/experience-data"
import { SITE_NAME, SITE_URL } from "@/lib/site-config"

export function generateStaticParams() {
  return experiences.map((experience) => ({ id: experience.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const experience = experiences.find((item) => item.id === id)

  if (!experience) {
    return { title: "Experience not found" }
  }

  return {
    title: experience.title,
    description: experience.summary,
    alternates: { canonical: `/experience/${experience.id}` },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/experience/${experience.id}`,
      title: `${experience.title} | ${SITE_NAME}`,
      description: experience.summary,
    },
  }
}

export default async function ExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const experience = experiences.find((item) => item.id === id)

  if (!experience) {
    notFound()
  }

  return (
    <main className="page-shell">
      <header className="site-header">
        <a href="/#top">Khushal Mehta</a>
        {" | "}
        <a href="/#experience">All experience</a>
      </header>

      <hr />
      <h1>{experience.title}</h1>
      <p>
        <strong>{experience.company}</strong> ({experience.period})
      </p>
      <p>{experience.summary}</p>
      <p>
        <strong>Location:</strong> {experience.location}
      </p>
      <hr />
      <h2>Responsibilities</h2>
      <ul>
        {experience.description.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        <strong>Technologies:</strong> {experience.technologies.join(", ")}
      </p>
      <p>
        <a href="/#experience">Back to experience</a>
      </p>
      <hr />
    </main>
  )
}
