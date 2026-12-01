// O gerador da pagina: tabuleiros de solucao unica.
//
// 1. Sorteia as pretas.
// 2. Sorteia uma iluminacao: percorre as brancas em ordem aleatoria e acende
//    toda casa cujo trecho de linha e de coluna ainda estao escuros. Isso da
//    sempre uma iluminacao valida (as casas que sobram apagadas teriam um
//    trecho livre e teriam sido acesas).
// 3. Numera todas as pretas por ela. Se a solucao nao for unica, recomeca.
// 4. Apaga numeros em ordem aleatoria enquanto a solucao continuar unica.

import { prepara, resolve, numera, BRANCA, PRETA } from './akari.js'

function embaralha (v, rnd) {
  for (let i = v.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[v[i], v[j]] = [v[j], v[i]]
  }
  return v
}

export function iluminacaoAoAcaso (tab, n, m, rnd) {
  const P = prepara(tab, n, m)
  const luzH = new Uint8Array(P.nh)
  const luzV = new Uint8Array(P.nv)
  const sol = new Uint8Array(n * m)
  const brancas = []
  for (let i = 0; i < n * m; i++) if (tab[i] === BRANCA) brancas.push(i)
  for (const i of embaralha(brancas, rnd)) {
    if (!luzH[P.h[i]] && !luzV[P.v[i]]) {
      luzH[P.h[i]] = 1
      luzV[P.v[i]] = 1
      sol[i] = 1
    }
  }
  return sol
}

export function gera (n, m, rnd, densidade = 0.22) {
  for (;;) {
    const base = new Int8Array(n * m)
    for (let i = 0; i < n * m; i++) base[i] = rnd() < densidade ? PRETA : BRANCA
    const sol = iluminacaoAoAcaso(base, n, m, rnd)
    const tab = numera(base, n, m, sol)
    if (resolve(tab, n, m, 2).quantas !== 1) continue
    const pretas = []
    for (let i = 0; i < n * m; i++) if (tab[i] !== BRANCA) pretas.push(i)
    for (const i of embaralha(pretas, rnd)) {
      const antes = tab[i]
      tab[i] = PRETA
      if (resolve(tab, n, m, 2).quantas !== 1) tab[i] = antes
    }
    return { tab, solucao: sol }
  }
}
