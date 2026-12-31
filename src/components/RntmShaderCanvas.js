const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uInvert;
uniform float uIntensity;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec2 m = (uMouse - 0.5) * 0.45;
  float t = uTime * 0.14;

  float n1 = fbm(p * 1.4 + vec2(t, -t * 0.55) + m);
  float n2 = fbm(p * 2.05 - vec2(n1 * 0.82, t * 0.72));
  float wave = smoothstep(0.22, 0.86, n2);

  float grad = uInvert > 0.5
    ? smoothstep(0.08, 0.90, uv.y + (wave - 0.5) * 0.32)
    : smoothstep(0.10, 0.95, (1.0 - uv.y) * 0.64 + wave * 0.44);

  vec3 blackCol      = vec3(0.0588, 0.0, 0.0);      // #0f0000
  vec3 burntOrange   = vec3(0.4784, 0.1216, 0.0196); // #7A1F05
  vec3 midOrange     = vec3(0.7059, 0.2157, 0.0549); // #B4370E
  vec3 primaryOrange = vec3(1.0, 0.2902, 0.0);       // #FF4A00

  vec3 col = mix(blackCol, burntOrange, smoothstep(0.10, 0.42, grad));
  col = mix(col, midOrange, smoothstep(0.38, 0.72, grad));
  col = mix(col, primaryOrange, smoothstep(0.65, 0.96, grad));
  col = mix(blackCol, col, uIntensity);

  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.08;
  col = clamp(col + grain, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function initRntmShader(container, { invert = false, intensity = 1.0 } = {}) {
  if (!container) return () => {};
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const canvas = document.createElement('canvas');
  canvas.className = 'rntm-shader-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.replaceChildren(canvas);

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return () => {};

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uInvert = gl.getUniformLocation(prog, 'uInvert');
  const uIntensity = gl.getUniformLocation(prog, 'uIntensity');

  let mx = 0.5;
  let my = 0.5;
  let tx = 0.5;
  let ty = 0.5;
  let visible = true;
  let raf = 0;
  const start = performance.now();

  const onMove = (e) => {
    tx = e.clientX / Math.max(window.innerWidth, 1);
    ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const resize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.0 : 1.5);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible && !raf && !reducedMotion) {
      raf = requestAnimationFrame(frame);
    }
  });
  io.observe(container);

  const frame = (now) => {
    raf = 0;
    if (!visible || !canvas.isConnected) return;
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uInvert, invert ? 1.0 : 0.0);
    gl.uniform1f(uIntensity, intensity);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!reducedMotion) {
      raf = requestAnimationFrame(frame);
    }
  };

  resize();
  frame(performance.now());

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    ro.disconnect();
    io.disconnect();
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
