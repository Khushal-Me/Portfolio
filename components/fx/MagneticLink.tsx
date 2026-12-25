"use client"
import { useRef, type ReactNode } from "react"

export default function MagneticLink({
  href, children, external, className,
}: { href: string; children: ReactNode; external?: boolean; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const label = typeof children === "string" ? children : undefined
  return (
    <a
      ref={ref}
      href={href}
      className={`magnetic-link ${className ?? ""}`}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      onPointerMove={(e) => {
        const el = ref.current
        if (!el || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const r = el.getBoundingClientRect()
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.32}px)`
      }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = "" }}
    >
      {label ? (
        <span className="magnetic-roll"><span>{label}</span><span aria-hidden="true" className="magnetic-roll-accent">{label}</span></span>
      ) : children}
    </a>
  )
}
