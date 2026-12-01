/**
 * Roteiro do scroll da seção do bolo (progresso de 0 a 1).
 * Cada andar cai e encaixa num trecho; o momento da história correspondente aparece logo depois.
 * No fim, flores e as alianças no topo, com a mensagem final.
 */
export function buildCakeTimeline(tierCount) {
  const start = 0.04;
  const span = 0.72 / tierCount;
  const tiers = Array.from({ length: tierCount }, (_, i) => {
    const at = start + i * span;
    return {
      drop: [at, at + Math.min(0.12, span * 0.55)],
      decor: [at + span * 0.42, at + span * 0.75],
      story: [at + 0.03, at + span + 0.03],
    };
  });
  return {
    tiers,
    flowers: [0.74, 0.88],
    topper: [0.78, 0.9],
    final: 0.8,
  };
}

/** Qual momento mostrar: -1 = nenhum (início), 0..n-1 = andar, n = mensagem final. */
export function stepAt(progress, timeline) {
  if (progress >= timeline.final) return timeline.tiers.length;
  for (let i = timeline.tiers.length - 1; i >= 0; i -= 1) {
    if (progress >= timeline.tiers[i].story[0]) return i;
  }
  return -1;
}
