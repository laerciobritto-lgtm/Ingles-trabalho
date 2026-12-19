/* Painel do tutor: liberar acesso, acompanhar frequência, acertos e erros, avaliar e gerar relatórios.
   Usa só os resultados que o app do aluno guarda (minutos, acertos e erros por dia). Gravações não existem aqui. */
window.Tutor = (function () {
  'use strict';
  let U = null; // ajudantes do app (esc, ícones, toast, diálogo, datas...)
  const T = { view: 'alunos', uid: null, per: 7, filter: 'todos', list: null, loading: false, err: '', msg: null, aval: null };

  const CONC = { atencao: ['Precisa de atenção', 'amber'], bom: ['Bom', 'blue'], otimo: ['Ótimo', 'green'] };
  const STATUS = { liberado: ['Ativo', 'green'], pendente: ['Esperando liberação', 'amber'], bloqueado: ['Bloqueado', 'red'] };

  /* ---------- números de um aluno (função pura, recebe o estado salvo) ---------- */
  function daysBack(t, n) { const a = []; for (let i = n - 1; i >= 0; i--) a.push(U.addDays(t, -i)); return a; }
  const KEYS = ['gr', 'iv', 'rv', 'pr', 'pa', 'vc', 'pv', 'es', 'fa'];
  /* conta como dia de estudo quem tem minutos ou qualquer exercício registrado no dia */
  function studied(x) { return !!x && (x.min > 0 || KEYS.some(k => x[k] && Object.keys(x[k]).some(f => x[k][f] > 0))); }
  function sumDays(s, list) {
    const r = { dias: 0, met: 0, min: 0, sess: 0, gr: { r: 0, w: 0 }, iv: { acertei: 0, quase: 0, errei: 0 }, rv: { facil: 0, dificil: 0, errei: 0 }, pr: { s: 0, n: 0 }, pa: { ok: 0, no: 0, sem: 0 }, vc: { r: 0, w: 0 }, pv: { r: 0, w: 0 }, es: { r: 0, w: 0 }, fa: { n: 0, q: 0 } };
    const goal = (s.profile && s.profile.goal) || 20;
    list.forEach(d => {
      const x = s.days && s.days[d]; if (!x) return;
      if (studied(x)) r.dias++;
      if (x.done || x.min >= goal) r.met++;
      r.min += x.min || 0;
      KEYS.forEach(k => { if (x[k]) Object.keys(x[k]).forEach(f => { r[k][f] = (r[k][f] || 0) + x[k][f]; }); });
    });
    r.sess = (s.sessions || []).filter(x => list.includes(x.date) && x.kind !== 'pratica').length;
    const ok = r.gr.r + r.iv.acertei + r.rv.facil + r.rv.dificil + r.vc.r + r.pv.r + r.es.r, mid = r.iv.quase, bad = r.gr.w + r.iv.errei + r.rv.errei + r.vc.w + r.pv.w + r.es.w;
    r.ok = ok; r.mid = mid; r.bad = bad; r.total = ok + mid + bad;
    r.pct = r.total ? Math.round(100 * (ok + mid / 2) / r.total) : null;
    r.pron = r.pr.n ? Math.round(r.pr.s / r.pr.n) : null;
    return r;
  }
  function lastStudy(s) { const k = Object.keys(s.days || {}).filter(d => studied(s.days[d])).sort(); return k.length ? k[k.length - 1] : null; }
  function gap(t, d) { if (!d) return null; const a = t.split('-').map(Number), b = d.split('-').map(Number); return Math.round((new Date(a[0], a[1] - 1, a[2]) - new Date(b[0], b[1] - 1, b[2])) / 864e5); }
  function weakRules(s, n) {
    return U.C.rules.map(r => ({ r, g: (s.grammar || {})[r.id] })).filter(x => x.g && x.g.wrong).sort((a, b) => (b.g.wrong / (b.g.right + b.g.wrong)) - (a.g.wrong / (a.g.right + a.g.wrong)) || b.g.wrong - a.g.wrong).slice(0, n || 3);
  }
  function summary(s, t, per) {
    const list = daysBack(t, per), prev = daysBack(U.addDays(t, -per), per);
    const r = sumDays(s, list); r.prev = sumDays(s, prev);
    r.last = lastStudy(s); r.gap = gap(t, r.last);
    r.weak = weakRules(s, 3);
    r.mastered = Object.values(s.phrases || {}).filter(p => p.status === 'mastered').length;
    r.phrases = Object.keys(s.phrases || {}).length;
    r.lessons = (s.done || []).length;
    const ws = Object.values(s.words || {}); r.words = ws.length; r.wordsM = ws.filter(w => w.m).length;
    return r;
  }
  const lastTxt = (g) => g == null ? 'ainda não estudou' : g === 0 ? 'estudou hoje' : g === 1 ? 'estudou ontem' : 'há ' + g + ' dias sem estudar';

  /* ---------- dados ---------- */
  async function load(force) {
    if (T.list && !force) return;
    T.loading = true; T.err = '';
    try { T.list = await Auth.listStudents(); } catch (e) { T.err = e.message || 'Não foi possível carregar os alunos.'; T.list = T.list || []; }
    T.loading = false;
  }
  const byUid = uid => (T.list || []).find(x => (x.uid || x.email) === uid);
  const keyOf = x => x.uid || x.email;
  const isDemo = () => !Auth.remote && (T.list || []).some(x => /@exemplo\.com$/.test(x.email));

  /* ---------- telas ---------- */
  function shell(content) {
    const tabs = [['alunos', 'Alunos', U.ICON.people], ['relatorio', 'Relatório', U.ICON.chart], ['estudar', 'Estudar', U.ICON.book], ['conta', 'Conta', U.ICON.gear]];
    const cur = T.view === 'aluno' ? 'alunos' : T.view;
    U.app().innerHTML = '<main class="wrap">' + content + '</main><div class="tabs"><nav class="t4" aria-label="Menu do tutor">' +
      tabs.map(t => t[0] === 'estudar'
        ? '<a class="tab" href="#hoje" data-a="t-student">' + t[2] + '<span>' + t[1] + '</span></a>'
        : '<a class="tab" href="#' + t[0] + '" data-a="t-tab" data-v="' + t[0] + '" ' + (cur === t[0] ? 'aria-current="page"' : '') + '>' + t[2] + '<span>' + t[1] + '</span></a>').join('') + '</nav></div>';
  }
  const seg = (a, cur, opts) => '<div class="seg">' + opts.map(o => '<button aria-pressed="' + (cur === o[0]) + '" data-a="' + a + '" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>';
  const perSeg = () => seg('t-per', T.per, [[7, 'Semana'], [30, 'Mês']]);
  const badge = (st) => { const b = STATUS[st] || ['—', '']; return '<span class="badge ' + b[1] + '">' + b[0] + '</span>'; };
  const pctTxt = p => p == null ? '—' : p + '%';

  function render() {
    if (!T.list && !T.loading) { load().then(render); }
    if (!T.list) { shell('<div class="top"><h1 style="margin:0">Alunos</h1></div><p class="muted">Carregando os alunos…</p>'); return; }
    if (T.view === 'aluno' && byUid(T.uid)) return renderStudent(byUid(T.uid));
    if (T.view === 'relatorio') return renderReport();
    if (T.view === 'conta') return renderAccount();
    T.view = 'alunos'; renderList();
  }

  function renderList() {
    const t = U.today(), all = T.list || [];
    const pend = all.filter(x => x.status === 'pendente');
    const rows = all.filter(x => x.status !== 'pendente').map(x => ({ x, s: x.estado ? summary(x.estado, t, 7) : null }));
    const ativos = rows.filter(r => r.x.status === 'liberado');
    const estudaram = ativos.filter(r => r.s && r.s.dias > 0).length;
    const parados = ativos.filter(r => !r.s || r.s.gap == null || r.s.gap >= 3);
    const f = T.filter;
    const shown = rows.filter(r => f === 'todos' ? true : f === 'ativos' ? r.x.status === 'liberado' : f === 'parados' ? r.x.status === 'liberado' && (!r.s || r.s.gap == null || r.s.gap >= 3) : r.x.status === 'bloqueado')
      .sort((a, b) => (a.x.nome || a.x.email).localeCompare(b.x.nome || b.x.email, 'pt'));
    let h = '<div class="top"><div><h1 style="margin:0">Alunos</h1><div class="muted small">Painel do tutor</div></div><span class="logo">' + U.ICON.logo + '</span></div>';
    if (isDemo()) h += '<p class="small muted">Dados de exemplo para você testar o painel.</p>';
    if (T.err) h += '<div class="notice"><div>' + U.esc(T.err) + '</div></div>';
    h += '<div class="cols"><div class="fig"><b>' + ativos.length + '</b><span>alunos ativos</span></div><div class="fig"><b>' + estudaram + '</b><span>estudaram nesta semana</span></div><div class="fig"><b>' + pend.length + '</b><span>pedidos de acesso</span></div></div>';
    if (pend.length) {
      h += '<div class="sec">Pedidos de acesso</div><div class="list">' + pend.map(p => '<div class="item"><div><div style="font-weight:700">' + U.esc(p.nome || 'Sem nome') + '</div><div class="small muted" style="overflow-wrap:anywhere">' + U.esc(p.email) + '</div>' +
        (p.pedido ? '<div class="small muted">Pediu em ' + U.fmtDate(U.dstr(new Date(p.pedido))) + '</div>' : '') + '</div><div class="stack" style="gap:8px"><button class="btn soft" data-a="t-allow" data-e="' + U.esc(p.email) + '">Liberar</button><button class="btn ghost" data-a="t-deny" data-e="' + U.esc(p.email) + '">Recusar</button></div></div>').join('') + '</div>';
    }
    h += '<div class="sec">Liberar acesso para alguém</div><div class="card"><p class="small muted">A pessoa entra com este e-mail, por senha ou pelo Google, e já cai direto no app.</p><form data-f="t-invite">' +
      '<div class="field"><label for="tn">Nome</label><input class="in" id="tn" name="nome" autocomplete="off"></div>' +
      '<div class="field"><label for="te">E-mail</label><input class="in" id="te" name="email" type="email" required autocomplete="off"></div>' +
      '<button class="btn full">Liberar este e-mail</button></form>' +
      (T.msg ? '<div class="notice blue mt"><div class="grow"><b>Convite pronto para mandar</b><p class="small" style="margin:6px 0 10px;white-space:pre-line">' + U.esc(T.msg) + '</p><button class="btn soft" data-a="t-copymsg">Copiar o convite</button></div></div>' : '') + '</div>';
    h += '<div class="sec">Turma</div>' + seg('t-filter', f, [['todos', 'Todos'], ['ativos', 'Ativos'], ['parados', 'Parados (' + parados.length + ')'], ['bloqueados', 'Bloqueados']]);
    h += '<div class="list mt">' + (shown.length ? shown.map(r => {
      const s = r.s, wk = daysBack(t, 7);
      return '<button class="stu" data-a="t-open" data-id="' + U.esc(keyOf(r.x)) + '"><span class="nm">' + U.esc(r.x.nome || r.x.email) + '</span>' + badge(r.x.status) +
        '<span class="small muted">' + (s ? lastTxt(s.gap) + ' · ' + s.dias + ' de 7 dias · acertos ' + pctTxt(s.pct) : 'Acesso liberado, ainda não entrou no app') + '</span>' +
        '<span class="dots" aria-hidden="true">' + wk.map(d => '<i class="' + (r.x.estado && r.x.estado.days && studied(r.x.estado.days[d]) ? 'on' : '') + '"></i>').join('') + '</span></button>';
    }).join('') : '<p class="muted">Nenhum aluno neste filtro.</p>') + '</div>';
    h += '<button class="btn ghost full mt" data-a="t-reload">Atualizar a lista</button>';
    shell(h);
  }

  function stackBar(g, a, r) {
    const tot = g + a + r; if (!tot) return '<div class="sbar"></div>';
    return '<div class="sbar" role="img" aria-label="' + g + ' certos, ' + a + ' quase, ' + r + ' erros"><i class="g" style="width:' + (100 * g / tot) + '%"></i><i class="a" style="width:' + (100 * a / tot) + '%"></i><i class="r" style="width:' + (100 * r / tot) + '%"></i></div>';
  }
  function exRow(title, g, a, r, labels) {
    const tot = g + a + r;
    return '<div class="exr"><div class="row"><b class="grow">' + title + '</b><span class="small muted">' + (tot ? Math.round(100 * (g + a / 2) / tot) + '% de acerto' : 'sem dados') + '</span></div>' + stackBar(g, a, r) +
      '<div class="small muted">' + labels[0] + ' ' + g + (labels[1] ? ' · ' + labels[1] + ' ' + a : '') + ' · ' + labels[2] + ' ' + r + '</div></div>';
  }
  function weeks(s, t, n) {
    const out = [];
    for (let w = n - 1; w >= 0; w--) { const end = U.addDays(t, -7 * w); const r = sumDays(s, daysBack(end, 7)); out.push({ start: U.addDays(end, -6), r }); }
    return out;
  }

  function noteRow(title, val, note) {
    return '<div class="exr"><div class="row"><b class="grow">' + title + '</b><span class="small muted">' + val + '</span></div><div class="small muted">' + note + '</div></div>';
  }
  /* acompanhamento de um aluno: o tutor vê na ficha do aluno e o aluno vê na tela Progresso.
     o: { mine: true na tela do aluno, after: html depois dos números, totals: linhas extras no total } */
  function detail(s, t, per, o) {
    o = o || {};
    const r = summary(s, t, per), p = s.profile || {}, mine = !!o.mine;
    let h = '';
    const diff = (a, b) => a == null || b == null ? '' : '<span class="small ' + (a >= b ? 'up' : 'down') + '">' + (a >= b ? '+' : '') + (a - b) + '</span>';
    h += '<div class="figs mt"><div class="fig"><b>' + r.dias + '<span style="font-size:18px"> / ' + per + '</span></b><span>dias com estudo</span></div>' +
      '<div class="fig"><b>' + r.min + '</b><span>minutos ' + diff(r.min, r.prev.min) + '</span></div>' +
      '<div class="fig"><b>' + pctTxt(r.pct) + '</b><span>acertos ' + diff(r.pct, r.prev.pct) + '</span></div>' +
      '<div class="fig"><b>' + (r.pron == null ? '—' : r.pron) + '</b><span>pronúncia média ' + diff(r.pron, r.prev.pron) + '</span></div></div>' +
      '<p class="small muted" style="margin-top:8px">Os números pequenos comparam com ' + (per === 7 ? 'os 7 dias anteriores' : 'os 30 dias anteriores') + '.</p>' + (o.after || '');
    // frequência: últimos 28 dias
    const cal = daysBack(t, 28), goal = p.goal || 20;
    h += '<div class="card mt"><h3>Frequência nos últimos 28 dias</h3><div class="cal">' +
      cal.slice(0, 7).map(d => { const q = d.split('-').map(Number); return '<span class="h">' + U.WD[new Date(q[0], q[1] - 1, q[2]).getDay()].slice(0, 3) + '</span>'; }).join('') +
      cal.map(d => { const v = s.days && s.days[d]; const m = v ? v.min : 0; const cls = !studied(v) ? '' : (v.done || m >= goal) ? 'met' : 'part'; return '<span class="' + cls + '" title="' + U.fmtDate(d) + ': ' + m + ' min">' + Number(d.slice(8)) + '</span>'; }).join('') +
      '</div><p class="small muted mt">Verde forte: meta do dia cumprida. Verde claro: estudou menos que a meta. ' + sumDays(s, cal).dias + ' de 28 dias com estudo.</p></div>';
    // acertos e erros por exercício
    h += '<div class="card mt"><h3>Acertos e erros por exercício</h3><div class="stack">' +
      exRow('Vocabulário', r.vc.r + r.pv.r, 0, r.vc.w + r.pv.w, ['certos', '', 'erros']) +
      exRow('Escuta', r.es.r, 0, r.es.w, ['certos', '', 'erros']) +
      exRow('Gramática', r.gr.r, 0, r.gr.w, ['certos', '', 'erros']) +
      exRow('Ida e volta (tradução)', r.iv.acertei, r.iv.quase, r.iv.errei, ['acertou', 'quase', 'errou']) +
      exRow('Revisão de frases', r.rv.facil + r.rv.dificil, 0, r.rv.errei, ['lembrou', '', 'esqueceu']) +
      noteRow('Pronúncia', r.pron != null ? r.pron + ' de 100' : 'sem nota', r.pron != null ? 'média de ' + r.pr.n + ' frases com nota' + (r.pa.sem ? ' · ' + r.pa.sem + ' sem nota' : '') : (r.pa.ok + r.pa.no + r.pa.sem) ? (r.pa.ok + r.pa.no + r.pa.sem) + ' frases gravadas sem nota: o reconhecimento de fala do aparelho não respondeu' : 'nenhuma gravação no período') +
      noteRow('Fala na seção Praticar', (r.fa.n + r.fa.q) ? (r.fa.n + r.fa.q) + ' frases' : 'sem dados', (r.fa.n + r.fa.q) ? r.fa.n + ' repetidas ou ditas · ' + r.fa.q + ' perguntas respondidas' : 'nenhuma frase falada no período') +
      '</div></div>';
    // gramática por regra
    const rules = U.C.rules.map(q => ({ q, g: (s.grammar || {})[q.id] })).filter(z => z.g && (z.g.right + z.g.wrong) > 0)
      .sort((a, b) => (b.g.wrong / (b.g.right + b.g.wrong)) - (a.g.wrong / (a.g.right + a.g.wrong)));
    h += '<div class="card mt"><h3>Gramática por regra</h3><p class="small muted">Desde o início. As regras com mais erros vêm primeiro.' + (mine ? ' Toque numa regra para rever a explicação.' : '') + '</p>' + (rules.length ? '<div class="stack">' + rules.map(z => {
      const n = z.g.right + z.g.wrong, pc = Math.round(100 * z.g.right / n);
      return '<div class="exr">' + (mine ? '<button class="exbtn" data-a="gorule" data-id="' + z.q.id + '">' : '') + '<div class="row"><span class="grow" style="font-weight:700">' + U.esc(z.q.title) + '</span><span class="badge ' + (pc >= 80 ? 'green' : pc >= 60 ? 'blue' : 'amber') + '">' + pc + '%</span></div>' + stackBar(z.g.right, 0, z.g.wrong) + '<div class="small muted">' + z.g.right + ' certos · ' + z.g.wrong + ' erros</div>' + (mine ? '</button>' : '') + '</div>';
    }).join('') + '</div>' : '<p class="muted">Ainda sem exercícios de gramática.</p>') + '</div>';
    // evolução
    const wk = weeks(s, t, 8), maxMin = Math.max(1, ...wk.map(w => w.r.min));
    h += '<div class="card mt"><h3>Evolução nas últimas 8 semanas</h3><div class="wk head"><span>Semana</span><span>Minutos</span><span>Acertos</span></div>' + wk.map(w => '<div class="wk"><span>' + U.fmtDate(w.start) + '</span><div class="bar" title="' + w.r.min + ' min"><i style="width:' + Math.round(100 * w.r.min / maxMin) + '%"></i></div><b>' + pctTxt(w.r.pct) + '</b></div>').join('') +
      '<div class="stack mt" style="gap:0">' +
      '<div class="setrow"><span>Lições feitas</span><b>' + r.lessons + '</b></div>' +
      '<div class="setrow"><span>Frases na revisão</span><b>' + r.phrases + ' · ' + r.mastered + ' dominadas</b></div>' +
      '<div class="setrow"><span>Palavras do vocabulário</span><b>' + r.words + ' · ' + r.wordsM + ' dominadas</b></div>' + (o.totals || '') +
      '</div><p class="small muted">' + (mine ? 'Uma frase fica dominada quando você lembra dela em 4 revisões seguidas, espaçadas em 1, 3, 7 e 15 dias, então leva cerca de um mês. Uma palavra fica dominada com 3 acertos seguidos.' : 'Uma frase fica dominada depois de 4 revisões lembradas seguidas, espaçadas em 1, 3, 7 e 15 dias (cerca de um mês). Uma palavra fica dominada com 3 acertos seguidos.') + '</p></div>';
    return h;
  }

  function renderStudent(x) {
    const t = U.today(), s = x.estado, per = T.per;
    let h = '<div class="shead" style="padding:0 0 8px"><button class="ib" data-a="t-back" aria-label="Voltar para a lista">' + U.ICON.back + '</button></div>' +
      '<h1 style="margin:0">' + U.esc(x.nome || x.email) + '</h1><div class="row" style="margin:6px 0 4px">' + badge(x.status) + '<span class="small muted" style="overflow-wrap:anywhere">' + U.esc(x.email) + '</span></div>';
    if (!s) {
      h += '<p class="muted mt">' + (x.status === 'liberado' ? 'O acesso está liberado, mas a pessoa ainda não entrou no app.' : 'Ainda não há estudo registrado.') + '</p>' + actions(x);
      return shell(h);
    }
    const p = s.profile || {}, r = summary(s, t, per);
    h += '<p class="small muted">' + ({ b1: 'Básico 1', b2: 'Básico 2', i1: 'Intermediário', a1: 'Avançado', f1: 'Fluente' }[p.level] || 'Básico 1') + ' · trilha ' + (((U.C.tracks || []).find(t => t.id === (p.track || { i1: 'inter', a1: 'avanc', f1: 'flu' }[p.level] || 'base')) || { name: 'Básico' }).name) + ' · meta de ' + (p.goal || 20) + ' min por dia · ' + lastTxt(r.gap) + '</p>' + perSeg();
    h += detail(s, t, per);
    // avaliação do tutor
    const av = x.avaliacao || {}, cur = (T.aval && T.aval.id === keyOf(x)) ? T.aval : { id: keyOf(x), conceito: av.conceito || '', texto: av.texto || '' };
    T.aval = cur;
    h += '<div class="card mt"><h3>Sua avaliação</h3><p class="small muted">O aluno vê esta avaliação na tela Progresso.</p>' +
      '<div class="seg">' + Object.keys(CONC).map(k => '<button aria-pressed="' + (cur.conceito === k) + '" data-a="t-conc" data-v="' + k + '">' + CONC[k][0] + '</button>').join('') + '</div>' +
      '<form data-f="t-aval" class="mt"><label class="small" for="av" style="font-weight:700">Comentário</label><textarea class="in" id="av" name="texto" data-in="t-aval" rows="3" placeholder="Ex.: Boa constância. Foque nas frases de ligação.">' + U.esc(cur.texto) + '</textarea>' +
      '<button class="btn full mt">Salvar avaliação</button></form>' + (av.data ? '<p class="small muted mt">Última avaliação em ' + U.fmtDate(av.data) + ': ' + (CONC[av.conceito] ? CONC[av.conceito][0] : '') + '.</p>' : '') + '</div>';
    h += actions(x);
    shell(h);
  }
  function actions(x) {
    return '<div class="stack mt">' + (x.estado ? '<button class="btn soft full" data-a="t-copyone" data-id="' + U.esc(keyOf(x)) + '">Copiar o relatório deste aluno</button>' : '') +
      (x.status === 'bloqueado' ? '<button class="btn full" data-a="t-allow" data-e="' + U.esc(x.email) + '">Liberar o acesso de novo</button>' : '<button class="btn danger full" data-a="t-block" data-e="' + U.esc(x.email) + '">Bloquear o acesso</button>') + '</div>';
  }

  /* ---------- relatório ---------- */
  function periodLabel(t, per) { return (per === 7 ? 'semana de ' : 'últimos 30 dias, de ') + U.fmtDate(U.addDays(t, -(per - 1))) + ' a ' + U.fmtDate(t); }
  function reportRows(t, per) {
    return (T.list || []).filter(x => x.status === 'liberado').map(x => ({ x, s: x.estado ? summary(x.estado, t, per) : null }))
      .sort((a, b) => (b.s ? b.s.min : -1) - (a.s ? a.s.min : -1));
  }
  function lineOf(x, s, per) {
    if (!s) return (x.nome || x.email) + ': acesso liberado, ainda não entrou no app.';
    return (x.nome || x.email) + ': ' + s.dias + ' de ' + per + ' dias, ' + s.min + ' min, acertos ' + pctTxt(s.pct) + (s.pron != null ? ', pronúncia ' + s.pron : '') +
      (s.weak[0] ? '. Ponto fraco: ' + s.weak[0].r.title : '') + '. ' + lastTxt(s.gap).replace(/^./, c => c.toUpperCase()) + '.';
  }
  function reportText(t, per) {
    const rows = reportRows(t, per), studied = rows.filter(r => r.s && r.s.dias > 0);
    const mins = rows.reduce((a, r) => a + (r.s ? r.s.min : 0), 0);
    const pcts = studied.filter(r => r.s.pct != null).map(r => r.s.pct);
    const stop = rows.filter(r => !r.s || r.s.gap == null || r.s.gap >= 3);
    const pend = (T.list || []).filter(x => x.status === 'pendente');
    let s = 'Relatório de inglês, ' + periodLabel(t, per) + '\n\n' +
      'Alunos ativos: ' + rows.length + '. Estudaram no período: ' + studied.length + '. Minutos somados: ' + mins + '.' +
      (pcts.length ? ' Acerto médio: ' + Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) + '%.' : '') + '\n\n' +
      rows.map(r => '- ' + lineOf(r.x, r.s, per)).join('\n');
    if (stop.length) s += '\n\nSem estudar há 3 dias ou mais: ' + stop.map(r => (r.x.nome || r.x.email) + (r.s && r.s.gap != null ? ' (' + r.s.gap + ' dias)' : ' (não entrou)')).join(', ') + '.';
    if (pend.length) s += '\nPedidos de acesso esperando: ' + pend.map(x => x.nome || x.email).join(', ') + '.';
    return s;
  }
  function csv(t, per) {
    const q = v => { v = v == null ? '' : String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const head = ['Aluno', 'E-mail', 'Situação', 'Dias com estudo', 'Minutos', 'Sessões', 'Acertos %', 'Gramática certos', 'Gramática erros', 'Tradução acertou', 'Tradução quase', 'Tradução errou', 'Revisão lembrou', 'Revisão esqueceu', 'Pronúncia média', 'Último estudo', 'Ponto fraco'];
    const rows = (T.list || []).filter(x => x.status !== 'pendente').map(x => {
      const s = x.estado ? summary(x.estado, t, per) : null;
      return [x.nome, x.email, (STATUS[x.status] || [''])[0], s && s.dias, s && s.min, s && s.sess, s && s.pct, s && s.gr.r, s && s.gr.w, s && s.iv.acertei, s && s.iv.quase, s && s.iv.errei, s && (s.rv.facil + s.rv.dificil), s && s.rv.errei, s && s.pron, s && s.last && U.fmtDate(s.last), s && s.weak[0] && s.weak[0].r.title];
    });
    return '﻿' + [head].concat(rows).map(r => r.map(q).join(';')).join('\r\n');
  }

  function renderReport() {
    const t = U.today(), per = T.per, rows = reportRows(t, per);
    const studied = rows.filter(r => r.s && r.s.dias > 0), pcts = studied.filter(r => r.s.pct != null).map(r => r.s.pct);
    const mins = rows.reduce((a, r) => a + (r.s ? r.s.min : 0), 0);
    const stop = rows.filter(r => !r.s || r.s.gap == null || r.s.gap >= 3);
    let h = '<div class="top"><div><h1 style="margin:0">Relatório</h1><div class="muted small">' + periodLabel(t, per) + '</div></div></div>' + perSeg() +
      '<div class="cols mt"><div class="fig"><b>' + studied.length + '<span style="font-size:18px"> / ' + rows.length + '</span></b><span>estudaram</span></div><div class="fig"><b>' + mins + '</b><span>minutos somados</span></div><div class="fig"><b>' + (pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) + '%' : '—') + '</b><span>acerto médio</span></div></div>';
    if (stop.length) h += '<div class="notice mt"><div><b>Sem estudar há 3 dias ou mais:</b> ' + stop.map(r => U.esc(r.x.nome || r.x.email) + (r.s && r.s.gap != null ? ' (' + r.s.gap + ' dias)' : ' (não entrou)')).join(', ') + '.</div></div>';
    h += '<div class="card mt"><table class="tbl rep"><thead><tr><th>Aluno</th><th>Dias</th><th>Min</th><th>Acertos</th><th>Pronúncia</th><th>Ponto fraco</th></tr></thead><tbody>' +
      rows.map(r => '<tr data-a="t-open" data-id="' + U.esc(keyOf(r.x)) + '"><td data-l="Aluno"><b>' + U.esc(r.x.nome || r.x.email) + '</b></td>' +
        (r.s ? '<td data-l="Dias">' + r.s.dias + ' de ' + per + '</td><td data-l="Minutos">' + r.s.min + '</td><td data-l="Acertos">' + pctTxt(r.s.pct) + '</td><td data-l="Pronúncia">' + (r.s.pron == null ? '—' : r.s.pron) + '</td><td data-l="Ponto fraco">' + (r.s.weak[0] ? U.esc(r.s.weak[0].r.title) : '—') + '</td>'
          : '<td data-l="Situação" colspan="5">ainda não entrou no app</td>') + '</tr>').join('') + '</tbody></table>' +
      '<p class="small muted mt">Toque em um aluno para ver os detalhes. Acertos somam gramática, tradução e revisão; "quase" conta meio ponto.</p></div>';
    h += '<div class="sec">Levar o relatório</div><div class="stack"><button class="btn full" data-a="t-copy">Copiar o relatório</button><button class="btn soft full" data-a="t-csv">Baixar a planilha (CSV)</button><button class="btn ghost full" data-a="t-mail">Mandar para o meu e-mail</button></div>' +
      '<p class="small muted mt">"Mandar para o meu e-mail" abre o seu aplicativo de e-mail com o relatório pronto, endereçado a você.</p>' +
      '<details class="card mt"><summary style="font-weight:700;cursor:pointer">Ver o texto do relatório</summary><p class="small" style="white-space:pre-line;margin-top:12px">' + U.esc(reportText(t, per)) + '</p></details>';
    shell(h);
  }

  function renderAccount() {
    const u = U.user();
    let h = '<div class="top"><h1 style="margin:0">Conta</h1></div><div class="card"><div class="setrow"><span>Nome</span><b>' + U.esc(u.name || '—') + '</b></div><div class="setrow"><span>E-mail</span><b style="overflow-wrap:anywhere;text-align:right">' + U.esc(u.email) + '</b></div><div class="setrow"><span>Papel</span><span class="badge blue">Tutor</span></div></div>' +
      '<div class="card mt"><h3>Como o acompanhamento funciona</h3><p class="small">Cada aluno pede acesso ao criar a conta, e só entra depois que você libera. Você também pode liberar um e-mail antes.</p><p class="small">O app guarda os resultados de cada exercício: minutos, dias de estudo, acertos e erros e a nota de pronúncia. As gravações de voz não são guardadas.</p><p class="small" style="margin:0">Os alunos veem nos Ajustes que o tutor acompanha o progresso deles.</p></div>' +
      '<div class="stack mt"><button class="btn soft full" data-a="t-student">Abrir o app de estudo</button><button class="btn ghost full" data-a="logout">Sair da conta</button></div>' +
      '<p class="small muted mt center">English at Work · painel do tutor' + (Auth.remote ? '' : ' · teste neste aparelho') + '</p>';
    shell(h);
  }

  /* ---------- copiar, baixar, e-mail ---------- */
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); U.toast('Copiado.'); return; } catch (e) {}
    try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); if (ok) { U.toast('Copiado.'); return; } } catch (e) {}
    U.dialog('Copie o texto', '<textarea class="in" rows="8" readonly style="font-size:15px">' + U.esc(text) + '</textarea>', [{ t: 'Fechar' }]);
  }
  function download(name, text) {
    try {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      U.toast('Planilha baixada.');
    } catch (e) { copy(text); }
  }

  /* ---------- ações ---------- */
  const go = v => { T.view = v; if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); render(); U.scrollTop(); };
  async function setAccess(email, patch, okMsg) {
    try { await Auth.setAccess(email, patch); await load(true); U.toast(okMsg); render(); } catch (e) { U.toast(e.message || 'Não foi possível salvar agora.'); }
  }
  const A = {
    't-tab': d => go(d.v),
    't-per': d => { T.per = +d.v; render(); },
    't-filter': d => { T.filter = d.v; render(); },
    't-open': d => { T.view = 'aluno'; T.uid = d.id; T.aval = null; render(); U.scrollTop(); },
    't-back': () => { T.view = 'alunos'; T.uid = null; render(); U.scrollTop(); },
    't-reload': async () => { await load(true); render(); U.toast('Lista atualizada.'); },
    't-allow': d => setAccess(d.e, { status: 'liberado', liberado: Date.now() }, 'Acesso liberado.'),
    't-deny': async d => {
      const v = await U.dialog('Recusar o pedido?', '<p>A pessoa não entra no app. Ela pode pedir de novo depois.</p>', [{ t: 'Recusar', cls: 'danger' }, { t: 'Cancelar', cls: 'ghost' }]);
      if (v !== 0) return;
      try { await Auth.removeAccess(d.e); await load(true); U.toast('Pedido recusado.'); render(); } catch (e) { U.toast(e.message || 'Não foi possível agora.'); }
    },
    't-block': async d => {
      const v = await U.dialog('Bloquear o acesso?', '<p>A pessoa não consegue mais estudar no app até você liberar de novo. O histórico dela continua guardado.</p>', [{ t: 'Bloquear', cls: 'danger' }, { t: 'Cancelar', cls: 'ghost' }]);
      if (v === 0) setAccess(d.e, { status: 'bloqueado' }, 'Acesso bloqueado.');
    },
    't-conc': d => { if (T.aval) { const ta = document.getElementById('av'); if (ta) T.aval.texto = ta.value; T.aval.conceito = d.v; } render(); },
    't-copymsg': () => copy(T.msg || ''),
    't-copy': () => copy(reportText(U.today(), T.per)),
    't-csv': () => download('relatorio-ingles-' + U.today() + '.csv', csv(U.today(), T.per)),
    't-mail': () => {
      const u = U.user(), body = reportText(U.today(), T.per);
      const href = 'mailto:' + encodeURIComponent(u.email) + '?subject=' + encodeURIComponent('Relatório de inglês, ' + periodLabel(U.today(), T.per)) + '&body=' + encodeURIComponent(body);
      try { window.location.href = href; } catch (e) {}
      setTimeout(() => U.toast('Se o e-mail não abriu, use Copiar o relatório.'), 900);
    },
    't-copyone': d => { const x = byUid(d.id); if (x && x.estado) copy('Relatório de inglês, ' + periodLabel(U.today(), T.per) + '\n\n' + lineOf(x, summary(x.estado, U.today(), T.per), T.per)); },
    't-student': () => U.asStudent(true)
  };
  async function submit(kind, v) {
    if (kind === 't-invite') {
      const email = (v.email || '').trim().toLowerCase(), nome = (v.nome || '').trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) { U.toast('Confira o e-mail.'); return; }
      const ex = (T.list || []).find(x => x.email === email);
      try {
        await Auth.setAccess(email, Object.assign({ status: 'liberado', liberado: Date.now() }, nome || !ex ? { nome: nome || (ex && ex.nome) || '' } : {}));
        await load(true);
        const link = location.href.split('#')[0];
        T.msg = 'Oi' + (nome ? ', ' + U.first(nome) : '') + '! Liberei o seu acesso ao app English at Work. Entre por ' + link + ' com o e-mail ' + email + ', por senha ou pelo Google.';
        U.toast('E-mail liberado.'); render();
      } catch (e) { U.toast(e.message || 'Não foi possível liberar agora.'); }
    }
    if (kind === 't-aval') {
      const x = byUid(T.uid); if (!x || !T.aval) return;
      if (!T.aval.conceito) { U.toast('Escolha um conceito antes de salvar.'); return; }
      const u = U.user();
      await setAccess(x.email, { avaliacao: { conceito: T.aval.conceito, texto: (v.texto || '').trim(), data: U.today(), por: u.name || u.email } }, 'Avaliação salva. O aluno vê em Progresso.');
    }
  }
  function input(k, val) { if (k === 't-aval' && T.aval) T.aval.texto = val; }
  function onHash() {
    const h = (location.hash || '').replace('#', '');
    if (['alunos', 'relatorio', 'conta'].includes(h)) { T.view = h; T.uid = null; }
    render(); U.scrollTop();
  }
  function reset() { T.view = 'alunos'; T.uid = null; T.list = null; T.msg = null; T.aval = null; T.filter = 'todos'; T.per = 7; }

  /* ---------- dados de exemplo para o modo de teste ---------- */
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sample(t, C, addDays) {
    const P = [
      { nome: 'Ana Souza', email: 'ana.souza@exemplo.com', freq: .85, acc: .84, pron: 80, start: 56, gap: 0, weak: 'g6', trend: 0, aval: { conceito: 'otimo', texto: 'Ótima constância. Agora vale focar nas frases de ligação.' } },
      { nome: 'Bruno Lima', email: 'bruno.lima@exemplo.com', freq: .6, acc: .7, pron: 68, start: 42, gap: 1, weak: 'g3', trend: 0 },
      { nome: 'Carla Mendes', email: 'carla.mendes@exemplo.com', freq: .5, acc: .58, pron: 60, start: 50, gap: 0, weak: 'g8', trend: .18 },
      { nome: 'Diego Rocha', email: 'diego.rocha@exemplo.com', freq: .5, acc: .6, pron: 56, start: 35, gap: 6, weak: 'g5', trend: 0, aval: { conceito: 'atencao', texto: 'Ficou alguns dias sem estudar. Tente manter 10 minutos por dia.' } },
      { nome: 'Elisa Prado', email: 'elisa.prado@exemplo.com', freq: .92, acc: .9, pron: 86, start: 60, gap: 0, weak: 'g10', trend: 0 },
      { nome: 'Gustavo Reis', email: 'gustavo.reis@exemplo.com', freq: .4, acc: .55, pron: 52, start: 45, gap: 21, weak: 'g4', trend: 0, status: 'bloqueado' }
    ];
    const out = P.map((p, idx) => {
      const R = rng(1000 + idx * 77), days = {}, sessions = [], grammar = {};
      let full = 0, grR = 0, grW = 0;
      for (let i = p.start; i >= p.gap; i--) {
        const d = addDays(t, -i); if (R() > p.freq) continue;
        const prog = 1 - i / p.start, acc = Math.min(.97, p.acc + p.trend * prog);
        const min = Math.max(4, Math.round(20 * (0.55 + R() * 0.9))), done = R() < .8;
        const x = { min, done, gr: { r: 0, w: 0 }, iv: { acertei: 0, quase: 0, errei: 0 }, rv: { facil: 0, dificil: 0, errei: 0 }, pr: { s: 0, n: 0 } };
        if (done) {
          for (let k = 0; k < 3; k++) { if (R() < acc) x.gr.r++; else x.gr.w++; }
          for (let k = 0; k < 4; k++) { const z = R(); if (z < acc) x.iv.acertei++; else if (z < acc + (1 - acc) / 2) x.iv.quase++; else x.iv.errei++; }
          const n = 3 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { x.pr.s += Math.round(Math.min(100, p.pron + p.trend * 40 * prog + (R() - .5) * 18)); x.pr.n++; }
          full++;
        }
        const rv = 4 + Math.floor(R() * 10);
        for (let k = 0; k < rv; k++) { const z = R(); if (z < acc * .7) x.rv.facil++; else if (z < acc) x.rv.dificil++; else x.rv.errei++; }
        grR += x.gr.r; grW += x.gr.w;
        days[d] = x;
        sessions.push({ date: d, min, newP: done ? 7 : 0, pron: x.pr.n ? Math.round(x.pr.s / x.pr.n) : null, lesson: null, kind: done ? 'full' : 'review' });
      }
      const seen = C.rules.slice(0, Math.min(C.rules.length, Math.max(2, Math.ceil(full / 2))));
      seen.forEach((r, k) => { grammar[r.id] = { seen: true, right: 0, wrong: 0 }; });
      if (!grammar[p.weak] && seen.length) { const w = C.rules.find(r => r.id === p.weak); if (w) grammar[w.id] = { seen: true, right: 0, wrong: 0 }; }
      const ids = Object.keys(grammar), R2 = rng(5 + idx);
      for (let k = 0; k < grR; k++) grammar[ids[Math.floor(R2() * ids.length)]].right++;
      for (let k = 0; k < grW; k++) { const id = R2() < .45 && grammar[p.weak] ? p.weak : ids[Math.floor(R2() * ids.length)]; grammar[id].wrong++; }
      const phrases = {}, nP = full * 7, nM = Math.round(nP * p.acc * .35);
      for (let k = 0; k < nP; k++) phrases['ex-' + k] = { en: '', pt: '', status: k < nM ? 'mastered' : 'learning' };
      const estado = { v: 1, profile: { onboarded: true, level: p.acc > .85 ? 'b2' : 'b1', situations: ['reunioes', 'email'], area: '', goal: 20, reminder: '08:00', rate: 0.9, accent: 'en-US' },
        done: C.lessons.slice(0, Math.min(C.lessons.length, full)).map(l => l.id), phrases, grammar, days, sessions, reports: [], packs: [], updated: Date.now() };
      return { nome: p.nome, email: p.email, status: p.status || 'liberado', estado, avaliacao: p.aval ? Object.assign({ data: addDays(t, -2), por: 'Tutor de exemplo' }, p.aval) : null };
    });
    out.push({ nome: 'Fernando Alves', email: 'fernando.alves@exemplo.com', status: 'pendente', pedido: Date.now() - 3600e3, estado: null });
    out.push({ nome: 'Helena Costa', email: 'helena.costa@exemplo.com', status: 'liberado', estado: null });
    return out;
  }

  return { init(u) { U = u; }, render, detail, studied, onHash, A, submit, input, reset, summary, reportText, csv, sample, _T: T };
})();
