# Akari

Akari jogável e todas as máscaras de pretas varridas até 4×4, em JavaScript puro, sem dependência nenhuma.

Ponha lâmpadas nas casas brancas até que:

1. toda casa branca esteja iluminada (a lâmpada ilumina a própria casa, a linha e a coluna até bater numa preta ou na borda);
2. nenhuma lâmpada ilumine outra;
3. cada preta numerada tenha exatamente esse número de lâmpadas encostadas pelos lados.

**Página jogável:** <https://condedeveloper.github.io/akari/>

---

## Os quatro achados

**1. Sem números, Akari é contar emparelhamentos maximais.** Cada casa branca está num trecho de linha (brancas seguidas na linha) e num trecho de coluna. Ligue cada trecho de linha a cada trecho de coluna que ele cruza: uma aresta por casa branca. Uma lâmpada escolhe uma aresta. Duas lâmpadas que se veem dividem um trecho, então as lâmpadas formam um **emparelhamento**; e toda casa iluminada quer dizer que toda aresta encosta numa escolhida, então o emparelhamento é **maximal**. A ida e a volta valem: as iluminações de um tabuleiro sem números são exatamente os emparelhamentos maximais desse grafo. O tabuleiro vazio `n×n` é o grafo bipartido completo, cujos emparelhamentos maximais são os perfeitos: **n!**, medido até 7×7 (5.040).

**2. Toda máscara de pretas tem iluminação.** Das 65.536 máscaras do 4×4 (e de todas as menores), **nenhuma** fica sem solução. É o achado 1 de novo: todo grafo tem emparelhamento maximal, basta ir escolhendo arestas livres até não sobrar nenhuma. O gerador da página usa exatamente isso para sortear uma iluminação.

**3. A solução é única exatamente quando nenhuma branca encosta em outra.** Um grafo tem um emparelhamento maximal só quando nenhuma aresta encosta em outra; aqui, quando cada branca está sozinha no seu trecho de linha e no de coluna. Então as máscaras de solução única são os **conjuntos independentes da grade** (as brancas), e a varredura confirma: **7, 17, 63, 227 e 1.234** no 2×2, 2×3, 3×3, 3×4 e 4×4, os mesmos números da contagem de conjuntos independentes ([A006506](https://oeis.org/A006506) no quadrado).

**4. O tabuleiro vazio não é o recordista.** O 4×4 vazio tem 24 iluminações; o máximo é **48**, alcançado por 4 máscaras: uma linha (ou coluna) inteira preta na segunda ou na terceira posição, separando uma faixa 1×4 (4 iluminações) de um bloco 2×4 (12). No 3×3 o vazio tem 6 e o recorde é 9, com a linha ou a coluna do meio preta. E numerar todas as pretas pelo que uma iluminação põe em volta delas deixa a solução única em **91,86%** dos pares (máscara, iluminação) do 4×4.

---

## As tabelas

Todos os números abaixo saem de `node ferramentas/medidor.js` e estão presos em `testes/`. Nenhum foi digitado à mão.

### O tabuleiro vazio

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| iluminações | 1 | 2 | 6 | 24 | 120 | 720 | 5.040 |

### Todas as máscaras de pretas, sem número

| tabuleiro | máscaras | sem solução | solução única | conjuntos independentes | máximo | máscaras no máximo | iluminações no total | únicas numerando tudo | mais lâmpadas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2×2 | 16 | 0 | 7 | 7 | 2 | 9 | 25 | 23 | 2 |
| 2×3 | 64 | 0 | 17 | 17 | 6 | 1 | 137 | 117 | 3 |
| 3×3 | 512 | 0 | 63 | 63 | 9 | 2 | 1.647 | 1.475 | 5 |
| 3×4 | 4.096 | 0 | 227 | 227 | 24 | 1 | 20.036 | 18.192 | 6 |
| 4×4 | 65.536 | 0 | 1.234 | 1.234 | 48 | 4 | 551.500 | 506.590 | 8 |

O 3×4 e o 4×3 dão a mesma linha inteira, com a busca andando por linhas nos dois casos.

### A busca contra o juiz

| tabuleiro | tabuleiros conferidos | divergências |
| --- | --- | --- |
| 3×3 | 1.024 (cada máscara sem número e numerada) | 0 |
| 3×4 | 8.192 | 0 |
| 4×4 | 131.072 | 0 |

O juiz testa **todo subconjunto** das casas brancas pelas três regras, olhando a luz casa por casa.

---

## Como funciona

**A busca** (`js/akari.js`) decide casa a casa, em ordem de linha, lâmpada ou não. Ela guarda quais trechos de linha e de coluna já têm lâmpada (nenhum recebe segunda), quantas lâmpadas cada preta numerada já tem e quantas vizinhas ainda podem ter (nunca passa do número, nunca fica sem como chegar), e no fim de cada linha confere os trechos de coluna que acabaram ali sem lâmpada: cada casa deles precisa de lâmpada no seu trecho de linha.

**O juiz** (`js/juiz.js`) não importa nada da busca: gera todo subconjunto de brancas e confere a luz andando da casa até a borda nas quatro direções. Ele também conta os conjuntos independentes da grade por matriz de transferência de linhas, para o achado 3.

**O gerador da página** (`js/gerador.js`) sorteia as pretas, sorteia uma iluminação acendendo brancas em ordem aleatória enquanto os dois trechos dela estiverem escuros (um emparelhamento maximal ao acaso), numera todas as pretas, descarta se a solução não for única, e depois apaga números em ordem aleatória enquanto ela continuar única.

---

## O que as medidas me corrigiram

- **Escrevi de cabeça um 2×2 com solução que não tinha.** No teste da conferência pus uma preta `1` no canto de cima e dei como certa a lâmpada no canto oposto da linha. A lâmpada não iluminava a casa de baixo, e o tabuleiro **não tem solução nenhuma**: uma lâmpada só não alcança as três brancas encostando no 1, e as duas que alcançam encostam as duas. O teste quebrou, virou um 2 com as lâmpadas em diagonal, e o 1 ficou como caso sem solução.

---

## Como rodar

Precisa de Node 20 ou mais novo. Sem dependência nenhuma.

```bash
npm test                                 # a suíte inteira (14 testes)
npm run medir                            # as tabelas rápidas
node ferramentas/medidor.js identidade   # uma tabela só
```

## Licença

MIT
