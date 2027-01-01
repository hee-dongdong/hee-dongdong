import { BufferGeometry, CubicBezierCurve3, Float32BufferAttribute, Vector3 } from "three"

type Triple = [number, number, number]
type Arbor = {
  base: Triple
  bend: Triple
  end: Triple
  tint: number
  count: number
}

// Control points in the local 3D frame. Each bundle bends independently and
// spreads out in depth, so turning the sculpture reveals different branches.
const arbors: Arbor[] = [
  { base: [-.38, .06, .13], bend: [-.17, .51, .39], end: [-.53, .75, .13], tint: .95, count: 16 },
  { base: [.20, .27, -.22], bend: [-.13, .47, -.38], end: [.10, .95, -.18], tint: .28, count: 14 },
  { base: [.44, .23, .08], bend: [.19, .47, .32], end: [.79, .57, .14], tint: .19, count: 13 },
  { base: [.20, -.29, -.20], bend: [.42, .10, -.46], end: [.96, .05, -.26], tint: .03, count: 18 },
  { base: [.25, -.04, .15], bend: [.30, -.53, .37], end: [.58, -.73, .14], tint: .42, count: 12 },
  { base: [-.02, -.26, .31], bend: [-.16, -.42, .43], end: [-.25, -.97, .20], tint: .24, count: 15 },
  { base: [-.26, .02, -.29], bend: [-.31, -.50, -.36], end: [-.77, -.47, -.16], tint: .57, count: 13 },
  { base: [-.15, -.26, .08], bend: [-.50, .13, .24], end: [-.98, .12, .04], tint: .87, count: 13 },
  { base: [-.04, .27, -.25], bend: [-.28, .19, -.46], end: [-.14, .57, -.76], tint: .57, count: 10 },
  { base: [.03, -.23, -.25], bend: [-.16, -.13, -.47], end: [-.42, -.53, -.85], tint: .48, count: 9 },
  { base: [.22, .04, .26], bend: [.14, .26, .49], end: [.35, .51, .90], tint: .62, count: 12 },
  { base: [.17, -.24, .24], bend: [.49, -.21, .58], end: [.58, -.27, .62], tint: .16, count: 10 },
]

