/*
 * The roadside sign. A gas station price sign that lists tacos, on a stretch of
 * road that runs from before dawn to closing time. Everything is drawn in code:
 * no brand of gas station appears anywhere, on purpose.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector2, Vector3, Group, Mesh, InstancedMesh, Object3D,
  BoxGeometry, SphereGeometry, CylinderGeometry, PlaneGeometry, ExtrudeGeometry, CircleGeometry, BufferGeometry, Float32BufferAttribute,
  ShaderMaterial, MeshStandardMaterial, MeshBasicMaterial, LineBasicMaterial, SpriteMaterial, Sprite, Line,
  HemisphereLight, DirectionalLight, PointLight, CanvasTexture, Shape, Path,
  SRGBColorSpace, ACESFilmicToneMapping, AdditiveBlending, DoubleSide, BackSide, PCFShadowMap, Fog, MathUtils,
} from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'

const { lerp, clamp, smoothstep } = MathUtils
const C = { blue: '#1B3A8C', blueD: '#0f2360', yellow: '#F6B81A', red: '#C8281B', cream: '#FFF3D6', ink: '#14110d' }

/* hour, zenith, middle, horizon, sun colour, night (0 to 1) */
const SKY = [
  [5.0, '#060a26', '#1c2058', '#d2563a', '#ff8a5a', 1],
  [6.6, '#1a3580', '#b8628a', '#ffae5c', '#ffb070', 0.45],
  [8.5, '#14509e', '#4c93d2', '#ffe2b0', '#ffe3b8', 0],
  [12.0, '#0a3f91', '#1f6fc0', '#9fd0ea', '#fff4de', 0],
  [15.5, '#0e4796', '#2f79bd', '#f2d59c', '#ffe9bf', 0],
  [18.6, '#28286a', '#b2476a', '#ff9546', '#ff9a55', 0.35],
  [20.75, '#080b2c', '#2b1f5c', '#a53c56', '#ff7a5a', 1],
]
const skyCols = SKY.map((k) => [k[0], new Color(k[1]), new Color(k[2]), new Color(k[3]), new Color(k[4]), k[5]])
function skyAt(h, out) {
  let i = 0
  while (i < skyCols.length - 2 && h > skyCols[i + 1][0]) i++
  const a = skyCols[i], b = skyCols[i + 1]
  const t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1)
  out.top.lerpColors(a[1], b[1], t)
  out.mid.lerpColors(a[2], b[2], t)
  out.hor.lerpColors(a[3], b[3], t)
  out.sun.lerpColors(a[4], b[4], t)
  out.night = lerp(a[5], b[5], t)
}

const canvas2d = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const texture = (c, aniso = 8) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return t }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r) }

function glowTexture() {
  const c = canvas2d(128, 128), g = c.getContext('2d')
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.42)')
  r.addColorStop(0.6, 'rgba(255,255,255,.09)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return texture(c)
}

/* ── LED digits, with the unlit segments showing behind ─────────────────────── */
function led(g, text, xRight, yBase, size, on, k = 1) {
  g.font = `${size}px DSEG7`
  g.textAlign = 'right'
  g.globalAlpha = 0.13
  g.fillStyle = on
  g.fillText(text.replace(/[0-9 !]/g, '8'), xRight, yBase)
  g.globalAlpha = k
  g.shadowColor = on; g.shadowBlur = size * 0.22 * k
  g.fillText(text, xRight, yBase)
  g.shadowBlur = 0; g.globalAlpha = 1
}

/* ── The price sign's face ──────────────────────────────────────────────────── */
const SW = 1240, SH = 1800
function drawSign(g, rows, lit) {
  g.clearRect(0, 0, SW, SH)
  g.fillStyle = C.red; rr(g, 0, 0, SW, SH, 90); g.fill()
  g.fillStyle = C.cream; rr(g, 22, 22, SW - 44, SH - 44, 72); g.fill()
  /* head */
  g.save(); rr(g, 42, 42, SW - 84, 560, 56); g.clip()
  const hd = g.createLinearGradient(0, 42, 0, 602)
  hd.addColorStop(0, '#2449ae'); hd.addColorStop(1, C.blue)
  g.fillStyle = hd; g.fillRect(42, 42, SW - 84, 560)
  g.restore()
  g.textAlign = 'center'
  g.fillStyle = C.yellow
  let fs = 250; g.font = `${fs}px Bowlby`
  while (g.measureText('Salinas').width > SW - 190) { fs -= 4; g.font = `${fs}px Bowlby` }
  g.save(); g.translate(SW / 2, 322)
  g.fillStyle = C.blueD; g.fillText('Salinas', 9, 11)
  g.fillStyle = C.yellow; g.fillText('Salinas', 0, 0); g.restore()
  g.save(); g.translate(SW / 2, 500); g.rotate(-0.045)
  g.font = '232px Yellowtail'; g.fillStyle = '#fff'; g.fillText('Taqueria', 0, 0); g.restore()
  /* rows */
  const top = 640, gap = 20, rh = (SH - 62 - top - gap * 3) / 4
  rows.forEach((r, i) => {
    const y = top + i * (rh + gap), k = lit[i]
    g.fillStyle = k > 0.5 ? '#fff9ea' : '#d9cfb8'
    rr(g, 48, y, SW - 96, rh, 34); g.fill()
    const lw = 520
    g.fillStyle = '#120d0b'; rr(g, SW - 48 - lw - 18, y + 20, lw, rh - 40, 22); g.fill()
    if (r.price) led(g, r.price, SW - 92, y + rh / 2 + 66, 134, i % 2 ? '#ffb21f' : '#ff3b22', k)
    /* name, one or two lines */
    const max = SW - 96 - lw - 70
    g.textAlign = 'left'; g.fillStyle = C.blue
    const lines = r.name.split('\n')
    let s = lines.length > 1 ? 82 : 96
    g.font = `${s}px Bowlby`
    while (Math.max(...lines.map((l) => g.measureText(l).width)) > max) { s -= 2; g.font = `${s}px Bowlby` }
    const lh = s * 1.0
    const y0 = y + rh / 2 + s * 0.36 - ((lines.length - 1) * lh) / 2 - (r.note ? 20 : 0)
    lines.forEach((l, j) => g.fillText(l, 84, y0 + j * lh))
    if (r.note) { g.font = '600 38px "Work Sans"'; g.fillStyle = C.red; g.fillText(r.note, 86, y0 + (lines.length - 1) * lh + 52) }
  })
}

