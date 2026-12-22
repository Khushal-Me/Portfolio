"use client"
import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

type NodeDef = { name: string; blurb: string; target: string; color: number }
const NODES: NodeDef[] = [
  { name: "Logistics AI", blurb: "Current role — ERP data to LLM answers in under 2 seconds", target: "experience-logistics", color: 0xe8c476 },
  { name: "Zintlr AI", blurb: "AWS ML services, 10,000+ daily payloads", target: "experience-zintlr", color: 0xc2b49d },
  { name: "CodeArena", blurb: "Distributed code execution in isolated Docker sandboxes", target: "codearena", color: 0xdfd0b8 },
  { name: "EquityHer", blurb: "AI investment mentor with a $10,000 virtual portfolio", target: "equityher", color: 0xa8c3a0 },
  { name: "Simulated Souls", blurb: "AI story that rewrites and repaints itself", target: "simulated-souls", color: 0xb8a8d8 },
  { name: "MacroMind", blurb: "Snap a meal, get its nutrition breakdown", target: "macro-mind", color: 0x9fc8d8 },
  { name: "SupportWise", blurb: "AI support assistant with ticket escalation", target: "support-wise", color: 0xd8b89f },
  { name: "OEIS A308656", blurb: "Counterexample to a published math conjecture", target: "publications", color: 0xe8c476 },
  { name: "Western CS", blurb: "BSc Computer Science, University of Western Ontario", target: "about", color: 0x948979 },
]
const EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8],
  [2, 6], [4, 3], [7, 8], [1, 8],
]
type Mode = "network" | "sphere" | "wave"

function layoutPositions(mode: Mode): THREE.Vector3[] {
  if (mode === "network") {
    return NODES.map((_, i) => {
      if (i === 0) return new THREE.Vector3(0, 0, 0)
      const a = ((i - 1) / (NODES.length - 1)) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * 3.3, Math.sin(a * 2) * 0.85, Math.sin(a) * 2.1)
    })
  }
  if (mode === "sphere") {
    const golden = Math.PI * (3 - Math.sqrt(5))
    return NODES.map((_, i) => {
      const y = 1 - (i / (NODES.length - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const t = golden * i
      return new THREE.Vector3(Math.cos(t) * r * 3.1, y * 2.2, Math.sin(t) * r * 3.1)
    })
  }
  return NODES.map((_, i) => {
    const col = i % 3, row = Math.floor(i / 3)
    const x = (col - 1) * 2.9, z = (row - 1) * 2.2
    return new THREE.Vector3(x, Math.sin(x * 0.9 + z) * 0.8, z)
  })
}

function glowTexture() {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, "rgba(232,196,118,0.85)")
  grad.addColorStop(0.4, "rgba(232,196,118,0.25)")
  grad.addColorStop(1, "rgba(232,196,118,0)")
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

function fresnelMaterial(color: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uBoost: { value: 0 } },
    vertexShader: `
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uBoost;
      varying vec3 vNormal; varying vec3 vView;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
        vec3 col = uColor * (0.32 + fres * 1.5 + uBoost * 0.9);
        gl_FragColor = vec4(col, 0.92);
      }`,
    transparent: true,
  })
}

