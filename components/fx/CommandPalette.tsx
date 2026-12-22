"use client"
import { useEffect, useMemo, useRef, useState } from "react"

type Cmd = { label: string; go: string }
const COMMANDS: Cmd[] = [
  { label: "About", go: "#about" },
  { label: "The System (3D work map)", go: "#system" },
  { label: "Experience", go: "#experience" },
  { label: "My stack, in orbit", go: "#experience" },
  { label: "Projects", go: "#projects" },
  { label: "CodeArena", go: "#codearena" },
  { label: "EquityHer", go: "#equityher" },
  { label: "Simulated Souls", go: "#simulated-souls" },
  { label: "Publications", go: "#publications" },
  { label: "Contact", go: "#contact" },
  { label: "Email Khushal", go: "mailto:khushaldemehta@gmail.com" },
  { label: "GitHub", go: "https://github.com/Khushal-Me" },
  { label: "LinkedIn", go: "https://www.linkedin.com/in/khushal-mehta/" },
  { label: "Resume (PDF)", go: "/resume.pdf" },
]

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const results = useMemo(
    () => COMMANDS.filter((c) => c.label.toLowerCase().includes(query.toLowerCase())),
    [query]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((v) => !v)
        setQuery("")
      }
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  if (!open) return null

  const run = (cmd: Cmd) => {
    setOpen(false)
    if (cmd.go.startsWith("#")) {
      const el = document.querySelector(cmd.go)
      if (el) {
        el.querySelector("details")?.setAttribute("open", "")
        el.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
      window.location.hash = cmd.go
    } else {
      window.open(cmd.go, cmd.go.startsWith("mailto:") ? "_self" : "_blank", "noreferrer")
    }
  }

  return (
    <div className="palette-backdrop" onClick={() => setOpen(false)} role="presentation">
      <div className="palette-box" role="dialog" aria-modal="true" aria-label="Jump to" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to… (projects, email, resume)"
          aria-label="Filter destinations"
          onKeyDown={(e) => { if (e.key === "Enter" && results[0]) run(results[0]) }}
        />
        <div>
          {results.map((c) => (
            <button key={c.label} type="button" onClick={() => run(c)}>{c.label}</button>
          ))}
          {results.length === 0 && <p className="palette-empty">No matches.</p>}
        </div>
      </div>
    </div>
  )
}
