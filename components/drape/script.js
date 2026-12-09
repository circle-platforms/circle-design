/* CH.drape: shot silk, lit. A height field of long diagonal folds is shaded like satin under one soft light: the two
   thread colours trade places as a fold turns towards or away from the light (shot silk), the shadows keep their
   colour, and the crests catch a pale glint. No blur – the folds are drawn crisp, at half size.
   <div class="ch-drape" data-drape="circle|knowledge|workflow|task" data-fade=".6" data-intensity="1" data-speed="32">…</div>
   Time only enters as an angle: the folds travel one wavelength per loop and are back exactly where they began. The
   cloth thins into the ground towards the top (data-fade, 0–1), where text sits. At most 30 frames a second, only while
   on screen; reduced motion draws one still frame. Without WebGL the CSS fields stand in. */
(() => {
  /* Two thread colours for each area: [warp, weft], each a brand colour or a mix of two. */
  const PALETTES = {
    circle: [['brand-blue', 'brand-violet', 0.5], ['brand-red', 'brand-violet', 0.4]],
    knowledge: [['brand-blue', 'brand-blue', 0], ['chart-3', 'brand-blue', 0.25]],
    workflow: [['brand-violet', 'brand-violet', 0], ['brand-blue', 'brand-violet', 0.3]],
    task: [['brand-orange', 'brand-orange', 0], ['brand-red', 'brand-violet', 0.2]],
  };

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uAngle;
uniform float uSeed;
uniform float uFade;
uniform float uIntensity;
uniform vec3 uPaper;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uDeepA;
uniform vec3 uDeepB;
uniform vec3 uGlint;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.6;
  for (int i = 0; i < 2; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 0.17; a *= 0.4; }
  return v;
}
/* A point on a closed orbit: k turns per loop, so every offset comes back to where it started. */
vec2 orbit(float r, float k){ return r * vec2(cos(uAngle * k), sin(uAngle * k)); }
/* The cloth: long folds across the diagonal, their spacing and bend set by slow noise. The first set travels one
   wavelength per loop, the second runs against it, a third crosses both. */
float height(vec2 p){
  vec2 s = vec2(uSeed, uSeed * 1.37);
  float n1 = fbm(p * 0.62 + s + orbit(0.20, 1.0));
  float n2 = fbm(p * 0.85 + s.yx + vec2(5.2, 1.3) + orbit(0.16, -1.0));
  /* The folds lean a little differently from place to place, so they sweep in curves, not stripes. */
  float lean = 0.64 + 0.55 * (n2 - 0.42);
  float d1 = dot(p, vec2(cos(lean), sin(lean)));
  float d2 = dot(p, vec2(-0.45, 0.89));
  /* Broad swells with a tighter crest than trough, like cloth that hangs; finer creases ride on them. */
  float w1 = 0.5 + 0.5 * sin(d1 * 4.2 + 8.4 * n1 - uAngle);
  float h = 1.10 * pow(w1, 1.7);
  h += 0.22 * sin(d1 * 8.9 - 6.0 * n2 + 1.7 + uAngle);
  h += 0.15 * sin(d2 * 5.6 + 7.4 * n1 + 0.6 + uAngle);
  return h;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float m = min(uRes.x, uRes.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / m;
  float e = 2.0 / m;
  float h0 = height(p);
  vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0)) - h0) / e * 0.26, -(height(p + vec2(0.0, e)) - h0) / e * 0.26, 1.0));
  /* One soft light from the upper left, the eye straight on. */
  vec3 L = normalize(vec3(-0.46, 0.56, 0.69));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 30.0);
  float graze = pow(1.0 - n.z, 2.0);
  /* Shot silk: which thread shows depends on which way the fold faces. */
  float thread = smoothstep(-0.42, 0.42, dot(n.xy, vec2(0.78, -0.62)));
  vec3 lit = mix(uA, uB, thread);
  vec3 shade = mix(uDeepA, uDeepB, thread);
  vec3 col = mix(shade, lit, smoothstep(0.22, 0.92, diff));
  col = mix(col, uGlint, clamp(0.62 * spec + 0.18 * graze * smoothstep(0.55, 0.95, diff), 0.0, 1.0));
  /* The cloth thins into the ground towards the top. */
  float fade = mix(1.0, smoothstep(1.08, 0.10, uv.y), uFade);
  vec3 outc = mix(uPaper, col, clamp(uIntensity * fade, 0.0, 1.0));
  gl_FragColor = vec4(outc, 1.0);
}`;

  const rgb = (str) => {
    const m = str.match(/rgba?\(([^)]+)\)/);
    if (m) { const [r, g, b] = m[1].split(/[ ,/]+/).map(Number); return [r / 255, g / 255, b / 255]; }
    const c = str.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
    return c ? [Number(c[1]), Number(c[2]), Number(c[3])] : [0.5, 0.5, 0.5];
  };
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /* Light-theme tokens darkened for text are lifted until their strongest channel is full: cloth wants the pure colour. */
  const lift = (c) => { const k = 1 / Math.max(0.001, ...c); return c.map((v) => Math.min(1, v * k)); };

  function colours(el) {
    const probe = document.createElement('span');
    probe.className = 'ch-drape-probe';
    el.append(probe);
    const read = (name) => { probe.style.setProperty('color', `var(--${name})`); return rgb(getComputedStyle(probe).color); };
    const [[a1, a2, ka], [b1, b2, kb]] = PALETTES[el.dataset.drape] || PALETTES.circle;
    const warp = mixc(lift(read(a1)), lift(read(a2)), ka);
    const weft = mixc(lift(read(b1)), lift(read(b2)), kb);
    const paper = read('drape-ground');
    probe.remove();
    const dark = 0.2126 * paper[0] + 0.7152 * paper[1] + 0.0722 * paper[2] < 0.5;
    const white = [1, 1, 1];
    /* Light ground: pearl satin – pale threads, shadows that keep their colour, white glints. Dark ground: satin in
       low light – the shadows sink into the ground, the lit sides are muted colour, the glints a pale tint. */
    return dark
      ? { paper, a: mixc(paper, warp, 0.44), b: mixc(paper, weft, 0.40), deepA: mixc(paper, warp, 0.08), deepB: mixc(paper, weft, 0.07), glint: mixc(mixc(warp, weft, 0.5), white, 0.62) }
      : { paper, a: mixc(paper, warp, 0.20), b: mixc(paper, weft, 0.15), deepA: mixc(paper, warp, 0.46), deepB: mixc(paper, weft, 0.36), glint: white };
  }

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function mount(el) {
    const canvas = document.createElement('canvas');
    canvas.className = 'ch-drape-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) { el.classList.add('is-fallback'); return; }
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      console.warn('[drape] falling back to CSS', err);
      el.classList.add('is-fallback');
      return;
    }
    el.prepend(canvas);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const names = ['uRes', 'uAngle', 'uSeed', 'uFade', 'uIntensity', 'uPaper', 'uA', 'uB', 'uDeepA', 'uDeepB', 'uGlint'];
    const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1f(u.uSeed, Number(el.dataset.seed ?? Math.random() * 40));
    const num = (key, fallback, lo, hi) => { const v = Number(el.dataset[key]); return Number.isFinite(v) && el.dataset[key] !== undefined ? Math.min(hi, Math.max(lo, v)) : fallback; };
    gl.uniform1f(u.uFade, num('fade', 0.6, 0, 1));
    gl.uniform1f(u.uIntensity, num('intensity', 1, 0, 1));
    const loop = num('speed', 32, 0, 600);

    const applyColours = () => {
      const c = colours(el);
      gl.uniform3fv(u.uPaper, c.paper); gl.uniform3fv(u.uA, c.a); gl.uniform3fv(u.uB, c.b);
      gl.uniform3fv(u.uDeepA, c.deepA); gl.uniform3fv(u.uDeepB, c.deepB); gl.uniform3fv(u.uGlint, c.glint);
    };
    applyColours();

    /* Half size: the folds are smooth, the browser's own scaling is enough. */
    const resize = () => {
      const k = Math.min(devicePixelRatio || 1, 2) * 0.5;
      const w = Math.max(1, Math.round(canvas.clientWidth * k));
      const h = Math.max(1, Math.round(canvas.clientHeight * k));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u.uRes, w, h);
    };
    resize();

    let visible = false, raf = 0, last = 0;
    const start = performance.now() - num('offset', 0, 0, 1e6) * 1000;
    const draw = (now) => {
      const turns = loop > 0 ? ((now - start) / 1000) / loop : 0;
      gl.uniform1f(u.uAngle, 6.2831853 * (turns % 1));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const tick = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - last >= 33) { last = now; draw(now); }
      if (CH.motionOK() && loop > 0) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const still = () => draw(performance.now());

    new ResizeObserver(() => { resize(); still(); }).observe(el);
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '100px' }).observe(el);
    document.addEventListener('visibilitychange', kick);
    /* Theme changes (the page, a stage, the system): read the colours again. */
    const recolour = () => { applyColours(); still(); kick(); };
    new MutationObserver(recolour).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme', 'data-motion'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
    still();
  }

  CH.init('.ch-drape', mount);
})();
