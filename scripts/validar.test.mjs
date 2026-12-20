// Testes do validador de conteúdo. Rodar com: node --test "scripts/*.test.mjs" (ou npm test)
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { SECOES, TAMANHO, validar } from './validar.mjs'

const SCRIPT = fileURLToPath(new URL('./validar.mjs', import.meta.url))
const RAIZ_REPO = fileURLToPath(new URL('..', import.meta.url))

const PALAVRAS = ['rebook', 'standby', 'layover', 'voucher', 'gate change', 'boarding pass', 'checked bag', 'red-eye']

function unidade(over = {}) {
  return {
    id: '1.1',
    modulo: 1,
    titulo: 'Primeira conversa',
    titulo_en: 'First Call: Language Exchange',
    arquivo: 'aulas/1.1.md',
    objetivo: 'Conversar por vinte minutos sobre si.',
    cenario: 'Chamada com um parceiro de intercâmbio.',
    milestones: [
      { id: 'm1', titulo: 'Apresentação' },
      { id: 'm2', titulo: 'Rotina' },
      { id: 'm3', titulo: 'História' },
      { id: 'm4', titulo: 'Opinião' },
    ],
    palavras: PALAVRAS.map((termo) => ({ termo, definicao: `meaning of ${termo}` })),
    ...over,
  }
}

function mapa(unidades = [unidade()]) {
  return {
    trilha: 'ingles',
    titulo: 'Inglês: conversação',
    descricao: 'Teste.',
    modulos: [{ numero: 1, titulo: 'Começo' }, { numero: 2, titulo: 'Dia a dia' }],
    unidades,
  }
}

function aula({ id = '1.1', tituloEn = 'First Call: Language Exchange', marcos = ['m1', 'm2', 'm3', 'm4'], secoes = SECOES, semReached = null, primeira = null, palavras = PALAVRAS } = {}) {
  const linhas = [primeira ?? `# ${id} · ${tituloEn}`, '', '**Goal:** Get to know Sam.', '']
  for (const s of secoes) {
    linhas.push(`## ${s}`, '')
    if (s === 'Milestones') {
      for (const m of marcos) {
        linhas.push(`### ${m} · Title of ${m}`)
        if (m !== semReached) linhas.push(`Reached when: the learner does ${m}.`)
        linhas.push('')
      }
    } else if (s === 'Keywords') {
      linhas.push(palavras.map((p) => `- **${p}**: "An example with ${p}."`).join('\n'), '')
    } else {
      linhas.push(`Text for ${s}.`, '')
    }
  }
  return linhas.join('\n')
}

function raiz({ m = mapa(), aulas = { '1.1': aula() } } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'validar-'))
  mkdirSync(join(dir, 'trilha'))
  mkdirSync(join(dir, 'aulas'))
  writeFileSync(join(dir, 'trilha', 'mapa.json'), JSON.stringify(m, null, 2))
  for (const [id, texto] of Object.entries(aulas)) writeFileSync(join(dir, 'aulas', `${id}.md`), texto)
  return dir
}

