/* The canopy: monstera leaves in one WebGL2 canvas. No library, no build step.
   Two rigs share the same leaf:
   - the canopy: leaves that point at the middle of the screen and close over it or part (state.hole)
   - the vine: a stem laid out in page coordinates that grows as you scroll and unfurls leaves behind its tip
   The leaf is a photograph (img/leaf-map.webp: veins and tissue in grey, cut-out in alpha), bent and lit here.
   Units are CSS pixels, z comes toward the viewer. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const rand = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const COMMON = `
    uniform vec2 uView; uniform float uPersp;
    vec4 project(vec3 w){ float s = uPersp / max(60., uPersp - w.z); vec2 q = (w.xy - uView*.5)*s; return vec4(q.x/uView.x*2., -q.y/uView.y*2., clamp(-w.z/6000., -.99, .99), 1.); }`;

  const LEAF_VS = `#version 300 es
    precision highp float;
    layout(location=0) in vec2 aUv; layout(location=1) in vec4 aPos; layout(location=2) in vec4 aRot; layout(location=3) in vec4 aMix;
    ${COMMON}
    out vec2 vUv; out vec3 vN, vT, vB, vW; flat out vec4 vMix;
    // a flat leaf becomes a real one: rolled around its midrib while young, then folded, arched and rippled
    vec3 bend(vec2 uv, float o, float ph){
      vec2 p = vec2((uv.x-.497)*1.031, (.807-uv.y)*1.271);
      float k = mix(8., .55, o), ax = abs(p.x), a = ax*k;
      float X = sign(p.x)*sin(a)/k, Z = (1.-cos(a))/k + ax*.2*o;
      Z += o*(.035*sin(p.y*9.+ph+sign(p.x)*1.3)*ax*2. - .16*ax*ax);
      float b = mix(.25, .62+.3*sin(ph*3.), o), y = p.y;
      float sb = sin(b*y), cb = cos(b*y);
      return vec3(X, sb/b + sb*Z, -(1.-cb)/b*.9 + cb*Z);
    }
    void main(){
      float o = aRot.w, kind = aMix.y, ph = aMix.z;
      vec3 p = bend(aUv, o, ph), dx = bend(aUv+vec2(.012,0.), o, ph)-p, dy = bend(aUv-vec2(0.,.012), o, ph)-p;
      float cz=cos(aRot.x), sz=sin(aRot.x), cx=cos(aRot.y), sx=sin(aRot.y), cy=cos(aRot.z), sy=sin(aRot.z);
      mat3 R = mat3(cz,sz,0., -sz,cz,0., 0.,0.,1.) * mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx) * mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);
      float size = aPos.w * mix(.3, 1., o);
      vec3 w = R*p*size; vT = R*dx; vB = R*dy; vN = normalize(cross(vT, vB));
      vec3 q = vec3(aPos.x + w.x, aPos.y - w.y, aPos.z + w.z);
      if(kind > .5){ q.xy += vec2(.045,.075)*size + vec2(.1,.16)*max(w.z,0.); q.z = aPos.z - size*.12; }
      vW = q; vUv = aUv; vMix = aMix; gl_Position = project(q);
    }`;

  const LEAF_FS = `#version 300 es
    precision highp float;
    in vec2 vUv; in vec3 vN, vT, vB, vW; flat in vec4 vMix; out vec4 o;
    uniform sampler2D uTex; uniform vec2 uView, uPx; uniform float uLight, uGlow; uniform vec2 uSun;
    void main(){
      float kind = vMix.y;
      if(kind > .5){ float a = textureLod(uTex, vUv, 5.2).a; o = vec4(0.,0.,0., smoothstep(.05,1.,a)*vMix.x); return; }
      vec4 t = texture(uTex, vUv, -.4); if(t.a < .02) discard;
      float d = t.r;
      vec2 e = uPx*1.6;
      float hx = texture(uTex, vUv+vec2(e.x,0.)).r - texture(uTex, vUv-vec2(e.x,0.)).r, hy = texture(uTex, vUv-vec2(0.,e.y)).r - texture(uTex, vUv+vec2(0.,e.y)).r;
      vec3 V = normalize(vec3(uView*vec2(.5,-.5) - vW.xy*vec2(1.,-1.), 1400.-vW.z)), N = normalize(vN);
      float face = dot(N,V) < 0. ? -1. : 1.;
      vec3 n = normalize(N*face + (normalize(vT)*hx + normalize(vB)*hy)*.9);
      vec3 L = normalize(vec3(-.5,.72,.62));
      float vein = smoothstep(.56,.2,d), tone = vMix.w, shade = vMix.x;
      // old leaves are deep blue-green, new ones are lime
      vec3 deep = mix(vec3(.010,.062,.016), vec3(.016,.110,.012), tone), young = vec3(.13,.40,.02);
      vec3 alb = mix(deep, young, smoothstep(.55,1.6,tone)) * (.62 + .85*d);
      alb = mix(alb, vec3(.12,.27,.055), vein*.62); if(face < 0.) alb = mix(alb, vec3(.075,.17,.05), .55);
      float nl = dot(n,L), dif = max(0.,nl*.82+.18), sky = .5+.5*n.y;
      vec3 H = normalize(L+V); float nh = max(0.,dot(n,H)), nv = max(.05,dot(n,V)), fr = pow(1.-nv,4.);
      float gloss = pow(nh,46.)*.5 + pow(nh,9.)*.03;
      vec3 c = alb*(dif*dif*vec3(4.1,3.75,2.8) + mix(vec3(.05,.09,.04),vec3(.36,.52,.5),sky)*.7);
      c += (gloss*vec3(1.,.97,.86) + fr*sky*vec3(.07,.10,.09))*(.5+.6*d)*(face<0.?.35:1.);
      // light coming through the leaf: a little everywhere, a lot around the clearing
      float g = uGlow*exp(-pow(length(vW.xy-uSun)/(uView.y*.52),2.));
      vec3 thru = mix(vec3(.10,.34,.012), vec3(.33,.62,.03), smoothstep(.3,.8,d))*(.45+d*.9);
      c += thru*(max(0.,-nl)*.75 + g*1.9);
      c *= shade*mix(.05,1.,uLight) + g*.22;
      c = c*(1.+c*.12)/(1.+c); c = pow(c*1.12, vec3(1./2.2));
      float a = smoothstep(.3,.72,t.a);
      o = vec4(c*a, a);
    }`;

  const STEM_VS = `#version 300 es
    precision highp float;
    layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; // x y z side | nx ny halfwidth tone
    ${COMMON}
    uniform float uShadow; out float vS, vTone; out vec2 vDir;
    void main(){
      float hw = aN.z + uShadow*aN.z*1.4 + uShadow*3.;
      vec3 q = vec3(aP.xy + aN.xy*aP.w*hw, aP.z);
      if(uShadow > 0.){ q.xy += vec2(6.,10.)+aN.z*vec2(.6,1.); q.z -= 30.; }
      vS = aP.w; vTone = aN.w; vDir = aN.xy; gl_Position = project(q);
    }`;
  const STEM_FS = `#version 300 es
    precision highp float;
    in float vS, vTone; in vec2 vDir; out vec4 o; uniform float uShadow, uLight;
    void main(){
      if(uShadow > 0.){ o = vec4(0.,0.,0., .3*uShadow*smoothstep(1.,.1,abs(vS))); return; }
      vec3 n = normalize(vec3(vDir.x*vS, -vDir.y*vS, sqrt(max(.02,1.-vS*vS)))), L = normalize(vec3(-.5,.72,.62));
      vec3 alb = mix(vec3(.035,.095,.022), vec3(.16,.36,.05), vTone);
      float nl = max(0., dot(n,L)*.85+.15), sp = pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),26.);
      vec3 c = alb*(nl*2.9+.35) + sp*.16; c *= mix(.05,1.,uLight);
      c = pow(c/(1.+c)*1.12, vec3(1./2.2));
      float a = smoothstep(1.,.82,abs(vS)); o = vec4(c*a, a);
    }`;

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); });
    gl.linkProgram(p);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    let leafP, stemP;
    try { leafP = program(gl, LEAF_VS, LEAF_FS); stemP = program(gl, STEM_VS, STEM_FS); } catch (e) { console.warn(e); return null; }

    /* ---------- the leaf mesh and buffers ---------- */
    const NX = 18, NY = 20, uv = [], idx = [], MAX = 420, F = 12;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) uv.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; idx.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); }
    const buf = (t, d, m) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, m); return b; };
    const leafVao = gl.createVertexArray(); gl.bindVertexArray(leafVao);
    buf(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const inst = new Float32Array(MAX * F), instB = buf(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, F * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    const VMAX = 9000, sv = new Float32Array(VMAX * 8), stemVao = gl.createVertexArray(); gl.bindVertexArray(stemVao);
    const stemB = buf(gl.ARRAY_BUFFER, sv.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    gl.bindVertexArray(null);

    let vw = 1, vh = 1, dpr = 1, ready = false, dead = false, texSize = [1, 1];
    function size() {
      vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight;
      dpr = Math.min(devicePixelRatio || 1, vw < 760 ? 2 : 1.6); if (vw * vh * dpr * dpr > 5.2e6) dpr = Math.sqrt(5.2e6 / (vw * vh));
      canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr); buildCanopy();
    }
    const loaded = (async () => {
      const src = innerWidth < 760 ? 'img/leaf-map-700.webp' : 'img/leaf-map.webp';
      const b = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      texSize = [1 / b.width, 1 / b.height]; ready = true;
    })();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.style.display = 'none'; api.dead = true; });

    /* ---------- rig one: the canopy ---------- */
    // hole 0 = closed over the middle, 1 = parted to the edges; off = pushes even the framing leaves away
    const state = { hole: 1, off: 1, light: 1, glow: 0, back: 0, sx: .5, sy: .5, y: 0 };
    let canopy = [];
    const edge = (a) => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return Math.min(vw / 2 / Math.max(c, 1e-4), vh / 2 / Math.max(s, 1e-4)); };
    function buildCanopy() {
      const R = rand(11), m = Math.min(vw, vh), S = Math.max(m * .5, Math.sqrt(vw * vh) * .4), rings = [[-.02, 6], [.24, 10], [.5, 14], [.78, 18], [1.06, 21]];
      canopy = [];
      rings.forEach(([r, n], k) => {
        const spin = R() * TAU;
        for (let i = 0; i < n; i++) {
          const a = spin + (i + (R() - .5) * .6) / n * TAU, ed = edge(a), L = S * (.86 + R() * .4);
          canopy.push({ a, ed, r: ed * r + L * .62 + (R() - .5) * S * .12, L, k, z: k * 46 + R() * 30, tw: (R() - .5) * .75, rx: -.05 - R() * .22, ry: (R() - .5) * .7, ph: R() * 40, tone: R() * .75 + (R() > .86 ? .5 : 0), late: R() * .25, cap: 1.02 + R() * .16 });
        }
      });
      // the few leaves that stay in the corners once the canopy has parted
      canopy.forEach((l) => {
        const c = Math.cos(l.a), s = Math.sin(l.a); if (l.k < 3) { l.cap = 2; return; }
        const corner = s < -.25 ? (c > .3 ? .84 : c < -.6 ? 1.02 : 1.12) : c > .3 ? (s < .32 ? .97 : 1.2) : 1.45;
        l.cap = corner + (l.ph / 40) * .12;
      });
    }

    /* ---------- rig two: the vine ---------- */
    let path = null;
    // points: {x, y, at?, leaf?, gap?, w?}; x and y in page pixels, `at` pins a scroll position, leaf is a leaf size in px
    function setVine(points) {
      const P = points, S = []; let len = 0;
      const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / 11));
        for (let j = i ? 1 : 0; j <= n; j++) {
          const t = j / n, x = cr(a.x, b.x, c.x, d.x, t), y = cr(a.y, b.y, c.y, d.y, t), q = S[S.length - 1];
          if (q) len += Math.hypot(x - q.x, y - q.y);
          S.push({ x, y, s: len, leaf: lerp(b.leaf || 0, c.leaf || 0, t), gap: lerp(b.gap || 200, c.gap || 200, t), side: b.side || 0, at: j === 0 ? b.at : j === n ? c.at : undefined });
        }
      }
      // scroll position at which the tip reaches each sample: pinned stops, and in between by height on the page
      let last = -1e9; const LEAD = vh * .74;
      S.forEach((q) => { q.g = q.at !== undefined ? q.at : Math.max(q.y - LEAD, last + .25 * 11 * .6); if (q.at === undefined && q.g < last) q.g = last; if (q.at === undefined) q.g = Math.max(q.g, last); last = q.g; });
      const pins = S.map((q, i) => q.at !== undefined ? i : -1).filter((i) => i >= 0);
      for (let k = 0; k < pins.length - 1; k++) { const i = pins[k], j = pins[k + 1]; for (let m = i + 1; m < j; m++) S[m].g = lerp(S[i].g, S[j].g, (S[m].s - S[i].s) / Math.max(1, S[j].s - S[i].s)); }
      for (let i = 1; i < S.length; i++) S[i].g = Math.max(S[i].g, S[i - 1].g);
      const R = rand(5), leaves = []; let next = 60, side = 1;
      S.forEach((q, i) => {
        if (q.s < next || i < 1 || i > S.length - 3) return; const size = q.leaf; if (size < 30) { next = q.s + 40; return; }
        const tx = S[i + 1].x - S[i - 1].x, ty = S[i + 1].y - S[i - 1].y, dir = Math.atan2(ty, tx), sd = q.side || side; side = -side;
        const sz = size * (.72 + R() * .5), out = dir + sd * (.75 + R() * .55), pet = sz * (.34 + R() * .25);
        leaves.push({ i, s: q.s, x: q.x, y: q.y, out, pet, size: sz, sd, turn: sd * (.15 + R() * .5), rx: -.15 - R() * .4, ry: (R() - .5) * .8, ph: R() * 40, tone: R() * .6, z: 14 + R() * 26 });
        next = q.s + q.gap * (.8 + R() * .4);
      });
      path = { S, len, leaves };
    }
    let tip = 0;
    function tipAt(y) {
      if (!path) return 0; const S = path.S; let a = 0, b = S.length - 1;
      if (y <= S[0].g) return 0; if (y >= S[b].g) return S[b].s;
      while (b - a > 1) { const m = (a + b) >> 1; if (S[m].g <= y) a = m; else b = m; }
      return lerp(S[a].s, S[b].s, (y - S[a].g) / Math.max(1e-3, S[b].g - S[a].g));
    }

    /* ---------- drawing ---------- */
    let n = 0, v = 0;
    const leaf = (x, y, z, size, rz, rx, ry, open, shade, ph, tone, shadow) => {
      if (n > MAX - 2 || size < 4 || open <= .01) return;
      if (x < -size * 1.7 || x > vw + size * 1.7 || y < -size * 1.7 || y > vh + size * 1.7) return;
      if (shadow > .01) { inst.set([x, y, z, size, rz, rx, ry, open, shadow, 1, ph, 0], n * F); n++; }
      inst.set([x, y, z, size, rz, rx, ry, open, shade, 0, ph, tone], n * F); n++;
    };
    // a ribbon that is lit like a round stem; pts is a flat list of x, y, z, halfwidth, tone
    function ribbon(pts) {
      const m = pts.length / 5; if (m < 2 || v + m * 2 + 4 > VMAX) return;
      const put = (i, sd) => {
        const a = Math.max(0, i - 1) * 5, b = Math.min(m - 1, i + 1) * 5, dx = pts[b] - pts[a], dy = pts[b + 1] - pts[a + 1], l = Math.hypot(dx, dy) || 1, k = i * 5;
        sv.set([pts[k], pts[k + 1], pts[k + 2], sd, -dy / l, dx / l, pts[k + 3], pts[k + 4]], v * 8); v++;
      };
      if (v) { sv.copyWithin(v * 8, (v - 1) * 8, v * 8); v++; put(0, -1); }
      for (let i = 0; i < m; i++) { put(i, -1); put(i, 1); }
    }
    let lx = 0, ly = 0, gust = 0, lastY = null, idle = false;
    function frame(time, scrollY, dt, mouse) {
      if (!ready || dead) return;
      if (lastY === null) lastY = scrollY;
      const vel = clamp((scrollY - lastY) / vh / Math.max(dt, .008), -3, 3); lastY = scrollY;
      gust += (vel * .1 - gust) * Math.min(1, dt * 5); lx += (mouse[0] - lx) * Math.min(1, dt * 3); ly += (mouse[1] - ly) * Math.min(1, dt * 3);
      n = 0; v = 0; const persp = Math.max(900, vh * 1.5);
      const wind = (ph, k = 1) => (Math.sin(time * .9 + ph) * .045 + Math.sin(time * 2.1 + ph * 1.7) * .014) * k + gust * (.5 + .5 * Math.sin(ph * 5));

      /* the vine first: it lies on the page */
      if (path) {
        const goal = tipAt(scrollY); tip += (goal - tip) * Math.min(1, dt * 5.5); if (Math.abs(goal - tip) < .3) tip = goal;
        const S = path.S; let run = [];
        const flush = () => { if (run.length) { ribbon(run); run = []; } };
        for (let i = 0; i < S.length && S[i].s <= tip; i++) {
          const q = S[i], y = q.y - scrollY; if (y < -80 || y > vh + 80) { flush(); continue; }
          const age = clamp((tip - q.s) / 700), sway = Math.sin(time * .8 + q.s * .006) * 2.2;
          run.push(q.x + sway, y, 0, 1.2 + (path.w || 6) * Math.sqrt(age), 1 - age * .85);
        }
        flush();
        path.leaves.forEach((l) => {
          const grown = tip - l.s; if (grown <= 0) return; const y = l.y - scrollY; if (y < -l.size * 2 || y > vh + l.size * 2) return;
          const g = smooth(grown / 260), o = smooth((grown - 90) / (l.size * 1.7 + 160)), sway = Math.sin(time * .8 + l.s * .006) * 2.2, w = wind(l.ph);
          const x0 = l.x + sway, L = l.pet * g, ax = l.out + w * .5, ex = x0 + Math.cos(ax) * L, ey = y + Math.sin(ax) * L - L * .12, z = l.z * o;
          const pts = []; for (let j = 0; j <= 8; j++) { const t = j / 8, c = l.sd * Math.sin(t * Math.PI) * L * .13; pts.push(lerp(x0, ex, t) - Math.sin(ax) * c, lerp(y, ey, t) + Math.cos(ax) * c, z * t, (1.1 + l.size * .011) * (.45 + .55 * g) * (1.15 - .3 * t), clamp(1.1 - o * .85)); }
          ribbon(pts);
          const heading = ax + l.turn * o, rz = -heading - Math.PI / 2; // the tip points away from the stem
          const fresh = 1 - clamp((grown - 350) / 1100);
          leaf(ex, ey, z, l.size, rz + w, l.rx + w * 1.4 + ly * .25, l.ry * o + lx * .4 + w, o * .985 + .015, 1, l.ph, l.tone + fresh * 1.1, .42 * o);
        });
      }

      /* the canopy over it */
      if (state.off < 4) {
        const h = state.hole, cx = vw / 2, cy = vh / 2 + state.y, me = Math.min(vw, vh) / 2;
        for (const l of canopy) {
          const reach = lerp(me, l.ed, smooth((h - .25) / .6)), want = Math.min(h * (1 + l.late * .3) + smooth((h - .7) / .3) * .6, l.cap) * reach + state.off * l.ed * 1.1;
          const push = Math.max(0, want - (l.r - l.L * .98)), out = push / l.ed, r = l.r + push;
          if (l.cap >= 2 && h > .97 && state.off === 0 && r - l.L > l.ed * 1.3) continue;
          const c = Math.cos(l.a), s = Math.sin(l.a), w = wind(l.ph, 1.15), z = l.z + Math.min(out, 1) * 90, d = 1 + z / 500;
          const f = (persp - z) / persp, x = cx + c * r * f - lx * 26 * d, y = cy + s * r * f - ly * 20 * d;
          leaf(x, y, z, l.L, Math.atan2(-c, -s) * -1 + l.tw * (1 + out * .25) + w, l.rx - Math.min(out, 1.2) * .28 + w * 1.6, l.ry + lx * .2 + w, 1, lerp([.42, .56, .72, .88, 1][l.k], 1, clamp(out)), l.ph, l.tone, lerp(.85, .28, smooth(out * 2.2)));
        }
      }

      const blank = !n && !v && state.back <= 0; if (blank && idle) return; idle = blank;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(.004 * state.back, .035 * state.back, .008 * state.back, state.back); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (blank) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
      if (v) {
        gl.useProgram(stemP.p); gl.bindVertexArray(stemVao); gl.bindBuffer(gl.ARRAY_BUFFER, stemB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sv, 0, v * 8);
        gl.uniform2f(stemP.u.uView, vw, vh); gl.uniform1f(stemP.u.uPersp, persp); gl.uniform1f(stemP.u.uLight, 1);
        gl.uniform1f(stemP.u.uShadow, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, v); gl.uniform1f(stemP.u.uShadow, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, v);
      }
      if (n) {
        gl.useProgram(leafP.p); gl.bindVertexArray(leafVao); gl.bindBuffer(gl.ARRAY_BUFFER, instB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, n * F);
        gl.uniform2f(leafP.u.uView, vw, vh); gl.uniform1f(leafP.u.uPersp, persp); gl.uniform2f(leafP.u.uPx, texSize[0], texSize[1]); gl.uniform1f(leafP.u.uLight, state.light); gl.uniform1f(leafP.u.uGlow, state.glow);
        gl.uniform2f(leafP.u.uSun, vw * state.sx, vh * state.sy + state.y);
        gl.drawElementsInstanced(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0, n);
      }
      gl.bindVertexArray(null);
    }
    size();
    const api = { state, size, frame, setVine, loaded, dead: false, jump() { tip = tipAt(scrollY); }, get count() { return n; }, set stem(w) { if (path) path.w = w; } };
    return api;
  }
  window.GCCanopy = { create };
})();