/* ── Ground: wet asphalt with a real reflection ─────────────────────────────── */
const groundShader = {
  name: 'Asphalt',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uBase: { value: new Color('#17181d') }, uSky: { value: new Color() }, uFog: { value: new Color() },
    uNight: { value: 1 }, uSign: { value: new Vector3() },
  },
  vertexShader: `
    uniform mat4 textureMatrix; varying vec4 vUv4; varying vec3 vW;
    void main(){ vUv4 = textureMatrix * vec4(position,1.); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec3 uBase,uSky,uFog,uSign; uniform float uNight; varying vec4 vUv4; varying vec3 vW;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.; a*=.5; } return s; }
    void main(){
      vec2 uv = vUv4.xy/vUv4.w;
      float d = length(vW - cameraPosition);
      float puddle = smoothstep(.5,.62,fbm(vW.xz*vec2(.16,.34)+3.));
      float grain = n(vW.xz*38.)*.5+n(vW.xz*90.)*.5;
      float rough = mix(1.,.16,puddle);
      vec2 wob = (vec2(n(vW.xz*vec2(3.,7.)),n(vW.xz*vec2(4.,6.)+20.))-.5)*.014*rough;
      vec3 r = vec3(0.); float w=0.;
      for(int i=-4;i<=4;i++){ float f=float(i); float g=exp(-f*f*.14); r += texture2D(tDiffuse, uv+wob+vec2(0.,f*.0085*rough)).rgb*g; w+=g; }
      r/=w;
      vec3 v = normalize(cameraPosition-vW); float fres = pow(1.-max(v.y,0.),3.);
      vec3 base = mix(uBase, uBase*1.5, grain*.55);
      base = mix(base*1.9 + uSky*.06, base, uNight);
      /* painted bays and the road's edge line */
      float bay = step(abs(fract((vW.x+1.1)/3.1)-.5), .021) * step(-3.2,vW.z)*step(vW.z,2.6);
      float edge = step(abs(vW.z-7.6),.07) + step(abs(vW.z-7.95),.07);
      float worn = smoothstep(.28,.5,n(vW.xz*9.));
      base = mix(base, mix(vec3(.62,.6,.55),vec3(.2,.2,.22),uNight), bay*worn*.75);
      base = mix(base, mix(vec3(.82,.6,.12),vec3(.28,.19,.05),uNight), min(edge,1.)*worn*.85);
      float k = mix(.2,.72,puddle)*mix(.5,1.,fres)*mix(.34,1.,uNight);
      vec3 col = mix(base, r, clamp(k,0.,.86));
      /* light thrown by the sign */
      float ds = length(vW.xz-uSign.xz-vec2(0.,1.5)); col += vec3(1.,.42,.2)*uNight*.17/(1.+ds*ds*.22);
      float f = smoothstep(14.,72.,d);
      gl_FragColor = vec4(mix(col,uFog,f),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}

/* ── A taco, folded the way a tortilla folds ───────────────────────────────── */
function tortillaGeometry(R = 1, bend = 0.26, lean = 0.2) {
  const nu = 56, nv = 40, pos = [], idx = []
  for (let i = 0; i <= nu; i++) {
    const x = lerp(-R, R, i / nu)
    const half = Math.sqrt(Math.max(R * R - x * x, 0.0004))
    for (let j = 0; j <= nv; j++) {
      const s = lerp(-half, half, j / nv), a = Math.abs(s), sg = Math.sign(s) || 1
      const arc = bend * (Math.PI / 2 - lean)
      let y, z
      if (a < arc) { const t = a / bend; z = Math.sin(t) * bend; y = bend - Math.cos(t) * bend } else {
        const t = arc / bend, e = a - arc
        z = Math.sin(t) * bend + Math.sin(lean) * e; y = bend - Math.cos(t) * bend + Math.cos(lean) * e
      }
      const ruffle = Math.sin(x * 9 + sg) * 0.028 * smoothstep(a, 0.3, 0.9)
      pos.push(x, y + Math.sin(x * 7) * 0.012, sg * (z + ruffle))
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1) }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  return g
}
function makeTaco() {
  const g = new Group()
  const shell = new Mesh(tortillaGeometry(), new MeshStandardMaterial({ color: '#efb64f', roughness: 0.72, side: DoubleSide }))
  shell.castShadow = true; g.add(shell)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const o = new Object3D()
  const fill = (geo, color, count, yLo, yHi, sMin, sMax, spread = 1) => {
    const m = new InstancedMesh(geo, new MeshStandardMaterial({ color, roughness: 0.62 }), count)
    for (let i = 0; i < count; i++) {
      const px = (rnd() * 2 - 1) * 0.86
      const rim = Math.sqrt(1 - px * px)
      const y = lerp(yLo, yHi, rnd()) * rim + 0.1
      o.position.set(px, y, (rnd() * 2 - 1) * (0.2 + y * 0.17) * spread)
      o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6)
      const s = lerp(sMin, sMax, rnd()); o.scale.set(s, s * lerp(0.6, 1.2, rnd()), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix)
    }
    m.castShadow = true; g.add(m)
  }
  fill(new SphereGeometry(1, 8, 6), '#7d2c14', 150, 0.45, 0.93, 0.08, 0.14)
  fill(new SphereGeometry(1, 8, 6), '#a5431d', 70, 0.75, 0.98, 0.06, 0.11)
  fill(new BoxGeometry(1, 1, 1), '#fff7ea', 80, 0.9, 1.1, 0.055, 0.095, 0.9)
  fill(new BoxGeometry(1, 0.25, 1), '#3f9b3a', 120, 0.9, 1.13, 0.06, 0.12)
  fill(new SphereGeometry(1, 8, 6), '#d8321f', 22, 0.95, 1.1, 0.06, 0.09, 0.8)
  return g
}

/* ── A pickup, side profile pulled out to width ─────────────────────────────── */
function makeTruck() {
  const g = new Group()
  const body = new Shape()
  body.moveTo(-2.62, 0.5); body.lineTo(-2.66, 1.06); body.lineTo(-0.72, 1.08); body.lineTo(-0.6, 1.78)
  body.quadraticCurveTo(-0.56, 1.86, -0.44, 1.86); body.lineTo(0.62, 1.86); body.quadraticCurveTo(0.78, 1.86, 0.86, 1.76)
  body.lineTo(1.28, 1.12); body.lineTo(2.42, 1.03); body.quadraticCurveTo(2.64, 1.0, 2.66, 0.84); body.lineTo(2.66, 0.5)
  body.lineTo(2.2, 0.46); body.absarc(1.72, 0.44, 0.47, 0, Math.PI, false); body.lineTo(-1.12, 0.46); body.absarc(-1.62, 0.44, 0.47, 0, Math.PI, false); body.closePath()
  const paint = new MeshStandardMaterial({ color: '#b8261a', roughness: 0.35, metalness: 0.25 })
  const b = new Mesh(new ExtrudeGeometry(body, { depth: 1.7, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 14 }), paint)
  b.position.z = -0.85; b.castShadow = true; g.add(b)
  const stripe = new MeshStandardMaterial({ color: C.cream, roughness: 0.5 })
  const glass = new MeshStandardMaterial({ color: '#10151c', roughness: 0.12, metalness: 0.6 })
  for (const s of [-1, 1]) {
    const st = new Mesh(new BoxGeometry(5.1, 0.17, 0.02), stripe); st.position.set(0, 0.84, s * 0.925); g.add(st)
    const w = new Shape(); w.moveTo(-0.5, 1.2); w.lineTo(-0.44, 1.7); w.lineTo(0.66, 1.7); w.lineTo(1.04, 1.2); w.closePath()
    const wm = new Mesh(new ExtrudeGeometry(w, { depth: 0.02, bevelEnabled: false }), glass); wm.position.z = s * 0.925 - 0.01; g.add(wm)
  }
  const bed = new Mesh(new BoxGeometry(1.74, 0.05, 1.5), new MeshStandardMaterial({ color: '#1a1411' })); bed.position.set(-1.72, 1.1, 0); g.add(bed)
  const tyre = new MeshStandardMaterial({ color: '#121212', roughness: 0.9 }), hub = new MeshStandardMaterial({ color: '#d9d5cb', metalness: 0.7, roughness: 0.3 })
  g.userData.wheels = []
  for (const x of [-1.62, 1.72]) for (const s of [-1, 1]) {
    const t = new Mesh(new CylinderGeometry(0.4, 0.4, 0.26, 28), tyre); t.rotation.x = Math.PI / 2; t.position.set(x, 0.4, s * 0.8); g.add(t)
    const h = new Mesh(new CylinderGeometry(0.21, 0.21, 0.28, 20), hub); h.rotation.x = Math.PI / 2; h.position.copy(t.position); g.add(h)
  }
  const bump = new MeshStandardMaterial({ color: '#cfcac0', metalness: 0.85, roughness: 0.25 })
  for (const x of [-2.74, 2.74]) { const m = new Mesh(new BoxGeometry(0.12, 0.17, 1.84), bump); m.position.set(x, 0.56, 0); g.add(m) }
  const head = new MeshBasicMaterial({ color: '#fff2cf' }), tail = new MeshBasicMaterial({ color: '#ff2a18' })
  for (const s of [-1, 1]) {
    const a = new Mesh(new CircleGeometry(0.12, 20), head); a.position.set(2.74, 0.84, s * 0.62); a.rotation.y = Math.PI / 2; g.add(a)
    const t = new Mesh(new PlaneGeometry(0.2, 0.26), tail); t.position.set(-2.74, 0.88, s * 0.72); t.rotation.y = -Math.PI / 2; g.add(t)
  }
  g.userData.head = head; g.userData.tail = tail
  return g
}

export function createScene(canvas, opts = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap
  const small = Math.min(innerWidth, innerHeight) < 700
  const scene = new Scene(); scene.fog = new Fog('#000', 22, 95)
  const cam = new PerspectiveCamera(38, 1, 0.3, 400)
  const glow = glowTexture()
  const sky = { top: new Color(), mid: new Color(), hor: new Color(), sun: new Color(), night: 1 }

  /* sky */
  const skyMat = new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: sky.top }, mid: { value: sky.mid }, hor: { value: sky.hor }, sunC: { value: sky.sun }, sunD: { value: new Vector3() }, night: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
      uniform vec3 top,mid,hor,sunC,sunD; uniform float night,t; varying vec3 d;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,45.16)))*43758.54); }
      void main(){
        vec3 v = normalize(d); float y = max(v.y,0.);
        vec3 c = mix(hor, mid, smoothstep(0.,.2,y)); c = mix(c, top, smoothstep(.12,.62,y));
        float s = max(dot(v,sunD),0.);
        c += sunC*(pow(s,900.)*1.4*step(0.,sunD.y+.02) + pow(s,26.)*.22 + pow(s,6.)*.05)*(1.-night*.3);
        vec3 g = floor(v*150.); float r = h(g); vec3 f = fract(v*150.)-.5;
        float st = step(.988,r)*smoothstep(.34,.0,length(f))*(.35+.65*h(g+3.))*(.55+.45*sin(t*1.7+r*900.));
        c += vec3(1.,.95,.85)*st*night*smoothstep(.1,.42,y);
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome = new Mesh(new SphereGeometry(180, 48, 24), skyMat); dome.renderOrder = -1; scene.add(dome)

  /* light */
  const hemi = new HemisphereLight('#fff', '#333', 1); scene.add(hemi)
  const sun = new DirectionalLight('#fff', 1); sun.castShadow = true
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -10, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)
  const under = [-6.5, -0.5].map((x) => { const p = new PointLight('#fff1cf', 0, 22, 1.6); p.position.set(x, 4.5, -5.4); scene.add(p); return p })
  const front = new PointLight('#ffc27a', 0, 26, 1.7); front.position.set(3.2, 3.4, 5.2); scene.add(front)

  /* ground */
  const ground = new Reflector(new PlaneGeometry(260, 180), { shader: groundShader, textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 0 })
  ground.rotation.x = -Math.PI / 2; ground.position.z = -20; scene.add(ground)
  const gu = ground.material.uniforms

  /* far line of trees, a water tower, poles and wires */
  const dark = new MeshBasicMaterial({ color: '#0a0c1c' })
  { const o = new Object3D(), trees = new InstancedMesh(new SphereGeometry(1, 10, 8), dark, 90); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 90; i++) { o.position.set(lerp(-95, 95, i / 89) + r() * 2, r() * 0.6, -62 - r() * 10); const k = 1.6 + r() * 2.1; o.scale.set(k * 1.5, k, k); o.updateMatrix(); trees.setMatrixAt(i, o.matrix) }
    scene.add(trees)
    const wt = new Group(), tank = new Mesh(new SphereGeometry(2.5, 24, 16), dark); tank.scale.y = 0.72; tank.position.y = 13; wt.add(tank)
    for (const [x, z] of [[-1.5, 1], [1.5, 1], [0, -1.6], [0, 0]]) { const l = new Mesh(new CylinderGeometry(0.13, 0.13, 12), dark); l.position.set(x, 6, z); wt.add(l) }
    wt.position.set(-33, 0, -60); scene.add(wt)
    const wire = new LineBasicMaterial({ color: '#0a0c1c' }), tops = []
    for (let i = 0; i < 6; i++) { const p = new Group(), z = -8 - i * 11, x = 15.5 + i * 1.7
      const post = new Mesh(new CylinderGeometry(0.1, 0.14, 10.5, 8), dark); post.position.y = 5.2; const arm = new Mesh(new BoxGeometry(2.3, 0.13, 0.13), dark); arm.position.y = 9.8
      p.add(post, arm); p.position.set(x, 0, z); scene.add(p); tops.push(new Vector3(x, 9.9, z)) }
    tops.unshift(new Vector3(13.4, 9.9, 6))
    for (let i = 0; i < tops.length - 1; i++) for (const dx of [-1, 0, 1]) { const pts = []
      for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push(lerp(tops[i].x, tops[i + 1].x, t) + dx, 9.9 - Math.sin(Math.PI * t) * 0.7, lerp(tops[i].z, tops[i + 1].z, t)) }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3)); scene.add(new Line(g, wire)) }
  }

  /* canopy, pumps, shop */
  const station = new Group(); scene.add(station)
  const cream = new MeshStandardMaterial({ color: '#efe3c6', roughness: 0.8 })
  const stripeC = canvas2d(2048, 128), sg = stripeC.getContext('2d')
  const sc = [C.red, C.yellow, '#fff6df'], bw = 2048 / 24
  for (let i = 0; i < 24; i++) { sg.fillStyle = sc[i % 3]; sg.fillRect(i * bw, 0, bw + 1, 128) }
  sg.fillStyle = C.blue; sg.fillRect(0, 0, 2048, 30); sg.fillRect(0, 98, 2048, 30)
  const stripeT = texture(stripeC, 16)
  const fascia = new MeshStandardMaterial({ map: stripeT, emissiveMap: stripeT, emissive: '#fff', emissiveIntensity: 0, roughness: 0.6 })
  const roof = new Mesh(new BoxGeometry(15, 0.95, 7.4), [fascia, fascia, cream, cream, fascia, fascia]); roof.position.set(-3.5, 5.15, -5.4); roof.castShadow = true; station.add(roof)
  const lampMat = new MeshBasicMaterial({ color: '#fff4d8' }), lamps = []
  for (let i = 0; i < 5; i++) for (const z of [-7.2, -3.8]) { const m = new Mesh(new BoxGeometry(1.5, 0.05, 0.62), lampMat.clone()); m.position.set(-9.1 + i * 2.8, 4.65, z); station.add(m); lamps.push(m) }
  for (const x of [-7.6, 0.6]) {
    const p = new Mesh(new BoxGeometry(0.5, 4.7, 0.5), cream); p.position.set(x, 2.35, -5.4); p.castShadow = true; station.add(p)
    const b = new Mesh(new BoxGeometry(0.54, 0.7, 0.54), new MeshStandardMaterial({ color: C.blue, roughness: 0.6 })); b.position.set(x, 0.75, -5.4); station.add(b)
    const isl = new Mesh(new BoxGeometry(3.2, 0.18, 1.15), new MeshStandardMaterial({ color: '#b7ab93', roughness: 0.9 })); isl.position.set(x, 0.09, -5.4); isl.receiveShadow = true; station.add(isl)
    for (const s of [-1, 1]) {
      const pump = new Group()
      const box = new Mesh(new BoxGeometry(0.8, 1.75, 0.56), new MeshStandardMaterial({ color: s > 0 ? C.red : C.blue, roughness: 0.45 })); box.position.y = 1.05; box.castShadow = true
      const top = new Mesh(new BoxGeometry(0.9, 0.3, 0.64), new MeshStandardMaterial({ color: C.yellow, roughness: 0.5, emissive: C.yellow, emissiveIntensity: 0.15 })); top.position.y = 2.05
      const scr = new Mesh(new PlaneGeometry(0.52, 0.3), new MeshBasicMaterial({ color: '#ffb21f' })); scr.position.set(0, 1.5, 0.285)
      pump.add(box, top, scr); pump.position.set(x + s * 1.02, 0.1, -5.4); station.add(pump)
    }
  }
  const winC = canvas2d(1536, 384), wg = winC.getContext('2d')
  const bg = wg.createLinearGradient(0, 0, 0, 384); bg.addColorStop(0, '#fff0c4'); bg.addColorStop(0.55, '#f2b765'); bg.addColorStop(1, '#8a4a20'); wg.fillStyle = bg; wg.fillRect(0, 0, 1536, 384)
  { let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const cols = ['#c8281b', '#1b3a8c', '#f6b81a', '#fff3d6', '#3f7d3a']
    for (let x = 20; x < 1500; x += 15) for (let y = 0; y < 3; y++) { if ((x > 640 && x < 900)) continue; wg.globalAlpha = 0.62; wg.fillStyle = cols[(r() * 5) | 0]; const hh = 26 + r() * 26; wg.fillRect(x, 210 + y * 60 - hh, 12, hh) } wg.globalAlpha = 1
    wg.fillStyle = '#3a2113'; for (let i = 0; i <= 8; i++) wg.fillRect(i * 192 - 5, 0, 10, 384); wg.fillRect(0, 0, 1536, 10); wg.fillRect(0, 300, 1536, 6)
    wg.font = '120px Bowlby'; wg.textAlign = 'center'; wg.lineWidth = 9; wg.strokeStyle = '#ff2a18'; wg.shadowColor = '#ff2a18'; wg.shadowBlur = 26; wg.strokeText('TACOS', 384, 150); wg.shadowBlur = 0; wg.lineWidth = 3; wg.strokeStyle = '#ffd9cf'; wg.strokeText('TACOS', 384, 150) }
  const winT = texture(winC, 16)
  const winMat = new MeshBasicMaterial({ map: winT })
  const shop = new Mesh(new BoxGeometry(23, 4.3, 7), new MeshStandardMaterial({ color: '#d9c9a4', roughness: 0.85 })); shop.position.set(-5, 2.15, -17); station.add(shop)
  const win = new Mesh(new PlaneGeometry(19, 2.9), winMat); win.position.set(-5, 1.6, -13.47); station.add(win)
  const par = new Mesh(new BoxGeometry(23.4, 0.7, 7.4), new MeshStandardMaterial({ color: C.blue, roughness: 0.6 })); par.position.set(-5, 4.3, -17); station.add(par)

  /* the sign */
  const sign = new Group(); scene.add(sign)
  const W = 3.62, H = W * (SH / SW), Y0 = 1.75
  const steel = new MeshStandardMaterial({ color: '#dcd3bd', roughness: 0.45, metalness: 0.3 })
  for (const x of [-1.05, 1.05]) { const p = new Mesh(new BoxGeometry(0.3, 1.78, 0.3), steel); p.position.set(x, 0.89, -0.06); p.castShadow = true; sign.add(p) }
  const plinth = new Mesh(new BoxGeometry(3.7, 0.55, 1.3), new MeshStandardMaterial({ color: '#8e3324', roughness: 0.95 })); plinth.position.y = 0.27; plinth.castShadow = true; sign.add(plinth)
  const rrShape = (w, h, r) => { const s = new Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
  const cab = new Mesh(new ExtrudeGeometry(rrShape(W, H, 0.27), { depth: 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), new MeshStandardMaterial({ color: '#9c1f15', roughness: 0.5 }))
  cab.position.set(0, Y0 + H / 2, -0.31); cab.castShadow = true; sign.add(cab)
  const faceC = canvas2d(SW, SH), fg = faceC.getContext('2d'), faceT = texture(faceC, renderer.capabilities.getMaxAnisotropy())
  const faceM = new MeshBasicMaterial({ map: faceT, transparent: true, toneMapped: false })
  const face = new Mesh(new PlaneGeometry(W, H), faceM); face.position.set(0, Y0 + H / 2, 0.265); sign.add(face)
  /* clock under the cabinet */
  const CW = 2.3, CH = 0.74, clkC = canvas2d(690, 222), cg = clkC.getContext('2d'), clkT = texture(clkC, 16)
  const clkBox = new Mesh(new BoxGeometry(CW + 0.16, CH + 0.16, 0.46), new MeshStandardMaterial({ color: C.blue, roughness: 0.5 })); clkBox.position.set(0, 1.18, -0.02); clkBox.castShadow = true; sign.add(clkBox)
  const clk = new Mesh(new PlaneGeometry(CW, CH), new MeshBasicMaterial({ map: clkT, toneMapped: false })); clk.position.set(0, 1.18, 0.235); sign.add(clk)
  /* arrow with chasing bulbs, sweeping down to the shop */
  const curve = (t) => { const a = lerp(0.42, 2.55, t); return new Vector2(Math.cos(a) * 2.35 - 0.35, Y0 + H - 0.35 + Math.sin(a) * 1.62) }
  const N = 40, L = [], Rr = []
  for (let i = 0; i <= N; i++) { const t = i / N, p = curve(t), q = curve(Math.min(t + 0.01, 1)), o = curve(Math.max(t - 0.01, 0)); const d = q.clone().sub(o).normalize(), w = lerp(0.1, 0.26, t); L.push(new Vector2(p.x - d.y * w, p.y + d.x * w)); Rr.push(new Vector2(p.x + d.y * w, p.y - d.x * w)) }
  const tip = curve(1), td = curve(1).sub(curve(0.97)).normalize(), nn = new Vector2(-td.y, td.x)
  const headPts = [tip.clone().addScaledVector(nn, -0.58), tip.clone().addScaledVector(td, 0.95), tip.clone().addScaledVector(nn, 0.58)]
  const arr = new Shape([...Rr, ...headPts, ...L.reverse()])
  const arrow = new Mesh(new ExtrudeGeometry(arr, { depth: 0.2, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2 }), new MeshStandardMaterial({ color: C.yellow, roughness: 0.45, emissive: C.yellow, emissiveIntensity: 0.1 }))
  arrow.position.z = -0.66; arrow.castShadow = true; sign.add(arrow)
  const NB = 25, bulbs = new InstancedMesh(new SphereGeometry(0.062, 12, 10), new MeshBasicMaterial({ color: '#fff' }), NB), bo = new Object3D(), bpos = []
  for (let i = 0; i < NB; i++) { let p; if (i < 18) p = curve(0.02 + (i / 17) * 0.94); else { const e = [headPts[0], headPts[1], headPts[2]]; const k = i - 18; p = k < 4 ? e[0].clone().lerp(e[1], 0.14 + k * 0.245) : e[2].clone().lerp(e[1], 0.14 + (k - 4) * 0.245); p.lerp(tip.clone().addScaledVector(td, 0.3), 0.2) }
    bo.position.set(p.x, p.y, -0.41); bo.updateMatrix(); bulbs.setMatrixAt(i, bo.matrix); bulbs.setColorAt(i, new Color('#fff')); bpos.push(p) }
  sign.add(bulbs)
  /* the taco on top, turning slowly on its pole */
  const taco = makeTaco(); taco.scale.setScalar(1.02); taco.position.set(0.32, Y0 + H + 0.34, 0.05); sign.add(taco)
  const pole = new Mesh(new CylinderGeometry(0.075, 0.075, 0.6, 12), steel); pole.position.set(0.32, Y0 + H + 0.16, 0.05); sign.add(pole)
  /* glows */
  const mkGlow = (color, x, y, z, s, parent = scene) => { const m = new Sprite(new SpriteMaterial({ map: glow, color, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.position.set(x, y, z); m.scale.setScalar(s); parent.add(m); return m }
  const glows = [
    [mkGlow('#ff6a3c', 0, Y0 + H * 0.36, -0.7, 10.5, sign), 0.4], [mkGlow('#ffb83c', -0.4, Y0 + H + 0.7, -0.8, 6.8, sign), 0.34],
    [mkGlow('#ffdf9e', -3.5, 4.4, -5, 17, scene), 0.26], [mkGlow('#ffb765', -5, 1.7, -13, 19, scene), 0.3],
  ]

  /* the truck */
  const truck = makeTruck(); scene.add(truck)
  const beamL = mkGlow('#fff0c8', 2.95, 0.84, 0, 3.2, truck), tailG = mkGlow('#ff2a18', -2.9, 0.88, 0, 1.9, truck)

  /* ── state ── */
  let rows = [], lit = [0, 0, 0, 0], hour = 5, power = 0, W2 = 1, H2 = 1, dirty = true, scramble = 0, target = null, clockText = ''
  let camP = 0, camS = 0, px = 0, py = 0, sx = 0, sy = 0, truckK = 0, running = false, raf = 0, last = 0, t = 0

  const desktop = { sign: [5.15, 0, 0.6, -0.2], keys: [
    [[0.3, 1.25, 15.2], [0.95, 4.8, 0]], [[1.2, 2.0, 14.2], [1.6, 5.05, 0]], [[-0.7, 2.7, 15.0], [0.9, 5.0, 0]], [[0.5, 1.05, 16.0], [0.95, 4.95, 0]] ] }
  const phone = { sign: [1.15, 0, 1.2, -0.12], keys: [
    [[-0.1, 1.2, 24], [0.5, 6.7, 0]], [[0.5, 2.1, 23], [0.7, 6.6, 0]], [[-0.7, 3.1, 23.6], [0.4, 6.7, 0]], [[0.1, 1.1, 24.6], [0.5, 6.9, 0]] ] }
  let layout = desktop
  const a3 = new Vector3(), b3 = new Vector3(), look = new Vector3(), look2 = new Vector3()

  function setClock(h) {
    const m = Math.round(h * 60 / 5) * 5, H12 = ((Math.floor(m / 60) + 11) % 12) + 1, txt = `${H12 < 10 ? '!' : ''}${H12}:${String(m % 60).padStart(2, '0')}`, pm = m >= 720
    const key = txt + pm + (power > 0.15)
    if (key === clockText) return
    clockText = key
    cg.fillStyle = '#0d0a08'; cg.fillRect(0, 0, 690, 222)
    if (power > 0.15) { led(cg, txt, 540, 168, 126, '#7dff5a', 1); cg.font = '700 58px "Work Sans"'; cg.textAlign = 'left'; cg.fillStyle = '#7dff5a'; cg.fillText(pm ? 'PM' : 'AM', 562, 166) }
    clkT.needsUpdate = true
  }
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(); W2 = Math.max(r.width, 1); H2 = Math.max(r.height, 1)
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W2 < 760 ? 2 : 1.75)); renderer.setSize(W2, H2, false)
    cam.aspect = W2 / H2; layout = cam.aspect < 0.95 ? phone : desktop
    cam.fov = layout === phone ? 40 : cam.aspect < 1.35 ? 45 : 38; cam.updateProjectionMatrix()
    sign.position.set(layout.sign[0], layout.sign[1], layout.sign[2]); sign.rotation.y = layout.sign[3]
    gu.uSign.value.copy(sign.position)
    const pr = renderer.getPixelRatio(); ground.getRenderTarget().setSize(Math.min(1024, W2 * pr * 0.55) | 0, Math.min(1024, H2 * pr * 0.55) | 0)
    if (!running) frame(performance.now(), true)
  }
  const jumble = (p) => p.replace(/[0-9]/g, () => String((Math.random() * 10) | 0))

  function frame(now, once) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now; if (!once) t += dt
    const e = once ? 1 : 1 - Math.exp(-dt * 5)
    camS = lerp(camS, camP, e); sx = lerp(sx, px, e * 0.6); sy = lerp(sy, py, e * 0.6)
    skyAt(hour, sky); const nt = sky.night
    skyMat.uniforms.night.value = nt; skyMat.uniforms.t.value = t
    /* the sun crosses behind the station, left to right */
    const day = clamp((hour - 5.6) / 13.6, -0.1, 1.1), ang = day * Math.PI
    skyMat.uniforms.sunD.value.set(-Math.cos(ang) * 0.85, Math.sin(ang) * 0.62 - 0.02, -0.75).normalize()
    /* the light that models things comes from the viewer's side, so faces stay readable */
    sun.position.set(-Math.cos(ang) * 22, 10 + Math.max(Math.sin(ang), 0) * 22, 17); sun.color.copy(sky.sun); sun.intensity = lerp(3.1, 0.35, nt)
    hemi.color.copy(sky.mid).lerp(new Color('#fff'), 0.45 * (1 - nt)); hemi.groundColor.copy(sky.hor).multiplyScalar(0.4); hemi.intensity = lerp(1.9, 0.9, nt)
    scene.fog.color.copy(sky.hor).lerp(sky.mid, 0.35); gu.uFog.value.copy(scene.fog.color); gu.uSky.value.copy(sky.mid); gu.uNight.value = nt
    dark.color.copy(sky.mid).multiplyScalar(lerp(0.34, 0.12, nt))
    const P = power * lerp(0.35, 1, nt)
    under.forEach((p, i) => { p.intensity = 90 * P * clamp(power * 3 - i, 0, 1) }); front.intensity = 34 * P
    fascia.emissiveIntensity = 0.5 * P; winMat.color.setScalar(lerp(0.55, 0.82, nt) * lerp(0.25, 1, power))
    lamps.forEach((l, i) => l.material.color.setScalar(clamp(power * 12 - i, 0.12, 1.6) * lerp(0.75, 1.5, nt)))
    faceM.color.setScalar(lerp(lerp(0.96, 0.16, nt), 1, power)); clk.material.color.setScalar(1)
    glows.forEach(([g, k]) => { g.material.opacity = k * nt * power }); beamL.material.opacity = 0.75 * nt; tailG.material.opacity = 0.5 * nt
    truck.userData.head.color.setScalar(lerp(0.7, 1.6, nt)); truck.userData.tail.color.setRGB(lerp(0.4, 1.5, nt), 0.1, 0.06)
    for (let i = 0; i < NB; i++) { const on = (i - Math.floor(t * 9)) % 4 === 0; const k = clamp(power * 1.6 - i / NB, 0, 1); bulbs.setColorAt(i, new Color('#ffe9b0').multiplyScalar(k * (on ? 1.9 : lerp(0.75, 0.42, nt)) + 0.12)) }
    bulbs.instanceColor.needsUpdate = true
    taco.rotation.y = -0.35 + t * 0.42; taco.position.y = Y0 + H + 0.34 + Math.sin(t * 1.1) * 0.03
    const te = 1 - Math.pow(1 - truckK, 3); truck.position.set(lerp(-27, layout === phone ? -4.2 : -3.6, te), 0, -2.0); truck.rotation.y = -0.04
    /* sign face */
    if (scramble > 0 && target) { scramble -= dt / 0.65; if (scramble <= 0 || once) { rows = target; scramble = 0 } else rows = target.map((r, i) => (scramble > 0.75 - i * 0.2 ? { ...r, price: jumble(r.price) } : r)); dirty = true }
    const nl = [0, 1, 2, 3].map((i) => { const k = clamp(power * 5 - 1 - i * 0.8, 0, 1); return k > 0 && k < 1 ? (Math.sin(now * 0.05 + i * 3) > -0.2 ? 1 : 0.15) : k })
    if (nl.some((v, i) => Math.abs(v - lit[i]) > 0.05)) { lit = nl; dirty = true }
    if (dirty && rows.length) { drawSign(fg, rows, lit); faceT.needsUpdate = true; dirty = false }
    setClock(hour)
    /* camera */
    const K = layout.keys, s = clamp(camS, 0, K.length - 1.0001), i = Math.floor(s), f = smoothstep(s - i, 0, 1)
    a3.fromArray(K[i][0]); b3.fromArray(K[i + 1][0]); cam.position.lerpVectors(a3, b3, f)
    look.fromArray(K[i][1]); look2.fromArray(K[i + 1][1]); look.lerp(look2, f)
    if (layout === desktop && cam.aspect < 1.5) { cam.position.z += (1.5 - cam.aspect) * 9 }
    if (layout === desktop && (H2 < 780 || cam.aspect > 1.75)) look.y += clamp((780 - H2) / 160, cam.aspect > 1.75 ? 0.25 : 0, 1.25)
    cam.position.x += sx * 0.55; cam.position.y += -sy * 0.22; cam.lookAt(look)
    dome.position.copy(cam.position)
    renderer.render(scene, cam)
  }
  const loop = (n) => { if (!running) return; frame(n); raf = requestAnimationFrame(loop) }
  return {
    setHour(h) { hour = h }, setCamera(p) { camP = p }, setPower(p) { power = p }, setTruck(k) { truckK = k }, setPointer(x, y) { px = x; py = y },
    setRows(r, quick) { target = r; if (quick || !rows.length) { rows = r; scramble = 0; dirty = true } else scramble = 1 },
    start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop) },
    stop() { running = false; cancelAnimationFrame(raf) }, still() { frame(performance.now(), true) }, seek(v) { t = v }, resize,
    get running() { return running },
  }
}