function rodar(opts, flags = {}) {
  const dir = raiz(opts)
  try {
    return validar(dir, flags)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function algumErro(r, ...trechos) {
  return r.erros.some((e) => trechos.every((t) => e.includes(t)))
}

test('mapa válido passa', () => {
  const r = rodar()
  assert.deepEqual(r.erros, [])
  assert.equal(r.total, 1)
  assert.equal(r.escritas, 1)
})

test('id fora de /^\\d\\.\\d{1,2}$/ falha', () => {
  for (const id of ['01', '1-1', '1.123', '10.1', 'a.1']) {
    const r = rodar({ m: mapa([unidade({ id, arquivo: `aulas/${id}.md` })]), aulas: {} }, { parcial: true })
    assert.ok(algumErro(r, id, 'id'), `${id}: ${r.erros.join(' | ')}`)
  }
})

test('id repetido falha', () => {
  const r = rodar({ m: mapa([unidade(), unidade()]) })
  assert.ok(algumErro(r, '1.1', 'repetido'), r.erros.join(' | '))
})

test('arquivo ausente falha (sem --parcial)', () => {
  const r = rodar({ aulas: {} })
  assert.ok(algumErro(r, 'aulas/1.1.md', 'ausente'), r.erros.join(' | '))
  const p = rodar({ aulas: {} }, { parcial: true })
  assert.deepEqual(p.erros, [])
  assert.equal(p.escritas, 0)
})

test('seção faltando ou fora de ordem falha com o nome da seção', () => {
  const faltando = rodar({ aulas: { '1.1': aula({ secoes: SECOES.filter((s) => s !== 'Curveballs') }) } })
  assert.ok(algumErro(faltando, '## Curveballs', 'faltando'), faltando.erros.join(' | '))

  const trocadas = [...SECOES]
  const i = trocadas.indexOf('Keywords')
  ;[trocadas[i], trocadas[i + 1]] = [trocadas[i + 1], trocadas[i]]
  const fora = rodar({ aulas: { '1.1': aula({ secoes: trocadas }) } })
  assert.ok(algumErro(fora, 'fora de ordem', '## Watch for'), fora.erros.join(' | '))

  const extra = rodar({ aulas: { '1.1': aula({ secoes: [...SECOES, 'Notes'] }) } })
  assert.ok(algumErro(extra, '## Notes'), extra.erros.join(' | '))
})

test('marcos do .md diferentes do mapa falham', () => {
  const r = rodar({ aulas: { '1.1': aula({ marcos: ['m1', 'm2', 'm3'] }) } })
  assert.ok(algumErro(r, 'marcos'), r.erros.join(' | '))
  const ordem = rodar({ aulas: { '1.1': aula({ marcos: ['m1', 'm3', 'm2', 'm4'] }) } })
  assert.ok(algumErro(ordem, 'marcos'), ordem.erros.join(' | '))
})

test('marco sem "Reached when:" falha', () => {
  const r = rodar({ aulas: { '1.1': aula({ semReached: 'm3' }) } })
  assert.ok(algumErro(r, 'm3', 'Reached when:'), r.erros.join(' | '))
})

test('4 > marcos ou marcos > 6 falha', () => {
  const base = unidade().milestones
  const tres = rodar({ m: mapa([unidade({ milestones: base.slice(0, 3) })]), aulas: {} }, { parcial: true })
  assert.ok(algumErro(tres, 'marcos', '3'), tres.erros.join(' | '))
  const sete = Array.from({ length: 7 }, (_, k) => ({ id: `m${k + 1}`, titulo: `Marco ${k + 1}` }))
  const r7 = rodar({ m: mapa([unidade({ milestones: sete })]), aulas: {} }, { parcial: true })
  assert.ok(algumErro(r7, 'marcos', '7'), r7.erros.join(' | '))
  const pulado = [...base.slice(0, 3), { id: 'm5', titulo: 'Pulou' }]
  const rp = rodar({ m: mapa([unidade({ milestones: pulado })]), aulas: {} }, { parcial: true })
  assert.ok(algumErro(rp, 'm4'), rp.erros.join(' | '))
})

test('palavras fora de 8..15 falha', () => {
  const sete = unidade().palavras.slice(0, 7)
  const r7 = rodar({ m: mapa([unidade({ palavras: sete })]), aulas: {} }, { parcial: true })
  assert.ok(algumErro(r7, 'palavras', '7'), r7.erros.join(' | '))
  const dezesseis = Array.from({ length: 16 }, (_, k) => ({ termo: `word ${k}`, definicao: 'x' }))
  const r16 = rodar({ m: mapa([unidade({ palavras: dezesseis })]), aulas: {} }, { parcial: true })
  assert.ok(algumErro(r16, 'palavras', '16'), r16.erros.join(' | '))
})

test('primeira linha diferente de "# <id> · <titulo_en>" falha', () => {
  for (const primeira of ['# 1.1 - First Call: Language Exchange', '# 1.1 · First Call', '1.1 · First Call: Language Exchange']) {
    const r = rodar({ aulas: { '1.1': aula({ primeira }) } })
    assert.ok(algumErro(r, 'primeira linha'), `${primeira}: ${r.erros.join(' | ')}`)
  }
})

test('sem "**Goal:**" logo depois do título falha', () => {
  const r = rodar({ aulas: { '1.1': aula().replace('**Goal:** Get to know Sam.', 'Get to know Sam.') } })
  assert.ok(algumErro(r, 'Goal'), r.erros.join(' | '))
})

test('palavra do mapa que não aparece em ## Keywords falha', () => {
  const r = rodar({ aulas: { '1.1': aula().replace('- **red-eye**', '- **overnight flight**') } })
  assert.ok(algumErro(r, 'red-eye', 'Keywords'), r.erros.join(' | '))
})

test('## Keywords confere item por item ("- **termo**"), não por trecho', () => {
  const comZip = PALAVRAS.map((p) => (p === 'layover' ? 'zip' : p))
  const m = mapa([unidade({ palavras: comZip.map((termo) => ({ termo, definicao: 'x' })) })])
  const zipper = rodar({ m, aulas: { '1.1': aula({ palavras: comZip.map((p) => (p === 'zip' ? 'zipper' : p)) }) } })
  assert.ok(algumErro(zipper, '"zip"', 'Keywords'), zipper.erros.join(' | '))
  const solta = rodar({ aulas: { '1.1': aula().replace('- **red-eye**: "An example with red-eye."', '- Take the red-eye home.') } })
  assert.ok(algumErro(solta, 'red-eye', 'Keywords'), solta.erros.join(' | '))
  const ok = rodar({ m, aulas: { '1.1': aula({ palavras: comZip }) } })
  assert.deepEqual(ok.erros, [])
})

test('aula em aulas/ que não está no mapa falha', () => {
  const r = rodar({ aulas: { '1.1': aula(), '9.9': aula({ id: '9.9' }) } })
  assert.ok(algumErro(r, 'aulas/9.9.md'), r.erros.join(' | '))
})

test('a CLI imprime "ok: N aulas" e sai 0; com erro sai 1', () => {
  const dir = raiz()
  try {
    const ok = spawnSync(process.execPath, [SCRIPT, '--raiz', dir], { encoding: 'utf8' })
    assert.equal(ok.status, 0, ok.stderr)
    assert.match(ok.stdout, /^ok: 1 aulas/)
    rmSync(join(dir, 'aulas', '1.1.md'))
    const falha = spawnSync(process.execPath, [SCRIPT, '--raiz', dir], { encoding: 'utf8' })
    assert.equal(falha.status, 1)
    assert.match(falha.stderr, /ausente/)
    const parcial = spawnSync(process.execPath, [SCRIPT, '--raiz', dir, '--parcial'], { encoding: 'utf8' })
    assert.equal(parcial.status, 0, parcial.stderr)
    assert.match(parcial.stdout, /^ok: 1 aulas/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('o conteúdo deste repositório passa em modo parcial', () => {
  const r = validar(RAIZ_REPO, { parcial: true })
  assert.deepEqual(r.erros, [])
  assert.equal(r.total, 28)
})

test('tamanho da aula: aviso só fora de 700..1450 palavras', () => {
  assert.equal(TAMANHO.max, 1450)
  const base = aula()
  const n = base.split(/\s+/).filter(Boolean).length
  const comPalavras = (total) => base + '\n' + Array(total - n).fill('word').join(' ')
  const dentro = rodar({ aulas: { '1.1': comPalavras(1450) } })
  assert.deepEqual(dentro.avisos, [])
  const fora = rodar({ aulas: { '1.1': comPalavras(1451) } })
  assert.ok(fora.avisos.some((a) => a.includes('1451 palavras')), fora.avisos.join(' | '))
})
