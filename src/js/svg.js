/* ============================================================================
   QUIZ BOT — BESPOKE MINIMALIST INLINE SVG GRAPHICS & EMBLEMS
   ============================================================================ */

export function categoryEmblem(category, isDark) {
  const accent = isDark ? '#38BDF8' : '#4F46E5';
  const muted = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)';

  if (category === 'boards') {
    return `
      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.8"/>
        <path d="M7 9h10M7 13h6" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M9 20h6" stroke="${muted}" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }
  return `
    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="2.2" fill="${accent}"/>
    </svg>
  `;
}

export function examEmblem(examId, isDark) {
  const primary = isDark ? '#818CF8' : '#4F46E5';
  const secondary = isDark ? '#38BDF8' : '#2563EB';
  const bg = isDark ? 'rgba(99,102,241,0.14)' : 'rgba(79,70,229,0.08)';

  const shapes = {
    'CBSE-9': `<path d="M12 6l6 3.5v5L12 18l-6-3.5v-5L12 6z" stroke="${primary}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.8" fill="${secondary}"/>`,
    'CBSE-10': `<rect x="6.5" y="6.5" width="11" height="11" rx="2.5" stroke="${primary}" stroke-width="1.7"/><path d="M9.5 12l1.8 1.8 3.5-3.6" stroke="${secondary}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    'CBSE-11': `<circle cx="12" cy="12" r="5.5" stroke="${primary}" stroke-width="1.7"/><path d="M12 6.5v11M6.5 12h11" stroke="${secondary}" stroke-width="1.4" stroke-linecap="round"/>`,
    'CBSE-12': `<path d="M7 16L12 7l5 9H7z" stroke="${primary}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="1.5" fill="${secondary}"/>`,
    'JEE-Main': `<circle cx="12" cy="12" r="2" fill="${secondary}"/><ellipse cx="12" cy="12" rx="7" ry="3.2" transform="rotate(35 12 12)" stroke="${primary}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="7" ry="3.2" transform="rotate(-35 12 12)" stroke="${primary}" stroke-width="1.5"/>`,
    'NEET-UG': `<path d="M8 6.5c2.5 2.5 5.5 2.5 8 5s-5.5 2.5-8 5M16 6.5c-2.5 2.5-5.5 2.5-8 5s5.5 2.5 8 5" stroke="${primary}" stroke-width="1.6" stroke-linecap="round"/>`,
    'CUET-UG': `<path d="M6 10l6-3.5L18 10l-6 3.5L6 10z" stroke="${primary}" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 12v4c0 1.1 1.6 2 3.5 2s3.5-.9 3.5-2v-4" stroke="${secondary}" stroke-width="1.5" stroke-linecap="round"/>`,
    'SSC-CGL': `<rect x="6" y="7" width="12" height="9" rx="1.8" stroke="${primary}" stroke-width="1.6"/><path d="M9.5 19h5M12 16v3" stroke="${secondary}" stroke-width="1.6" stroke-linecap="round"/>`,
    'UPSC-Prelims': `<path d="M12 5l6 2.6v4.2c0 3.7-2.6 6.4-6 7.4-3.4-1-6-3.7-6-7.4V7.6L12 5z" stroke="${primary}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="1.8" fill="${secondary}"/>`
  };

  return `
    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="7" fill="${bg}"/>
      ${shapes[examId] || shapes['CBSE-10']}
    </svg>
  `;
}

export function emptyStateIllustration(isDark) {
  const stroke = isDark ? 'rgba(148, 163, 184, 0.4)' : 'rgba(100, 116, 139, 0.35)';
  const accent = isDark ? '#38BDF8' : '#4F46E5';

  return `
    <svg class="w-20 h-20 mx-auto mb-3" viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <circle cx="44" cy="44" r="34" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4 4"/>
      <rect x="26" y="25" width="36" height="40" rx="6" stroke="${stroke}" stroke-width="1.8"/>
      <path d="M34 37h20M34 45h14M34 53h9" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="58" cy="57" r="10" fill="${isDark ? '#0F172A' : '#FFFFFF'}" stroke="${accent}" stroke-width="2"/>
      <path d="M55 57l2 2 4-4" stroke="${accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

export function performanceBadge(accuracy, isDark) {
  let label = 'Needs Focus';
  let ringColor = isDark ? '#94A3B8' : '#64748B';
  let fillBg = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.1)';
  let textCls = isDark ? 'text-slate-300 border-slate-600/50 bg-slate-800/60' : 'text-slate-700 border-slate-200 bg-slate-100';

  if (accuracy >= 90) {
    label = 'Mastery Tier';
    ringColor = isDark ? '#34D399' : '#059669';
    fillBg = isDark ? 'rgba(52,211,153,0.14)' : 'rgba(16,185,129,0.12)';
    textCls = isDark ? 'text-emerald-300 border-emerald-500/40 bg-emerald-950/50' : 'text-emerald-800 border-emerald-200 bg-emerald-50';
  } else if (accuracy >= 70) {
    label = 'Proficient Tier';
    ringColor = isDark ? '#38BDF8' : '#4F46E5';
    fillBg = isDark ? 'rgba(56,189,248,0.14)' : 'rgba(79,70,229,0.1)';
    textCls = isDark ? 'text-sky-300 border-sky-500/40 bg-sky-950/40' : 'text-indigo-800 border-indigo-200 bg-indigo-50';
  } else if (accuracy >= 50) {
    label = 'Developing Tier';
    ringColor = isDark ? '#FBBF24' : '#D97706';
    fillBg = isDark ? 'rgba(251,191,36,0.14)' : 'rgba(245,158,11,0.1)';
    textCls = isDark ? 'text-amber-300 border-amber-500/40 bg-amber-950/40' : 'text-amber-800 border-amber-200 bg-amber-50';
  }

  return `
    <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono text-xs font-semibold ${textCls}">
      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="${fillBg}" stroke="${ringColor}" stroke-width="1.8"/>
        <path d="M12 6.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5L12 6.5z" fill="${ringColor}"/>
      </svg>
      <span>${label}</span>
    </span>
  `;
}