export default function System3D() {
  const mountRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Array<HTMLDivElement | null>>([])
  const [mode, setMode] = useState<Mode>("network")
  const modeRef = useRef<Mode>("network")
  const [hovered, setHovered] = useState<NodeDef | null>(null)
  const [failed, setFailed] = useState(false)

  const setModeBoth = (m: Mode) => { modeRef.current = m; setMode(m) }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const mountEl: HTMLDivElement = mount
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const isMobile = window.innerWidth < 640

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    mountEl.appendChild(renderer.domElement)
    renderer.domElement.className = "system3d-canvas"
    renderer.domElement.setAttribute("aria-label", "Interactive 3D map of Khushal's work. Drag to orbit, click a node to jump to that section.")

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x222831, 0.045)
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100)
    const group = new THREE.Group()
    scene.add(group)

    // --- nodes ---
    const geometries = [
      new THREE.IcosahedronGeometry(0.62, 2), new THREE.OctahedronGeometry(0.34),
      new THREE.TorusKnotGeometry(0.26, 0.09, 90, 12), new THREE.IcosahedronGeometry(0.32, 0),
      new THREE.DodecahedronGeometry(0.34), new THREE.OctahedronGeometry(0.3),
      new THREE.TetrahedronGeometry(0.38), new THREE.TorusGeometry(0.3, 0.11, 14, 36),
      new THREE.IcosahedronGeometry(0.3, 1),
    ]
    const glowTex = glowTexture()
    const nodeMeshes = NODES.map((node, i) => {
      const mesh = new THREE.Mesh(geometries[i], fresnelMaterial(node.color))
      mesh.userData.index = i
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex, transparent: true, opacity: i === 0 ? 0.9 : 0.4,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }))
      sprite.scale.setScalar(i === 0 ? 3.4 : 1.5)
      mesh.add(sprite)
      group.add(mesh)
      return mesh
    })
    // wireframe shell on the core
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 1),
      new THREE.MeshBasicMaterial({ color: 0xe8c476, wireframe: true, transparent: true, opacity: 0.22 })
    )
    group.add(coreWire)
    // orbital rings
    const rings = [3.3, 3.7].map((r, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.008, 8, 160),
        new THREE.MeshBasicMaterial({ color: 0x948979, transparent: true, opacity: 0.35 })
      )
      ring.rotation.x = Math.PI / 2.25 + i * 0.35
      ring.rotation.y = i * 0.7
      group.add(ring)
      return ring
    })

    // --- curved edges ---
    const EDGE_POINTS = 36
    const edgeLines = EDGES.map(() => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(EDGE_POINTS * 3), 3))
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x948979, transparent: true, opacity: 0.32 }))
      group.add(line)
      return line
    })
    const curveFor = (a: THREE.Vector3, b: THREE.Vector3) => {
      const mid = a.clone().add(b).multiplyScalar(0.5)
      mid.y += 0.55 + a.distanceTo(b) * 0.08
      return new THREE.QuadraticBezierCurve3(a, mid, b)
    }

    // --- flowing data packets (instanced) ---
    const PACKETS = isMobile ? 600 : 1150
    const packets = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.022, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xe8c476, transparent: true, opacity: 0.85 }),
      PACKETS
    )
    const packetData = Array.from({ length: PACKETS }, (_, i) => ({
      edge: i % EDGES.length,
      t: Math.random(),
      speed: 0.12 + Math.random() * 0.3,
    }))
    group.add(packets)
    const dummy = new THREE.Object3D()

    // --- nebula particle shell (custom shader) ---
    const NEBULA = isMobile ? 1600 : 3200
    const nebGeo = new THREE.BufferGeometry()
    const nebPos = new Float32Array(NEBULA * 3)
    const nebScale = new Float32Array(NEBULA)
    for (let i = 0; i < NEBULA; i++) {
      const r = 4.6 + Math.random() * 3.4
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      nebPos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      nebPos[i * 3 + 1] = r * Math.cos(phi) * 0.62
      nebPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      nebScale[i] = 0.6 + Math.random() * 1.8
    }
    nebGeo.setAttribute("position", new THREE.BufferAttribute(nebPos, 3))
    nebGeo.setAttribute("aScale", new THREE.BufferAttribute(nebScale, 1))
    const nebMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aScale; uniform float uTime; varying float vA;
        void main() {
          vec3 p = position;
          p.y += sin(uTime * 0.4 + position.x * 1.3) * 0.14;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aScale * 26.0 / -mv.z;
          vA = smoothstep(16.0, 6.0, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.05, d) * 0.55 * vA;
          gl_FragColor = vec4(0.91, 0.77, 0.46, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    const nebula = new THREE.Points(nebGeo, nebMat)
    group.add(nebula)

    // --- state ---
    const current = layoutPositions("network")
    let targets = layoutPositions("network")
    let lastMode: Mode = "network"
    let theta = 0.4, phi = 1.18, thetaVel = 0, phiVel = 0
    let dragging = false, dragDist = 0, lastPX = 0, lastPY = 0
    let hoverIndex = -1
    let visible = true
    let raf = 0
    const clock = new THREE.Clock()
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const resize = () => {
      const w = mountEl.clientWidth, h = mountEl.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mountEl)
    const io = new IntersectionObserver((entries) => {
      const was = visible
      visible = entries[0].isIntersecting
      if (visible && !was) { clock.getDelta(); raf = requestAnimationFrame(frame) }
    }, { threshold: 0.03 })
    io.observe(mountEl)

    const pickNode = (e: PointerEvent): number => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(nodeMeshes, false)
      return hits.length ? (hits[0].object.userData.index as number) : -1
    }

    const onDown = (e: PointerEvent) => {
      dragging = true; dragDist = 0; lastPX = e.clientX; lastPY = e.clientY
      renderer.domElement.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastPX, dy = e.clientY - lastPY
        lastPX = e.clientX; lastPY = e.clientY
        dragDist += Math.abs(dx) + Math.abs(dy)
        thetaVel = -dx * 0.00045
        phiVel = -dy * 0.0003
        theta -= dx * 0.005
        phi = THREE.MathUtils.clamp(phi - dy * 0.004, 0.45, 2.2)
      } else if (e.pointerType === "mouse") {
        const idx = pickNode(e)
        if (idx !== hoverIndex) {
          hoverIndex = idx
          setHovered(idx >= 0 ? NODES[idx] : null)
          renderer.domElement.style.cursor = idx >= 0 ? "pointer" : "grab"
        }
      }
    }
    const onUp = (e: PointerEvent) => {
      const wasDrag = dragDist > 7
      dragging = false
      if (!wasDrag) {
        const idx = pickNode(e)
        if (idx >= 0) {
          const target = document.getElementById(NODES[idx].target)
          if (target) {
            let el: HTMLElement | null = target
            while (el) {
              if (el.tagName === "DETAILS") (el as HTMLDetailsElement).open = true
              el = el.parentElement
            }
            target.querySelector("details")?.setAttribute("open", "")
            target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
          }
        }
      }
    }
    const canvas = renderer.domElement
    canvas.style.cursor = "grab"
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)

    const tmpV = new THREE.Vector3()
    function frame() {
      if (!visible) return
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, clock.getDelta())
      const t = clock.elapsedTime

      if (modeRef.current !== lastMode) {
        lastMode = modeRef.current
        targets = layoutPositions(lastMode)
      }
      const lerpK = reduced ? 1 : 1 - Math.pow(0.0018, dt)
      for (let i = 0; i < NODES.length; i++) {
        current[i].lerp(targets[i], lerpK)
        const bob = reduced ? 0 : Math.sin(t * 1.1 + i * 1.7) * 0.07
        nodeMeshes[i].position.copy(current[i])
        nodeMeshes[i].position.y += bob
        nodeMeshes[i].rotation.y += dt * (i === 0 ? 0.35 : 0.6)
        nodeMeshes[i].rotation.x += dt * 0.22
        const mat = nodeMeshes[i].material as THREE.ShaderMaterial
        const goal = i === hoverIndex ? 1 : 0
        mat.uniforms.uBoost.value += (goal - mat.uniforms.uBoost.value) * 0.15
        const s = i === hoverIndex ? 1.3 : 1
        nodeMeshes[i].scale.lerp(tmpV.set(s, s, s), 0.14)
      }
      coreWire.position.copy(nodeMeshes[0].position)
      coreWire.rotation.y -= dt * 0.18
      coreWire.rotation.z += dt * 0.1
      rings.forEach((ring, i) => { ring.rotation.z += dt * (0.05 + i * 0.03) })

      // edges + packets
      const curves = EDGES.map(([a, b]) => curveFor(nodeMeshes[a].position, nodeMeshes[b].position))
      curves.forEach((curve, ei) => {
        const attr = edgeLines[ei].geometry.getAttribute("position") as THREE.BufferAttribute
        for (let p = 0; p < EDGE_POINTS; p++) {
          const pt = curve.getPoint(p / (EDGE_POINTS - 1))
          attr.setXYZ(p, pt.x, pt.y, pt.z)
        }
        attr.needsUpdate = true
        const [a, b] = EDGES[ei]
        const hot = hoverIndex >= 0 && (a === hoverIndex || b === hoverIndex)
        const mat = edgeLines[ei].material as THREE.LineBasicMaterial
        mat.opacity += ((hot ? 0.95 : 0.32) - mat.opacity) * 0.15
        mat.color.setHex(hot ? 0xe8c476 : 0x948979)
      })
      for (let i = 0; i < PACKETS; i++) {
        const pd = packetData[i]
        if (!reduced) pd.t = (pd.t + dt * pd.speed * (hoverIndex >= 0 && EDGES[pd.edge].includes(hoverIndex) ? 2.2 : 1)) % 1
        const pt = curves[pd.edge].getPoint(pd.t)
        dummy.position.copy(pt)
        dummy.updateMatrix()
        packets.setMatrixAt(i, dummy.matrix)
      }
      packets.instanceMatrix.needsUpdate = true
      nebMat.uniforms.uTime.value = t
      nebula.rotation.y += dt * 0.016

      // camera orbit with inertia + scroll-linked rotation
      if (!dragging && !reduced) {
        theta += thetaVel + dt * 0.045
        phi = THREE.MathUtils.clamp(phi + phiVel, 0.45, 2.2)
        thetaVel *= Math.pow(0.02, dt)
        phiVel *= Math.pow(0.02, dt)
      }
      const rect = mountEl.getBoundingClientRect()
      const scrollP = THREE.MathUtils.clamp(
        (window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1
      )
      group.rotation.y = (scrollP - 0.5) * 0.55
      group.scale.setScalar(0.94 + scrollP * 0.1)
      const radius = isMobile ? 11.5 : 9.6
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta)
      )
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)

      // project labels
      const w = mountEl.clientWidth, h = mountEl.clientHeight
      nodeMeshes.forEach((mesh, i) => {
        const label = labelRefs.current[i]
        if (!label) return
        tmpV.copy(mesh.position).applyMatrix4(group.matrixWorld).project(camera)
        const behind = tmpV.z > 1
        label.style.opacity = behind ? "0" : String(i === hoverIndex ? 1 : 0.82)
        label.style.transform = `translate(-50%,-140%) translate(${(tmpV.x * 0.5 + 0.5) * w}px, ${(-tmpV.y * 0.5 + 0.5) * h}px)`
      })
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const mat = (mesh as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else if (mat) mat.dispose()
      })
      glowTex.dispose()
      renderer.dispose()
      if (canvas.parentElement === mountEl) mountEl.removeChild(canvas)
    }
  }, [])

  if (failed) {
    return (
      <div className="system3d-fallback">
        <p><strong>The System</strong> — Logistics AI at the centre, connected to Zintlr AI, CodeArena, EquityHer,
        Simulated Souls, MacroMind, SupportWise, OEIS A308656, and Western CS. (Interactive 3D needs WebGL.)</p>
      </div>
    )
  }

  return (
    <div className="system3d-wrap">
      <div ref={mountRef} className="system3d" role="group" aria-label="The System: interactive 3D map of Khushal's work">
        {NODES.map((node, i) => (
          <div key={node.name} ref={(el) => { labelRefs.current[i] = el }} className="system3d-label" aria-hidden="true">
            {node.name}
          </div>
        ))}
      </div>
      <div className="system3d-bar">
        <div className="system3d-modes" role="group" aria-label="Layout mode">
          {(["network", "sphere", "wave"] as Mode[]).map((m) => (
            <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setModeBoth(m)} aria-pressed={mode === m}>
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>
        <p className="system3d-status" aria-live="polite">
          {hovered ? <><strong>{hovered.name}</strong> — {hovered.blurb} <span>(click to open)</span></>
            : "Drag to orbit · hover a node · click to jump to it"}
        </p>
      </div>
    </div>
  )
}
