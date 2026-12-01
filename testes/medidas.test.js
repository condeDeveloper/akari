// Os numeros do README presos. Se o codigo mudar e um numero mudar, quebra.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { vazios, varredura } from '../js/medidas.js'

test('o tabuleiro vazio n x n tem n! solucoes ate 7', () => {
  assert.deepEqual(vazios(7), [1, 2, 6, 24, 120, 720, 5040])
})

test('toda mascara de pretas tem iluminacao, ate 4x4', () => {
  for (const [n, m] of [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4]]) assert.equal(varredura(n, m).semSolucao, 0)
})

test('a varredura inteira de cada tamanho', () => {
  const f = (n, m) => {
    const r = varredura(n, m)
    return [r.unica, r.maior, r.noMaior, r.exemploMaior, r.pares, r.paresUnicos, r.maiorLuz]
  }
  assert.deepEqual(f(2, 2), [7, 2, 9, 0, 25, 23, 2])
  assert.deepEqual(f(2, 3), [17, 6, 1, 0, 137, 117, 3])
  assert.deepEqual(f(3, 3), [63, 9, 2, 56, 1647, 1475, 5])
  assert.deepEqual(f(3, 4), [227, 24, 1, 0, 20036, 18192, 6])
  assert.deepEqual(f(4, 4), [1234, 48, 4, 240, 551500, 506590, 8])
})

test('3x4 e 4x3 dao a mesma varredura', () => {
  const a = varredura(3, 4)
  const b = varredura(4, 3)
  assert.deepEqual([a.unica, a.maior, a.pares, a.paresUnicos], [b.unica, b.maior, b.pares, b.paresUnicos])
})
