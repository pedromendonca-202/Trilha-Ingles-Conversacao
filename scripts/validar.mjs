#!/usr/bin/env node
// Valida trilha/mapa.json e aulas/<id>.md contra o contrato do conteúdo.
// Uso: node scripts/validar.mjs [--parcial] [--raiz <pasta>]
//   --parcial  aceita aula do mapa ainda sem arquivo e valida só as que existem.
// Sai 0 e imprime "ok: N aulas" quando tudo bate; sai 1 e lista os erros no stderr.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const SECOES = ['Scene', 'Your role', "Learner's role", 'Opening', 'Milestones', 'Curveballs', 'Target language', 'Keywords', 'Watch for', 'Feedback focus', 'Stretch']
export const ID_AULA = /^\d\.\d{1,2}$/
export const MARCOS = { min: 4, max: 6 }
export const PALAVRAS = { min: 8, max: 15 }
export const TAMANHO = { min: 700, max: 1450 }

const texto = (v) => typeof v === 'string' && v.trim() !== ''

export function validarMapa(mapa) {
  const erros = []
  if (!mapa || typeof mapa !== 'object') return ['mapa.json: não é um objeto']
  if (mapa.trilha !== 'ingles') erros.push(`mapa.json: "trilha" deve ser "ingles" (veio ${JSON.stringify(mapa.trilha)})`)
  for (const campo of ['titulo', 'descricao']) if (!texto(mapa[campo])) erros.push(`mapa.json: "${campo}" vazio`)

  const modulos = new Set()
  if (!Array.isArray(mapa.modulos) || mapa.modulos.length === 0) erros.push('mapa.json: "modulos" vazio')
  else for (const m of mapa.modulos) {
    if (!Number.isInteger(m?.numero) || !texto(m?.titulo)) erros.push(`mapa.json: módulo inválido ${JSON.stringify(m)}`)
    else if (modulos.has(m.numero)) erros.push(`mapa.json: módulo ${m.numero} repetido`)
    else modulos.add(m.numero)
  }

  if (!Array.isArray(mapa.unidades) || mapa.unidades.length === 0) {
    erros.push('mapa.json: "unidades" vazio')
    return erros
  }
  const ids = new Set()
  mapa.unidades.forEach((u, i) => {
    const onde = `mapa.json: unidade ${texto(u?.id) ? u.id : `#${i + 1}`}`
    if (!texto(u?.id) || !ID_AULA.test(u.id)) {
      erros.push(`${onde}: id ${JSON.stringify(u?.id)} fora do formato N.M (${ID_AULA})`)
    } else {
      if (ids.has(u.id)) erros.push(`${onde}: id ${u.id} repetido`)
      ids.add(u.id)
      if (u.id.split('.')[0] !== String(u.modulo)) erros.push(`${onde}: id não começa pelo módulo ${u.modulo}`)
      if (u.arquivo !== `aulas/${u.id}.md`) erros.push(`${onde}: "arquivo" deve ser "aulas/${u.id}.md"`)
    }
    if (!modulos.has(u?.modulo)) erros.push(`${onde}: módulo ${JSON.stringify(u?.modulo)} não existe em "modulos"`)
    for (const campo of ['titulo', 'titulo_en', 'objetivo', 'cenario']) if (!texto(u?.[campo])) erros.push(`${onde}: "${campo}" vazio`)
    if (texto(u?.titulo_en) && /\n/.test(u.titulo_en)) erros.push(`${onde}: "titulo_en" com quebra de linha`)

    const marcos = Array.isArray(u?.milestones) ? u.milestones : []
    if (marcos.length < MARCOS.min || marcos.length > MARCOS.max) {
      erros.push(`${onde}: ${marcos.length} marcos (milestones); o contrato pede de ${MARCOS.min} a ${MARCOS.max}`)
    }
    marcos.forEach((m, k) => {
      if (m?.id !== `m${k + 1}`) erros.push(`${onde}: marco na posição ${k + 1} deve ter id "m${k + 1}" (veio ${JSON.stringify(m?.id)})`)
      if (!texto(m?.titulo)) erros.push(`${onde}: marco m${k + 1} sem título`)
    })

    const palavras = Array.isArray(u?.palavras) ? u.palavras : []
    if (palavras.length < PALAVRAS.min || palavras.length > PALAVRAS.max) {
      erros.push(`${onde}: ${palavras.length} palavras; o contrato pede de ${PALAVRAS.min} a ${PALAVRAS.max}`)
    }
    const termos = new Set()
    for (const p of palavras) {
      if (!texto(p?.termo) || !texto(p?.definicao)) erros.push(`${onde}: palavra sem termo ou definição ${JSON.stringify(p)}`)
      else if (termos.has(p.termo.toLowerCase())) erros.push(`${onde}: palavra "${p.termo}" repetida`)
      else termos.add(p.termo.toLowerCase())
    }
  })
  return erros
}

