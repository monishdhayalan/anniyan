import { punishments, type Punishment } from './data/court';

/** Pick the punishment whose keywords best match the complaint; a stable fallback otherwise. */
export function judge(accused: string, crime: string): Punishment {
  const text = `${accused} ${crime}`.toLowerCase();
  let best: Punishment | null = null;
  let bestScore = 0;
  for (const p of punishments) {
    const score = p.keywords.reduce((n, k) => n + (text.includes(k) ? 1 : 0), 0);
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  if (best) return best;
  // No keyword matched: the same complaint always gets the same sentence.
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return punishments[hash % punishments.length];
}
