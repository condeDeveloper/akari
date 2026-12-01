#!/usr/bin/env node
// O medidor. Roda as tabelas e cospe os numeros que vao para o README.
//
//   node ferramentas/medidor.js            as tabelas rapidas (ate 4x4)
//   node ferramentas/medidor.js vazios     o tabuleiro vazio n x n
//   node ferramentas/medidor.js mascaras   todas as mascaras de pretas ate 4x4
//   node ferramentas/medidor.js identidade solucao unica contra conjuntos independentes
//   node ferramentas/medidor.js juiz       a busca contra a forca bruta ate 3x4
//   node ferramentas/medidor.js juiz44     a forca bruta no 4x4 inteiro (pouco mais de 1 minuto)

import { vazios, varredura, contraBruta, identidade } from '../js/medidas.js'

const n = (x) => Number(x).toLocaleString('pt-BR')
const pc = (a, b) => (100 * a / b).toFixed(2).replace('.', ',') + '%'

function tVazios () {
  console.log('\n== o tabuleiro vazio n x n ==')
  vazios(7).forEach((q, i) => console.log(`  ${i + 1}x${i + 1}: ${n(q)}`))
}

function linhaVarredura (a, b) {
  const t = Date.now()
  const r = varredura(a, b)
  console.log(`  ${a}x${b}: ${n(r.mascaras)} mascaras, ${r.semSolucao} sem solucao, ${n(r.unica)} de solucao unica, maximo ${r.maior} (em ${r.noMaior}, ex. mascara ${r.exemploMaior}), ${n(r.pares)} iluminacoes, numerando tudo fica unica em ${n(r.paresUnicos)} (${pc(r.paresUnicos, r.pares)}), ate ${r.maiorLuz} lampadas  [${n(Date.now() - t)} ms]`)
}

function tMascaras () {
  console.log('\n== todas as mascaras de pretas, sem numero ==')
  for (const [a, b] of [[2, 2], [2, 3], [3, 3], [3, 4], [4, 3], [4, 4]]) linhaVarredura(a, b)
}

function tIdentidade () {
  console.log('\n== mascaras de solucao unica contra conjuntos independentes da grade ==')
  for (const [a, b] of [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4]]) {
    const r = identidade(a, b)
    console.log(`  ${a}x${b}: ${n(r.unica)} / ${n(r.independentes)}`)
  }
}

function tJuiz (tamanhos = [[2, 2], [2, 3], [3, 3], [3, 4]]) {
  console.log('\n== a busca contra a forca bruta (todo subconjunto de brancas) ==')
  for (const [a, b] of tamanhos) {
    const t = Date.now()
    const r = contraBruta(a, b)
    console.log(`  ${a}x${b}: ${n(r.tabuleiros)} tabuleiros (sem numero e numerados), ${r.difs} divergencias  [${n(Date.now() - t)} ms]`)
  }
}

const tabelas = { vazios: tVazios, mascaras: tMascaras, identidade: tIdentidade, juiz: () => tJuiz(), juiz44: () => tJuiz([[4, 4]]) }
const pedido = process.argv[2]
if (pedido) {
  if (!tabelas[pedido]) { console.error('tabela desconhecida: ' + pedido); process.exit(1) }
  tabelas[pedido]()
} else {
  for (const k of ['vazios', 'mascaras', 'identidade', 'juiz']) tabelas[k]()
}
