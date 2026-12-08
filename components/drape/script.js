/* CH.drape: the four brand colours folding over each other, drawn live with WebGL.
   <div class="ch-drape" data-drape="circle|knowledge|workflow|task">…content…</div>
   The canvas renders at half resolution (the folds are soft anyway), at most 30 frames a second, only while
   on screen; under reduced motion it draws one still frame. Without WebGL the CSS fields stand in. */
(() => {
  const PALETTES = {
    circle: ['brand-blue', 'brand-violet', 'brand-red', 'brand-orange'],
    knowledge: ['brand-blue', 'chart-3', 'brand-violet', 'brand-blue'],
    workflow: ['brand-violet', 'brand-blue', 'brand-red', 'brand-violet'],
    task: ['brand-orange', 'brand-red', 'brand-violet', 'brand-orange'],
  };

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform float uLight;
uniform float uSeed;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uBg;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.55;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = mat2(1.5, 1.1, -1.1, 1.5) * p + 0.21; a *= 0.48; }
  return v;
}
vec3 palette(float t){
  t = fract(t) * 4.0;
  vec3 c = mix(uC0, uC1, smoothstep(0.0, 1.0, t));
  c = mix(c, uC2, smoothstep(1.0, 2.0, t));
  c = mix(c, uC3, smoothstep(2.0, 3.0, t));
  return mix(c, uC0, smoothstep(3.0, 4.0, t));
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * 0.035 + uSeed;
  vec2 q = vec2(fbm(p * 0.62 + vec2(0.0, t)), fbm(p * 0.62 + vec2(5.2, -t * 0.8)));
  vec2 r = vec2(fbm(p * 0.74 + 1.55 * q + vec2(1.7, 9.2) + 0.5 * t), fbm(p * 0.74 + 1.55 * q + vec2(8.3, 2.8) - 0.4 * t));
  float f = fbm(p * 0.58 + 1.45 * r);
  /* Folds: broad bands across the warped field, lit on one side and shaded on the other. */
  float phase = f * 1.25 + r.x * 0.7 + q.y * 0.35;
  float band = 0.5 + 0.5 * sin(6.2831 * phase);
  float slope = cos(6.2831 * phase);
  vec3 col = palette(f * 1.9 + q.x * 0.8 + t * 0.08);
  col *= mix(0.70, 1.10, smoothstep(0.0, 1.0, band));
  col += 0.16 * pow(max(slope, 0.0), 10.0) * (1.0 - 0.4 * uLight);
  col = mix(col, vec3(1.0), uLight * 0.22);
  float edge = smoothstep(1.45, 0.2, length(p * vec2(0.78, 1.0)));
  col = mix(uBg, col, mix(0.62, 0.95, edge) * mix(1.0, 0.86, uLight));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.012;
  gl_FragColor = vec4(col, 1.0);
}`;

  const rgb = (str) => {
    const m = str.match(/rgba?\(([^)]+)\)/);
    if (m) { const [r, g, b] = m[1].split(/[ ,/]+/).map(Number); return [r / 255, g / 255, b / 255]; }
    const c = str.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
    return c ? [Number(c[1]), Number(c[2]), Number(c[3])] : [0.5, 0.5, 0.5];
  };

  function colours(el) {
    const probe = document.createElement('span');
    probe.className = 'ch-drape-probe';
    el.append(probe);
    const names = PALETTES[el.dataset.drape] || PALETTES.circle;
    const out = names.map((n) => { probe.style.setProperty('color', `var(--${n})`); return rgb(getComputedStyle(probe).color); });
    probe.style.setProperty('color', 'var(--drape-ground)');
    const bg = rgb(getComputedStyle(probe).color);
    probe.remove();
    const light = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2] > 0.5 ? 1 : 0;
    return { cs: out, bg, light };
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
    const u = Object.fromEntries(['uRes', 'uTime', 'uLight', 'uSeed', 'uC0', 'uC1', 'uC2', 'uC3', 'uBg'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1f(u.uSeed, Number(el.dataset.seed || Math.random() * 40));

    let pal = colours(el);
    const applyColours = () => {
      pal = colours(el);
      gl.uniform3fv(u.uC0, pal.cs[0]); gl.uniform3fv(u.uC1, pal.cs[1]); gl.uniform3fv(u.uC2, pal.cs[2]); gl.uniform3fv(u.uC3, pal.cs[3]);
      gl.uniform3fv(u.uBg, pal.bg);
      gl.uniform1f(u.uLight, pal.light);
    };
    applyColours();

    const scale = 0.5;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(el.clientWidth * dpr * scale));
      const h = Math.max(1, Math.round(el.clientHeight * dpr * scale));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u.uRes, w, h);
    };
    resize();

    let visible = false, raf = 0, last = 0;
    const start = performance.now() - Number(el.dataset.offset || 0) * 1000;
    const draw = (now) => {
      gl.uniform1f(u.uTime, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - last >= 33) { last = now; draw(now); }
      if (CH.motionOK()) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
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