// Divide o markdown em seções "## ": [{ titulo, linhas }]. O que vem antes da primeira fica em "cabeca".
function secoes(linhas) {
  const cabeca = []
  const lista = []
  for (const linha of linhas) {
    const m = /^## (.+?)\s*$/.exec(linha)
    if (m) lista.push({ titulo: m[1], linhas: [] })
    else (lista.length ? lista[lista.length - 1].linhas : cabeca).push(linha)
  }
  return { cabeca, lista }
}

export function validarAula(conteudo, u) {
  const erros = []
  const avisos = []
  const arq = u.arquivo
  const linhas = conteudo.replace(/^\uFEFF/, '').split(/\r?\n/)

  const esperado = `# ${u.id} · ${u.titulo_en}`
  if (linhas[0] !== esperado) erros.push(`${arq}: primeira linha deve ser "${esperado}" (veio "${linhas[0]}")`)

  const { cabeca, lista } = secoes(linhas)
  const depois = cabeca.slice(1).find((l) => l.trim() !== '')
  if (!depois || !/^\*\*Goal:\*\* \S/.test(depois)) erros.push(`${arq}: a linha depois do título deve ser "**Goal:** <uma frase>"`)

  const achadas = lista.map((s) => s.titulo)
  const vistas = new Set()
  for (const t of achadas) {
    if (!SECOES.includes(t)) erros.push(`${arq}: seção inesperada "## ${t}"`)
    else if (vistas.has(t)) erros.push(`${arq}: seção "## ${t}" repetida`)
    vistas.add(t)
  }
  for (const s of SECOES) if (!vistas.has(s)) erros.push(`${arq}: seção "## ${s}" faltando`)
  const ordemAchada = [...new Set(achadas.filter((t) => SECOES.includes(t)))]
  const ordemEsperada = SECOES.filter((s) => vistas.has(s))
  const i = ordemAchada.findIndex((t, k) => t !== ordemEsperada[k])
  if (i >= 0) erros.push(`${arq}: seção "## ${ordemAchada[i]}" fora de ordem (no lugar dela devia vir "## ${ordemEsperada[i]}")`)

  const marcosSec = lista.find((s) => s.titulo === 'Milestones')
  if (marcosSec) {
    const blocos = []
    for (const linha of marcosSec.linhas) {
      if (linha.startsWith('### ')) {
        const m = /^### (m\d) · \S.*$/.exec(linha)
        if (!m) erros.push(`${arq}: cabeçalho de marco fora do formato "### mN · <title>": "${linha}"`)
        blocos.push({ id: m ? m[1] : linha, linhas: [] })
      } else if (blocos.length) blocos[blocos.length - 1].linhas.push(linha)
    }
    const doMd = blocos.map((b) => b.id)
    const doMapa = u.milestones.map((m) => m.id)
    if (doMd.join(',') !== doMapa.join(',')) {
      erros.push(`${arq}: marcos do .md (${doMd.join(', ') || 'nenhum'}) diferentes dos do mapa (${doMapa.join(', ')})`)
    }
    for (const b of blocos) {
      if (!b.linhas.some((l) => /^Reached when: \S/.test(l))) erros.push(`${arq}: marco ${b.id} sem linha "Reached when: <critério>"`)
    }
  }

  const chave = lista.find((s) => s.titulo === 'Keywords')
  if (chave) {
    // Cada palavra é um item "- **termo**: …"; o termo em negrito tem de ser igual ao do mapa (sem caixa).
    const itens = new Set()
    for (const linha of chave.linhas) {
      const m = /^\s*[-*] \*\*(.+?)\*\*/.exec(linha)
      if (m) itens.add(m[1].trim().toLowerCase())
    }
    for (const p of u.palavras) {
      if (!itens.has(p.termo.trim().toLowerCase())) erros.push(`${arq}: palavra do mapa "${p.termo}" sem item "- **${p.termo}**" em "## Keywords"`)
    }
  }

  const palavras = conteudo.split(/\s+/).filter(Boolean).length
  if (palavras < TAMANHO.min || palavras > TAMANHO.max) {
    avisos.push(`${arq}: ${palavras} palavras; o alvo é de ${TAMANHO.min} a ${TAMANHO.max}`)
  }
  return { erros, avisos }
}

