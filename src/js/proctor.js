/* ============================================================================
   QUIZ BOT — AMBIENT SILK AURORA CANVAS & CBT PROCTORING GUARD
   ============================================================================ */
import { MAX_CBT_VIOLATIONS } from './config.js';
import { state, showToast } from './state.js';

export const AmbientBackdrop = (() => {
  let rafId = null;
  let running = false;
  let phase = 0;

  function resize() {
    const c = document.getElementById('silkAuroraCanvas');
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    c.width = Math.floor(window.innerWidth * dpr);
    c.height = Math.floor(window.innerHeight * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!running) return;
    const c = document.getElementById('silkAuroraCanvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    phase += 0.009;
    const isDark = state.theme === 'dark';

    for (let i = 0; i < 3; i++) {
      const yBase = h * (0.22 + i * 0.27);
      ctx.beginPath();
      for (let x = 0; x <= w + 36; x += 36) {
        const y = yBase +
          Math.sin(x * 0.0018 + phase + i * 1.9) * 56 +
          Math.cos(x * 0.0034 - phase * 0.75) * 22;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 36, yBase + 220);
      ctx.lineTo(0, yBase + 220);
      ctx.closePath();

      const g = ctx.createLinearGradient(0, yBase - 70, 0, yBase + 210);
      if (isDark) {
        g.addColorStop(0, i % 2 === 0 ? 'rgba(99, 102, 241, 0.16)' : 'rgba(56, 189, 248, 0.12)');
        g.addColorStop(1, 'rgba(7, 11, 20, 0)');
      } else {
        const lightTints = [
          'rgba(79, 70, 229, 0.20)',
          'rgba(14, 165, 233, 0.18)',
          'rgba(124, 58, 237, 0.17)'
        ];
        g.addColorStop(0, lightTints[i]);
        g.addColorStop(1, 'rgba(248, 250, 252, 0)');
      }
      ctx.fillStyle = g;
      ctx.fill();
    }
    rafId = requestAnimationFrame(draw);
  }

  function start() {
    const bd = document.getElementById('ambientBackdrop');
    if (bd) bd.style.display = 'block';
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slowConn = conn && (conn.saveData || ['slow-2g', '2g'].includes(conn.effectiveType));
    if (prefersReduced || slowConn || running) return;
    running = true;
    resize();
    draw();
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    const bd = document.getElementById('ambientBackdrop');
    if (bd) bd.style.display = 'none';
  }

  window.addEventListener('resize', () => {
    if (running) resize();
  });

  return { start, stop };
})();

let mouseRafId = null;
let lastMouseEvent = null;

function flushCardSpotlight() {
  mouseRafId = null;
  if (!lastMouseEvent || state.view === 'exam') return;
  const target = lastMouseEvent.target;
  const card = target && target.closest ? target.closest('.minimal-card') : null;
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${lastMouseEvent.clientX - rect.left}px`);
  card.style.setProperty('--my', `${lastMouseEvent.clientY - rect.top}px`);
}

document.addEventListener('mousemove', (e) => {
  if (state.view === 'exam') return;
  lastMouseEvent = e;
  if (!mouseRafId) {
    mouseRafId = requestAnimationFrame(flushCardSpotlight);
  }
}, { passive: true });

export function isCbtActive() {
  return state.view === 'exam' && state.session && state.session.mode === 'cbt' && !state.session.finished;
}

export function requestCbtFullscreen() {
  try {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  } catch (e) {}
}

export function exitCbtFullscreen() {
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
}

export function bindProctoringListeners({ onViolationModal, onAutoSubmit }) {
  function recordViolation(reason) {
    if (!isCbtActive()) return;
    const s = state.session;
    const nowMs = Date.now();
    if (s.lastViolationAt && nowMs - s.lastViolationAt < 800) return;
    s.lastViolationAt = nowMs;

    s.tabViolations += 1;
    const stamp = new Date().toLocaleTimeString();
    s.violationLogs.push(`${reason} (${stamp})`);

    if (s.tabViolations >= MAX_CBT_VIOLATIONS) {
      showToast(`Maximum proctoring alerts (${MAX_CBT_VIOLATIONS}/${MAX_CBT_VIOLATIONS}) reached. Submitting exam.`, 'danger');
      onAutoSubmit();
      return;
    }

    s.securityWarningOpen = true;
    s.securityWarningReason = reason;
    onViolationModal();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isCbtActive()) recordViolation('Tab / Window Switched');
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && isCbtActive()) recordViolation('Exited Fullscreen Mode');
  });

  ['contextmenu', 'copy', 'cut', 'paste'].forEach(evt => {
    document.addEventListener(evt, (e) => {
      if (isCbtActive()) e.preventDefault();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!isCbtActive()) return;
    const key = e.key.toLowerCase();
    if (
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
      (e.ctrlKey && ['c', 'u', 's', 'p', 't', 'n', 'w'].includes(key)) ||
      (e.metaKey && ['c', 'u', 's', 'p', 't', 'n', 'w'].includes(key))
    ) {
      e.preventDefault();
      showToast('Shortcuts and clipboard are disabled during Official CBT Mode.', 'warn');
    }
  });
}
