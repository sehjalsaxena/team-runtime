const SVG_NS = 'http://www.w3.org/2000/svg';
const AUDIO_SRC = '/audio/runtime-bg.mp3';
const VOLUME_STORAGE_KEY = 'rntm-bg-volume-v2';
const DEFAULT_VOLUME = 0.30;
const FADE_IN_MS = 650;
const FADE_OUT_MS = 260;

function makeSvgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function createSpeakerIcon() {
  const svg = makeSvgEl('svg', {
    class: 'rntm-audio-icon',
    viewBox: '0 0 24 24',
    width: '18',
    height: '18',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.75',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });

  svg.appendChild(makeSvgEl('path', { d: 'M11 5L6 9H3v6h3l5 4V5z' }));

  const waves = makeSvgEl('g', { class: 'rntm-audio-waves' });
  waves.appendChild(makeSvgEl('path', { d: 'M15.2 9.2a4 4 0 0 1 0 5.6' }));
  waves.appendChild(makeSvgEl('path', { d: 'M18.1 6.5a7.8 7.8 0 0 1 0 11' }));
  svg.appendChild(waves);

  svg.appendChild(makeSvgEl('path', { class: 'rntm-audio-slash', d: 'M3 3l18 18' }));
  return svg;
}

function loadSavedVolume() {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return DEFAULT_VOLUME;
    const parsed = Number.parseFloat(raw);
    if (!Number.isFinite(parsed)) return DEFAULT_VOLUME;
    return Math.max(0, Math.min(1, parsed));
  } catch {
    return DEFAULT_VOLUME;
  }
}

function saveVolume(val) {
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(Math.round(val * 100) / 100));
  } catch {}
}

function createSliderRow(initialPercent, onInput) {
  const wrap = document.createElement('div');
  wrap.className = 'rntm-vol-row';

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'rntm-vol-slider';
  input.min = '0';
  input.max = '100';
  input.step = '1';
  input.value = String(initialPercent);
  input.setAttribute('aria-label', 'Background music volume');
  input.style.setProperty('--vol-fill', `${initialPercent}%`);

  const readout = document.createElement('span');
  readout.className = 'rntm-vol-val mono';
  readout.setAttribute('aria-hidden', 'true');
  readout.textContent = `${initialPercent}%`;

  input.addEventListener('input', () => {
    const pct = Number.parseInt(input.value, 10) || 0;
    onInput(pct);
  });

  wrap.append(input, readout);
  return { wrap, input, readout };
}