// A local seed keeps the same silhouette across renders, themes and devices.
function randomStream(state: number) {
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function growNeurites() {
  const random = randomStream(71031)
  const filamentRandom = randomStream(81241)
  const signed = () => random() * 2 - 1
  const jitter = (size: number) => new Vector3(signed(), signed(), signed()).multiplyScalar(size)
  const fibers: number[] = [], tips: number[] = []
  const tangents: number[] = [], triangles: number[] = []
  const strokes: number[] = [], beads: number[] = []
  const envelope: { radius: number; height: number }[] = []
  let longestPath = 0

  // Bend the outer twigs gently back into a loose, oval crown.
  function shape(point: Vector3) {
    const r = point.length()
    if (r > .66) point.multiplyScalar((.66 + .48 * (1 - Math.exp(- (r - .66) / .48))) / r)
    const theta = .94 * Math.exp(-r * 4.3)
    const x = point.x * Math.cos(theta) - point.y * Math.sin(theta)
    const y = point.y * Math.cos(theta) + point.x * Math.sin(theta)
    const z = point.z
    point.x = x + .011 * Math.sin(15 * y + z * 4) + .012 * Math.sin(12 * x + 7 * z)
    point.y = y + .012 * Math.sin(13 * x - 7 * z) - .012 * Math.sin(16 * y + 9 * x)
    point.x *= 1.19
    // Spread overlapping branches in depth, tapering the effect at the rim.
    // The slight slant keeps the two sides distinct as they turn edge-on.
    const radiusSq = point.x * point.x + z * z
    point.z = z * (1.48 - .28 * radiusSq) - .08 * point.x
  }

  function bead(p: Vector3, distance: number, tone: number, diameter: number, alpha: number) {
    tips.push(p.x, p.y, p.z)
    beads.push(distance, tone, diameter, alpha)
    envelope.push({ radius: Math.hypot(p.x, p.z), height: Math.abs(p.y) })
    longestPath = Math.max(distance, longestPath)
  }

  // Each pair of vertices forms a cross-section of one stroke. The shader
  // uses the signed width to separate the two sides in screen space.
  function trace(curve: CubicBezierCurve3, steps: number, start: number,
    tone: number, width: number, opacity: number, tip: number) {
    const points = curve.getPoints(steps)
    const path = [start]
    for (let i = 1; i <= steps; i++) {
      path[i] = path[i - 1] + points[i].distanceTo(points[i - 1])
    }
    points.forEach(shape)
    const axis = new Vector3()
    for (let i = 0; i <= steps; i++) {
      const p = points[i]
      axis.subVectors(points[Math.min(steps, i + 1)], points[Math.max(0, i - 1)]).normalize()
      const index = fibers.length / 3
      for (const side of [-1, 1]) {
        fibers.push(p.x, p.y, p.z)
        tangents.push(axis.x, axis.y, axis.z)
        strokes.push(path[i], tone, side * width * (1 - .38 * i / steps), opacity)
      }
      if (i > 0) triangles.push(index - 2, index - 1, index, index, index - 1, index + 1)
    }
    if (tip > 0) bead(points[steps], path[steps], tone + signed() * .14, tip, .65 + .35 * random())
    else bead(points[steps], path[steps], tone, 1.4 + filamentRandom() * 2.4, .62 + .28 * filamentRandom())

    // Start a child at the parent’s accumulated distance so pulses reach
    // a junction and continue down all of its branches at the same time.
    return (t: number) => {
      const u = t * steps
      const i = Math.min(steps - 1, Math.floor(u))
      return path[i] + (u - i) * (path[i + 1] - path[i])
    }
  }

  function fork(parent: CubicBezierCurve3, t: number, distance: number, tone: number,
    length: number, branching: boolean) {
    const a = parent.getPoint(t)
    const direction = parent.getTangent(t)
    const n = direction.clone().add(jitter(branching ? .95 : 1.12)).normalize()
    const end = a.clone().addScaledVector(n, length)
    const outgoing = direction.clone().add(jitter(.38)).normalize()
    const b = a.clone().addScaledVector(outgoing, length * .41)
    const c = end.clone().addScaledVector(n, -length * .31).add(jitter(.22 * length))
    const sprout = new CubicBezierCurve3(a, b, c, end)
    const diameter = 1.26 + Math.pow(random(), 1.4) * 3.45
    const offset = trace(sprout, branching ? 11 : 6, distance, tone,
      branching ? .87 : .63, .40 + random() * .48, diameter)
    if (branching) {
      const count = 1 + Math.floor(3 * random())
      for (let j = 0; j < count; j++) {
        const u = .23 + random() * .65
        fork(sprout, u, offset(u), tone + .10 * signed(), length * (.23 + .45 * random()), false)
      }
    }
  }

  for (const arbor of arbors) {
    for (let i = 0; i < arbor.count; i++) {
      const span = .54 + .62 * random()
      const base = new Vector3(...arbor.base).add(jitter(.12))
      const bend = new Vector3(...arbor.bend).add(jitter(.21)).multiplyScalar(span)
      const end = new Vector3(...arbor.end).add(jitter(.31)).multiplyScalar(span)
      end.z += .30 * signed()
      const root = new Vector3(-base.y, base.x, base.z).multiplyScalar(.057 * Math.sin(2.4 * i))
      const stem = new CubicBezierCurve3(root, base, bend, end)
      const tone = arbor.tint + signed() * .16
      const offset = trace(stem, 32, 0, tone, .91, .38 + random() * .35, 2.3 + random() * 2)
      for (let k = 0; k < 2; k++) {
        const rand = filamentRandom
        const u = .045 + .36 * rand()
        const a = stem.getPoint(u)
        const follow = a.clone().addScaledVector(stem.getTangent(u), .09 + rand() * .21)
        const c = bend.clone().add(new Vector3(rand() - .5, rand() - .5, rand() - .5).multiplyScalar(.40))
        const tail = end.clone().multiplyScalar(.35 + rand() * .62)
        tail.add(new Vector3(rand() - .5, rand() - .5, rand() - .5).multiplyScalar(.38))
        trace(new CubicBezierCurve3(a, follow, c, tail), 22, offset(u), tone, .57, .55, 0)
      }
      const count = 5 + Math.floor(random() * 4)
      for (let j = 0; j < count; j++) {
        const t = .24 + .74 * (j + random()) / count
        const length = .06 + .26 * Math.pow(random(), 1.8)
        fork(stem, t, offset(t), tone + signed() * .16, length, true)
      }
    }
  }

  const lines = new BufferGeometry()
  lines.setAttribute("position", new Float32BufferAttribute(fibers, 3))
  lines.setAttribute("axis", new Float32BufferAttribute(tangents, 3))
  lines.setAttribute("style", new Float32BufferAttribute(strokes, 4))
  lines.setIndex(triangles)
  const points = new BufferGeometry()
  points.setAttribute("position", new Float32BufferAttribute(tips, 3))
  points.setAttribute("style", new Float32BufferAttribute(beads, 4))
  return { lines, points, envelope, longestPath }
}
