"use client"
import { useEffect, useState } from "react"

const SECTIONS = [
  ["about", "01 About"], ["experience", "02 Experience"], ["projects", "03 Projects"],
  ["publications", "04 Publications"], ["contact", "05 Contact"],
] as const

export default function MarginRails() {
  const [active, setActive] = useState("about")
  const [clock, setClock] = useState("Toronto —")
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const tick = () => setClock("Toronto " + new Intl.DateTimeFormat("en-CA", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "America/Toronto",
    }).format(new Date()))
    tick()
    const t = setInterval(tick, 1000)
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
    }, { rootMargin: "-40% 0px -55% 0px" })
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => { clearInterval(t); window.removeEventListener("scroll", onScroll); io.disconnect() }
  }, [])

  return (
    <>
      <aside className="rail rail-left" aria-hidden="true">
        <div>Khushal Mehta<br /><span>{clock}</span></div>
        <nav>
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? "on" : ""} tabIndex={-1}>{label}</a>
          ))}
        </nav>
        <div>Scroll ↓</div>
      </aside>
      <aside className="rail rail-right" aria-hidden="true">
        <div>AI Engineer<br />Canada</div>
        <div className="rail-progress"><i style={{ height: `${progress * 100}%` }} /></div>
        <div>⌘K to jump</div>
      </aside>
    </>
  )
}
