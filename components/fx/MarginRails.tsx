"use client"
import { useEffect, useState } from "react"

export default function MarginRails() {
  const [clock, setClock] = useState("Toronto —")

  useEffect(() => {
    const tick = () => setClock("Toronto " + new Intl.DateTimeFormat("en-CA", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "America/Toronto",
    }).format(new Date()))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <aside className="rail rail-left" aria-hidden="true">
      <div>Khushal Mehta<br /><span>{clock}</span></div>
    </aside>
  )
}