export function createBackgroundAudioControl() {
  const control = document.createElement('div');
  control.className = 'rntm-audio-control';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'rntm-audio-btn is-muted';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Play background music');
  btn.title = 'Play music';
  btn.appendChild(createSpeakerIcon());

  const popover = document.createElement('div');
  popover.className = 'rntm-audio-popover';
  popover.setAttribute('role', 'group');
  popover.setAttribute('aria-label', 'Music volume');

  let targetVolume = loadSavedVolume();
  let lastNonZeroVolume = targetVolume > 0 ? targetVolume : DEFAULT_VOLUME;

  const sliders = [];
  function handleVolumeInput(pct) {
    const nextVol = Math.max(0, Math.min(1, pct / 100));
    targetVolume = nextVol;
    if (nextVol > 0) lastNonZeroVolume = nextVol;
    saveVolume(nextVol);
    syncSliders(pct);

    if (nextVol === 0) {
      userPaused = true;
      detachUnlock();
      cancelFade();
      audio.volume = 0;
      audio.pause();
      isPlaying = false;
      syncUi();
      return;
    }

    userPaused = false;
    detachUnlock();
    if (!isPlaying) {
      startPlayback();
    } else {
      cancelFade();
      audio.volume = nextVol;
    }
  }

  function syncSliders(pct) {
    sliders.forEach(({ input, readout }) => {
      input.value = String(pct);
      input.style.setProperty('--vol-fill', `${pct}%`);
      readout.textContent = `${pct}%`;
    });
  }

  const desktopSlider = createSliderRow(Math.round(targetVolume * 100), handleVolumeInput);
  sliders.push(desktopSlider);
  popover.appendChild(desktopSlider.wrap);
  control.append(btn, popover);

  // Separate inline volume control for the mobile menu drawer
  const drawerControl = document.createElement('div');
  drawerControl.className = 'rntm-drawer-audio';
  const drawerLabel = document.createElement('span');
  drawerLabel.className = 'rntm-drawer-audio-label mono';
  drawerLabel.textContent = 'Music';
  const drawerSlider = createSliderRow(Math.round(targetVolume * 100), handleVolumeInput);
  sliders.push(drawerSlider);
  drawerControl.append(drawerLabel, drawerSlider.wrap);

  const audio = new Audio(AUDIO_SRC);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;

  let isPlaying = false;
  let userPaused = targetVolume === 0;
  let fadeRaf = 0;
  let unlockBound = false;

  function syncUi() {
    btn.classList.toggle('is-playing', isPlaying);
    btn.classList.toggle('is-muted', !isPlaying);
    btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    btn.setAttribute('aria-label', isPlaying ? 'Mute background music' : 'Play background music');
    btn.title = isPlaying ? 'Mute music' : 'Play music';
  }

  function cancelFade() {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = 0;
    }
  }

  function fadeVolume(to, duration, onDone) {
    cancelFade();
    const from = audio.volume;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
      if (t < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = 0;
        if (onDone) onDone();
      }
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function detachUnlock() {
    if (!unlockBound) return;
    unlockBound = false;
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
    window.removeEventListener('touchstart', onFirstGesture, true);
  }

  function onFirstGesture(e) {
    if (e.target instanceof Node && (control.contains(e.target) || drawerControl.contains(e.target))) return;
    detachUnlock();
    if (!userPaused && !isPlaying && targetVolume > 0) startPlayback();
  }

  function attachUnlock() {
    if (unlockBound || userPaused || targetVolume === 0) return;
    unlockBound = true;
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
  }

  function startPlayback() {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (userPaused || targetVolume === 0) {
            audio.pause();
            isPlaying = false;
            syncUi();
            return;
          }
          isPlaying = true;
          detachUnlock();
          syncUi();
          fadeVolume(targetVolume, FADE_IN_MS);
        })
        .catch(() => {
          isPlaying = false;
          syncUi();
          attachUnlock();
        });
    } else {
      isPlaying = !audio.paused;
      syncUi();
      if (isPlaying) {
        detachUnlock();
        fadeVolume(targetVolume, FADE_IN_MS);
      }
    }
  }

  function pausePlayback() {
    isPlaying = false;
    syncUi();
    fadeVolume(0, FADE_OUT_MS, () => {
      if (!isPlaying) audio.pause();
    });
  }

  btn.addEventListener('click', () => {
    if (isPlaying) {
      userPaused = true;
      detachUnlock();
      pausePlayback();
    } else {
      if (targetVolume === 0) {
        targetVolume = lastNonZeroVolume > 0 ? lastNonZeroVolume : DEFAULT_VOLUME;
        saveVolume(targetVolume);
        syncSliders(Math.round(targetVolume * 100));
      }
      userPaused = false;
      detachUnlock();
      startPlayback();
    }
  });

  // Escape closes the keyboard-focused volume popover
  control.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.activeElement && control.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isPlaying) {
        cancelFade();
        audio.pause();
      }
    } else if (!userPaused && isPlaying && audio.paused && targetVolume > 0) {
      audio.volume = 0;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => fadeVolume(targetVolume, FADE_IN_MS)).catch(() => {
          isPlaying = false;
          syncUi();
          attachUnlock();
        });
      }
    }
  });

  syncUi();
  if (targetVolume > 0) startPlayback();

  return { headerEl: control, drawerEl: drawerControl };
}
