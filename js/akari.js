// Akari (Light Up).
//
// Tabuleiro de casas brancas e pretas; algumas pretas tem um numero de 0 a 4.
// Ponha lampadas em casas brancas ate que:
//   1. toda casa branca esteja iluminada (a lampada ilumina a linha e a coluna
//      ate bater numa preta ou na borda, e a propria casa);
//   2. nenhuma lampada ilumine outra;
//   3. cada preta numerada tenha exatamente esse numero de lampadas encostadas
//      pelos lados.
//
// Representacao: vetor de n*m inteiros, -1 = branca, 0..4 = preta numerada,
// 5 = preta sem numero. Uma solucao e um vetor de 0/1 do mesmo tamanho.

export const BRANCA = -1
export const PRETA = 5

// Os trechos: cada branca pertence a um trecho de linha (casas brancas
// seguidas na mesma linha) e a um de coluna.
export function prepara (tab, n, m) {
  const h = new Int32Array(n * m).fill(-1)
  const v = new Int32Array(n * m).fill(-1)
  let nh = 0
  let nv = 0
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) {
      const i = r * m + c
      if (tab[i] !== BRANCA) continue
      h[i] = c > 0 && tab[i - 1] === BRANCA ? h[i - 1] : nh++
      v[i] = r > 0 && tab[i - m] === BRANCA ? v[i - m] : nv++
    }
  }
  // o trecho de coluna termina na linha r se a casa de baixo nao e branca
  const terminaV = []
  for (let r = 0; r < n; r++) terminaV.push([])
  const membrosV = Array.from({ length: nv }, () => [])
  for (let i = 0; i < n * m; i++) {
    if (tab[i] !== BRANCA) continue
    membrosV[v[i]].push(i)
    const r = Math.floor(i / m)
    if (r === n - 1 || tab[i + m] !== BRANCA) terminaV[r].push(v[i])
  }
  // vizinhas brancas de cada preta numerada, e pretas numeradas vizinhas de cada branca
  const numeradas = []
  const pretasDe = Array.from({ length: n * m }, () => [])
  for (let i = 0; i < n * m; i++) {
    if (tab[i] < 0 || tab[i] > 4) continue
    const r = Math.floor(i / m)
    const c = i % m
    const viz = []
    if (r > 0 && tab[i - m] === BRANCA) viz.push(i - m)
    if (r < n - 1 && tab[i + m] === BRANCA) viz.push(i + m)
    if (c > 0 && tab[i - 1] === BRANCA) viz.push(i - 1)
    if (c < m - 1 && tab[i + 1] === BRANCA) viz.push(i + 1)
    const k = numeradas.length
    numeradas.push({ casa: i, alvo: tab[i], viz })
    for (const w of viz) pretasDe[w].push(k)
  }
  return { n, m, tab, h, v, nh, nv, terminaV, membrosV, numeradas, pretasDe }
}

