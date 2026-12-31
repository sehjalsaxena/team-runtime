const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uProgress;
uniform float uTime;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = uv * vec2(aspect, 1.0) * 3.2;

  float n = fbm(p + vec2(uTime * 0.4, -uTime * 0.25));
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 60.0) - 0.5) * 0.08;

  // Progress 0..0.5: burn in from bottom/noise; 0.5..1.0: burn away upward
  float field = uv.y * 0.55 + n * 0.45;
  float alpha = 0.0;
  float edge = 0.0;

  if (uProgress <= 0.5) {
    float t = uProgress * 2.0;
    float thresh = mix(-0.15, 1.15, t);
    alpha = smoothstep(thresh + 0.14, thresh - 0.06, field);
    edge = smoothstep(0.18, 0.0, abs(field - thresh));
  } else {
    float t = (uProgress - 0.5) * 2.0;
    float thresh = mix(-0.15, 1.15, t);
    alpha = 1.0 - smoothstep(thresh + 0.14, thresh - 0.06, field);
    edge = smoothstep(0.18, 0.0, abs(field - thresh));
  }

  vec3 darkCol = vec3(0.0588, 0.0, 0.0); // #0f0000
  vec3 redCol = vec3(1.0, 0.2902, 0.0);  // #ff4a00
  vec3 col = mix(darkCol, redCol, clamp(edge * 1.45, 0.0, 1.0)) + grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(alpha, 0.0, 1.0));
}
`;

export function runBurnTransition({ onSwap, lenis } = {}) {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion) {
    if (onSwap) onSwap();
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const html = document.documentElement;
    html.classList.add('ptx-burn', 'lenis-stopped');
    if (lenis) lenis.stop();

    const layer = document.createElement('div');
    layer.className = 'ptx-bt-layer';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    layer.appendChild(canvas);
    document.body.appendChild(layer);

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
    if (!gl) {
      if (onSwap) onSwap();
      layer.remove();
      html.classList.remove('ptx-burn', 'lenis-stopped');
      if (lenis) lenis.start();
      resolve();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);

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
    const uProgress = gl.getUniformLocation(prog, 'uProgress');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const isDesktop = window.innerWidth >= 1024;
    const duration = isDesktop ? 820 : 1150;
    const start = performance.now();
    let swapped = false;

    const tick = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);

      if (!swapped && p >= 0.48) {
        swapped = true;
        try {
          if (onSwap) onSwap();
        } catch (err) {
          console.error(err);
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uProgress, p);
      gl.uniform1f(uTime, elapsed / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        layer.remove();
        html.classList.remove('ptx-burn', 'lenis-stopped');
        if (lenis) lenis.start();
        resolve();
      }
    };

    requestAnimationFrame(tick);
  });
}
