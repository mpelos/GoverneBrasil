/**
 * RNG determinístico (mulberry32). O estado avança explicitamente no EstadoJogo:
 * mesma seed + mesmas decisões = mesma partida (golden turns, cache compartilhado).
 */

export function proximoAleatorio(state: number): { valor: number; state: number } {
  let t = (state + 0x6d2b79f5) | 0;
  let x = t;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  const valor = ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  return { valor, state: t };
}

/** Escolha determinística de item por hash simples — usado nos pools de variantes. */
export function escolherVariante<T>(itens: readonly T[], chave: string): T {
  let h = 2166136261;
  for (let i = 0; i < chave.length; i++) {
    h ^= chave.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const idx = (h >>> 0) % itens.length;
  const item = itens[idx];
  if (item === undefined) throw new Error('pool de variantes vazio');
  return item;
}
