# Trilha de Inglês: conversação

Conversas de cerca de 30 minutos por voz com o Claude, em cenas reais: uma vizinha que bate à porta, a imigração em Toronto, uma recrutadora ao telefone, um cliente furioso. O Claude assume um papel, você conversa de verdade e, no fim, ele sai da cena e diz com precisão o que dá para falar melhor. Não é aula de gramática: é um parceiro de conversa que nunca se cansa.

São 28 aulas em 7 módulos, do primeiro papo ao podcast final. O progresso e o feedback de cada aula ficam salvos no site da trilha, onde você vê os seus escorregões, as palavras-chave e o que melhorar.

## Para quem é

- Quem já entende inglês (por volta do B2) e trava na hora de falar.
- Quem tem um plano pago do Claude (Pro, Max, Ultra ou um plano de equipe, Team ou Enterprise): a trilha usa um conector personalizado, disponível nesses planos. Em Team e Enterprise, crie o conector como pessoal, não para a organização inteira, porque o token é só seu.
- Quem recebeu um convite: o acesso ao site é só por convite.

## Como funciona uma aula

1. **Briefing** (3 min): o Claude faz uma pergunta leve e explica a cena em poucas frases.
2. **Cena** (17 min): ele entra no papel e você conversa. Ninguém te corrige no meio: a correção vem toda no fim. Se precisar de uma palavra, diga *How do you say…?*; para pausar, *time out*; para encerrar e ir ao feedback, *feedback now*.
3. **Feedback** (5 min): um ponto forte, dois ou três escorregões com a sua frase exata e a versão mais natural (você repete), um ou dois jeitos melhores de dizer algo.
4. **Replay** (3 min): o momento mais difícil da cena de novo, agora usando o que acabou de ver.

O Claude só vê a transcrição da sua fala, não o áudio: pronúncia nunca conta como erro, e na dúvida sobre o que a transcrição entendeu, ele não registra nada.

## Como começar

A configuração se faz uma vez, no computador; as aulas, no celular.

