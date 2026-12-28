"use client"
import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

/* "The System": hand-placed layouts, palette, fresnel shader, packet/nebula
   shaders, morph weights tween, HUD, labels-below-nodes and tooltip.
   Geometry encodes category (Dec 28 audit):
   - work (Logistics AI, Zintlr AI): solid glowing sphere core + thin orbital ring(s)
   - projects: sharp faceted glass/wireframe solids, distinct solid per project
   - research/education (OEIS, Western CS): wireframe-dominant crystal —
     small solid core inside a full-size faceted wire shell
   One material family (same fresnel/bands/pulse shader) across all nodes. */

type GeoKind = "sphere" | "octa" | "icosa" | "dodeca" | "tetra" | "cube"
type Category = "work" | "project" | "research"
type NodeDef = {
  name: string; desc: string; target: string
  cat: Category; geo: GeoKind; r: number; color: number
  net: [number, number, number]; wave: [number, number, number]; minor?: boolean
}
const GOLD = 0xe2a65a, CREAM = 0xeadfc9, SAGE = 0x8fc1a9, TAN = 0xc9b48c
/* Card background centre tone (see .system3d in globals.css) — fog matches it
   so distant nodes fade into the card instead of floating at full brightness. */
const CARD_BG = 0x161c23
const FOG_DENSITY = 0.040
const NODES: NodeDef[] = [
  { name: "Logistics AI", desc: "Enterprise ERP → LLM answers in under 2 seconds · 10+ deployments", target: "experience-logistics", cat: "work", geo: "sphere", r: 0.58, color: GOLD, net: [0, 0, 0], wave: [0, 0, 0] },
  { name: "Zintlr AI", desc: "AWS ML services · 10,000+ payloads a day at sub-second p99", target: "experience-zintlr", cat: "work", geo: "sphere", r: 0.33, color: TAN, net: [-3.6, 1.55, -0.7], wave: [-3.6, 0, -2.2] },
  { name: "CodeArena", desc: "Sandboxed code execution · 100+ concurrent runs, zero escapes", target: "codearena", cat: "project", geo: "dodeca", r: 0.35, color: CREAM, net: [3.45, 1.95, -0.5], wave: [3.6, 0, -2.2] },
  { name: "EquityHer", desc: "AI investment mentor · $10,000 risk-free virtual portfolio", target: "equityher", cat: "project", geo: "icosa", r: 0.36, color: GOLD, net: [4.35, -0.75, 0.8], wave: [3.6, 0, 0] },
  { name: "Simulated Souls", desc: "LLM storytelling with real-time generated artwork", target: "simulated-souls", cat: "project", geo: "octa", r: 0.37, color: CREAM, net: [-4.3, -0.95, 0.7], wave: [-3.6, 0, 0] },
  { name: "MacroMind", desc: "Meal photo → nutrition breakdown, 1400ms cut to 150ms", target: "macro-mind", cat: "project", geo: "tetra", r: 0.38, color: TAN, net: [1.95, -2.32, 1.0], wave: [3.6, 0, 2.2], minor: true },
  { name: "SupportWise", desc: "AI FAQ matching with seamless human ticket escalation", target: "support-wise", cat: "project", geo: "cube", r: 0.31, color: GOLD, net: [-2.05, -2.38, -0.3], wave: [-3.6, 0, 2.2], minor: true },
  { name: "OEIS A308656", desc: "A counterexample to Sun's sparse-summand conjectures", target: "publications", cat: "research", geo: "octa", r: 0.35, color: GOLD, net: [-1.75, 2.52, 0.9], wave: [0, 0, -2.2], minor: true },
  { name: "Western CS", desc: "BSc Computer Science '26 · 3.9 / 4.0 GPA", target: "about", cat: "research", geo: "icosa", r: 0.36, color: TAN, net: [1.85, 2.66, -1.0], wave: [0, 0, 2.2], minor: true },
]
const EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8],
  [2, 8], [3, 4], [5, 6], [7, 8],
]
type Mode = "network" | "sphere" | "wave"
const MODE_NAMES: Record<Mode, string> = { network: "Network", sphere: "Sphere", wave: "Wave" }

function waveY(x: number, z: number) { return Math.sin(x * 0.85) * 0.55 + Math.cos(z * 1.05) * 0.42 }
function nodeGeometry(kind: GeoKind, r: number): THREE.BufferGeometry {
  /* Work cores are smooth spheres; every other solid is flat-shaded
     (non-indexed + recomputed normals) so the family reads as cut crystal. */
  if (kind === "sphere") return new THREE.SphereGeometry(r, 28, 20)
  let geo: THREE.BufferGeometry
  switch (kind) {
    case "octa": geo = new THREE.OctahedronGeometry(r, 0); break
    case "icosa": geo = new THREE.IcosahedronGeometry(r, 0); break
    case "dodeca": geo = new THREE.DodecahedronGeometry(r, 0); break
    case "tetra": geo = new THREE.TetrahedronGeometry(r, 0); break
    case "cube": geo = new THREE.BoxGeometry(r * 1.45, r * 1.45, r * 1.45); break
  }
  const flat = geo.index ? geo.toNonIndexed() : geo
  flat.computeVertexNormals()
  return flat
}
function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128
  const g = c.getContext("2d")!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, "rgba(255,255,255,1)")
  grad.addColorStop(0.25, "rgba(255,255,255,.55)")
  grad.addColorStop(0.6, "rgba(255,255,255,.14)")
  grad.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/* Custom ShaderMaterials ignore scene.fog, so depth fog is manual here and in
   the packet/nebula shaders: FogExp2 factor exp(-(density*depth)^2) toward
   the card background. Built-in materials (wire/line/sprite/ring) get the
   same treatment from scene.fog automatically. */
