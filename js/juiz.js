// O juiz. Nao importa nada de akari.js.
//
// Forca bruta: para um tabuleiro, testa TODO subconjunto das casas brancas
// pelas tres regras, olhando a luz casa por casa. E conta os conjuntos
// independentes da grade por matriz de transferencia de linhas, para conferir
// a identidade das solucoes unicas.

// Quantos subconjuntos de brancas sao solucao. tab: -1 branca, 0..4 numerada, 5 preta.
export function contaBruta (tab, n, m) {
  const brancas = []
  for (let i = 0; i < n * m; i++) if (tab[i] === -1) brancas.push(i)
  const luz = new Uint8Array(n * m)
  let conta = 0
  for (let s = 0; s < 2 ** brancas.length; s++) {
    luz.fill(0)
    for (let j = 0; j < brancas.length; j++) if ((s >> j) & 1) luz[brancas[j]] = 1
    if (valida(tab, n, m, luz)) conta++
  }
  return conta
}

function valida (tab, n, m, luz) {
  const branca = (r, c) => r >= 0 && r < n && c >= 0 && c < m && tab[r * m + c] === -1
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) {
      if (!branca(r, c)) continue
      let ilumina = luz[r * m + c] === 1
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let k = 1; branca(r + k * dr, c + k * dc); k++) {
          if (luz[(r + k * dr) * m + c + k * dc]) {
            if (luz[r * m + c]) return false // duas lampadas se veem
            ilumina = true
          }
        }
      }
      if (!ilumina) return false
    }
  }
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) {
      const k = tab[r * m + c]
      if (k < 0 || k > 4) continue
      let s = 0
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const rr = r + dr
        const cc = c + dc
        if (rr >= 0 && rr < n && cc >= 0 && cc < m && luz[rr * m + cc]) s++
      }
      if (s !== k) return false
    }
  }
  return true
}

// Conjuntos independentes da grade n x m (nenhum par de casas vizinhas pelos
// lados), por transferencia de uma linha para a seguinte.
export function independentes (n, m) {
  const linhas = []
  for (let x = 0; x < 2 ** m; x++) if ((x & (x >> 1)) === 0) linhas.push(x)
  let conta = new Map(linhas.map((x) => [x, 1]))
  for (let r = 1; r < n; r++) {
    const nova = new Map()
    for (const y of linhas) {
      let s = 0
      for (const [x, q] of conta) if ((x & y) === 0) s += q
      nova.set(y, s)
    }
    conta = nova
  }
  let t = 0
  for (const q of conta.values()) t += q
  return t
}
