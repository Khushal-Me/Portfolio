"use client"
import { useEffect, useMemo, useRef, useState } from "react"

type Cmd = { label: string; go: string }
const COMMANDS: Cmd[] = [
  { label: "About", go: "#about" },
  { label: "The System (3D work map)", go: "#system" },
  { label: "Experience", go: "#experience" },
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

  // Lock page scroll while open so the backdrop doesn't scroll the page
  // behind it on touch devices.
  useEffect(() => {
    if (!open) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    return () => { document.documentElement.style.overflow = prev }
  }, [open])

  const run = (cmd: Cmd) => {
    setOpen(false)
    if (cmd.go.startsWith("#")) {
      const el = document.querySelector(cmd.go)
      if (el) {
        // Open ancestor accordions too (e.g. projects inside "More projects").
        let node: HTMLElement | null = el as HTMLElement
        while (node) {
          if (node.tagName === "DETAILS") (node as HTMLDetailsElement).open = true
          node = node.parentElement
        }
        el.querySelector("details")?.setAttribute("open", "")
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
        return
      }
      window.location.hash = cmd.go
    } else {
      window.open(cmd.go, cmd.go.startsWith("mailto:") ? "_self" : "_blank", "noreferrer")
    }
  }

  if (!open) {
    // Visible trigger: touch devices have no ⌘K keyboard shortcut.
    return (
      <button type="button" className="palette-trigger" aria-label="Open jump menu" onClick={() => { setQuery(""); setOpen(true) }}>
        ⌘K
      </button>
    )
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
        <div className="palette-results">
          {results.map((c) => (
            <button key={c.label} type="button" onClick={() => run(c)}>{c.label}</button>
          ))}
          {results.length === 0 && <p className="palette-empty">No matches.</p>}
        </div>
      </div>
    </div>
  )
}
