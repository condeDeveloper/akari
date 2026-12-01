// As regras: tabuleiros a mao, a conferencia e a numeracao.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolve, todas, confere, numera, deMascara, prepara, BRANCA, PRETA, sorteador } from '../js/akari.js'
import { gera } from '../js/gerador.js'

const B = BRANCA
const P = PRETA

test('o tabuleiro vazio 3x3 tem 3! = 6 solucoes, uma lampada por linha e por coluna', () => {
  const t = new Int8Array(9).fill(B)
  const s = todas(t, 3, 3)
  assert.equal(s.length, 6)
  for (const x of s) {
    assert.equal(x.reduce((a, b) => a + b, 0), 3)
    assert.ok(confere(t, 3, 3, x))
  }
})

test('com o meio preto, cada branca do 3x3 e um trecho isolado: luz em todas', () => {
  // . # .
  // # # #
  // . # .
  const t = Int8Array.from([B, P, B, P, P, P, B, P, B])
  const s = todas(t, 3, 3)
  assert.equal(s.length, 1)
  assert.deepEqual(Array.from(s[0]), [1, 0, 1, 0, 0, 0, 1, 0, 1])
})

test('um numero corta solucoes', () => {
  // 3 casas em linha e um 0 embaixo da do meio: a do meio nao pode ter luz, e
  // uma ponta sozinha ilumina a linha toda. Sobram duas solucoes.
  //   . . .
  //   # 0 #
  const t = Int8Array.from([B, B, B, P, 0, P])
  const s = todas(t, 2, 3)
  assert.deepEqual(s.map((x) => Array.from(x).join('')).sort(), ['001000', '100000'])
  assert.equal(s.length, 2)
  for (const x of s) assert.equal(x[1], 0)
})

test('a conferencia recusa duas lampadas que se veem e casa apagada', () => {
  const t = new Int8Array(4).fill(B)
  assert.equal(confere(t, 2, 2, [1, 0, 0, 1]), true)
  assert.equal(confere(t, 2, 2, [1, 1, 0, 0]), false) // se veem
  assert.equal(confere(t, 2, 2, [1, 0, 0, 0]), false) // casa 3 apagada
  // . 2
  // . .   as duas lampadas em diagonal encostam no 2 e iluminam tudo
  const n = Int8Array.from([B, 2, B, B])
  assert.equal(confere(n, 2, 2, [1, 0, 0, 1]), true)
  assert.equal(confere(n, 2, 2, [0, 0, 1, 0]), false) // ilumina tudo, mas nao encosta no 2
  // com 1 no lugar do 2 nao ha solucao: uma lampada so nao alcanca as tres casas
  // encostando no 1, e duas encostam no 1 as duas
  assert.equal(todas(Int8Array.from([B, 1, B, B]), 2, 2).length, 0)
})

test('numerar pela solucao da um tabuleiro que a solucao satisfaz', () => {
  const s = sorteador(3)
  for (let t = 0; t < 200; t++) {
    const tab = deMascara(Math.floor(s() * 2 ** 16), 16)
    const sol = resolve(tab, 4, 4).solucao
    const num = numera(tab, 4, 4, sol)
    assert.ok(confere(num, 4, 4, sol))
  }
})

test('os trechos: no 1x4 vazio ha um trecho de linha e quatro de coluna', () => {
  const p = prepara(new Int8Array(4).fill(B), 1, 4)
  assert.equal(p.nh, 1)
  assert.equal(p.nv, 4)
})

test('o gerador da pagina so entrega tabuleiro de solucao unica', () => {
  for (let k = 0; k < 6; k++) {
    const g = gera(6, 6, sorteador(100 + k))
    assert.equal(resolve(g.tab, 6, 6, 2).quantas, 1)
    assert.ok(confere(g.tab, 6, 6, g.solucao))
  }
})
