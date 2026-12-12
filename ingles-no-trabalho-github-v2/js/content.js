/* Conteúdo da trilha base: 7 módulos de trabalho, 14 diálogos, 14 regras de gramática.
   Cada diálogo: falas (s = quem fala), frases para repetir (repeat) e para ida e volta (round),
   regra de gramática da sessão (g) e a fala onde ela aparece (gLine, gMark). */
window.CONTENT = (function () {
  const modules = [
    { id: 1, name: 'Apresentar-se', desc: 'Dizer quem é, a área, o que faz e há quanto tempo', sit: 'apresentar' },
    { id: 2, name: 'Small talk', desc: 'Café, fim de semana, viagem a trabalho, clima', sit: 'informal' },
    { id: 3, name: 'Reuniões', desc: 'Dar status, concordar, discordar e pedir para repetir', sit: 'reunioes' },
    { id: 4, name: 'Ligações e videochamadas', desc: 'Problemas de áudio e confirmar o que entendeu', sit: 'ligacoes' },
    { id: 5, name: 'E-mail e chat', desc: 'Pedir algo, cobrar retorno, combinar prazo', sit: 'email' },
    { id: 6, name: 'Apresentações', desc: 'Mostrar números, explicar um gráfico', sit: 'apresentacoes' },
    { id: 7, name: 'Problemas e negociação', desc: 'Avisar atraso, pedir ajuda, propor solução', sit: 'problemas' }
  ];

  const situations = [
    { id: 'reunioes', label: 'Reuniões' },
    { id: 'ligacoes', label: 'Ligações e videochamadas' },
    { id: 'email', label: 'E-mail e chat' },
    { id: 'apresentacoes', label: 'Apresentações' },
    { id: 'informal', label: 'Conversas informais' },
    { id: 'problemas', label: 'Problemas e negociação' }
  ];

  const areas = [
    { id: 'logistica', label: 'Logística' },
    { id: 'vendas', label: 'Vendas' },
    { id: 'ti', label: 'TI' },
    { id: 'financas', label: 'Finanças' },
    { id: 'engenharia', label: 'Engenharia' },
    { id: 'rh', label: 'RH' },
    { id: 'outra', label: 'Outra' }
  ];

  const L = (s, en, pt) => ({ s, en, pt });

  const lessons = [
    { id: 'm1a', module: 1, title: 'Dizer quem você é e o que faz', g: 'g1', gLine: 3, gMark: 'We plan',
      lines: [
        L('A', "Hi, I'm Daniel. I work in the finance team.", 'Oi, eu sou o Daniel. Trabalho no time de finanças.'),
        L('B', "Nice to meet you, Daniel. I'm Ana. I manage the logistics area.", 'Prazer, Daniel. Eu sou a Ana. Eu gerencio a área de logística.'),
        L('A', 'What does your team do?', 'O que o seu time faz?'),
        L('B', 'We plan the deliveries and we work with our suppliers.', 'Nós planejamos as entregas e trabalhamos com os nossos fornecedores.'),
        L('A', 'Do you travel a lot?', 'Você viaja muito?'),
        L('B', 'Not much. I usually work at the main office.', 'Não muito. Normalmente trabalho no escritório principal.'),
        L('A', "Great. Let's talk after the call.", 'Ótimo. Vamos conversar depois da chamada.')
      ], repeat: [0, 1, 3, 5, 6], round: [1, 2, 4, 5] },
    { id: 'm1b', module: 1, title: 'Há quanto tempo você está na empresa', g: 'g2', gLine: 1, gMark: 'have worked here for five years',
      lines: [
        L('A', 'How long have you worked here?', 'Há quanto tempo você trabalha aqui?'),
        L('B', 'I have worked here for five years.', 'Eu trabalho aqui há cinco anos.'),
        L('A', 'And in your current role?', 'E na sua função atual?'),
        L('B', "I've been a manager since 2023.", 'Sou gerente desde 2023.'),
        L('A', 'That is great. I joined the company last month.', 'Que ótimo. Eu entrei na empresa no mês passado.'),
        L('B', 'Welcome! Let me know if you need anything.', 'Seja bem-vindo! Me avise se precisar de alguma coisa.'),
        L('A', 'Thanks, I will.', 'Obrigado, aviso sim.')
      ], repeat: [0, 1, 3, 5, 6], round: [0, 1, 3, 4] },
    { id: 'm2a', module: 2, title: 'Como foi o fim de semana', g: 'g3', gLine: 1, gMark: 'went',
      lines: [
        L('A', 'How was your weekend?', 'Como foi o seu fim de semana?'),
        L('B', 'Pretty good, thanks. I went to the beach with my family.', 'Muito bom, obrigado. Fui à praia com a minha família.'),
        L('A', 'Nice! Did you stay long?', 'Que legal! Você ficou muito tempo?'),
        L('B', 'Just two days. We came back on Sunday night.', 'Só dois dias. Voltamos no domingo à noite.'),
        L('A', 'Mine was quiet. I just rested and watched a movie.', 'O meu foi tranquilo. Só descansei e vi um filme.'),
        L('B', "Sometimes that's the best plan.", 'Às vezes esse é o melhor plano.')
      ], repeat: [0, 1, 3, 4, 5], round: [0, 1, 2, 4] },
    { id: 'm2b', module: 2, title: 'Conversa no café antes da reunião', g: 'g4', gLine: 4, gMark: 'We do',
      lines: [
        L('A', 'Is this your first time in our office?', 'É a sua primeira vez no nosso escritório?'),
        L('B', "Yes, it is. It's a beautiful building.", 'Sim, é. É um prédio bonito.'),
        L('A', 'Do you want a coffee?', 'Você quer um café?'),
        L('B', 'Yes, please. Do you have any tea too?', 'Sim, por favor. Vocês têm chá também?'),
        L('A', 'We do. Green or black?', 'Temos. Verde ou preto?'),
        L('B', 'Green, please. Thank you!', 'Verde, por favor. Obrigado!'),
        L('A', "You're welcome. The meeting starts in five minutes.", 'De nada. A reunião começa em cinco minutos.')
      ], repeat: [0, 1, 2, 3, 6], round: [0, 2, 3, 6] },
    { id: 'm3a', module: 3, title: 'Dar status numa reunião', g: 'g5', gLine: 1, gMark: 'we have shipped',
      lines: [
        L('A', 'Good morning, everyone. Shall we get started?', 'Bom dia a todos. Vamos começar?'),
        L('B', 'Sure. Quick update from logistics: we have shipped most of the orders.', 'Claro. Uma atualização rápida da logística: já enviamos a maior parte dos pedidos.'),
        L('A', 'Great. Have you solved the problem with the carrier?', 'Ótimo. Vocês já resolveram o problema com a transportadora?'),
        L('B', 'Not yet, but we have found a second option.', 'Ainda não, mas já encontramos uma segunda opção.'),
        L('A', 'Any risks for next week?', 'Algum risco para a próxima semana?'),
        L('B', 'One supplier is late. Could we discuss it after the meeting?', 'Um fornecedor está atrasado. Podemos conversar sobre isso depois da reunião?'),
        L('A', "Of course. Let's move to the next topic.", 'Claro. Vamos para o próximo assunto.')
      ], repeat: [0, 1, 3, 5, 6], round: [1, 2, 3, 4] },
    { id: 'm3b', module: 3, title: 'Concordar, discordar e pedir para repetir', g: 'g6', gLine: 2, gMark: 'Would it be possible',
      lines: [
        L('A', 'I think we should change the delivery date.', 'Acho que devemos mudar a data de entrega.'),
        L('B', 'I see your point, but the client needs it on Monday.', 'Entendo o seu ponto, mas o cliente precisa na segunda-feira.'),
        L('A', 'Would it be possible to send part of it first?', 'Seria possível enviar uma parte primeiro?'),
        L('B', 'That could work. Could you repeat the numbers, please?', 'Isso pode funcionar. Você poderia repetir os números, por favor?'),
        L('A', 'Sure. Sixty percent on Monday and the rest on Thursday.', 'Claro. Sessenta por cento na segunda e o resto na quinta.'),
        L('B', 'I agree. Would you send me a summary after the meeting?', 'Concordo. Você me mandaria um resumo depois da reunião?'),
        L('A', "No problem. I'll send it today.", 'Sem problema. Envio hoje.')
      ], repeat: [1, 2, 3, 5, 6], round: [0, 2, 3, 5] },
    { id: 'm4a', module: 4, title: 'Problemas de áudio na videochamada', g: 'g7', gLine: 0, gMark: 'can you hear me',
      lines: [
        L('A', 'Hi, can you hear me?', 'Oi, você está me ouvindo?'),
        L('B', 'Sorry, you broke up a little. Could you say that again?', 'Desculpe, sua voz cortou um pouco. Pode repetir?'),
        L('A', 'Sure. I said the deadline is Friday.', 'Claro. Eu disse que o prazo é sexta-feira.'),
        L('B', 'Got it, thanks. I think my connection is slow.', 'Entendi, obrigado. Acho que a minha conexão está lenta.'),
        L('A', 'No worries. Let me turn off my camera.', 'Sem problema. Vou desligar a minha câmera.'),
        L('B', "That's much better now.", 'Agora está muito melhor.')
      ], repeat: [0, 1, 2, 3, 4], round: [0, 1, 3, 4] },
    { id: 'm4b', module: 4, title: 'Confirmar o que você entendeu', g: 'g8', gLine: 2, gMark: 'what the new time is',
      lines: [
        L('A', 'Do you know when the truck will arrive?', 'Você sabe quando o caminhão vai chegar?'),
        L('B', "I'm not sure. Let me check with the driver.", 'Não tenho certeza. Deixa eu confirmar com o motorista.'),
        L('A', 'Could you tell me what the new time is?', 'Você poderia me dizer qual é o novo horário?'),
        L('B', 'The driver says it will arrive at three.', 'O motorista diz que vai chegar às três.'),
        L('A', 'Just to confirm, you mean three in the afternoon?', 'Só para confirmar, você quer dizer três da tarde?'),
        L('B', "Exactly. I'll call you if anything changes.", 'Exatamente. Eu te ligo se algo mudar.')
      ], repeat: [0, 1, 2, 4, 5], round: [0, 2, 4, 5] },
    { id: 'm5a', module: 5, title: 'Pedir algo e combinar prazo', g: 'g9', gLine: 1, gMark: "I'm going to finish",
      lines: [
        L('A', 'Hi Mark, are you going to send the report today?', 'Oi Mark, você vai enviar o relatório hoje?'),
        L('B', "Yes, I'm going to finish it this afternoon.", 'Sim, vou terminar hoje à tarde.'),
        L('A', 'Great. Will you include the sales numbers?', 'Ótimo. Você vai incluir os números de vendas?'),
        L('B', "Sure, I'll add them.", 'Claro, vou adicionar.'),
        L('A', 'Thanks. Our director is going to present it on Friday.', 'Obrigado. Nosso diretor vai apresentar na sexta.'),
        L('B', "OK. I'll send it by five o'clock.", 'Ok. Envio até as cinco horas.')
      ], repeat: [0, 1, 3, 4, 5], round: [0, 1, 2, 5] },
    { id: 'm5b', module: 5, title: 'Cobrar retorno com educação', g: 'g10', gLine: 2, gMark: 'Please confirm',
      lines: [
        L('A', 'Hi Sarah, just following up on my last message.', 'Oi Sarah, só retomando a minha última mensagem.'),
        L('B', 'Sorry for the delay! It has been a busy week.', 'Desculpe a demora! A semana foi corrida.'),
        L('A', 'No problem. Please confirm the order by Wednesday.', 'Sem problema. Por favor, confirme o pedido até quarta-feira.'),
        L('B', 'I will. Please send me the final price first.', 'Confirmo, sim. Por favor, me mande o preço final antes.'),
        L('A', 'Sure. Let me know if you have any questions.', 'Claro. Me avise se tiver alguma dúvida.'),
        L('B', "Thanks, I'll check it today.", 'Valeu, vou ver hoje.')
      ], repeat: [0, 1, 2, 3, 4], round: [0, 2, 3, 4] },
    { id: 'm6a', module: 6, title: 'Explicar um gráfico', g: 'g11', gLine: 2, gMark: 'better than',
      lines: [
        L('A', 'This chart shows our deliveries this year.', 'Este gráfico mostra as nossas entregas deste ano.'),
        L('B', 'Which month was the best?', 'Qual mês foi o melhor?'),
        L('A', 'March was better than February, and June was the best month.', 'Março foi melhor que fevereiro, e junho foi o melhor mês.'),
        L('B', 'Why was June higher?', 'Por que junho foi mais alto?'),
        L('A', 'Our routes were shorter and faster.', 'As nossas rotas ficaram mais curtas e mais rápidas.'),
        L('B', "That's impressive. Is it cheaper too?", 'Isso é impressionante. Também ficou mais barato?'),
        L('A', "Yes, it's a little cheaper than last year.", 'Sim, está um pouco mais barato que no ano passado.')
      ], repeat: [0, 2, 4, 5, 6], round: [0, 2, 4, 6] },
    { id: 'm6b', module: 6, title: 'Mostrar números', g: 'g12', gLine: 2, gMark: 'increased by fifteen percent',
      lines: [
        L('A', 'Let me show you the main numbers.', 'Deixa eu mostrar os números principais.'),
        L('B', 'Go ahead.', 'Pode falar.'),
        L('A', 'Sales increased by fifteen percent in the last quarter.', 'As vendas aumentaram quinze por cento no último trimestre.'),
        L('B', 'And what about costs?', 'E os custos?'),
        L('A', 'Costs went down by three percent.', 'Os custos caíram três por cento.'),
        L('B', 'Great results. How many new clients do we have?', 'Ótimos resultados. Quantos clientes novos nós temos?'),
        L('A', 'About two hundred and fifty.', 'Cerca de duzentos e cinquenta.')
      ], repeat: [0, 2, 3, 4, 5], round: [0, 2, 4, 6] },
    { id: 'm7a', module: 7, title: 'Avisar um atraso e propor solução', g: 'g13', gLine: 3, gMark: 'If we do that',
      lines: [
        L('A', "I'm afraid the shipment is going to be late.", 'Infelizmente, a remessa vai atrasar.'),
        L('B', 'Oh no. How late?', 'Ah, não. Quanto tempo de atraso?'),
        L('A', 'About two days. If we use air freight, it will arrive on time.', 'Uns dois dias. Se usarmos frete aéreo, vai chegar no prazo.'),
        L('B', 'If we do that, the cost will be higher.', 'Se fizermos isso, o custo vai ser maior.'),
        L('A', 'True. If you approve it today, I can book it now.', 'É verdade. Se você aprovar hoje, consigo reservar agora.'),
        L('B', 'OK, let me talk to my manager first.', 'Ok, deixa eu falar com o meu gestor primeiro.')
      ], repeat: [0, 2, 3, 4, 5], round: [0, 2, 3, 4] },
    { id: 'm7b', module: 7, title: 'Pedir ajuda e negociar', g: 'g14', gLine: 3, gMark: 'You should ask',
      lines: [
        L('A', 'Could you help me with this contract?', 'Você poderia me ajudar com este contrato?'),
        L('B', "Of course. What's the problem?", 'Claro. Qual é o problema?'),
        L('A', 'The supplier wants a higher price.', 'O fornecedor quer um preço mais alto.'),
        L('B', 'You should ask for a longer contract in exchange.', 'Você deveria pedir um contrato mais longo em troca.'),
        L('A', 'Good idea. They might accept that.', 'Boa ideia. Eles podem aceitar isso.'),
        L('B', 'You might also ask for faster delivery.', 'Você também poderia pedir uma entrega mais rápida.'),
        L('A', "Thanks, that's really helpful.", 'Obrigado, isso ajuda muito.')
      ], repeat: [0, 2, 3, 4, 6], round: [2, 3, 4, 5] }
  ];

  const E = (en, pt) => ({ en, pt });
  const O = (pt, words, end) => ({ pt, words, end: end || '.' });
  const G = (en, opts, pt) => ({ en, opts, ans: 0, pt });
  const F = (wrong, opts, pt) => ({ wrong, opts, ans: 0, pt });

  const rules = [
    { id: 'g1', module: 1, title: 'Presente simples no trabalho',
      short: 'Use o presente simples para falar do seu trabalho e da sua rotina. Com he, she e it, o verbo ganha -s: she works, he manages.',
      ex: [E('I work in the finance team.', 'Eu trabalho no time de finanças.'), E('She manages the logistics area.', 'Ela gerencia a área de logística.'), E('We plan the deliveries every week.', 'Nós planejamos as entregas toda semana.')],
      order: [O('Eu trabalho no time de vendas.', ['I', 'work', 'in', 'the', 'sales', 'team']), O('Ela gerencia três projetos.', ['She', 'manages', 'three', 'projects'])],
      gap: [G('He ___ with our suppliers.', ['works', 'work', 'working'], 'Ele trabalha com os nossos fornecedores.'), G('We ___ the reports on Monday.', ['send', 'sends', 'sending'], 'Nós enviamos os relatórios na segunda-feira.')],
      fix: F('She work in finance.', ['She works in finance.', 'She working in finance.', 'She is work in finance.'], 'Ela trabalha em finanças.'),
      speak: { pt: 'Diga em inglês o que o seu time faz.', model: 'My team plans the deliveries.' } },
    { id: 'g2', module: 1, title: 'Present perfect com for e since',
      short: 'Para dizer há quanto tempo algo acontece até hoje, use have + particípio. For mostra a duração (for five years); since mostra o início (since 2023).',
      ex: [E('I have worked here for five years.', 'Eu trabalho aqui há cinco anos.'), E('She has been a manager since 2023.', 'Ela é gerente desde 2023.'), E('We have known each other for a long time.', 'Nós nos conhecemos há muito tempo.')],
      order: [O('Eu trabalho aqui há dois anos.', ['I', 'have', 'worked', 'here', 'for', 'two', 'years']), O('Ele mora aqui desde 2020.', ['He', 'has', 'lived', 'here', 'since', '2020'])],
      gap: [G('I have worked here ___ 2019.', ['since', 'for', 'from'], 'Eu trabalho aqui desde 2019.'), G('She has been in the team ___ six months.', ['for', 'since', 'during'], 'Ela está no time há seis meses.')],
      fix: F('I work here since 2020.', ['I have worked here since 2020.', 'I working here since 2020.', 'I am work here since 2020.'], 'Eu trabalho aqui desde 2020.'),
      speak: { pt: 'Diga há quanto tempo você trabalha na sua empresa.', model: 'I have worked here for ten years.' } },
    { id: 'g3', module: 2, title: 'Passado simples',
      short: 'Para falar de algo que já terminou, use o passado. Muitos verbos ganham -ed (worked, watched); outros mudam (go vira went, come vira came).',
      ex: [E('I went to the beach.', 'Eu fui à praia.'), E('We came back on Sunday.', 'Nós voltamos no domingo.'), E('I watched a movie.', 'Eu vi um filme.')],
      order: [O('Nós visitamos um cliente ontem.', ['We', 'visited', 'a', 'client', 'yesterday']), O('Eu fui cedo ao escritório.', ['I', 'went', 'to', 'the', 'office', 'early'])],
      gap: [G('Last weekend I ___ a movie.', ['watched', 'watch', 'watching'], 'No fim de semana passado eu vi um filme.'), G('Did you ___ well?', ['sleep', 'slept', 'sleeping'], 'Você dormiu bem?')],
      fix: F('Yesterday I go to the office.', ['Yesterday I went to the office.', 'Yesterday I goes to the office.', 'Yesterday I going to the office.'], 'Ontem eu fui ao escritório.'),
      speak: { pt: 'Conte em inglês o que você fez no fim de semana.', model: 'I visited my family and rested.' } },
    { id: 'g4', module: 2, title: 'Perguntas e respostas curtas',
      short: 'Responda sem repetir a frase toda: Do you...? Yes, I do. Is it...? Yes, it is. Soa natural e educado em conversas rápidas.',
      ex: [E('Do you want a coffee? Yes, please.', 'Você quer um café? Sim, por favor.'), E('Is this your first time here? Yes, it is.', 'É a sua primeira vez aqui? Sim, é.'), E('Do you have any tea? We do.', 'Vocês têm chá? Temos.')],
      order: [O('Você quer um café?', ['Do', 'you', 'want', 'a', 'coffee'], '?'), O('Esta é a sua primeira visita?', ['Is', 'this', 'your', 'first', 'visit'], '?')],
      gap: [G('Do you work here? Yes, I ___.', ['do', 'am', 'work'], 'Você trabalha aqui? Sim, trabalho.'), G("Is it far? No, it ___.", ["isn't", "doesn't", 'not'], 'É longe? Não, não é.')],
      fix: F('Do you like it? Yes, I like.', ['Do you like it? Yes, I do.', 'Do you like it? Yes, I am.', 'Do you like it? Yes, I likes.'], 'Você gosta? Sim, gosto.'),
      speak: { pt: 'Pergunte a um colega se ele quer um café.', model: 'Do you want a coffee?' } },
    { id: 'g5', module: 3, title: 'Present perfect para dar status',
      short: 'Use have ou has + particípio para dizer o que já foi feito, sem dizer quando: we have shipped, she has finished. Com not yet, mostra o que ainda falta.',
      ex: [E('We have shipped most of the orders.', 'Já enviamos a maior parte dos pedidos.'), E('Have you solved the problem?', 'Vocês já resolveram o problema?'), E("We haven't finished the report yet.", 'Ainda não terminamos o relatório.')],
      order: [O('Nós já terminamos o relatório.', ['We', 'have', 'finished', 'the', 'report']), O('Você já ligou para o cliente?', ['Have', 'you', 'called', 'the', 'client'], '?')],
      gap: [G('We ___ sent the invoices.', ['have', 'has', 'are'], 'Nós já enviamos as faturas.'), G('She has ___ the presentation.', ['finished', 'finish', 'finishing'], 'Ela já terminou a apresentação.')],
      fix: F('We have ship the orders.', ['We have shipped the orders.', 'We has shipped the orders.', 'We shipping the orders.'], 'Nós já enviamos os pedidos.'),
      speak: { pt: 'Dê um status: diga que o time já terminou o teste.', model: 'We have finished the test.' } },
    { id: 'g6', module: 3, title: 'Could e would para pedir com educação',
      short: 'Could you...? e Would you...? deixam o pedido educado. Would it be possible...? é ainda mais formal e funciona bem em reuniões.',
      ex: [E('Could you repeat the numbers, please?', 'Você poderia repetir os números, por favor?'), E('Would you send me a summary?', 'Você me mandaria um resumo?'), E('Would it be possible to change the date?', 'Seria possível mudar a data?')],
      order: [O('Você poderia me mandar o arquivo?', ['Could', 'you', 'send', 'me', 'the', 'file'], '?'), O('Seria possível começar mais tarde?', ['Would', 'it', 'be', 'possible', 'to', 'start', 'later'], '?')],
      gap: [G('___ you repeat that, please?', ['Could', 'Do', 'Are'], 'Você poderia repetir, por favor?'), G('Would it be possible ___ the meeting?', ['to move', 'move', 'moving'], 'Seria possível mudar a reunião?')],
      fix: F('Could you to send me the report?', ['Could you send me the report?', 'Could you sending me the report?', 'Could you sends me the report?'], 'Você poderia me mandar o relatório?'),
      speak: { pt: 'Peça com educação para alguém falar mais devagar.', model: 'Could you speak more slowly, please?' } },
    { id: 'g7', module: 4, title: 'Frases prontas de ligação',
      short: 'Em chamadas, algumas frases se repetem sempre. Aprenda-as prontas: Can you hear me? You broke up. Could you say that again? Let me share my screen.',
      ex: [E('Can you hear me?', 'Você está me ouvindo?'), E('Sorry, you broke up a little.', 'Desculpe, sua voz cortou um pouco.'), E('Let me share my screen.', 'Vou compartilhar a minha tela.')],
      order: [O('Você consegue ver a minha tela?', ['Can', 'you', 'see', 'my', 'screen'], '?'), O('Vou desligar a minha câmera.', ['Let', 'me', 'turn', 'off', 'my', 'camera'])],
      gap: [G('Sorry, you ___ up a little.', ['broke', 'break', 'broken'], 'Desculpe, sua voz cortou um pouco.'), G('___ me share my screen.', ['Let', 'Make', 'Allow'], 'Vou compartilhar a minha tela.')],
      fix: F('You can hear me?', ['Can you hear me?', 'Can you hearing me?', 'Do you can hear me?'], 'Você está me ouvindo?'),
      speak: { pt: 'Diga que a sua conexão está lenta.', model: 'My connection is slow.' } },
    { id: 'g8', module: 4, title: 'Perguntas indiretas',
      short: 'Depois de Do you know...? ou Could you tell me...?, a ordem volta a ser a de uma frase normal: what the time is, e não what is the time.',
      ex: [E('Do you know when the truck will arrive?', 'Você sabe quando o caminhão vai chegar?'), E('Could you tell me what the new time is?', 'Você poderia me dizer qual é o novo horário?'), E('Do you know where the meeting room is?', 'Você sabe onde fica a sala de reunião?')],
      order: [O('Você sabe onde fica o escritório?', ['Do', 'you', 'know', 'where', 'the', 'office', 'is'], '?'), O('Você poderia me dizer qual é o preço?', ['Could', 'you', 'tell', 'me', 'what', 'the', 'price', 'is'], '?')],
      gap: [G('Do you know when the meeting ___?', ['starts', 'does start', 'start'], 'Você sabe quando a reunião começa?'), G('Could you tell me where ___?', ['the room is', 'is the room', 'the room'], 'Você poderia me dizer onde fica a sala?')],
      fix: F('Do you know what time is it?', ['Do you know what time it is?', 'Do you know what is time it?', 'Do you know what time it?'], 'Você sabe que horas são?'),
      speak: { pt: 'Pergunte com educação qual é o prazo.', model: 'Could you tell me what the deadline is?' } },
    { id: 'g9', module: 5, title: 'Will e going to',
      short: "Going to é para planos já decididos (I'm going to finish it today). Will é para decisões na hora e promessas (I'll send it now).",
      ex: [E("I'm going to finish the report this afternoon.", 'Vou terminar o relatório hoje à tarde.'), E("I'll add the numbers.", 'Eu adiciono os números.'), E('Are you going to send it today?', 'Você vai enviar hoje?')],
      order: [O('Vou ligar para o fornecedor.', ["I'm", 'going', 'to', 'call', 'the', 'supplier']), O('Eu envio agora.', ["I'll", 'send', 'it', 'now'])],
      gap: [G("Don't worry, I ___ help you.", ['will', 'am going', 'going'], 'Não se preocupe, eu te ajudo.'), G('We are ___ to visit the client next week.', ['going', 'will', 'go'], 'Vamos visitar o cliente na semana que vem.')],
      fix: F('I going to send the email.', ["I'm going to send the email.", 'I will going to send the email.', 'I goes to send the email.'], 'Vou enviar o e-mail.'),
      speak: { pt: 'Diga o que você vai fazer amanhã no trabalho.', model: "I'm going to visit a client." } },
    { id: 'g10', module: 5, title: 'Pedidos educados por e-mail e chat',
      short: 'Para pedir algo por escrito, use o verbo direto com please: please confirm, please send. Let me know... fecha a mensagem de forma gentil.',
      ex: [E('Please confirm the order by Wednesday.', 'Por favor, confirme o pedido até quarta-feira.'), E('Please send me the final price.', 'Por favor, me mande o preço final.'), E('Let me know if you have any questions.', 'Me avise se tiver alguma dúvida.')],
      order: [O('Por favor, me mande a fatura.', ['Please', 'send', 'me', 'the', 'invoice']), O('Me avise se precisar de ajuda.', ['Let', 'me', 'know', 'if', 'you', 'need', 'help'])],
      gap: [G('___ confirm the date.', ['Please', 'Pleased', 'You please'], 'Por favor, confirme a data.'), G('Let me ___ if you agree.', ['know', 'to know', 'knowing'], 'Me avise se você concordar.')],
      fix: F('Please to send me the file.', ['Please send me the file.', 'Please sending me the file.', 'Please sends me the file.'], 'Por favor, me mande o arquivo.'),
      speak: { pt: 'Peça por chat para um colega confirmar a reunião.', model: 'Please confirm the meeting.' } },
    { id: 'g11', module: 6, title: 'Comparativos',
      short: 'Para comparar, palavras curtas ganham -er + than (faster than). Palavras longas usam more (more expensive than). Para o maior de todos: the best, the fastest.',
      ex: [E('March was better than February.', 'Março foi melhor que fevereiro.'), E('Our routes were shorter and faster.', 'As nossas rotas ficaram mais curtas e mais rápidas.'), E('June was the best month.', 'Junho foi o melhor mês.')],
      order: [O('Esta rota é mais rápida que a antiga.', ['This', 'route', 'is', 'faster', 'than', 'the', 'old', 'one']), O('Abril foi o melhor mês.', ['April', 'was', 'the', 'best', 'month'])],
      gap: [G('This supplier is ___ than the other one.', ['cheaper', 'more cheap', 'cheapest'], 'Este fornecedor é mais barato que o outro.'), G('This option is ___ expensive than the first one.', ['more', 'most', 'much'], 'Esta opção é mais cara que a primeira.')],
      fix: F('This is more fast than before.', ['This is faster than before.', 'This is more faster than before.', 'This is fastest than before.'], 'Isto está mais rápido que antes.'),
      speak: { pt: 'Compare dois meses de resultado.', model: 'May was better than April.' } },
    { id: 'g12', module: 6, title: 'Números e porcentagens',
      short: 'Para variações, use increased by e went down by com o número e percent: sales increased by ten percent. Em inglês, o ponto separa os decimais: 2.5.',
      ex: [E('Sales increased by fifteen percent.', 'As vendas aumentaram quinze por cento.'), E('Costs went down by three percent.', 'Os custos caíram três por cento.'), E('About two hundred and fifty clients.', 'Cerca de duzentos e cinquenta clientes.')],
      order: [O('As vendas aumentaram dez por cento.', ['Sales', 'increased', 'by', 'ten', 'percent']), O('Os custos caíram dois por cento.', ['Costs', 'went', 'down', 'by', 'two', 'percent'])],
      gap: [G('Profit increased ___ five percent.', ['by', 'in', 'of'], 'O lucro aumentou cinco por cento.'), G('We have about two ___ clients.', ['hundred', 'hundreds', 'hundred of'], 'Temos cerca de duzentos clientes.')],
      fix: F('Sales increased in twenty percents.', ['Sales increased by twenty percent.', 'Sales increased by twenty percents.', 'Sales increase in twenty percent.'], 'As vendas aumentaram vinte por cento.'),
      speak: { pt: 'Diga que as entregas aumentaram vinte por cento.', model: 'Deliveries increased by twenty percent.' } },
    { id: 'g13', module: 7, title: 'Condicional com if',
      short: 'Para propor uma saída, use if + presente e will no resultado: if we use air freight, it will arrive on time. A parte com if pode vir antes ou depois.',
      ex: [E('If we use air freight, it will arrive on time.', 'Se usarmos frete aéreo, vai chegar no prazo.'), E('If you approve it today, I can book it now.', 'Se você aprovar hoje, consigo reservar agora.'), E('The cost will be higher if we do that.', 'O custo vai ser maior se fizermos isso.')],
      order: [O('Vamos economizar se planejarmos antes.', ['We', 'will', 'save', 'money', 'if', 'we', 'plan', 'early']), O('Vai chegar no prazo se pagarmos mais.', ['It', 'will', 'arrive', 'on', 'time', 'if', 'we', 'pay', 'more'])],
      gap: [G('If you send it today, it ___ arrive on Monday.', ['will', 'would', 'is'], 'Se você enviar hoje, vai chegar na segunda.'), G('If the price ___ lower, we will buy it.', ['is', 'will be', 'be'], 'Se o preço for menor, vamos comprar.')],
      fix: F('If we will leave now, we will arrive early.', ['If we leave now, we will arrive early.', 'If we leaving now, we will arrive early.', 'If we leaves now, we will arrive early.'], 'Se sairmos agora, vamos chegar cedo.'),
      speak: { pt: 'Proponha: se o cliente aprovar hoje, vocês enviam amanhã.', model: 'If the client approves today, we will send it tomorrow.' } },
    { id: 'g14', module: 7, title: 'Should e might',
      short: 'Should dá um conselho (you should ask for a discount). Might mostra uma possibilidade (they might accept). Depois dos dois, o verbo vem sem to.',
      ex: [E('You should ask for a longer contract.', 'Você deveria pedir um contrato mais longo.'), E('They might accept that.', 'Eles podem aceitar isso.'), E('You might also ask for faster delivery.', 'Você também poderia pedir uma entrega mais rápida.')],
      order: [O('Você deveria falar com o fornecedor.', ['You', 'should', 'talk', 'to', 'the', 'supplier']), O('O cliente pode mudar a data.', ['The', 'client', 'might', 'change', 'the', 'date'])],
      gap: [G('You ___ check the contract first.', ['should', 'should to', 'shoulds'], 'Você deveria conferir o contrato primeiro.'), G('The truck ___ arrive late today.', ['might', 'might to', 'mights'], 'O caminhão pode chegar atrasado hoje.')],
      fix: F('You should to call the client.', ['You should call the client.', 'You should calling the client.', 'You shoulds call the client.'], 'Você deveria ligar para o cliente.'),
      speak: { pt: 'Dê um conselho a um colega sobre preparar a reunião.', model: 'You should prepare the slides today.' } }
  ];

  const levelTest = {
    listen: [
      { en: 'Could you send me the report?', opts: ['Você poderia me mandar o relatório?', 'Você já leu o relatório?', 'O relatório está pronto?'] },
      { en: 'The meeting starts at ten.', opts: ['A reunião começa às dez.', 'A reunião terminou às dez.', 'São dez reuniões hoje.'] },
      { en: 'We have shipped most of the orders.', opts: ['Já enviamos a maior parte dos pedidos.', 'Vamos enviar os pedidos amanhã.', 'Os pedidos ainda não chegaram.'] },
      { en: 'If you approve it today, I can book it now.', opts: ['Se você aprovar hoje, consigo reservar agora.', 'Você aprovou ontem e eu reservei.', 'Preciso aprovar antes de reservar.'] }
    ],
    speak: [E('Nice to meet you.', 'Prazer em conhecer você.'), E('Can you hear me?', 'Você está me ouvindo?')]
  };

  const areaPacks = {
    logistica: [E('The shipment left the warehouse this morning.', 'A remessa saiu do armazém hoje de manhã.'), E('We need to reduce the lead time.', 'Precisamos reduzir o prazo de atendimento.'), E('The truck is waiting at the dock.', 'O caminhão está esperando na doca.'), E('Inventory is lower than planned.', 'O estoque está abaixo do planejado.')],
    vendas: [E('The client asked for a new proposal.', 'O cliente pediu uma proposta nova.'), E('We closed three deals this month.', 'Fechamos três negócios este mês.'), E('Can we schedule a demo next week?', 'Podemos agendar uma demonstração na semana que vem?'), E('Our target for this quarter is higher.', 'A nossa meta deste trimestre é mais alta.')],
    ti: [E('The system is down right now.', 'O sistema está fora do ar agora.'), E('I have opened a ticket for this issue.', 'Abri um chamado para esse problema.'), E('We are going to deploy the update tonight.', 'Vamos publicar a atualização hoje à noite.'), E('Could you restart your computer?', 'Você poderia reiniciar o computador?')],
    financas: [E('The budget for next year is ready.', 'O orçamento do próximo ano está pronto.'), E('We need to cut costs by five percent.', 'Precisamos cortar os custos em cinco por cento.'), E('The invoice is due on Friday.', 'A fatura vence na sexta-feira.'), E('Cash flow is stable this month.', 'O fluxo de caixa está estável este mês.')],
    engenharia: [E('We have finished the first prototype.', 'Terminamos o primeiro protótipo.'), E('The test failed on the second step.', 'O teste falhou na segunda etapa.'), E('We should review the drawing again.', 'Devemos revisar o desenho de novo.'), E('The new machine is more efficient.', 'A máquina nova é mais eficiente.')],
    rh: [E('We are hiring two new analysts.', 'Estamos contratando dois analistas novos.'), E('The training starts on Monday.', 'O treinamento começa na segunda-feira.'), E('Could you fill in this form, please?', 'Você poderia preencher este formulário, por favor?'), E('Welcome to the team!', 'Bem-vindo ao time!')]
  };

  /* Dicionário para tocar numa palavra e ver a tradução. */
  const dict = {
    hi: 'oi', work: 'trabalhar', team: 'time, equipe', finance: 'finanças', nice: 'legal, agradável', meet: 'conhecer, encontrar',
    manage: 'gerenciar', logistics: 'logística', area: 'área', plan: 'planejar; plano', deliveries: 'entregas', delivery: 'entrega',
    suppliers: 'fornecedores', supplier: 'fornecedor', travel: 'viajar', usually: 'normalmente', office: 'escritório', main: 'principal',
    talk: 'conversar, falar', after: 'depois de', call: 'chamada; ligar', long: 'longo; muito tempo', worked: 'trabalhou', here: 'aqui',
    years: 'anos', current: 'atual', role: 'função, cargo', manager: 'gerente, gestor', since: 'desde', joined: 'entrou', company: 'empresa',
    month: 'mês', last: 'último, passado', welcome: 'bem-vindo', anything: 'qualquer coisa', thanks: 'obrigado', weekend: 'fim de semana',
    pretty: 'bem, bastante', went: 'foi (passado de go)', beach: 'praia', family: 'família', stay: 'ficar', just: 'só, apenas',
    came: 'veio, voltou (passado de come)', back: 'de volta', night: 'noite', quiet: 'tranquilo', rested: 'descansou', watched: 'assistiu',
    movie: 'filme', sometimes: 'às vezes', best: 'o melhor', first: 'primeiro', time: 'vez; tempo; horário', beautiful: 'bonito',
    building: 'prédio', coffee: 'café', please: 'por favor', tea: 'chá', too: 'também', green: 'verde', black: 'preto',
    meeting: 'reunião', starts: 'começa', minutes: 'minutos', everyone: 'todos', started: 'começado', sure: 'claro, com certeza',
    quick: 'rápido', update: 'atualização', shipped: 'enviou, despachou', most: 'a maior parte', orders: 'pedidos', order: 'pedido',
    solved: 'resolveu', problem: 'problema', carrier: 'transportadora', yet: 'ainda', found: 'encontrou', second: 'segundo',
    option: 'opção', risks: 'riscos', next: 'próximo', week: 'semana', late: 'atrasado', discuss: 'discutir, conversar sobre',
    course: 'curso (of course: claro)', move: 'mudar, passar', topic: 'assunto', think: 'achar, pensar', should: 'deveria',
    change: 'mudar', date: 'data', point: 'ponto', client: 'cliente', needs: 'precisa', monday: 'segunda-feira', would: 'iria, poderia',
    possible: 'possível', send: 'enviar, mandar', part: 'parte', could: 'poderia', repeat: 'repetir', numbers: 'números',
    percent: 'por cento', rest: 'resto', thursday: 'quinta-feira', agree: 'concordar', summary: 'resumo', today: 'hoje',
    hear: 'ouvir', sorry: 'desculpe', broke: 'cortou (broke up: a voz cortou)', little: 'pouco', again: 'de novo', said: 'disse',
    deadline: 'prazo', friday: 'sexta-feira', got: 'entendi (got it)', connection: 'conexão', slow: 'lento', worries: 'preocupações',
    turn: 'virar (turn off: desligar)', camera: 'câmera', better: 'melhor', know: 'saber', truck: 'caminhão', arrive: 'chegar',
    check: 'conferir, verificar', driver: 'motorista', tell: 'dizer, contar', new: 'novo', says: 'diz', confirm: 'confirmar',
    mean: 'querer dizer', afternoon: 'tarde', exactly: 'exatamente', changes: 'muda', report: 'relatório', finish: 'terminar',
    include: 'incluir', sales: 'vendas', add: 'adicionar', director: 'diretor', present: 'apresentar', following: 'acompanhando (following up: retomando)',
    message: 'mensagem', delay: 'demora, atraso', busy: 'ocupado, corrido', wednesday: 'quarta-feira', final: 'final', price: 'preço',
    questions: 'perguntas, dúvidas', chart: 'gráfico', shows: 'mostra', year: 'ano', march: 'março', february: 'fevereiro',
    june: 'junho', higher: 'mais alto', routes: 'rotas', shorter: 'mais curto', faster: 'mais rápido', impressive: 'impressionante',
    cheaper: 'mais barato', show: 'mostrar', ahead: 'adiante (go ahead: pode falar)', increased: 'aumentou', quarter: 'trimestre',
    costs: 'custos', down: 'para baixo (went down: caiu)', results: 'resultados', clients: 'clientes', about: 'cerca de; sobre',
    hundred: 'cem, cento', afraid: "com medo (I'm afraid: infelizmente)", shipment: 'remessa, carga', use: 'usar', air: 'ar, aéreo',
    freight: 'frete', cost: 'custo', true: 'verdade', approve: 'aprovar', book: 'reservar', help: 'ajudar', contract: 'contrato',
    wants: 'quer', ask: 'pedir, perguntar', longer: 'mais longo', exchange: 'troca', idea: 'ideia', might: 'pode ser que, talvez',
    accept: 'aceitar', also: 'também', helpful: 'útil', really: 'muito, realmente', great: 'ótimo', sunday: 'domingo', days: 'dias',
    two: 'dois', five: 'cinco', three: 'três', fifteen: 'quinze', sixty: 'sessenta', fifty: 'cinquenta'
  };

  return { modules, situations, areas, lessons, rules, levelTest, areaPacks, dict };
})();
