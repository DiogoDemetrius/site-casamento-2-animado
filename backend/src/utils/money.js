/** Converte reais (número) para centavos inteiros. */
export function toCents(reais) {
  return Math.round(Number(reais) * 100);
}

/** Converte centavos inteiros para reais. */
export function fromCents(cents) {
  return Number(cents) / 100;
}
