// As tabelas do README. Cada funcao aqui e chamada pelo medidor e pelos testes
// de medidas: o numero que aparece no README e o numero que o teste prende.

import { resolve, todas, deMascara, numera, BRANCA } from './akari.js'
import { contaBruta, independentes } from './juiz.js'

// O tabuleiro vazio n x n.
export function vazios (ate) {
  const r = []
  for (let n = 1; n <= ate; n++) r.push(resolve(new Int8Array(n * n).fill(BRANCA), n, n, Infinity).quantas)
  return r
}

// Todas as 2^(n m) mascaras de pretas, sem numero nenhum.
//   semSolucao: mascaras sem iluminacao possivel
//   unica: mascaras com exatamente uma iluminacao
//   maior: o maior numero de iluminacoes, e quantas mascaras chegam nele
//   pares: (mascara, iluminacao) no total
//   paresUnicos: dos pares, em quantos numerar todas as pretas pela
//                iluminacao deixa a solucao unica
//   maiorLuz: o maior numero de lampadas numa iluminacao
const cache = new Map()
export function varredura (n, m) {
  const chave = n + 'x' + m
  if (cache.has(chave)) return cache.get(chave)
  const casas = n * m
  let semSolucao = 0
  let unica = 0
  let maior = 0
  let noMaior = 0
  let exemploMaior = 0
  let pares = 0
  let paresUnicos = 0
  let maiorLuz = 0
  for (let mask = 0; mask < 2 ** casas; mask++) {
    const tab = deMascara(mask, casas)
    const sols = todas(tab, n, m)
    const q = sols.length
    if (q === 0) semSolucao++
    if (q === 1) unica++
    if (q > maior) { maior = q; noMaior = 0; exemploMaior = mask }
    if (q === maior) noMaior++
    for (const s of sols) {
      pares++
      let luz = 0
      for (const x of s) luz += x
      if (luz > maiorLuz) maiorLuz = luz
      if (resolve(numera(tab, n, m, s), n, m, 2).quantas === 1) paresUnicos++
    }
  }
  const r = { n, m, mascaras: 2 ** casas, semSolucao, unica, maior, noMaior, exemploMaior, pares, paresUnicos, maiorLuz }
  cache.set(chave, r)
  return r
}

// A busca contra a forca bruta em todas as mascaras, sem numero e numeradas
// pela primeira solucao.
export function contraBruta (n, m) {
  const casas = n * m
  let difs = 0
  let tabuleiros = 0
  for (let mask = 0; mask < 2 ** casas; mask++) {
    const tab = deMascara(mask, casas)
    const sols = todas(tab, n, m)
    tabuleiros++
    if (contaBruta(tab, n, m) !== sols.length) difs++
    const num = numera(tab, n, m, sols[0])
    tabuleiros++
    if (contaBruta(num, n, m) !== resolve(num, n, m, Infinity).quantas) difs++
  }
  return { tabuleiros, difs }
}

// A identidade: mascaras de solucao unica = conjuntos independentes da grade.
export function identidade (n, m) {
  return { unica: varredura(n, m).unica, independentes: independentes(n, m) }
}
