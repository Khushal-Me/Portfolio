"use client"
import { useEffect, useRef, type ReactNode } from "react"

export default function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("in"); return }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { el.classList.add("in"); io.disconnect() }
    }, { threshold: 0.12 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${className ?? ""}`}>{children}</div>
}