1. **No site.** Entre em [trilha-aprofundamento.vercel.app](https://trilha-aprofundamento.vercel.app) com o seu convite, abra a trilha Inglês e vá à aba **Comece aqui**. Lá estão o seu token (pessoal, como uma senha), a URL do conector e o texto das instruções.
2. **Crie um Projeto.** Em [claude.ai](https://claude.ai), pelo computador, crie um Projeto, por exemplo "English Conversation".
3. **Cole as instruções.** Nas instruções do Projeto, cole o bloco do arquivo [`INSTRUCOES-DO-PROJETO.md`](INSTRUCOES-DO-PROJETO.md) (o mesmo da aba Comece aqui), só o que está entre as linhas `inicio` e `fim`.
4. **Adicione este repositório ao conhecimento do Projeto** (opcional, recomendado). Antes, conecte a sua conta do GitHub ao Claude (isso só funciona em Projeto privado, que é o padrão). No conhecimento do Projeto: **+** → **GitHub** → este repositório → selecione as pastas `tutor/` e `aulas/` → **Add files**. É a reserva para a aula seguir se o conector falhar.
5. **Adicione o conector.** Em [claude.ai/customize/connectors](https://claude.ai/customize/connectors): **Add** → **Add custom connector**.
   - URL: `https://trilha-aprofundamento.vercel.app/api/mcp`
   - Nome: algo como `Trilha Ingles`.
   - Autenticação, de um destes dois jeitos:
     - **API key**, enviada como `Authorization: Bearer`: cole só o token; o prefixo `Bearer` é adicionado automaticamente.
     - **Request headers**: cabeçalho `Authorization`, valor `Bearer <seu token>` (aqui você digita a palavra `Bearer`, um espaço e o token).
   - **Add** e depois **Connect**.

   Depois de adicionado, não dá para trocar o token: se precisar, remova o conector e adicione de novo.
6. **Libere as ferramentas.** Na página do conector, em **Tool permissions**, deixe as três ferramentas (`ingles_iniciar_aula`, `ingles_salvar_progresso`, `ingles_concluir_aula`) em **Always allow**.
7. **No celular.** Abra o app do Claude, entre no Projeto, comece um chat novo, toque no botão de voz e diga *let's start*. O Claude confere onde você parou, te cumprimenta pelo nome e começa o briefing.

Dica: no app, em **+** → **Permission**, o modo **Auto** diminui os pedidos de aprovação durante a voz.

## Como retomar

- **No mesmo chat:** volte à voz e continue; a conversa anterior está ali.
- **Chat novo ou outro aparelho:** abra um chat novo no Projeto e diga *let's continue*. O Claude busca no site a aula em andamento e os marcos que você já atingiu, resume onde parou em uma frase e segue do próximo marco.
- **Refazer uma aula concluída:** peça pelo número, por exemplo *I'd like to redo lesson 2.3*.

## O que fica salvo

No site, para você ver e revisar:
- os marcos de cada aula, salvos à medida que você os atinge;
- o feedback completo de cada aula: pontos fortes, escorregões (com a frase que você disse, a versão melhor e o porquê), jeitos melhores de dizer, palavras-chave e onde melhorar;
- as palavras que você pediu no meio da cena.

A conversa inteira nunca é salva no site: a transcrição fica só no seu histórico do Claude. O token é pessoal: não cole em chat nenhum e, se vazar, peça outro a quem te convidou.

## As 28 aulas

**1. Começo**
- 1.1 · First Call: Language Exchange (primeira conversa com um parceiro de intercâmbio)

**2. Dia a dia**
- 2.1 · The Package Mix-up (a vizinha e o pacote trocado)
- 2.2 · Dinner at Marlowe's (jantar: alergia, prato errado e conta dividida)
- 2.3 · No Receipt, No Problem? (devolução sem recibo)
- 2.4 · Booking by Phone (marcar consulta urgente por telefone)
- 2.5 · Apartment Viewing (visita a um apartamento para alugar)
- 2.6 · Weekend Plans (combinar o fim de semana com amigos)

**3. Viagens**
- 3.1 · Immigration at Toronto Pearson (imigração no aeroporto de Toronto)
- 3.2 · Missed Connection at O'Hare (conexão perdida em Chicago)
- 3.3 · Lost Luggage at Heathrow (bagagem extraviada)
- 3.4 · The Room Isn't Right (problema no hotel)
- 3.5 · Urgent Care in New York (farmácia e pronto atendimento)
- 3.6 · Car Rental in Orlando (locadora de carros em Orlando)

**4. Social e opinião**
- 4.1 · The Potluck Story (o potluck da Linda: conte uma história)
- 4.2 · Explaining Brazil (explicando o Brasil para uma amiga curiosa)
- 4.3 · House Rules (conflito com colega de casa)
- 4.4 · Hot Take at the Pub (debate no pub: trabalho remoto e IA)

**5. Entrevista de emprego**
- 5.1 · Recruiter Phone Screen (triagem com recrutadora)
- 5.2 · Behavioural Interview (STAR) (entrevista comportamental)
- 5.3 · Walk Me Through It (entrevista final: apresente um projeto)
- 5.4 · Negotiating the Offer (negociação da proposta)

**6. Trabalho**
- 6.1 · First Week, New Team (primeira semana: apresentação ao time)
- 6.2 · Clarifying a Vague Task (esclarecendo uma tarefa vaga)
- 6.3 · Pushing Back in a Meeting (discordar e renegociar prazo na reunião)
- 6.4 · The Upset Client (cliente irritado ao telefone)
- 6.5 · Networking at a Conference (networking em conferência)
- 6.6 · Project Update with Tough Q&A (apresentação de status com perguntas difíceis)

**7. Fechamento**
- 7.1 · Podcast: Your Story (podcast: a sua trajetória, comparada com a primeira conversa)

## Problemas comuns

- **Aparece um cartão "Allow once" durante a voz.** Toque em **Allow once**. A voz às vezes ignora o "Always allow" nas ferramentas que gravam, e se ninguém tocar o cartão some e aquele salvamento se perde. Os salvamentos se somam, então o próximo cobre o que se perdeu.
- **O feedback não foi salvo.** O Claude avisa e pede para, ao sair da voz, você digitar *save* no chat; no texto, o "Always allow" funciona e ele tenta de novo.
- **A voz não usa as ferramentas** (não sabe quem você é nem onde parou). Saia da voz, confira em **+** → **Connectors** se o conector está ligado nesse chat e volte à voz. Se continuar, abra um chat novo no Projeto. Sem o conector, a aula segue pelo conhecimento do Projeto, mas o progresso daquela conversa não é salvo.
- **A voz não abre dentro do Projeto.** Tente desligar a memória do Claude antes de tocar no botão de voz.
- **O roteiro de uma aula parece desatualizado.** O conector sempre entrega a versão atual. Se você usa o repositório no conhecimento do Projeto, sincronize: no conhecimento, no repositório, **Sync now**.

## Para quem mantém

- `trilha/mapa.json`: módulos e aulas, lido pelo site.
- `aulas/<id>.md`: o roteiro de cada aula, em inglês, com seções fixas; em `## Keywords`, uma linha `- **termo**: …` para cada palavra do mapa, com o termo igual ao do mapa.
- `tutor/GUIA-DO-TUTOR.md`: como o Claude conduz toda aula.
- `node scripts/validar.mjs` confere o mapa e as aulas contra o formato (`--parcial` aceita aula ainda não escrita). Os testes do validador rodam com `node --test "scripts/*.test.mjs"` (ou `npm test`).

As fontes da pesquisa pedagógica estão em [`REFERENCIAS.md`](REFERENCIAS.md).

## Licença

O conteúdo está sob [CC BY 4.0](LICENSE): pode usar, adaptar e compartilhar, dando o crédito.
