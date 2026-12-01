const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const p2 = (n: number) => String(n).padStart(2, '0');

// 00:06:14 (the big timer)
export function fmtClock(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${p2(Math.floor(s / 3600))}:${p2(Math.floor((s % 3600) / 60))}:${p2(s % 60)}`;
}

// 1:05 (short durations)
export function fmtShort(seconds: number) {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${p2(s % 60)}`;
}

// 26 jan 2021 - 04:34 Pm (same style as the design)
export function fmtDate(ts: number) {
  const d = new Date(ts);
  const h = d.getHours();
  const h12 = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} - ${p2(h12)}:${p2(d.getMinutes())} ${h < 12 ? 'Am' : 'Pm'}`;
}

// Shrink many loudness samples into a fixed number of waveform bars
export function toBars(samples: number[], count = 40): number[] {
  if (samples.length === 0) return Array(count).fill(0.15);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const start = Math.floor((i * samples.length) / count);
    const end = Math.max(start + 1, Math.floor(((i + 1) * samples.length) / count));
    let sum = 0;
    for (let j = start; j < end && j < samples.length; j++) sum += samples[j];
    out.push(sum / (end - start));
  }
  return out;
}

// Stand-in bars for notes saved before waveforms existed
export function fallbackBars(seed: string, count = 40): number[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: count }, () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return 0.2 + (((h >>> 8) % 1000) / 1000) * 0.7;
  });
}