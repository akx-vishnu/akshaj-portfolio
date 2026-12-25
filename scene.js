/* =========================================================
   HERO SCENE: raw WebGL, no deps, no model files.
   A dark metal laptop, built from code below, types on its
   screen while light traces the desk around it. Scrubbing turns
   it, breaks it into particles, spins them as a globe, then
   reassembles it. Colours come from the page (--a and --b).
   ========================================================= */
window.HeroScene = (canvas, opts = {}) => {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const small = opts.small;

  /* ---------- geometry: x, y, z, nx, ny, nz, u, v, material ---------- */
  const METAL = 0, KEY = 1, SCREEN = 2, BEZEL = 3, SLEEVE = 4, PAD = 5, COFFEE = 6;
  const body = [], lines = [], shade = [];
  const same = (p) => p;
  const vert = (out, p, n, u, v, m, at, dir) => { const a = at(p), b = dir(n); out.push(a[0], a[1], a[2], b[0], b[1], b[2], u, v, m); };
  // points and outward normals around a rounded rectangle
  const outline = (w, d, r, seg) => {
    const pts = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, q]) => {
      for (let i = 0; i <= seg; i++) {
        const t = ((q + i / seg) * Math.PI) / 2, c = Math.cos(t), s = Math.sin(t);
        pts.push([sx * (w / 2 - r) + c * r, sz * (d / 2 - r) + s * r, c, s]);
      }
    });
    return pts;
  };
  // rounded slab lying on y0, with softened edges top and bottom
  const slab = (w, d, y0, h, r, bevel, m, { cx = 0, cz = 0, seg = 6, steps = 3, at = same, dir = same } = {}) => {
    const pts = outline(w, d, r, seg), rings = [];
    for (let i = 0; i <= steps; i++) { const t = (i / steps - 1) * (Math.PI / 2); rings.push([bevel * (1 - Math.cos(t)), y0 + bevel * (1 + Math.sin(t)), Math.cos(t), Math.sin(t)]); }
    for (let i = 0; i <= steps; i++) { const t = (i / steps) * (Math.PI / 2); rings.push([bevel * (1 - Math.cos(t)), y0 + h - bevel * (1 - Math.sin(t)), Math.cos(t), Math.sin(t)]); }
    const put = (ring, p) => vert(body, [cx + p[0] - p[2] * ring[0], ring[1], cz + p[1] - p[3] * ring[0]], [p[2] * ring[2], ring[3], p[3] * ring[2]], 0, 0, m, at, dir);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      for (let k = 0; k < rings.length - 1; k++) { const a = rings[k], b = rings[k + 1]; put(a, p); put(b, p); put(a, q); put(a, q); put(b, p); put(b, q); }
      [[rings[0], -1], [rings[rings.length - 1], 1]].forEach(([ring, s]) => {
        vert(body, [cx, ring[1], cz], [0, s, 0], 0, 0, m, at, dir);
        [p, q].forEach((e) => vert(body, [cx + e[0] - e[2] * ring[0], ring[1], cz + e[1] - e[3] * ring[0]], [0, s, 0], 0, 0, m, at, dir));
      });
    });
  };

  // laptop base, keyboard and trackpad
  const W = 1.56, D = 1.04, T = 0.062;
  slab(W, D, 0, T, 0.075, 0.018, METAL);
  slab(1.34, 0.5, T - 0.004, 0.008, 0.03, 0.002, BEZEL, { cz: -0.17, seg: 3, steps: 1 });
  const rows = [[14, 0.045], [14, 0.08], [13, 0.08], [12, 0.08], [0, 0.08]];
  let z = -0.4;
  rows.forEach(([n, d]) => {
    const keys = n ? Array(n).fill(1) : [1, 1, 1.2, 5.4, 1.2, 1, 1, 1];
    if (n === 13) keys[12] = 1.9;
    if (n === 12) { keys[0] = 1.8; keys[11] = 2; }
    const unit = 1.3 / keys.reduce((a, b) => a + b, 0);
    let x = -0.65;
    keys.forEach((k) => { slab(k * unit - 0.013, d - 0.012, T, 0.013, 0.01, 0.004, KEY, { cx: x + (k * unit) / 2, cz: z + d / 2, seg: 2, steps: 1 }); x += k * unit; });
    z += d + 0.004;
  });
  slab(0.46, 0.28, T - 0.004, 0.0095, 0.03, 0.002, PAD, { cz: 0.29, seg: 4, steps: 1 });

  // lid: made flat, then opened around the hinge
  const OPEN = 1.9, co = Math.cos(OPEN), si = Math.sin(OPEN), HZ = -D / 2 + 0.03;
  const at = ([x, y, d]) => [x, T + 0.012 + d * si + y * co, HZ + d * co - y * si];
  const dir = ([x, y, d]) => [x, d * si + y * co, d * co - y * si];
  const LH = 1.0;
  slab(W, LH, 0, 0.04, 0.075, 0.014, METAL, { cz: LH / 2, at, dir });
  slab(W - 0.03, LH - 0.03, -0.002, 0.006, 0.062, 0.002, BEZEL, { cz: LH / 2, steps: 1, at, dir });
  {
    const x = W / 2 - 0.055, a = 0.075, b = LH - 0.055, n = [0, -1, 0];
    [[-x, a, 0, 1], [x, a, 1, 1], [-x, b, 0, 0], [-x, b, 0, 0], [x, a, 1, 1], [x, b, 1, 0]].forEach(([px, d, u, v]) => vert(body, [px, -0.005, d], n, u, v, SCREEN, at, dir));
  }

  // coffee cup, turned on a lathe
  const CUP = [1.13, -0.3];
  const turn = (profile, m) => {
    const S = small ? 28 : 44;
    for (let k = 0; k < profile.length - 1; k++) {
      const [r0, y0] = profile[k], [r1, y1] = profile[k + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = -(r1 - r0) / l;
      for (let i = 0; i < S; i++) {
        const t = (i / S) * Math.PI * 2, u = ((i + 1) / S) * Math.PI * 2;
        const v = (r, y, a) => vert(body, [CUP[0] + Math.cos(a) * r, y, CUP[1] + Math.sin(a) * r], [Math.cos(a) * nr, ny, Math.sin(a) * nr], 0, 0, m, same, same);
        v(r0, y0, t); v(r1, y1, t); v(r0, y0, u); v(r0, y0, u); v(r1, y1, t); v(r1, y1, u);
      }
    }
  };
  turn([[0, 0], [0.118, 0], [0.126, 0.008], [0.138, 0.11]], METAL);
  turn([[0.138, 0.11], [0.146, 0.112], [0.16, 0.265], [0.154, 0.268]], SLEEVE);
  turn([[0.154, 0.268], [0.164, 0.37], [0.174, 0.374], [0.177, 0.388], [0.17, 0.4], [0.158, 0.398], [0.15, 0.34]], METAL);
  turn([[0.15, 0.345], [0, 0.345]], COFFEE);

  // light traces on the desk: u runs along the path, v picks the path
  const trace = (w, d, r, cx, cz, id) => {
    const p = outline(w, d, r, 12), len = [0];
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); });
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length], t0 = len[i] / len[p.length], t1 = len[i + 1] / len[p.length], g = 0.0085;
      const v = (e, s, t) => vert(lines, [cx + e[0] + e[2] * g * s, 0.001, cz + e[1] + e[3] * g * s], [0, s, 0], t, id, 0, same, same);
      v(a, -1, t0); v(a, 1, t0); v(b, -1, t1); v(b, -1, t1); v(a, 1, t0); v(b, 1, t1);
    });
  };
  trace(W + 0.2, D + 0.2, 0.15, 0, 0, 0);
  trace(0.42, 0.42, 0.11, CUP[0], CUP[1], 1);
  trace(0.24, 0.24, 0.07, CUP[0], 0.25, 2);
  // soft contact shadow
  [[0, 0, W, D, 0.26], [CUP[0], CUP[1], 0.26, 0.26, 0.16]].forEach(([cx, cz, w, d, pad]) => {
    const X = w / 2 + pad, Z = d / 2 + pad;
    [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => shade.push(cx + a * X, -0.004, cz + b * Z, w / 2, d / 2, pad, a * X, b * Z, 0));
  });

  /* ---------- shaders ---------- */
  const COMMON = `
    precision highp float;
    uniform float uRot, uAspect, uHalf, uOffX, uOffY, uTime; uniform vec2 uTilt;
    const float DIST = 5.0;
    mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
    mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
    mat3 stand(){ return rotX(.5+uTilt.y)*rotY(uRot+uTilt.x+.52); }
    vec3 place(vec3 p){ vec3 q = stand()*((p-vec3(-.1,.36,-.08))*.72); q.x += uOffX; q.y += uOffY; return q; }
    vec4 project(vec3 p){ float w = DIST - p.z; return vec4(p.x*DIST/(uHalf*uAspect), p.y*DIST/uHalf, 2.5*w-10.5, w); }
  `;
  const SHADE = `
    precision highp float;
    uniform sampler2D uTex; uniform float uAlpha, uLift; uniform vec3 uA, uB;
    // two coloured lamps left and right, a white one above, and the glow of the screen
    vec3 shade(vec3 P, vec3 N, vec3 L, vec2 uv, float m){
      vec3 n = normalize(N), v = normalize(vec3(0.,0.,5.)-P);
      if(m > 1.5 && m < 2.5){
        vec3 t = texture2D(uTex, uv).rgb;
        vec3 bg = vec3(.022,.022,.036) + mix(uA, uB, uv.x*.7+uv.y*.3)*.11;
        return bg + vec3(.95)*t.r + mix(uA, vec3(1.), .12)*t.g*1.1 + mix(uB, vec3(1.), .12)*t.b*1.1;
      }
      vec3 a = vec3(-1.9,.9,1.3)-P, b = vec3(1.9,.7,1.1)-P, k = vec3(.2,2.6,1.4)-P;
      float fa = 2.6/(1.+dot(a,a)*.55), fb = 2.6/(1.+dot(b,b)*.55);
      a = normalize(a); b = normalize(b); k = normalize(k);
      float metal = m < .5 ? 1. : m > 4.5 && m < 5.5 ? .8 : 0.;
      float gloss = metal > 0. ? 38. : 22.;
      vec3 base = metal > 0. ? vec3(.36,.36,.42)*(m > 4.5 ? .82 : 1.) : m < 1.5 ? vec3(.07,.07,.09) : m < 3.5 ? vec3(.016,.016,.022) : m < 4.5 ? uA*.75 : vec3(.09,.04,.025);
      vec3 c = base*(.2 + .34*max(0.,dot(n,k)) + uA*max(0.,dot(n,a))*fa*1.15 + uB*max(0.,dot(n,b))*fb*1.15);
      float sh = metal > 0. ? 1. : .22;
      c += (uA*pow(max(0.,dot(n,normalize(a+v))),gloss)*fa + uB*pow(max(0.,dot(n,normalize(b+v))),gloss)*fb)*.8*sh;
      c += vec3(1.)*pow(max(0.,dot(n,normalize(k+v))),70.)*.5*sh;
      float rim = pow(1.-max(0.,dot(n,v)),3.);
      c += mix(uA, uB, smoothstep(-.7,.7,P.x))*rim*.5*sh;
      // light from the screen falls on the keyboard
      if(L.y < .1 && L.x < .8) c += mix(uA, uB, smoothstep(-.7,.7,L.x))*exp(-(L.z+.5)*3.2)*(m > .5 && m < 1.5 ? .16 : .1);
      return c;
    }
  `;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
    return { p, u, a };
  };
  const ATTR = `attribute vec3 aPos, aNor; attribute vec2 aUv; attribute float aMat; varying vec3 vP, vN, vL; varying vec2 vUv; varying float vMat;`;
  const VARY = `varying vec3 vP, vN, vL; varying vec2 vUv; varying float vMat;`;
  const mesh = prog(
    COMMON + ATTR + `void main(){ vUv=aUv; vMat=aMat; vL=aPos; vN=stand()*aNor; vP=place(aPos); gl_Position=project(vP); vP.xy-=vec2(uOffX,uOffY); }`,
    SHADE + VARY + `void main(){ gl_FragColor = vec4(min(shade(vP,vN,vL,vUv,vMat),1.)*uAlpha, uAlpha); }`
  );
  const glow = prog(
    COMMON + ATTR + `void main(){ vUv=aUv; vN=aNor; vP=place(aPos); gl_Position=project(vP); }`,
    `precision highp float; uniform float uAlpha, uTime; uniform vec3 uA, uB; varying vec3 vP, vN; varying vec2 vUv;
    void main(){
      // each path draws itself, holds, then runs out from its start
      float t = mod(uTime + vUv.y*.45, 6.), s = fract(vUv.x + .12 + vUv.y*.3);
      float on = smoothstep(0.,.02, smoothstep(.2,2.4,t)*1.03 - s) * smoothstep(0.,.02, s - smoothstep(3.8,5.8,t)*1.03 + .02);
      float a = on*smoothstep(1.,.35,abs(vN.y))*uAlpha;
      if(a<.01) discard;
      gl_FragColor = vec4(mix(uA, uB, smoothstep(-.6,.65,vP.x))*a, a);
    }`
  );
  const dark = prog(
    COMMON + `attribute vec3 aPos, aNor; attribute vec2 aUv; varying vec3 vN; varying vec2 vUv; void main(){ vN=aNor; vUv=aUv; gl_Position=project(place(aPos)); }`,
    `precision highp float; uniform float uAlpha; varying vec3 vN; varying vec2 vUv;
    void main(){ vec2 q = max(abs(vUv)-vN.xy+.05, 0.); float a = 1.-clamp(length(q)/(vN.z+.05),0.,1.); gl_FragColor = vec4(0.,0.,0.,a*a*.62*uAlpha); }`
  );
  const pts = prog(
    COMMON + SHADE + `attribute vec3 aPos, aNor; attribute vec2 aUv; attribute float aMat; attribute vec4 aBall; uniform float uMix, uPx, uBall; varying float vM, vG, vR, vZ; varying vec3 vC;
    void main(){
      float m = smoothstep(0.,1., clamp(uMix*1.6 - aBall.w*.6, 0., 1.));
      vM = m;
      vec3 a = place(aPos);
      float big = step(.86, fract(aBall.w*17.31));
      float r = mix(.84, .84 + fract(aBall.w*91.7)*.5, big);
      vec3 b = rotX(.38+uTilt.y)*rotY(uRot*1.0+uTime*.12+uTilt.x)*(aBall.xyz*r*uBall);
      b.y += uOffY; b.x += uOffX;
      vec3 p = mix(a, b, m);
      float k = sin(m*3.14159);
      p += k*vec3(sin(aBall.w*40.+p.y*3.), cos(aBall.w*57.+p.x*3.), sin(aBall.w*73.))*.28;
      vec3 P = p - vec3(uOffX,uOffY,0.); vZ = P.z; vC = min(shade(P, stand()*aNor, aPos, aUv, aMat), 1.); vR = fract(aBall.w*33.7);
      vG = smoothstep(-.85,.85, P.x*.8-P.y*.5+(vR-.5)*.5);
      gl_Position = project(p);
      gl_PointSize = uPx*DIST/(DIST-p.z)*mix(1.5, (.55+fract(aBall.w*7.7)*.75)*.62, m);
    }`,
    `precision highp float; uniform float uAlpha, uLift; uniform vec3 uA, uB; varying float vM, vG, vR, vZ; varying vec3 vC;
    void main(){
      vec2 q = gl_PointCoord-.5; if(vM>.02 && dot(q,q)>.25) discard;
      vec3 c = mix(vC, mix(mix(uA, uB, vG), vec3(1.), uLift*vR)*(.7+.3*smoothstep(-1.,.8,vZ)), vM);
      float a = uAlpha*mix(1., smoothstep(-1.3,.5,vZ)*.85+.15, vM);
      if(a<.05) discard;
      gl_FragColor = vec4(c*a, a);
    }`
  );

  /* ---------- the code on the screen ----------
     red = plain text, green = accent A, blue = accent B; the shader adds the colours */
  const CODE = [
    [["b", "const "], ["r", "engineer = {"]],
    [["r", "  name: "], ["g", '"Akshaj V Nair"'], ["r", ","]],
    [["r", "  role: "], ["g", '"AI Product Engineer"'], ["r", ","]],
    [["r", "  stack: ["], ["g", '"React"'], ["r", ", "], ["g", '"Python"'], ["r", "],"]],
    [["r", "  remote: "], ["b", "true"], ["r", ","]],
    [["r", "};"]],
    [],
    [["b", "await "], ["r", "engineer.ship(yourIdea);"]],
    [["g", "✓ live in production"]],
  ];
  const INK = { r: "rgb(225,0,0)", g: "rgb(0,255,0)", b: "rgb(0,0,255)", dim: "rgb(80,0,0)" };
  const total = CODE.reduce((n, l) => n + l.reduce((k, t) => k + t[1].length, 0) + 3, 0);
  const sc = document.createElement("canvas"); sc.width = 1024; sc.height = 512;
  const sx = sc.getContext("2d");
  const type = (time) => {
    // about seven seconds of typing, then a pause
    let left = Math.min(total, Math.floor((time % 11) * (total / 7)));
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.fillStyle = "#000"; sx.fillRect(0, 0, 1024, 512);
    sx.setTransform(1, 0, 0, 512 / 636, 0, 0);
    ["g", "b", "dim"].forEach((k, i) => { sx.fillStyle = INK[k]; sx.beginPath(); sx.arc(44 + i * 30, 40, 9, 0, 7); sx.fill(); });
    sx.fillStyle = "rgb(34,0,0)"; sx.fillRect(0, 76, 1024, 2);
    sx.font = '600 31px "Martian Mono", Consolas, monospace'; sx.textBaseline = "middle";
    let x = 0, y = 0, open = true;
    CODE.forEach((l, i) => {
      if (!open) return;
      y = 122 + i * 57; x = 88;
      sx.fillStyle = INK.dim; sx.fillText(i + 1, 34, y);
      l.forEach(([k, s]) => { const part = s.slice(0, Math.max(0, left)); left -= s.length; sx.fillStyle = INK[k]; sx.fillText(part, x, y); x += sx.measureText(part).width; });
      left -= 3;
      if (left <= 0) open = false;
    });
    if (time % 1 < 0.6) { sx.fillStyle = INK.g; sx.fillRect(x + 4, y - 20, 15, 38); }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sc);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

  /* ---------- particles: spread evenly over every surface ---------- */
  const N = small ? 18000 : 42000, V = 9, tris = body.length / (V * 3), sum = new Float32Array(tris);
  let area = 0;
  for (let i = 0; i < tris; i++) {
    const o = i * V * 3, e = [0, 1, 2].map((k) => body[o + V + k] - body[o + k]), f = [0, 1, 2].map((k) => body[o + 2 * V + k] - body[o + k]);
    sum[i] = area += Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2;
  }
  const data = new Float32Array(N * 13), order = Array.from({ length: N }, (_, i) => i), GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = 0, t = 0; i < N; i++) {
    const goal = ((i + Math.random()) / N) * area;
    while (t < tris - 1 && sum[t] < goal) t++;
    let u = Math.random(), v = Math.random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const o = t * V * 3;
    for (let k = 0; k < V; k++) data[i * 13 + k] = body[o + k] * (1 - u - v) + body[o + V + k] * u + body[o + 2 * V + k] * v;
    const s = order[i], y = 1 - (s / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = GA * s;
    data.set([Math.cos(a) * r, y, Math.sin(a) * r, Math.random()], i * 13 + 9);
  }
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const make = (arr) => ({ b: buf(new Float32Array(arr)), n: arr.length / V });
  const bodyB = make(body), lineB = make(lines), shadeB = make(shade), ptsB = { b: buf(data), n: N };
  const LAY = [["aPos", 3, 0], ["aNor", 3, 12], ["aUv", 2, 24], ["aMat", 1, 32], ["aBall", 4, 36]];
  const paint = (s, m, stride, mode) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    const used = LAY.filter(([k]) => s.a[k] >= 0);
    used.forEach(([k, n, o]) => { gl.enableVertexAttribArray(s.a[k]); gl.vertexAttribPointer(s.a[k], n, gl.FLOAT, false, stride, o); });
    gl.drawArrays(mode, 0, m.n);
    used.forEach(([k]) => gl.disableVertexAttribArray(s.a[k]));
  };

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  let H = 0, frame;
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
    const w = Math.round(canvas.clientWidth * d); H = Math.round(canvas.clientHeight * d);
    canvas.width = w; canvas.height = H; gl.viewport(0, 0, w, H);
    const asp = w / H, tall = asp < 0.8;
    // framing: centred on desktop, above the copy on phones
    // (the copy takes the bottom 415px there, the nav the top 74px)
    const h = canvas.clientHeight, room = Math.max(120, h - 489);
    const half = tall ? Math.max(1.1, 0.98 / asp, (0.56 * h) / room) : Math.max(1.13, 1.92 / asp);
    frame = {
      asp, half, x: tall ? -0.12 : 0.14, off: tall ? half * (1 - (148 + room) / h) : 0.02, ballY: tall ? half * 0.28 : 0,
      ball: (tall ? Math.min(1, (half * asp) / 0.98) : half / 1.13) * 0.8, // the globe sits a little further back
    };
  };
  resize();

  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let typed = -1;
  const draw = (p, time, tx, ty, A = [1, 1, 1], B = A, lift = 0) => {
    // p: 0 laptop → 0.5 globe → 1 laptop
    const rot = ss(0.06, 0.24, p) * 0.36 + ss(0.17, 0.83, p) * (Math.PI * 2 - 0.72) + ss(0.76, 0.94, p) * 0.36;
    const mix = ss(0.15, 0.4, p) - ss(0.6, 0.85, p);
    const meshA = p < 0.5 ? 1 - ss(0.13, 0.18, p) : ss(0.82, 0.87, p);
    const tick = Math.floor(time * 14);
    if (tick !== typed && mix < 1) { typed = tick; type(time); }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const set = (s, alpha) => {
      gl.useProgram(s.p);
      const one = { uRot: rot, uAspect: frame.asp, uHalf: frame.half, uOffX: frame.x * (1 - mix), uOffY: frame.off * (1 - mix) + frame.ballY * mix, uTime: time, uLift: lift, uAlpha: alpha, uMix: mix, uBall: frame.ball, uPx: Math.sqrt(area / N) * 0.72 * (H / 2 / frame.half) };
      for (const k in one) if (s.u[k]) gl.uniform1f(s.u[k], one[k]);
      if (s.u.uTilt) gl.uniform2f(s.u.uTilt, tx, ty);
      if (s.u.uA) { gl.uniform3fv(s.u.uA, A); gl.uniform3fv(s.u.uB, B); }
    };
    if (meshA > 0) {
      gl.depthMask(false);
      set(dark, meshA); paint(dark, shadeB, 36, gl.TRIANGLES);
      set(glow, meshA); paint(glow, lineB, 36, gl.TRIANGLES);
      gl.depthMask(true);
    }
    if (meshA < 1) {
      set(pts, 1 - ss(0.7, 1, meshA)); paint(pts, ptsB, 52, gl.POINTS);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }
    if (meshA > 0) {
      set(mesh, meshA);
      // while fading, lay down depth first so the inside does not show through
      if (meshA < 1) { gl.colorMask(false, false, false, false); paint(mesh, bodyB, 36, gl.TRIANGLES); gl.colorMask(true, true, true, true); }
      paint(mesh, bodyB, 36, gl.TRIANGLES);
    }
  };
  draw(0.2, 0, 0, 0); // compile everything now, not in the middle of the first scroll
  return { draw, resize };
};
