/* =========================================================
   HERO SCENE: raw WebGL, no deps.
   A chrome “A” is drawn as a relief mesh (image + depth map).
   Scrubbing turns it, breaks it into particles, spins them as a
   globe, then reassembles the letter.
   ========================================================= */
window.HeroScene = (canvas, img, depthImg, opts = {}) => {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const small = opts.small;

  const COMMON = `
    precision highp float;
    uniform sampler2D uDepth; uniform float uRot, uAspect, uHalf, uOffY, uTime; uniform vec2 uTilt;
    const float DIST = 5.0;
    mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
    mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
    vec3 relief(vec2 uv){ float d = texture2D(uDepth, uv).r; return vec3((uv.x-.5)*1.524, 1.-uv.y*2., d*.5-.1); }
    vec4 project(vec3 p){ float w = DIST - p.z; return vec4(p.x*DIST/(uHalf*uAspect), p.y*DIST/uHalf, (-p.z*.2)*w, w); }
  `;
  const FRAG_COL = `
    precision highp float;
    uniform sampler2D uTex, uDepth; uniform float uAlpha, uLift; uniform vec3 uA, uB;
    // two coloured lamps: A catches the bevels that face left, B the ones that face right
    vec4 shade(vec2 uv){
      vec4 c = texture2D(uTex, uv);
      float nx = texture2D(uDepth, uv+vec2(.008,0.)).r - texture2D(uDepth, uv-vec2(.008,0.)).r;
      float l = dot(c.rgb, vec3(.3,.59,.11));
      vec3 g = mix(uA, uB, smoothstep(.2,.8, uv.x*.75+uv.y*.25));
      c.rgb = mix(c.rgb, g*l*1.5 + l*l*.45, .62) + (uA*max(0.,nx) + uB*max(0.,-nx))*1.5;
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
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u, a: (n) => gl.getAttribLocation(p, n) };
  };

  const mesh = prog(
    COMMON + `attribute vec2 aUv; varying vec2 vUv;
    void main(){ vUv=aUv; vec3 p = rotX(uTilt.y)*rotY(uRot+uTilt.x)*relief(aUv); p.y += uOffY; gl_Position = project(p); }`,
    FRAG_COL + `varying vec2 vUv;
    void main(){ vec4 c = shade(vUv); c.a *= uAlpha; if(c.a<.01) discard; gl_FragColor = vec4(c.rgb*c.a, c.a); }`
  );
  const pts = prog(
    COMMON + `attribute vec2 aUv; attribute vec4 aBall; uniform float uMix, uPx, uBall; varying vec2 vUv; varying float vM, vZ, vG, vR;
    void main(){
      vUv = aUv;
      float m = smoothstep(0.,1., clamp(uMix*1.6 - aBall.w*.6, 0., 1.));
      vM = m;
      vec3 a = rotY(uRot+uTilt.x)*relief(aUv); a = rotX(uTilt.y)*a; a.y += uOffY;
      float big = step(.86, fract(aBall.w*17.31));
      float r = mix(.84, .84 + fract(aBall.w*91.7)*.5, big);
      vec3 b = rotX(.38+uTilt.y)*rotY(uRot*1.0+uTime*.12+uTilt.x)*(aBall.xyz*r*uBall);
      vec3 p = mix(a, b, m);
      float k = sin(m*3.14159);
      p += k*vec3(sin(aBall.w*40.+p.y*3.), cos(aBall.w*57.+p.x*3.), sin(aBall.w*73.))*.28;
      vZ = p.z; vR = fract(aBall.w*33.7);
      vG = smoothstep(-.85,.85, p.x*.8-p.y*.5+(vR-.5)*.5);
      gl_Position = project(p);
      gl_PointSize = uPx*DIST/(DIST-p.z)*mix(1.35, (.55+fract(aBall.w*7.7)*.75)*1.55, m);
    }`,
    FRAG_COL + `varying vec2 vUv; varying float vM, vZ, vG, vR;
    void main(){
      vec2 q = gl_PointCoord-.5; if(vM>.02 && dot(q,q)>.25) discard;
      vec4 c = shade(vUv);
      c.rgb = mix(c.rgb, mix(mix(uA, uB, vG), vec3(1.), uLift*vR)*(.7+.3*smoothstep(-1.,.8,vZ)), vM);
      c.a *= uAlpha*mix(1., smoothstep(-1.3,.5,vZ)*.85+.15, vM);
      if(c.a<.05) discard;
      gl_FragColor = vec4(c.rgb*c.a, c.a);
    }`
  );

  const tex = (unit, src) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  };
  tex(0, img);
  tex(1, depthImg);

  const buf = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };

  // relief mesh grid
  const GX = 190, GY = 250, uv = new Float32Array((GX + 1) * (GY + 1) * 2), idx = new Uint16Array(GX * GY * 6);
  for (let y = 0, i = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { uv[i++] = x / GX; uv[i++] = y / GY; }
  for (let y = 0, i = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
    const a = y * (GX + 1) + x, b = a + GX + 1;
    idx.set([a, b, a + 1, a + 1, b, b + 1], i); i += 6;
  }
  const meshB = buf(gl.ARRAY_BUFFER, uv), idxB = buf(gl.ELEMENT_ARRAY_BUFFER, idx);

  // particles: one per sampled pixel inside the letter
  const PW = small ? 192 : 292, PH = small ? 252 : 383;
  const c2 = document.createElement("canvas"); c2.width = PW; c2.height = PH;
  const cx = c2.getContext("2d", { willReadFrequently: true });
  cx.drawImage(img, 0, 0, PW, PH);
  const px = cx.getImageData(0, 0, PW, PH).data, keep = [];
  for (let i = 0; i < PW * PH; i++) if (px[i * 4 + 3] > 120) keep.push(i);
  const N = keep.length, data = new Float32Array(N * 6), GA = Math.PI * (3 - Math.sqrt(5));
  const order = keep.map((_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  keep.forEach((k, i) => {
    const s = order[i], y = 1 - (s / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = GA * s;
    data.set([((k % PW) + 0.5) / PW, (((k / PW) | 0) + 0.5) / PH, Math.cos(t) * r, y, Math.sin(t) * r, Math.random()], i * 6);
  });
  const ptsB = buf(gl.ARRAY_BUFFER, data);

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

  let W = 0, H = 0, frame;
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
    W = Math.round(canvas.clientWidth * d); H = Math.round(canvas.clientHeight * d);
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    const asp = W / H, tall = asp < 0.8;
    // framing: centred on desktop, above the copy on phones
    // (the copy takes the bottom 415px there, the nav the top 74px)
    const h = canvas.clientHeight, room = Math.max(120, h - 489);
    const half = tall ? Math.max(1.3, 0.72 / asp, (0.526 * h) / room) : 1.13;
    frame = { asp, half, off: tall ? half * (1 - (148 + room) / h) : 0.04, ballY: tall ? half * 0.28 : 0, ball: tall ? Math.min(1, (half * asp) / 0.98) : 1 };
  };
  resize();

  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const draw = (p, time, tx, ty, A = [1, 1, 1], B = A, lift = 0) => {
    // p: 0 letter → 0.5 globe → 1 letter
    const turnIn = ss(0.06, 0.24, p), turnOut = ss(0.76, 0.94, p);
    const rot = turnIn * 0.36 + ss(0.17, 0.83, p) * (Math.PI * 2 - 0.72) + turnOut * 0.36;
    const mix = ss(0.15, 0.4, p) - ss(0.6, 0.85, p);
    const meshA = p < 0.5 ? 1 - ss(0.13, 0.18, p) : ss(0.82, 0.87, p);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const off = frame.off * (1 - mix) + frame.ballY * mix;
    const set = (s) => {
      gl.useProgram(s.p);
      gl.uniform1i(s.u.uTex, 0); gl.uniform1i(s.u.uDepth, 1);
      gl.uniform1f(s.u.uRot, rot); gl.uniform1f(s.u.uAspect, frame.asp); gl.uniform1f(s.u.uHalf, frame.half);
      gl.uniform1f(s.u.uOffY, off); if (s.u.uTime) gl.uniform1f(s.u.uTime, time);
      gl.uniform2f(s.u.uTilt, tx, ty);
      gl.uniform3fv(s.u.uA, A); gl.uniform3fv(s.u.uB, B); if (s.u.uLift) gl.uniform1f(s.u.uLift, lift);
    };
    if (meshA < 1) {
      set(pts);
      gl.uniform1f(pts.u.uMix, mix); gl.uniform1f(pts.u.uBall, frame.ball); gl.uniform1f(pts.u.uAlpha, 1 - ss(0.7, 1, meshA));
      gl.uniform1f(pts.u.uPx, (2 / PH) * (H / 2 / frame.half));
      gl.bindBuffer(gl.ARRAY_BUFFER, ptsB);
      const a = pts.a("aUv"), b = pts.a("aBall");
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 4, gl.FLOAT, false, 24, 8);
      gl.drawArrays(gl.POINTS, 0, N);
      gl.disableVertexAttribArray(a); gl.disableVertexAttribArray(b);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }
    if (meshA > 0) {
      set(mesh);
      gl.uniform1f(mesh.u.uAlpha, meshA);
      gl.bindBuffer(gl.ARRAY_BUFFER, meshB);
      const a = mesh.a("aUv");
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxB);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(a);
    }
  };
  return { draw, resize };
};