export function validar(raiz, { parcial = false } = {}) {
  const erros = []
  const avisos = []
  let mapa
  try {
    mapa = JSON.parse(readFileSync(join(raiz, 'trilha', 'mapa.json'), 'utf8'))
  } catch (e) {
    return { erros: [`trilha/mapa.json: não deu para ler (${e.message})`], avisos, total: 0, escritas: 0 }
  }
  erros.push(...validarMapa(mapa))
  const unidades = Array.isArray(mapa.unidades) ? mapa.unidades : []

  let escritas = 0
  for (const u of unidades) {
    if (!texto(u?.id) || !ID_AULA.test(u.id)) continue
    const caminho = join(raiz, 'aulas', `${u.id}.md`)
    if (!existsSync(caminho)) {
      if (!parcial) erros.push(`aulas/${u.id}.md: arquivo ausente`)
      continue
    }
    escritas++
    const r = validarAula(readFileSync(caminho, 'utf8'), {
      ...u,
      arquivo: `aulas/${u.id}.md`,
      milestones: Array.isArray(u.milestones) ? u.milestones : [],
      palavras: Array.isArray(u.palavras) ? u.palavras.filter((p) => texto(p?.termo)) : [],
    })
    erros.push(...r.erros)
    avisos.push(...r.avisos)
  }

  const conhecidos = new Set(unidades.map((u) => `${u?.id}.md`))
  const pasta = join(raiz, 'aulas')
  if (existsSync(pasta)) {
    for (const nome of readdirSync(pasta)) {
      if (nome.endsWith('.md') && !conhecidos.has(nome)) erros.push(`aulas/${nome}: não está no mapa`)
    }
  }
  return { erros, avisos, total: unidades.length, escritas }
}

function main(argv) {
  const parcial = argv.includes('--parcial')
  const k = argv.indexOf('--raiz')
  const raiz = k >= 0 && argv[k + 1] ? resolve(argv[k + 1]) : resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const r = validar(raiz, { parcial })
  for (const a of r.avisos) console.error(`aviso: ${a}`)
  if (r.erros.length) {
    for (const e of r.erros) console.error(`erro: ${e}`)
    console.error(`${r.erros.length} erro(s)`)
    return 1
  }
  const resto = parcial && r.escritas < r.total ? ` (${r.escritas} escrita(s), ${r.total - r.escritas} por escrever)` : ''
  console.log(`ok: ${r.total} aulas${resto}`)
  return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2))
}