// A busca. Casa a casa, em ordem de linha, com tres podas:
//   - trecho de linha ou de coluna que ja tem lampada nao recebe outra;
//   - preta numerada nunca passa do numero nem fica sem como chegar nele;
//   - no fim de cada linha, todo trecho de coluna que acabou ali sem lampada
//     exige que cada casa dele tenha lampada no seu trecho de linha.
// Chama folha(sol) em cada solucao e para depois de `limite` delas.
function busca (tab, n, m, limite, folha) {
  const P = prepara(tab, n, m)
  for (const b of P.numeradas) if (b.viz.length < b.alvo) return { quantas: 0, nos: 0 }
  const luzH = new Uint8Array(P.nh)
  const luzV = new Uint8Array(P.nv)
  const acesas = new Int32Array(P.numeradas.length)
  const faltam = new Int32Array(P.numeradas.length)
  for (let k = 0; k < P.numeradas.length; k++) faltam[k] = P.numeradas[k].viz.length
  const sol = new Uint8Array(n * m)
  const total = n * m
  let quantas = 0
  let nos = 0
  function fimDeLinha (r) {
    for (const s of P.terminaV[r]) {
      if (luzV[s]) continue
      for (const i of P.membrosV[s]) if (!luzH[P.h[i]]) return false
    }
    return true
  }
  function vai (i) {
    nos++
    if (quantas >= limite) return
    if (i === total) { quantas++; folha(sol); return }
    const fim = (i % m) === m - 1
    if (tab[i] !== BRANCA) {
      if (fim && !fimDeLinha(Math.floor(i / m))) return
      vai(i + 1)
      return
    }
    const hs = P.h[i]
    const vs = P.v[i]
    const pb = P.pretasDe[i]
    // sem lampada
    let ok = true
    for (const k of pb) { faltam[k]--; if (acesas[k] + faltam[k] < P.numeradas[k].alvo) ok = false }
    if (ok && (!fim || fimDeLinha(Math.floor(i / m)))) vai(i + 1)
    // com lampada
    if (!luzH[hs] && !luzV[vs]) {
      let ok2 = true
      for (const k of pb) { acesas[k]++; if (acesas[k] > P.numeradas[k].alvo) ok2 = false }
      if (ok2) {
        luzH[hs] = 1; luzV[vs] = 1; sol[i] = 1
        if (!fim || fimDeLinha(Math.floor(i / m))) vai(i + 1)
        luzH[hs] = 0; luzV[vs] = 0; sol[i] = 0
      }
      for (const k of pb) acesas[k]--
    }
    for (const k of pb) faltam[k]++
  }
  vai(0)
  return { quantas, nos }
}

// Conta as solucoes ate `limite` e devolve a primeira.
export function resolve (tab, n, m, limite = 2) {
  let solucao = null
  const r = busca(tab, n, m, limite, (s) => { if (!solucao) solucao = Uint8Array.from(s) })
  return { quantas: r.quantas, solucao, nos: r.nos }
}

// Todas as solucoes (para tabuleiros pequenos).
export function todas (tab, n, m) {
  const r = []
  busca(tab, n, m, Infinity, (s) => r.push(Uint8Array.from(s)))
  return r
}

// Confere uma solucao pelas tres regras, sem os trechos.
export function confere (tab, n, m, sol) {
  const at = (r, c) => tab[r * m + c]
  for (let i = 0; i < n * m; i++) if (sol[i] && tab[i] !== BRANCA) return false
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) {
      if (at(r, c) !== BRANCA) continue
      let vistas = 0
      let acesa = !!sol[r * m + c]
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        let rr = r + dr
        let cc = c + dc
        while (rr >= 0 && rr < n && cc >= 0 && cc < m && at(rr, cc) === BRANCA) {
          if (sol[rr * m + cc]) { acesa = true; if (sol[r * m + c]) vistas++ }
          rr += dr; cc += dc
        }
      }
      if (!acesa || vistas) return false
    }
  }
  for (let i = 0; i < n * m; i++) {
    const k = tab[i]
    if (k < 0 || k > 4) continue
    const r = Math.floor(i / m)
    const c = i % m
    let s = 0
    if (r > 0 && sol[i - m]) s++
    if (r < n - 1 && sol[i + m]) s++
    if (c > 0 && sol[i - 1]) s++
    if (c < m - 1 && sol[i + 1]) s++
    if (s !== k) return false
  }
  return true
}

// O tabuleiro de uma mascara de pretas (bit i = casa i preta), sem numeros.
export function deMascara (mascara, casas) {
  const t = new Int8Array(casas)
  for (let i = 0; i < casas; i++) t[i] = (mascara >> i) & 1 ? PRETA : BRANCA
  return t
}

// Numera todas as pretas com o que a solucao poe em volta delas.
export function numera (tab, n, m, sol) {
  const t = Int8Array.from(tab)
  for (let i = 0; i < n * m; i++) {
    if (t[i] === BRANCA) continue
    const r = Math.floor(i / m)
    const c = i % m
    let s = 0
    if (r > 0 && sol[i - m]) s++
    if (r < n - 1 && sol[i + m]) s++
    if (c > 0 && sol[i - 1]) s++
    if (c < m - 1 && sol[i + 1]) s++
    t[i] = s
  }
  return t
}

export function sorteador (semente) {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