const NODE_VERT = `
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vDepth;
  void main(){
    vP = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`
const NODE_FRAG = `
  uniform vec3 uColor; uniform vec3 uGlow; uniform vec3 uFogColor;
  uniform float uTime; uniform float uHover; uniform float uPulse; uniform float uFogDensity;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vDepth;
  void main(){
    vec3 N = normalize(vN); vec3 V = normalize(vV);
    float fres = pow(1.0 - abs(dot(N, V)), 2.1);
    float diff = dot(N, normalize(vec3(.55,.8,.65))) * .5 + .5;
    float bands = sin(vP.y*30.0 - uTime*1.6 + vP.x*14.0) * .5 + .5;
    vec3 col = uColor * (.13 + .42*diff);
    col += uGlow * fres * (.95 + uHover*1.5 + uPulse*.35);
    col += uGlow * bands * .05 * (1.0 + uHover*2.0);
    col += uGlow * uPulse * .10;
    float fogF = exp(-uFogDensity * uFogDensity * vDepth * vDepth);
    col = mix(uFogColor, col, fogF);
    gl_FragColor = vec4(col, 1.0);
  }`

export default function System3D() {
  const mountRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Array<HTMLDivElement | null>>([])
  const tipRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>("network")
  const modeRef = useRef<Mode>("network")
  const [failed, setFailed] = useState(false)
  const [hintFaded, setHintFaded] = useState(false)
  const [pCount, setPCount] = useState(3200)
  const setModeBoth = (m: Mode) => { modeRef.current = m; setMode(m) }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const mountEl: HTMLDivElement = mount
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const fine = window.matchMedia("(pointer: fine)").matches
    const mobile = Math.min(window.innerWidth, 9999) < 680
    const P_COUNT = mobile ? 1600 : 3200
    const PACKETS = mobile ? 650 : 1150
    setPCount(P_COUNT)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
    } catch { setFailed(true); return }
    if (!renderer.getContext()) { setFailed(true); return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2))
    renderer.setClearColor(0x000000, 0)
    const canvas = renderer.domElement
    canvas.className = "system3d-canvas"
    canvas.setAttribute("aria-label", "Interactive 3D map of Khushal's work. Drag to orbit, click a node to jump to that section.")
    mountEl.insertBefore(canvas, mountEl.firstChild)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(CARD_BG, FOG_DENSITY)
    const camera = new THREE.PerspectiveCamera(44, 1.8, 0.1, 60)
    camera.position.set(0, 0.4, 10.2)
    const world = new THREE.Group()
    world.rotation.order = "YXZ"
    scene.add(world)
    const glowTex = glowTexture()

    /* node runtime state + layout slots (core stays centre in every mode) */
    type RT = {
      def: NodeDef; pos: THREE.Vector3; posNet: THREE.Vector3; posWave: THREE.Vector3; posSphere: THREE.Vector3
      phase: number; spin: number; scaleCur: number; hoverCur: number
      group: THREE.Group; mesh: THREE.Mesh; wire: THREE.Mesh; glow: THREE.Sprite
      ring: THREE.Mesh | null; wireBase: number
      uniforms: Record<string, THREE.IUniform>
    }
    const nodes: RT[] = NODES.map((def, i) => {
      const posNet = new THREE.Vector3(...def.net)
      const posWave = new THREE.Vector3(def.wave[0], waveY(def.wave[0], def.wave[2]), def.wave[2])
      let posSphere = new THREE.Vector3(0, 0, 0)
      if (i > 0) {
        const k = i - 1, total = NODES.length - 1
        const phi = Math.acos(1 - (2 * (k + 0.5)) / total)
        const theta = Math.PI * (1 + Math.sqrt(5)) * k
        const R = 3.35
        posSphere = new THREE.Vector3(R * Math.sin(phi) * Math.cos(theta), R * Math.cos(phi) * 0.82, R * Math.sin(phi) * Math.sin(theta))
      }
      const col = new THREE.Color(def.color)
      const uniforms: Record<string, THREE.IUniform> = {
        uColor: { value: col },
        uGlow: { value: col.clone().lerp(new THREE.Color(0xffffff), 0.18) },
        uFogColor: { value: new THREE.Color(CARD_BG) },
        uFogDensity: { value: FOG_DENSITY },
        uTime: { value: 0 }, uHover: { value: 0 }, uPulse: { value: 0 },
      }
      const mesh = new THREE.Mesh(nodeGeometry(def.geo, def.r),
        new THREE.ShaderMaterial({ vertexShader: NODE_VERT, fragmentShader: NODE_FRAG, uniforms }))
      /* Research nodes: small solid core inside a full-size wire shell.
         Work cores: faint faceted shell around the sphere (core keeps its
         orbital rings below; Zintlr gets its own thin ring). */
      if (def.cat === "research") mesh.scale.setScalar(0.62)
      const wireBase = def.cat === "research" ? 0.42 : def.cat === "work" ? 0.10 : 0.16
      const wireGeo = def.cat === "work"
        ? new THREE.IcosahedronGeometry(def.r * 1.22, 1)
        : nodeGeometry(def.geo, def.r * 1.14)
      const wire = new THREE.Mesh(wireGeo,
        new THREE.MeshBasicMaterial({ color: def.color, wireframe: true, transparent: true, opacity: wireBase, depthWrite: false }))
      let ring: THREE.Mesh | null = null
      if (def.cat === "work" && i > 0) {
        ring = new THREE.Mesh(
          new THREE.TorusGeometry(def.r * 1.85, 0.008, 6, 90),
          new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }))
        ring.rotation.set(1.25, 0.4, 0.2)
      }
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex, color: def.color, transparent: true, fog: true,
        opacity: i === 0 ? 0.55 : 0.34, blending: THREE.AdditiveBlending, depthWrite: false,
      }))
      const gs = i === 0 ? 3.4 : 1.7
      glow.scale.set(gs, gs, 1)
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(def.r * 1.9, 0.52), 10, 10),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }))
      hit.userData.nodeIndex = i
      const group = new THREE.Group()
      group.add(glow); group.add(mesh); group.add(wire)
      if (ring) group.add(ring)
      group.add(hit)
      group.position.copy(posNet)
      world.add(group)
      return {
        def, pos: posNet.clone(), posNet, posWave, posSphere,
        phase: Math.random() * Math.PI * 2, spin: 0.25 + Math.random() * 0.5,
        scaleCur: 1, hoverCur: 0, group, mesh, wire, glow, ring, wireBase, uniforms,
      }
    })
    const hitMeshes = nodes.map((n) =>
      n.group.children.find((c) => c.userData.nodeIndex !== undefined) as THREE.Mesh)

    /* orbital rings around the core + two wide orbit paths */
    const coreRings = new THREE.Group()
    const ringCfgs: Array<[number, number, number, number]> = [
      [1.08, GOLD, 0.55, 0.012], [1.30, CREAM, 0.30, 0.008], [1.52, SAGE, 0.22, 0.007],
    ]
    ringCfgs.forEach((cfg, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg[0], cfg[3], 8, 140),
        new THREE.MeshBasicMaterial({ color: cfg[1], transparent: true, opacity: cfg[2], blending: THREE.AdditiveBlending, depthWrite: false }))
      ring.rotation.set(1.15 + i * 0.5, i * 0.8, 0.3 * i)
      ring.userData.speed = (i % 2 ? -1 : 1) * (0.14 + i * 0.07)
      coreRings.add(ring)
    })
    world.add(coreRings)
    const orbitRings: THREE.Mesh[] = []
    ;[[4.45, 1.28, 0.3], [4.85, 1.05, -0.45]].forEach((cfg) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(cfg[0], 0.006, 6, 180),
        new THREE.MeshBasicMaterial({ color: CREAM, transparent: true, opacity: 0.11, depthWrite: false }))
      ring.rotation.set(cfg[1], 0, cfg[2])
      world.add(ring); orbitRings.push(ring)
    })

    /* edges: quadratic beziers rebuilt every frame, alternating perpendicular bend */
    const SEG = 42
    const edgeObjs = EDGES.map((e, i) => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3))
      const coreEdge = e[0] === 0
      const mat = new THREE.LineBasicMaterial({
        color: coreEdge ? GOLD : CREAM, transparent: true,
        opacity: coreEdge ? 0.20 : 0.11, blending: THREE.AdditiveBlending, depthWrite: false,
      })
      const line = new THREE.Line(geo, mat)
      line.frustumCulled = false
      world.add(line)
      return { a: e[0], b: e[1], geo, mat, base: mat.opacity, bend: (i % 2 ? 1 : -1) * (coreEdge ? 0.34 : 0.55), ctrl: new THREE.Vector3() }
    })
    const _dir = new THREE.Vector3(), _perp = new THREE.Vector3(), _pt = new THREE.Vector3()
    function edgeCtrl(edge: (typeof edgeObjs)[number]) {
      const A = nodes[edge.a].pos, B = nodes[edge.b].pos
      _dir.subVectors(B, A)
      _perp.crossVectors(_dir, new THREE.Vector3(0, 1, 0))
      if (_perp.lengthSq() < 0.001) _perp.set(1, 0, 0)
      _perp.normalize()
      edge.ctrl.addVectors(A, B).multiplyScalar(0.5)
        .addScaledVector(_perp, edge.bend)
        .add(_pt.set(0, 0.38 + _dir.length() * 0.05, 0))
      return edge.ctrl
    }
    function bezier(A: THREE.Vector3, C: THREE.Vector3, B: THREE.Vector3, t: number, out: THREE.Vector3) {
      const u = 1 - t
      out.set(
        u * u * A.x + 2 * u * t * C.x + t * t * B.x,
        u * u * A.y + 2 * u * t * C.y + t * t * B.y,
        u * u * A.z + 2 * u * t * C.z + t * t * B.z)
      return out
    }
    function updateEdges() {
      edgeObjs.forEach((edge) => {
        const A = nodes[edge.a].pos, B = nodes[edge.b].pos, C = edgeCtrl(edge)
        const arr = (edge.geo.attributes.position as THREE.BufferAttribute).array as Float32Array
        for (let s = 0; s <= SEG; s++) {
          bezier(A, C, B, s / SEG, _pt)
          arr[s * 3] = _pt.x; arr[s * 3 + 1] = _pt.y; arr[s * 3 + 2] = _pt.z
        }
        edge.geo.attributes.position.needsUpdate = true
      })
    }

    /* data packets: Points shader, core edges weighted, some reverse, jittered */
    const pktGeo = new THREE.BufferGeometry()
    const pktPos = new Float32Array(PACKETS * 3)
    const pktSize = new Float32Array(PACKETS)
    const pktT = new Float32Array(PACKETS)
    const pktCol = new Float32Array(PACKETS * 3)
    const pktEdgeA = new Float32Array(PACKETS)
    const pktEdgeB = new Float32Array(PACKETS)
    const packets: Array<{ edge: number; off: number; speed: number; jx: number; jy: number; jz: number }> = []
    {
      const weights = edgeObjs.map((e) => (e.a === 0 ? 1.6 : 0.8))
      const sum = weights.reduce((a, b) => a + b, 0)
      const cGold = new THREE.Color(GOLD), cCream = new THREE.Color(CREAM), cSage = new THREE.Color(SAGE)
      for (let i = 0; i < PACKETS; i++) {
        let pick = Math.random() * sum, ei = 0
        while (pick > weights[ei]) { pick -= weights[ei]; ei++ }
        const rev = Math.random() < 0.22
        packets.push({
          edge: ei, off: Math.random(),
          speed: (0.10 + Math.random() * 0.20) * (rev ? -1 : 1),
          jx: (Math.random() - 0.5) * 0.07, jy: (Math.random() - 0.5) * 0.07, jz: (Math.random() - 0.5) * 0.07,
        })
        pktSize[i] = (1.1 + Math.random() * 1.7) * 0.75 /* audit: ~25% smaller, desktop + mobile */
        pktEdgeA[i] = edgeObjs[ei].a
        pktEdgeB[i] = edgeObjs[ei].b
        const c = Math.random() < 0.55 ? cGold : Math.random() < 0.7 ? cCream : cSage
        pktCol[i * 3] = c.r; pktCol[i * 3 + 1] = c.g; pktCol[i * 3 + 2] = c.b
      }
    }
    pktGeo.setAttribute("position", new THREE.BufferAttribute(pktPos, 3))
    pktGeo.setAttribute("aSize", new THREE.BufferAttribute(pktSize, 1))
    pktGeo.setAttribute("aT", new THREE.BufferAttribute(pktT, 1))
    pktGeo.setAttribute("aColor", new THREE.BufferAttribute(pktCol, 3))
    pktGeo.setAttribute("aEdgeA", new THREE.BufferAttribute(pktEdgeA, 1))
    pktGeo.setAttribute("aEdgeB", new THREE.BufferAttribute(pktEdgeB, 1))
    const pktUniforms: Record<string, THREE.IUniform> = {
      uPR: { value: renderer.getPixelRatio() }, uBoost: { value: 1 },
      uActiveNode: { value: -1 }, uFogDensity: { value: FOG_DENSITY },
    }
    const pktPoints = new THREE.Points(pktGeo, new THREE.ShaderMaterial({
      uniforms: pktUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize; attribute float aT; attribute vec3 aColor;
        attribute float aEdgeA; attribute float aEdgeB;
        uniform float uPR; uniform float uBoost;
        uniform float uActiveNode; uniform float uFogDensity;
        varying vec3 vC; varying float vA;
        void main(){
          vC = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float depth = -mv.z;
          /* manual FogExp2 for additive points: scale alpha, don't add grey */
          float fogF = exp(-uFogDensity * uFogDensity * depth * depth);
          float act = 0.72; /* non-active edges de-noised */
          if (uActiveNode > -0.5) {
            act = (abs(aEdgeA - uActiveNode) < 0.5 || abs(aEdgeB - uActiveNode) < 0.5) ? 1.15 : 0.30;
          }
          vA = sin(3.14159 * clamp(aT, 0.0, 1.0)) * fogF * act;
          gl_PointSize = aSize * uBoost * uPR * (38.0 / max(depth, 1.0));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vC; varying float vA;
        void main(){
          float d = length(gl_PointCoord - .5);
          float a = smoothstep(.5, .05, d) * vA;
          gl_FragColor = vec4(vC, a * .85);
        }`,
    }))
    pktPoints.frustumCulled = false
    world.add(pktPoints)
    function updatePackets(time: number) {
      for (let i = 0; i < PACKETS; i++) {
        const p = packets[i], edge = edgeObjs[p.edge]
        let t = p.off + time * p.speed
        t = t - Math.floor(t)
        bezier(nodes[edge.a].pos, edge.ctrl, nodes[edge.b].pos, t, _pt)
        pktPos[i * 3] = _pt.x + p.jx
        pktPos[i * 3 + 1] = _pt.y + p.jy
        pktPos[i * 3 + 2] = _pt.z + p.jz
        pktT[i] = t
      }
      pktGeo.attributes.position.needsUpdate = true
      pktGeo.attributes.aT.needsUpdate = true
    }

    /* morphing particle nebula: shell / sphere-surface / wave-sheet layouts */
    const nebGeo = new THREE.BufferGeometry()
    {
      const pNet = new Float32Array(P_COUNT * 3), pSph = new Float32Array(P_COUNT * 3)
      const pWav = new Float32Array(P_COUNT * 3), col = new Float32Array(P_COUNT * 3)
      const siz = new Float32Array(P_COUNT), rnd = new Float32Array(P_COUNT)
      const cGold = new THREE.Color(GOLD), cCream = new THREE.Color(CREAM), cSage = new THREE.Color(SAGE)
      const cols = Math.ceil(Math.sqrt(P_COUNT * 1.7)), rows = Math.ceil(P_COUNT / cols)
      for (let i = 0; i < P_COUNT; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2
        const s = Math.sqrt(1 - u * u), R = 4.9 + Math.pow(Math.random(), 1.6) * 2.9
        pNet[i * 3] = R * s * Math.cos(th)
        pNet[i * 3 + 1] = R * u * 0.70
        pNet[i * 3 + 2] = R * s * Math.sin(th)
        const k = i + 0.5, phi = Math.acos(1 - (2 * k) / P_COUNT)
        const theta = Math.PI * (1 + Math.sqrt(5)) * k + (Math.random() - 0.5) * 0.05
        const R2 = 4.15 + (Math.random() - 0.5) * 0.35
        pSph[i * 3] = R2 * Math.sin(phi) * Math.cos(theta)
        pSph[i * 3 + 1] = R2 * Math.cos(phi) * 0.85
        pSph[i * 3 + 2] = R2 * Math.sin(phi) * Math.sin(theta)
        const gx = i % cols, gz = Math.floor(i / cols)
        const wx = -5.6 + 11.2 * (gx / (cols - 1)) + (Math.random() - 0.5) * 0.09
        const wz = -3.5 + 7.0 * (gz / Math.max(rows - 1, 1)) + (Math.random() - 0.5) * 0.09
        pWav[i * 3] = wx; pWav[i * 3 + 1] = waveY(wx, wz); pWav[i * 3 + 2] = wz
        const c = Math.random() < 0.4 ? cCream : Math.random() < 0.62 ? cGold : cSage
        const dim = 0.45 + Math.random() * 0.55
        col[i * 3] = c.r * dim; col[i * 3 + 1] = c.g * dim; col[i * 3 + 2] = c.b * dim
        siz[i] = 0.7 + Math.random() * 1.5
        rnd[i] = Math.random()
      }
      nebGeo.setAttribute("position", new THREE.BufferAttribute(pNet, 3))
      nebGeo.setAttribute("aSphere", new THREE.BufferAttribute(pSph, 3))
      nebGeo.setAttribute("aWave", new THREE.BufferAttribute(pWav, 3))
      nebGeo.setAttribute("aColor", new THREE.BufferAttribute(col, 3))
      nebGeo.setAttribute("aSize", new THREE.BufferAttribute(siz, 1))
      nebGeo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1))
    }
    const nebUniforms: Record<string, THREE.IUniform> = {
      uWeights: { value: new THREE.Vector3(1, 0, 0) },
      uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() },
      uMouse: { value: new THREE.Vector2(99, 99) },
    }
    const nebula = new THREE.Points(nebGeo, new THREE.ShaderMaterial({
      uniforms: nebUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aSphere; attribute vec3 aWave;
        attribute vec3 aColor; attribute float aSize; attribute float aRand;
        uniform vec3 uWeights; uniform float uTime; uniform float uPR; uniform vec2 uMouse;
        varying vec3 vC; varying float vA;
        void main(){
          vec3 pos = position*uWeights.x + aSphere*uWeights.y + aWave*uWeights.z;
          pos.y += sin(uTime*1.35 + pos.x*1.05 + pos.z*.8) * .20 * uWeights.z;
          pos += normalize(pos + vec3(.001)) * sin(uTime*.7 + aRand*40.0) * .05 * (uWeights.x + uWeights.y);
          vC = aColor;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vec2 d = mv.xy - uMouse;
          float dist = length(d);
          if(dist > .001) mv.xy += (d/dist) * smoothstep(2.3, 0.0, dist) * .38;
          vA = .10 + .90 * smoothstep(19.0, 8.5, -mv.z);
          gl_PointSize = aSize * uPR * (25.0 / max(-mv.z, 1.0));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vC; varying float vA;
        void main(){
          float d = length(gl_PointCoord - .5);
          float a = smoothstep(.5, .06, d) * vA;
          gl_FragColor = vec4(vC, a * .60);
        }`,
    }))
    nebula.frustumCulled = false
    world.add(nebula)

    /* morph state: weights tweened over 1750ms easeInOutCubic */
    const weights: Record<Mode, number> = { network: 1, sphere: 0, wave: 0 }
    let tween: { from: Record<Mode, number>; to: Record<Mode, number>; start: number; dur: number } | null = null
    let currentMode: Mode = "network"
    let dirty = true
    const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    function setMode(next: Mode) {
      if (next === currentMode && !tween) return
      currentMode = next
      const to: Record<Mode, number> = { network: 0, sphere: 0, wave: 0 }
      to[next] = 1
      if (reduced) { Object.assign(weights, to); dirty = true; return }
      tween = { from: { ...weights }, to, start: performance.now(), dur: 1750 }
    }

    /* interaction: orbit with inertia, parallax, raycast hover + click-to-open */
    let yaw = -0.35, pitch = 0.14, velYaw = 0, velPitch = 0
    let dragging = false, dragMoved = 0, lastPX = 0, lastPY = 0
    let hovered = -1, selected = -1, parX = 0, parY = 0, parTX = 0, parTY = 0
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    function pick(clientX: number, clientY: number) {
      const r = mountEl.getBoundingClientRect()
      ndc.x = ((clientX - r.left) / r.width) * 2 - 1
      ndc.y = -((clientY - r.top) / r.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects(hitMeshes, false)
      return hits.length ? (hits[0].object.userData.nodeIndex as number) : -1
    }
    function showTip(i: number, clientX: number, clientY: number, tapAgain = false) {
      const tip = tipRef.current
      if (!tip) return
      const r = mountEl.getBoundingClientRect()
      const b = tip.querySelector("b"); if (b) b.textContent = NODES[i].name
      const span = tip.querySelector("span"); if (span) span.textContent = NODES[i].desc
      const em = tip.querySelector("em"); if (em) em.textContent = tapAgain ? "Tap again to open ↓" : "Click to open ↓"
      tip.style.left = `${Math.max(96, Math.min(r.width - 96, clientX - r.left))}px`
      tip.style.top = `${clientY - r.top}px`
      tip.classList.add("show")
    }
    function hideTip() { tipRef.current?.classList.remove("show") }
    function activate(i: number) {
      const target = document.getElementById(NODES[i].target)
      if (!target) return
      let el: HTMLElement | null = target
      while (el) {
        if (el.tagName === "DETAILS") (el as HTMLDetailsElement).open = true
        el = el.parentElement
      }
      target.querySelector("details")?.setAttribute("open", "")
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    }
    const onDown = (e: PointerEvent) => {
      dragging = true; dragMoved = 0; lastPX = e.clientX; lastPY = e.clientY
      velYaw = 0; velPitch = 0
      try { canvas.setPointerCapture(e.pointerId) } catch { /* noop */ }
    }
    const onMove = (e: PointerEvent) => {
      const r = mountEl.getBoundingClientRect()
      parTX = ((e.clientX - r.left) / r.width) * 2 - 1
      parTY = ((e.clientY - r.top) / r.height) * 2 - 1
      ;(nebUniforms.uMouse.value as THREE.Vector2).set(parTX * 4.6, -parTY * 2.9)
      if (dragging) {
        const dx = e.clientX - lastPX, dy = e.clientY - lastPY
        lastPX = e.clientX; lastPY = e.clientY
        dragMoved += Math.abs(dx) + Math.abs(dy)
        if (dragMoved > 24) setHintFaded(true)
        yaw += dx * 0.0052
        pitch = Math.max(-0.68, Math.min(0.68, pitch + dy * 0.0038))
        velYaw = dx * 0.0052 * 60
        velPitch = dy * 0.0038 * 60
        hideTip(); dirty = true
      } else if (fine) {
        hovered = pick(e.clientX, e.clientY)
        canvas.classList.toggle("node-hover", hovered >= 0)
        if (hovered >= 0) showTip(hovered, e.clientX, e.clientY); else hideTip()
        dirty = true
      }
    }
    const onUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      if (dragMoved < 7) {
        const i = pick(e.clientX, e.clientY)
        if (fine) {
          /* desktop: hover already highlighted it, click opens */
          if (i >= 0) { hideTip(); activate(i) }
        } else if (i >= 0 && i === selected) {
          /* touch: second tap on the highlighted node opens it */
          selected = -1; hideTip(); activate(i)
        } else if (i >= 0) {
          /* touch: first tap highlights node + its edges, shows tooltip */
          selected = i; showTip(i, e.clientX, e.clientY, true)
        } else {
          selected = -1; hideTip()
        }
        velYaw = 0; velPitch = 0
      }
      dirty = true
    }
    const onCancel = () => { dragging = false }
    const onLeave = () => {
      hovered = -1; hideTip(); canvas.classList.remove("node-hover")
      ;(nebUniforms.uMouse.value as THREE.Vector2).set(99, 99)
      parTX = 0; parTY = 0; dirty = true
    }
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onCancel)
    canvas.addEventListener("pointerleave", onLeave)

    /* sizing / visibility */
    let visible = false
    function size() {
      const w = mountEl.clientWidth, h = mountEl.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.position.z = camera.aspect >= 1.45 ? 10.6 : camera.aspect >= 1.0 ? 12.2 : 15.6
      camera.updateProjectionMatrix()
      dirty = true
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(mountEl)
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting
      // Restart the loop when scrolled back into view (it parks off-screen).
      if (visible && !raf) { lastTs = performance.now(); raf = requestAnimationFrame(frame) }
    }, { threshold: 0.02 })
    io.observe(mountEl)

    /* main loop */
    let elapsed = 0, lastTs = performance.now(), firstFrame = true, raf = 0
    const _v = new THREE.Vector3()
    function frame(now: number) {
      // Park the loop entirely while off-screen instead of spinning rAF.
      if (!visible) { raf = 0; return }
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - lastTs) / 1000, 0.05)
      lastTs = now
      if (document.hidden) return
      if (modeRef.current !== currentMode) setMode(modeRef.current)
      if (reduced && !dirty && !firstFrame) return
      dirty = false
      if (!reduced) elapsed += dt
      const t = elapsed

      if (tween) {
        const k = Math.min((now - tween.start) / tween.dur, 1), e = easeInOut(k)
        ;(["network", "sphere", "wave"] as Mode[]).forEach((m) => {
          weights[m] = tween!.from[m] + (tween!.to[m] - tween!.from[m]) * e
        })
        if (k >= 1) tween = null
      }
      ;(nebUniforms.uWeights.value as THREE.Vector3).set(weights.network, weights.sphere, weights.wave)
      nebUniforms.uTime.value = t

      if (!reduced) {
        if (!dragging) {
          yaw += (0.055 + velYaw) * dt
          pitch = Math.max(-0.68, Math.min(0.68, pitch + velPitch * dt))
          const decay = Math.exp(-2.4 * dt)
          velYaw *= decay; velPitch *= decay
        }
        parX += (parTX - parX) * 0.045
        parY += (parTY - parY) * 0.045
      }

      const rect = mountEl.getBoundingClientRect()
      const prog = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)))
      const scrubRot = reduced ? 0 : (prog - 0.5) * 1.15
      const baseScale = camera.aspect < 1 ? 1.02 : 1
      const s = baseScale * (reduced ? 1 : 0.94 + 0.10 * Math.sin(prog * Math.PI))
      world.scale.set(s * (camera.aspect < 1 ? 0.84 : 1), s * (camera.aspect < 1 ? 1.14 : 1), s)
      world.rotation.y = yaw + scrubRot
      world.rotation.x = pitch + parY * 0.05
      world.rotation.z = parX * 0.018

      const pulse = reduced ? 0.4 : 0.5 + 0.5 * Math.sin(t * 2.1 + prog * 6.0)
      const active = hovered >= 0 ? hovered : selected
      nodes.forEach((n, i) => {
        n.pos.set(
          n.posNet.x * weights.network + n.posSphere.x * weights.sphere + n.posWave.x * weights.wave,
          n.posNet.y * weights.network + n.posSphere.y * weights.sphere + n.posWave.y * weights.wave,
          n.posNet.z * weights.network + n.posSphere.z * weights.sphere + n.posWave.z * weights.wave)
        if (!reduced) {
          n.pos.y += Math.sin(t * 1.1 + n.phase) * 0.085 * (1 - weights.wave)
          n.pos.y += Math.sin(t * 1.35 + n.pos.x * 1.05 + n.pos.z * 0.8) * 0.20 * weights.wave
        }
        n.group.position.copy(n.pos)
        const target = active === i ? (i === 0 ? 1.16 : 1.34) : 1
        n.scaleCur += (target - n.scaleCur) * 0.14
        n.group.scale.setScalar(n.scaleCur)
        n.hoverCur += ((active === i ? 1 : 0) - n.hoverCur) * 0.14
        n.uniforms.uTime.value = t
        n.uniforms.uHover.value = n.hoverCur
        n.uniforms.uPulse.value = i === 0 ? pulse : pulse * 0.35
        ;(n.wire.material as THREE.MeshBasicMaterial).opacity = n.wireBase + n.hoverCur * 0.30
        if (!reduced) {
          n.mesh.rotation.y += dt * n.spin
          n.mesh.rotation.x += dt * n.spin * 0.37
          n.wire.rotation.y -= dt * n.spin * 0.55
          n.wire.rotation.z += dt * n.spin * 0.22
          if (n.ring) { n.ring.rotation.z += dt * 0.35; n.ring.rotation.x += dt * 0.18 }
        }
        const gs = (i === 0 ? 3.4 : 1.7) * (1 + n.hoverCur * 0.45) *
          (i === 0 && !reduced ? 1 + pulse * 0.10 : 1)
        n.glow.scale.set(gs, gs, 1)
        ;(n.glow.material as THREE.SpriteMaterial).opacity = (i === 0 ? 0.50 : 0.32) + n.hoverCur * 0.30
      })
      coreRings.position.copy(nodes[0].pos)
      if (!reduced) coreRings.children.forEach((ring) => {
        ring.rotation.z += dt * (ring.userData.speed as number)
        ring.rotation.x += dt * (ring.userData.speed as number) * 0.6
      })
      orbitRings.forEach((ring) => {
        ;(ring.material as THREE.MeshBasicMaterial).opacity = 0.11 * (1 - weights.wave)
        if (!reduced) ring.rotation.z += dt * 0.02
      })

      updateEdges()
      edgeObjs.forEach((edge) => {
        let target = edge.base
        if (active >= 0) target = edge.a === active || edge.b === active ? 0.95 : 0.04
        edge.mat.opacity += (target - edge.mat.opacity) * 0.12
      })
      updatePackets(t)
      pktUniforms.uBoost.value = active >= 0 ? 1.25 : 1
      pktUniforms.uActiveNode.value = active

      renderer.render(scene, camera)
      firstFrame = false

      /* HTML labels projected from 3D, below each node, distance-faded */
      const w = mountEl.clientWidth, h = mountEl.clientHeight
      nodes.forEach((n, i) => {
        const label = labelRefs.current[i]
        if (!label) return
        n.group.getWorldPosition(_v)
        const dist = _v.distanceTo(camera.position)
        _v.project(camera)
        if (_v.z > 1 || _v.x < -1.05 || _v.x > 1.05 || _v.y < -1.05 || _v.y > 1.05) {
          label.style.opacity = "0"; return
        }
        /* safe-zone clamp: label centre kept 16px + half label width inside
           the card so long names never clip the edge on narrow viewports */
        const half = label.offsetWidth / 2
        const rawX = (_v.x * 0.5 + 0.5) * w
        const x = half * 2 >= w - 32 ? w / 2 : Math.max(16 + half, Math.min(w - 16 - half, rawX))
        const y = (-_v.y * 0.5 + 0.5) * h + (i === 0 ? 62 : 34) * n.scaleCur
        /* depth fade: back labels ~0.28, front labels 1 (smooth by distance) */
        const depthT = Math.max(0, Math.min(1, (15 - dist) / 8.5))
        const fade = 0.28 + 0.72 * depthT
        label.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`
        label.style.opacity = (active === i ? 1 : fade).toFixed(2)
        label.classList.toggle("hot", active === i)
      })
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onCancel)
      canvas.removeEventListener("pointerleave", onLeave)
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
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
    <div ref={mountRef} className="system3d" role="group" aria-label="The System: interactive 3D map of Khushal's work">
      <div className="system3d-vignette" aria-hidden="true" />
      <div className="system3d-hud system3d-stats" aria-hidden="true">
        <b>9</b> nodes · <b>12</b> edges<br /><b>{pCount.toLocaleString("en-US")}</b> particles
      </div>
      <div className="system3d-hud system3d-modename" aria-hidden="true">
        mode<br /><b>{MODE_NAMES[mode]}</b>
      </div>
      {/* hint lives in the bottom bar with the mode pill (below) */}
      {NODES.map((node, i) => (
        <div
          key={node.name}
          ref={(el) => { labelRefs.current[i] = el }}
          className={`system3d-label${i === 0 ? " core" : ""}${node.minor ? " minor" : ""}`}
          aria-hidden="true"
        >
          {node.name}
        </div>
      ))}
      <div ref={tipRef} className="system3d-tip" aria-hidden="true">
        <b /><span /><em>Click to open ↓</em>
      </div>
      <div className="system3d-bottombar">
        <div className={`system3d-hud system3d-hint${hintFaded ? " faded" : ""}`} aria-hidden="true">
          drag to orbit · tap a node
        </div>
        <div className="system3d-modes" role="group" aria-label="Layout mode">
          {(["network", "sphere", "wave"] as Mode[]).map((m) => (
            <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setModeBoth(m)} aria-pressed={mode === m}>
              {MODE_NAMES[m]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
