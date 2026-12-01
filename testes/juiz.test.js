// A busca contra a forca bruta, que nao importa nada dela.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contraBruta, identidade } from '../js/medidas.js'
import { independentes } from '../js/juiz.js'

test('3x3 e 3x4: a busca bate com todo subconjunto de brancas, sem numero e numerado', () => {
  assert.deepEqual(contraBruta(3, 3), { tabuleiros: 1024, difs: 0 })
  assert.deepEqual(contraBruta(3, 4), { tabuleiros: 8192, difs: 0 })
})

test('os conjuntos independentes da grade batem com a OEIS A006506 (n x n)', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => independentes(n, n)), [2, 7, 63, 1234, 55447])
})

test('mascaras de solucao unica = conjuntos independentes, ate 4x4', () => {
  for (const [n, m] of [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4]]) {
    const r = identidade(n, m)
    assert.equal(r.unica, r.independentes, `${n}x${m}`)
  }
})
