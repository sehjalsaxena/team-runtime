const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

uniform vec2 uRes;
uniform vec4 uWordRect; // x=left, y=bottom, z=width, w=height (GL pixels)
uniform float uProgress; // 0..1 burn sweep left->right
uniform float uReveal;   // 0..1 backdrop dissolve into landing page
uniform float uIgnite;   // 0..1 initial corner ignition glow
uniform float uTime;
uniform sampler2D tLetters;
uniform sampler2D tSlash;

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
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.05;
    a *= 0.5;
  }
  return v;
}

float sampleWord(vec2 wuv) {
  if (wuv.x < 0.0 || wuv.x > 1.0 || wuv.y < 0.0 || wuv.y > 1.0) return 0.0;
  float l = texture2D(tLetters, wuv).a;
  float s = texture2D(tSlash, wuv).a;
  return max(l, s);
}

// Signed burn distance: positive is unburnt (right), negative is burnt away (left).
float getBurnDist(vec2 wuv, float front) {
  vec2 np = vec2(wuv.x * 5.2, wuv.y * 1.25);
  float n1 = fbm(np + vec2(1.7, -uTime * 0.04));
  float n2 = fbm(np * 3.4 + vec2(-uTime * 0.12, uTime * 0.20));
  float n3 = fbm(np * 8.5 + vec2(uTime * 0.35, -uTime * 0.65));
  // Diagonal slant: lower edge of each letter burns slightly ahead of the top
  float field = wuv.x * 0.90 + wuv.y * 0.10
    + (n1 - 0.5) * 0.24
    + (n2 - 0.5) * 0.115
    + (n3 - 0.5) * 0.042;
  return field - front;
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 wuv = (fc - uWordRect.xy) / max(uWordRect.zw, vec2(1.0));

  float inPad = step(-0.20, wuv.x) * step(wuv.x, 1.20) * step(-0.65, wuv.y) * step(wuv.y, 2.45);

  float lettersA = 0.0;
  float slashA = 0.0;
  if (wuv.x >= 0.0 && wuv.x <= 1.0 && wuv.y >= 0.0 && wuv.y <= 1.0) {
    lettersA = texture2D(tLetters, wuv).a;
    slashA = texture2D(tSlash, wuv).a;
  }
  float wordA = max(lettersA, slashA);

  float front = mix(-0.22, 1.26, uProgress);
  float dist = getBurnDist(wuv, front);

  float bgGrain = (hash(fc + fract(uTime) * 43.0) - 0.5) * 0.02;
  vec3 bgCol = clamp(vec3(0.0588, 0.0, 0.0) + bgGrain, 0.0, 1.0);

  // #F5F1EA letters, #FF4A00 slash
  vec3 whiteLetter = vec3(0.9608, 0.9451, 0.9176);
  vec3 orangeSlash = vec3(1.0, 0.2902, 0.0);
  vec3 baseLogo = mix(whiteLetter, orangeSlash, clamp(slashA / max(wordA, 0.001), 0.0, 1.0));

  float unburnt = smoothstep(-0.002, 0.006, dist);

  float scorchHeat = smoothstep(0.145, 0.024, dist);
  float brownBand = smoothstep(0.088, 0.020, dist);
  float charCrust = smoothstep(0.044, 0.009, dist);
  vec3 tanCol = vec3(0.76, 0.45, 0.19);
  vec3 brownCol = vec3(0.30, 0.095, 0.02);
  vec3 charCol = vec3(0.032, 0.008, 0.004);

  vec3 paperCol = mix(baseLogo, tanCol, scorchHeat * 0.85);
  paperCol = mix(paperCol, brownCol, brownBand * 0.95);
  paperCol = mix(paperCol, charCol, charCrust * 0.98);

  float hotSpot = fbm(vec2(wuv.x * 36.0 - uTime * 2.2, wuv.y * 14.0 + uTime * 3.8));
  float flick = 0.65 + 0.72 * hotSpot;
  float emberRim = smoothstep(0.023, 0.0, abs(dist - 0.004)) * smoothstep(-0.010, 0.005, dist + 0.008);
  float whiteCore = smoothstep(0.0065, 0.0, abs(dist - 0.002)) * smoothstep(0.42, 0.78, hotSpot);
  float burnActive = smoothstep(0.0, 0.04, uProgress) * smoothstep(1.0, 0.92, uProgress);

  vec3 emberCol = mix(vec3(0.48, 0.08, 0.01), vec3(1.0, 0.29, 0.0), clamp(emberRim * 1.5, 0.0, 1.0));
  emberCol = mix(emberCol, vec3(1.0, 0.80, 0.36), clamp(whiteCore * 1.15 * flick, 0.0, 1.0));

  float flakeNoise = fbm(vec2(wuv.x * 58.0 + uTime * 0.15, wuv.y * 16.0 - uTime * 0.45));
  float flakeBand = smoothstep(-0.14, -0.006, dist) * (1.0 - smoothstep(-0.006, 0.002, dist));
  float flakeMask = wordA * flakeBand * smoothstep(0.56, 0.76, flakeNoise) * burnActive;
  float flakeEmber = smoothstep(0.68, 0.88, hotSpot) * smoothstep(-0.065, -0.005, dist);
  vec3 flakeCol = mix(vec3(0.04, 0.012, 0.006), vec3(0.95, 0.28, 0.04), flakeEmber);

  float logoAlpha = max(wordA * unburnt, flakeMask * 0.82);
  vec3 logoFinal = mix(paperCol + emberCol * emberRim * 1.45 * flick * burnActive, flakeCol, clamp(flakeMask * (1.0 - unburnt), 0.0, 1.0));

  // Soft ignition bloom at bottom-left of 'r'.
  float ignDist = length((wuv - vec2(0.012, 0.12)) * vec2(4.4, 0.9));
  float ignGlow = exp(-ignDist * 6.5) * uIgnite * (1.0 - smoothstep(0.05, 0.22, uProgress));
  float ignFlick = 0.82 + 0.28 * sin(uTime * 24.0);
  logoFinal += vec3(1.0, 0.38, 0.06) * ignGlow * ignFlick * 0.95 * wordA;

  float ignEdge = exp(-ignDist * 4.2) * uIgnite * (1.0 - smoothstep(0.06, 0.24, uProgress));
  vec3 glowAdd = vec3(0.0);
  float smokeAdd = 0.0;

  if (inPad > 0.5) {
    float nearHalo = 0.0;
    float wideHalo = 0.0;
    float flameSrc = 0.0;
    float smokeSrc = 0.0;

    // 8-tap aspect-corrected ember halo.
    vec2 hWarp = vec2(fbm(wuv * vec2(12.0, 4.0) + uTime * 0.6) - 0.5, fbm(wuv * vec2(12.0, 4.0) - uTime * 0.8) - 0.5);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7853982;
      vec2 dir = vec2(cos(a) * 0.21, sin(a) * 1.12);

      vec2 sn = wuv + dir * 0.022 + hWarp * vec2(0.012, 0.035);
      float san = sampleWord(sn);
      if (san > 0.02) {
        float sd = getBurnDist(sn, front);
        float nf = smoothstep(0.046, 0.0, abs(sd)) * (1.0 - smoothstep(0.03, 0.075, sd));
        nearHalo += san * nf * 0.145;
      }

      vec2 sw = wuv + dir * 0.072 + hWarp * vec2(0.024, 0.065);
      float saw = sampleWord(sw);
      if (saw > 0.02) {
        float sd = getBurnDist(sw, front);
        float wf = smoothstep(0.088, 0.0, abs(sd));
        wideHalo += saw * wf * 0.095;
      }
    }

    // Dithered vertical advection avoids horizontal scanline banding.
    float dither = hash(fc + fract(uTime * 11.7) * 31.0);
    float windBase = fbm(vec2(wuv.x * 16.0 - uTime * 0.65, wuv.y * 2.8 - uTime * 2.4)) - 0.5;
    float curlFine = fbm(vec2(wuv.x * 34.0 + uTime * 1.1, wuv.y * 5.2 - uTime * 4.2)) - 0.5;

    for (int i = 0; i < 16; i++) {
      float t = (float(i) + dither) / 16.0;
      float hStep = 0.010 + t * t * 0.68;
      float sway = (windBase * 0.055 + curlFine * 0.038) * (0.25 + t * 1.6);
      float vWarp = curlFine * 0.09 * t;
      vec2 fUv = wuv - vec2(sway, hStep + vWarp);
      float fa = sampleWord(fUv);
      if (fa > 0.02) {
        float fd = getBurnDist(fUv, front);
        float onFire = smoothstep(-0.044, -0.002, fd) * (1.0 - smoothstep(0.006, 0.042, fd));
        float taper = pow(1.0 - t, 1.55);
        flameSrc += fa * onFire * taper * 0.24;

        float recentlyBurnt = smoothstep(-0.38, -0.015, fd) * (1.0 - smoothstep(0.0, 0.028, fd));
        smokeSrc += fa * recentlyBurnt * (1.0 - t * 0.72) * 0.11;
      }
    }

    float flameTurb = fbm(vec2(wuv.x * 26.0 - uTime * 0.9 + windBase * 3.0, wuv.y * 2.1 - uTime * 3.8));
    float flameDetail = fbm(vec2(wuv.x * 48.0 + uTime * 1.2, wuv.y * 4.2 - uTime * 5.5));
    float flameShape = flameSrc * (0.22 + 1.15 * flameTurb + 0.55 * flameDetail) * burnActive;
    float flameMask = smoothstep(0.11, 0.52, flameShape);

    vec3 tongueCol = mix(vec3(0.46, 0.085, 0.012), vec3(1.0, 0.29, 0.0), smoothstep(0.11, 0.34, flameShape));
    tongueCol = mix(tongueCol, vec3(1.0, 0.72, 0.26), smoothstep(0.36, 0.76, flameShape));
    glowAdd += tongueCol * flameMask * 1.18;

    float bloomTotal = (nearHalo * 0.95 + wideHalo * 0.65) * (0.72 + 0.45 * flameTurb) * burnActive;
    glowAdd += mix(vec3(0.68, 0.19, 0.03), vec3(1.0, 0.34, 0.03), clamp(bloomTotal, 0.0, 1.0)) * bloomTotal;

    glowAdd += vec3(1.0, 0.29, 0.0) * (ignGlow * 0.22 + ignEdge * 0.16) * ignFlick;

    float smNoise = fbm(vec2(wuv.x * 9.5 - uTime * 0.18 + windBase * 1.4, wuv.y * 2.2 - uTime * 0.85));
    float smMask = smoothstep(0.28, 0.82, smNoise);
    smokeAdd = clamp(smokeSrc * smMask * 1.75, 0.0, 0.54);
  }

  // Fade the curtain behind already-burnt letters to reveal the hero.
  float leftClear = smoothstep(-0.10, -0.48, dist) * smoothstep(0.16, 0.62, uProgress);
  float curtainAlpha = clamp((1.0 - leftClear * 0.72) * (1.0 - smoothstep(0.0, 1.0, uReveal)), 0.0, 1.0);

  vec3 col = bgCol;
  col = mix(col, vec3(0.30, 0.085, 0.022), smokeAdd);
  col = mix(col, logoFinal, logoAlpha);
  col += glowAdd * (1.0 - logoAlpha * 0.35);

  float glowStrength = clamp(max(glowAdd.r, max(glowAdd.g, glowAdd.b)), 0.0, 1.0);
  float finalAlpha = clamp(max(curtainAlpha, max(logoAlpha, max(smokeAdd * 0.78, pow(glowStrength, 0.62)))), 0.0, 1.0);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), finalAlpha);
}
`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function createMaskTexture(gl, image) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return tex;
}

// Per-column normalized Y positions (top=0, bottom=1) of opaque logo pixels.
function buildLetterMaskGrid(lettersImg, slashImg) {
  const gw = 236;
  const gh = 45;
  const off = document.createElement('canvas');
  off.width = gw;
  off.height = gh;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(lettersImg, 0, 0, gw, gh);
  ctx.drawImage(slashImg, 0, 0, gw, gh);
  const data = ctx.getImageData(0, 0, gw, gh).data;

  const cols = Array.from({ length: gw }, () => []);
  for (let x = 0; x < gw; x++) {
    for (let y = 0; y < gh; y++) {
      const a = data[(y * gw + x) * 4 + 3];
      if (a > 120) {
        cols[x].push(y / gh);
      }
    }
  }
  return { gw, cols };
}

export function runBootIntro() {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion) return Promise.resolve();

  return new Promise((resolve) => {
    const root = document.createElement('div');
    root.className = 'rntm-boot';
    root.setAttribute('aria-hidden', 'true');

    // Mirrors .rntm-hero-wordmark-svg bounds as a fallback anchor.
    const anchor = document.createElement('div');
    anchor.className = 'rntm-boot__anchor';

    const glCanvas = document.createElement('canvas');
    glCanvas.className = 'rntm-boot__gl';

    const sparkCanvas = document.createElement('canvas');
    sparkCanvas.className = 'rntm-boot__sparks';

    root.append(anchor, glCanvas, sparkCanvas);
    document.body.appendChild(root);
    document.documentElement.classList.add('rntm-boot-lock');

    let done = false;
    let rafId = 0;
    let gl = null;
    let prog = null;
    let texLetters = null;
    let texSlash = null;
    let vbuf = null;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      document.documentElement.classList.remove('rntm-boot-lock');
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('click', finish);
      if (gl) {
        if (texLetters) gl.deleteTexture(texLetters);
        if (texSlash) gl.deleteTexture(texSlash);
        if (vbuf) gl.deleteBuffer(vbuf);
        if (prog) gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      root.remove();
      resolve();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };

    root.addEventListener('click', finish);
    window.addEventListener('keydown', onKeyDown);

    // Fallback guard if WebGL or image load stalls.
    const safetyTimer = window.setTimeout(finish, 5600);

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let sparkCtx = sparkCanvas.getContext('2d');
    let wordDomRect = anchor.getBoundingClientRect();

    const measureWordRect = () => {
      const heroSvg = document.querySelector('.rntm-hero-wordmark-svg');
      if (heroSvg) {
        const hr = heroSvg.getBoundingClientRect();
        if (hr.width > 0 && hr.height > 0) return hr;
      }
      return anchor.getBoundingClientRect();
    };

    const resize = () => {
      vw = Math.max(1, window.innerWidth);
      vh = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, vw < 768 ? 1.25 : 1.5);
      glCanvas.width = Math.round(vw * dpr);
      glCanvas.height = Math.round(vh * dpr);
      sparkCanvas.width = Math.round(vw * dpr);
      sparkCanvas.height = Math.round(vh * dpr);
      if (sparkCtx) sparkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wordDomRect = measureWordRect();
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    };

    window.addEventListener('resize', resize);
    resize();

    gl = glCanvas.getContext('webgl', { alpha: true, antialias: true, depth: false, premultipliedAlpha: false });
    if (!gl) {
      window.clearTimeout(safetyTimer);
      finish();
      return;
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      window.clearTimeout(safetyTimer);
      finish();
      return;
    }
    gl.useProgram(prog);

    vbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uWordRect = gl.getUniformLocation(prog, 'uWordRect');
    const uProgress = gl.getUniformLocation(prog, 'uProgress');
    const uReveal = gl.getUniformLocation(prog, 'uReveal');
    const uIgnite = gl.getUniformLocation(prog, 'uIgnite');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uLetters = gl.getUniformLocation(prog, 'tLetters');
    const uSlash = gl.getUniformLocation(prog, 'tSlash');

    Promise.all([
      loadImage('/brand/runtime-wordmark-letters.png'),
      loadImage('/brand/runtime-wordmark-slash.png'),
    ])
      .then(([lettersImg, slashImg]) => {
        if (done) return;

        texLetters = createMaskTexture(gl, lettersImg);
        texSlash = createMaskTexture(gl, slashImg);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texLetters);
        gl.uniform1i(uLetters, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texSlash);
        gl.uniform1i(uSlash, 1);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);

        // Once WebGL takes over painting #0f0000, drop the CSS fallback background
        root.classList.add('is-gl-ready');

        const maskGrid = buildLetterMaskGrid(lettersImg, slashImg);
        const particles = [];

        const igniteMs = 400;
        const burnMs = 2550;
        const revealStartMs = 2350;
        const revealMs = 950;
        const totalMs = Math.max(igniteMs + burnMs + 350, revealStartMs + revealMs + 80);

        let lastTs = performance.now();
        const start = lastTs;

        const spawnEmbers = (frontX, dt) => {
          const baseX = Math.max(0, Math.min(1, frontX));
          const count = Math.min(10, Math.round(dt * 190));
          for (let i = 0; i < count; i++) {
            const normX = baseX + (Math.random() - 0.5) * 0.08;
            if (normX < 0 || normX > 1) continue;
            const colIdx = Math.min(maskGrid.gw - 1, Math.max(0, Math.floor(normX * maskGrid.gw)));
            const ys = maskGrid.cols[colIdx];
            if (!ys || ys.length === 0) continue;
            const normY = ys[Math.floor(Math.random() * ys.length)];

            const px = wordDomRect.left + normX * wordDomRect.width;
            const py = wordDomRect.top + normY * wordDomRect.height;
            const isAsh = Math.random() < 0.24;

            particles.push({
              x: px + (Math.random() - 0.5) * 4,
              y: py + (Math.random() - 0.5) * 4,
              vx: (Math.random() - 0.25) * (isAsh ? 28 : 42),
              vy: -(38 + Math.random() * (isAsh ? 75 : 135)),
              life: 0,
              maxLife: isAsh ? 0.75 + Math.random() * 0.9 : 0.45 + Math.random() * 0.75,
              size: isAsh ? 1.8 + Math.random() * 2.8 : 1.1 + Math.random() * 2.3,
              phase: Math.random() * Math.PI * 2,
              isAsh,
            });
          }
        };

        const frame = (now) => {
          if (done) return;
          const elapsed = now - start;
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
          lastTs = now;

          const igniteT = Math.min(1, elapsed / igniteMs);
          const ignite = igniteT * igniteT * (3 - 2 * igniteT);

          const rawBurn = Math.max(0, Math.min(1, (elapsed - igniteMs * 0.65) / burnMs));
          const progress = rawBurn < 0.5
            ? 2.0 * rawBurn * rawBurn
            : 1.0 - Math.pow(-2.0 * rawBurn + 2.0, 2.0) / 2.0;

          const rawReveal = Math.max(0, Math.min(1, (elapsed - revealStartMs) / revealMs));
          const reveal = rawReveal * rawReveal * (3 - 2 * rawReveal);

          // Re-measure early frames in case hero layout finishes after mount.
          if (elapsed < 600) wordDomRect = measureWordRect();

          // Map DOM rect (top-left origin) -> WebGL rect (bottom-left origin)
          const glLeft = wordDomRect.left * dpr;
          const glBottom = (vh - wordDomRect.bottom) * dpr;
          const glW = wordDomRect.width * dpr;
          const glH = wordDomRect.height * dpr;

          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
          gl.uniform4f(uWordRect, glLeft, glBottom, glW, glH);
          gl.uniform1f(uProgress, progress);
          gl.uniform1f(uReveal, reveal);
          gl.uniform1f(uIgnite, ignite);
          gl.uniform1f(uTime, elapsed * 0.001);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          if (progress > 0.02 && progress < 0.94) {
            const front = -0.22 + progress * 1.48;
            spawnEmbers(front / 0.90, dt);
          } else if (elapsed > 140 && progress <= 0.02) {
            if (Math.random() < 0.45) spawnEmbers(0.015, dt * 0.6);
          }

          if (sparkCtx) {
            sparkCtx.clearRect(0, 0, vw, vh);
            for (let i = particles.length - 1; i >= 0; i--) {
              const p = particles[i];
              p.life += dt;
              if (p.life >= p.maxLife) {
                particles.splice(i, 1);
                continue;
              }
              const k = p.life / p.maxLife;
              const curl = Math.sin(elapsed * 0.006 + p.phase) * 32;
              p.x += (p.vx + curl) * dt;
              p.y += p.vy * dt;
              p.vy *= 0.985;

              const fade = (1 - k) * (1 - k) * (1 - reveal * 0.75);
              if (p.isAsh) {
                sparkCtx.fillStyle = `rgba(120, 44, 16, ${fade * 0.62})`;
                sparkCtx.fillRect(p.x, p.y, p.size * (1 - k * 0.35), p.size * 0.65);
              } else {
                const g = Math.round(220 * (1 - k * 0.85));
                const b = Math.round(135 * Math.pow(1 - k, 2.2));
                sparkCtx.fillStyle = `rgba(255, ${g}, ${b}, ${fade})`;
                sparkCtx.shadowColor = 'rgba(255, 74, 0, 0.9)';
                sparkCtx.shadowBlur = 8;
                sparkCtx.beginPath();
                sparkCtx.arc(p.x, p.y, p.size * (1 - k * 0.45), 0, Math.PI * 2);
                sparkCtx.fill();
              }
            }
            sparkCtx.shadowBlur = 0;
          }

          if (elapsed < totalMs) {
            rafId = requestAnimationFrame(frame);
          } else {
            window.clearTimeout(safetyTimer);
            finish();
          }
        };

        rafId = requestAnimationFrame(frame);
      })
      .catch(() => {
        window.clearTimeout(safetyTimer);
        finish();
      });
  });
}

/** Inline paper-burn preview with manual replay for /design. */
export function mountInlineBootPreview(container, { autoStart = true } = {}) {
  if (!container) return { replay() {}, destroy() {} };

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion) return { replay() {}, destroy() {} };

  const glCanvas = document.createElement('canvas');
  glCanvas.className = 'ds-fire-gl';
  glCanvas.setAttribute('aria-hidden', 'true');

  const sparkCanvas = document.createElement('canvas');
  sparkCanvas.className = 'ds-fire-sparks';
  sparkCanvas.setAttribute('aria-hidden', 'true');

  container.append(glCanvas, sparkCanvas);

  let destroyed = false;
  let rafId = 0;
  let gl = null;
  let prog = null;
  let texLetters = null;
  let texSlash = null;
  let vbuf = null;
  let assetsReady = false;
  let maskGrid = null;
  let pendingPlay = false;
  let running = false;

  let w = 1;
  let h = 1;
  let dpr = 1;
  let wordRect = { left: 0, top: 0, width: 1, height: 1, bottom: 1 };
  const sparkCtx = sparkCanvas.getContext('2d');

  let uRes;
  let uWordRect;
  let uProgress;
  let uReveal;
  let uIgnite;
  let uTime;

  const measure = () => {
    const cr = container.getBoundingClientRect();
    w = Math.max(1, cr.width);
    h = Math.max(1, cr.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    glCanvas.width = Math.round(w * dpr);
    glCanvas.height = Math.round(h * dpr);
    sparkCanvas.width = Math.round(w * dpr);
    sparkCanvas.height = Math.round(h * dpr);
    if (sparkCtx) sparkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Match .ds-fire-wordmark bounds to prevent size jumps on replay.
    const fallbackWordmark = container.querySelector('.ds-fire-wordmark');
    if (fallbackWordmark) {
      const fr = fallbackWordmark.getBoundingClientRect();
      if (fr.width > 0 && fr.height > 0) {
        const left = fr.left - cr.left;
        const top = fr.top - cr.top;
        wordRect = { left, top, width: fr.width, height: fr.height, bottom: top + fr.height };
      } else {
        const ww = w * 0.68;
        const wh = ww * (178 / 944);
        const left = (w - ww) * 0.5;
        const top = (h - wh) * 0.5;
        wordRect = { left, top, width: ww, height: wh, bottom: top + wh };
      }
    } else {
      const ww = w * 0.68;
      const wh = ww * (178 / 944);
      const left = (w - ww) * 0.5;
      const top = (h - wh) * 0.5;
      wordRect = { left, top, width: ww, height: wh, bottom: top + wh };
    }

    if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  };

  const renderFrame = (progress, reveal, ignite, tSec) => {
    if (!gl || !assetsReady || destroyed) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
    gl.uniform4f(
      uWordRect,
      wordRect.left * dpr,
      (h - wordRect.bottom) * dpr,
      wordRect.width * dpr,
      wordRect.height * dpr
    );
    gl.uniform1f(uProgress, progress);
    gl.uniform1f(uReveal, reveal);
    gl.uniform1f(uIgnite, ignite);
    gl.uniform1f(uTime, tSec);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const startRun = () => {
    if (destroyed) return;
    if (!assetsReady) {
      pendingPlay = true;
      return;
    }
    cancelAnimationFrame(rafId);
    running = true;
    container.classList.add('is-gl-ready');
    const particles = [];
    const igniteMs = 360;
    const burnMs = 2450;
    const settleStartMs = 2550;
    const settleMs = 700;
    const totalMs = settleStartMs + settleMs + 60;

    let lastTs = performance.now();
    const start = lastTs;

    const spawnEmbers = (frontX, dt) => {
      const baseX = Math.max(0, Math.min(1, frontX));
      const count = Math.min(7, Math.round(dt * 125));
      for (let i = 0; i < count; i++) {
        const normX = baseX + (Math.random() - 0.5) * 0.08;
        if (normX < 0 || normX > 1) continue;
        const colIdx = Math.min(maskGrid.gw - 1, Math.max(0, Math.floor(normX * maskGrid.gw)));
        const ys = maskGrid.cols[colIdx];
        if (!ys || ys.length === 0) continue;
        const normY = ys[Math.floor(Math.random() * ys.length)];

        const px = wordRect.left + normX * wordRect.width;
        const py = wordRect.top + normY * wordRect.height;
        const isAsh = Math.random() < 0.24;
        particles.push({
          x: px + (Math.random() - 0.5) * 3,
          y: py + (Math.random() - 0.5) * 3,
          vx: (Math.random() - 0.25) * (isAsh ? 18 : 28),
          vy: -(24 + Math.random() * (isAsh ? 48 : 86)),
          life: 0,
          maxLife: isAsh ? 0.6 + Math.random() * 0.7 : 0.4 + Math.random() * 0.55,
          size: isAsh ? 1.4 + Math.random() * 2.0 : 0.9 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          isAsh,
        });
      }
    };

    const tick = (now) => {
      if (destroyed) return;
      const elapsed = now - start;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const igniteT = Math.min(1, elapsed / igniteMs);
      const ignite = igniteT * igniteT * (3 - 2 * igniteT);

      const rawBurn = Math.max(0, Math.min(1, (elapsed - igniteMs * 0.65) / burnMs));
      const progress = rawBurn < 0.5
        ? 2.0 * rawBurn * rawBurn
        : 1.0 - Math.pow(-2.0 * rawBurn + 2.0, 2.0) / 2.0;

      // Reveal the resting wordmark once the burn clears.
      const rawReveal = Math.max(0, Math.min(1, (elapsed - settleStartMs) / settleMs));
      const reveal = rawReveal * rawReveal * (3 - 2 * rawReveal);
      if (elapsed >= settleStartMs) {
        container.classList.remove('is-gl-ready');
      }

      renderFrame(progress, reveal, ignite, elapsed * 0.001);

      if (progress > 0.02 && progress < 0.94) {
        const front = -0.22 + progress * 1.48;
        spawnEmbers(front / 0.90, dt);
      } else if (elapsed > 140 && progress <= 0.02 && Math.random() < 0.45) {
        spawnEmbers(0.015, dt * 0.6);
      }

      if (sparkCtx) {
        sparkCtx.clearRect(0, 0, w, h);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          const k = p.life / p.maxLife;
          const curl = Math.sin(elapsed * 0.006 + p.phase) * 18;
          p.x += (p.vx + curl) * dt;
          p.y += p.vy * dt;
          p.vy *= 0.98;
          const fade = (1 - k) * (1 - k) * (1 - reveal * 0.8);
          if (p.isAsh) {
            sparkCtx.fillStyle = `rgba(120, 44, 16, ${fade * 0.62})`;
            sparkCtx.fillRect(p.x, p.y, p.size * (1 - k * 0.35), p.size * 0.65);
          } else {
            const g = Math.round(220 * (1 - k * 0.85));
            const b = Math.round(135 * Math.pow(1 - k, 2.2));
            sparkCtx.fillStyle = `rgba(255, ${g}, ${b}, ${fade})`;
            sparkCtx.shadowColor = 'rgba(255, 74, 0, 0.9)';
            sparkCtx.shadowBlur = 6;
            sparkCtx.beginPath();
            sparkCtx.arc(p.x, p.y, p.size * (1 - k * 0.45), 0, Math.PI * 2);
            sparkCtx.fill();
          }
        }
        sparkCtx.shadowBlur = 0;
      }

      if (elapsed < totalMs) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
        if (sparkCtx) sparkCtx.clearRect(0, 0, w, h);
        container.classList.remove('is-gl-ready');
      }
    };

    rafId = requestAnimationFrame(tick);
  };

  measure();

  gl = glCanvas.getContext('webgl', { alpha: true, antialias: true, depth: false, premultipliedAlpha: false });
  if (!gl) {
    glCanvas.remove();
    sparkCanvas.remove();
    return { replay() {}, destroy() {} };
  }

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    glCanvas.remove();
    sparkCanvas.remove();
    return { replay() {}, destroy() {} };
  }
  gl.useProgram(prog);

  vbuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  uRes = gl.getUniformLocation(prog, 'uRes');
  uWordRect = gl.getUniformLocation(prog, 'uWordRect');
  uProgress = gl.getUniformLocation(prog, 'uProgress');
  uReveal = gl.getUniformLocation(prog, 'uReveal');
  uIgnite = gl.getUniformLocation(prog, 'uIgnite');
  uTime = gl.getUniformLocation(prog, 'uTime');
  const uLetters = gl.getUniformLocation(prog, 'tLetters');
  const uSlash = gl.getUniformLocation(prog, 'tSlash');

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
    measure();
    if (!running && assetsReady) renderFrame(0, 0, 0, 0);
  }) : null;
  ro?.observe(container);

  let io = null;
  Promise.all([
    loadImage('/brand/runtime-wordmark-letters.png'),
    loadImage('/brand/runtime-wordmark-slash.png'),
  ])
    .then(([lettersImg, slashImg]) => {
      if (destroyed) return;
      texLetters = createMaskTexture(gl, lettersImg);
      texSlash = createMaskTexture(gl, slashImg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texLetters);
      gl.uniform1i(uLetters, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texSlash);
      gl.uniform1i(uSlash, 1);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      maskGrid = buildLetterMaskGrid(lettersImg, slashImg);
      assetsReady = true;
      measure();

      if (pendingPlay) {
        pendingPlay = false;
        startRun();
      } else if (autoStart) {
        if (typeof IntersectionObserver !== 'undefined') {
          let triggered = false;
          io = new IntersectionObserver(
            (entries) => {
              if (!triggered && entries.some((e) => e.isIntersecting)) {
                triggered = true;
                io?.disconnect();
                startRun();
              }
            },
            { threshold: 0.25 }
          );
          io.observe(container);
        } else {
          startRun();
        }
      }
    })
    .catch(() => {});

  return {
    replay: () => startRun(),
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      if (gl) {
        if (texLetters) gl.deleteTexture(texLetters);
        if (texSlash) gl.deleteTexture(texSlash);
        if (vbuf) gl.deleteBuffer(vbuf);
        if (prog) gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      glCanvas.remove();
      sparkCanvas.remove();
    },
  };
}
