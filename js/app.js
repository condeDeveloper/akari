// A pagina: so desenho e clique. Gerar, resolver e conferir vem de akari.js e
// gerador.js, os mesmos arquivos que os testes varrem.

import { confere, prepara, sorteador, BRANCA } from './akari.js'
import { gera } from './gerador.js'

const elTab = document.getElementById('tabuleiro')
const elEstado = document.getElementById('estado')
const elTam = document.getElementById('tamanho')

let n, tab, solucao, luz, marca

function novo () {
  n = Number(elTam.value)
  const g = gera(n, n, sorteador(Math.floor(Math.random() * 2 ** 31)))
  tab = g.tab
  solucao = g.solucao
  luz = new Uint8Array(n * n)
  marca = new Uint8Array(n * n)
  elEstado.textContent = ''
  desenha()
}

// Quais casas estao iluminadas e quais lampadas se veem.
function iluminacao () {
  const P = prepara(tab, n, n)
  const porH = new Int32Array(P.nh)
  const porV = new Int32Array(P.nv)
  for (let i = 0; i < n * n; i++) if (luz[i]) { porH[P.h[i]]++; porV[P.v[i]]++ }
  const acesa = new Uint8Array(n * n)
  const briga = new Uint8Array(n * n)
  for (let i = 0; i < n * n; i++) {
    if (tab[i] !== BRANCA) continue
    if (porH[P.h[i]] || porV[P.v[i]]) acesa[i] = 1
    if (luz[i] && (porH[P.h[i]] > 1 || porV[P.v[i]] > 1)) briga[i] = 1
  }
  return { acesa, briga }
}

function desenha () {
  const { acesa, briga } = iluminacao()
  elTab.style.gridTemplateColumns = `repeat(${n}, 1fr)`
  elTab.style.width = `min(100%, ${n * 50}px)`
  elTab.innerHTML = ''
  for (let i = 0; i < n * n; i++) {
    const b = document.createElement('button')
    b.type = 'button'
    if (tab[i] !== BRANCA) {
      b.className = 'casa preta'
      b.disabled = true
      if (tab[i] <= 4) {
        const r = Math.floor(i / n)
        const c = i % n
        let s = 0
        if (r > 0 && luz[i - n]) s++
        if (r < n - 1 && luz[i + n]) s++
        if (c > 0 && luz[i - 1]) s++
        if (c < n - 1 && luz[i + 1]) s++
        b.textContent = tab[i]
        if (s === tab[i]) b.classList.add('cumprido')
        if (s > tab[i]) b.classList.add('estourado')
      }
    } else {
      b.className = 'casa' + (acesa[i] ? ' acesa' : '') + (luz[i] ? ' lampada' : '') + (briga[i] ? ' briga' : '') + (marca[i] ? ' marcada' : '')
      b.addEventListener('click', () => { luz[i] ^= 1; marca[i] = 0; desenha() })
      b.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!luz[i]) marca[i] ^= 1; desenha() })
    }
    elTab.appendChild(b)
  }
  if (confere(tab, n, n, luz)) elEstado.innerHTML = '<span class="ok">Resolvido.</span>'
}

document.getElementById('novo').addEventListener('click', novo)
document.getElementById('conferir').addEventListener('click', () => {
  elEstado.innerHTML = confere(tab, n, n, luz) ? '<span class="ok">Resolvido.</span>' : '<span class="aviso">Ainda não: falta luz, sobra luz, ou um número não bate.</span>'
})
document.getElementById('mostrar').addEventListener('click', () => { luz = Uint8Array.from(solucao); desenha() })
elTam.addEventListener('change', novo)
novo()
