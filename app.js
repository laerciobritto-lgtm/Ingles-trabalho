(function () {
'use strict';
const C = window.CONTENT;
const VERSION = '0.7.0';
const INTERVALS = [1, 3, 7, 15];
const STEPS = { ouvir: ['Ouvir', 3], vocab: ['Palavras', 2], repetir: ['Repetir', 5], gramatica: ['Gramática', 4], idavolta: ['Ida e volta', 4], revisao: ['Revisão', 4] };

/* ---------- utilidades ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const addDays = (s, n) => { const p = s.split('-').map(Number); return dstr(new Date(p[0], p[1] - 1, p[2] + n)); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lessonById = id => C.lessons.find(l => l.id === id);
const ruleById = id => C.rules.find(r => r.id === id);
const modById = id => C.modules.find(m => m.id === id);
const first = n => (n || '').trim().split(/\s+/)[0] || '';
const fmt = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + pad(s % 60); };
const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

const I = (p, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + p + '</svg>';
const ICON = {
  home: I('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  list: I('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'),
  prat: I('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
  abc: I('<path d="M2.5 18l4.5-12L11.5 18M4.2 14h5.6"/><circle cx="17" cy="14.6" r="3.2"/><path d="M20.2 11v7"/>'),
  book: I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'),
  people: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  play: I('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  trans: I('<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-3 7-6 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>'),
  stop: I('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
  star: I('<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'),
  starf: I('<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" fill="currentColor"/>'),
  x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: I('<path d="M15 18l-6-6 6-6"/>'),
  next: I('<path d="M9 18l6-6-6-6"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  ear: I('<path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 5.5S14 18 12 20a3 3 0 0 1-4-1"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0"/>'),
  slow: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  redo: I('<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'),
  flame: I('<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2 0-4-1-6-3 3-5 7-5 12 0 4 3 7 7 7z"/>'),
  logo: '<svg viewBox="96 104 344 344" aria-hidden="true" style="width:30px;height:30px"><path d="M150 124h212a46 46 0 0 1 46 46v138a46 46 0 0 1-46 46H214l-70 54v-54a46 46 0 0 1-40-46V170a46 46 0 0 1 46-46z" fill="#fff"/><g stroke="#0a5cff" stroke-width="22" stroke-linecap="round"><path d="M168 220v38M206 196v86M244 172v134M282 204v70M320 222v34"/></g><circle cx="372" cy="364" r="62" fill="#3fd08d" stroke="#0a5cff" stroke-width="14"/><path d="M344 364l20 20 36-40" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>'
};

/* ---------- estado ---------- */
let role = 'aluno', acc = null, asStudent = false;
let user = null, st = null, tab = 'hoje', S = null, OB = null, X = null, sub = null, authMode = 'entrar', authErr = '', busy = false, installEvt = null;
const blank = () => ({ v: 1, profile: { onboarded: false, level: 'b1', situations: [], area: '', goal: 20, reminder: '08:00', rate: 0.9, accent: 'en-US' },
  done: [], phrases: {}, grammar: {}, days: {}, sessions: [], reports: [], packs: [], words: {}, updated: 0 });
const skey = () => 'ingles.state.' + user.uid;
function loadLocal() {
  try { const v = localStorage.getItem(skey()); if (!v) return null; const o = JSON.parse(v); const b = blank(); o.profile = Object.assign(b.profile, o.profile || {}); return Object.assign(b, o); } catch (e) { return null; }
}
let saveT = null;
function save() {
  st.updated = Date.now();
  try { localStorage.setItem(skey(), JSON.stringify(st)); } catch (e) {}
  clearTimeout(saveT); saveT = setTimeout(() => Auth.saveState(user.uid, st, user), 1500);
}

/* Níveis e trilhas. Todas as trilhas ficam abertas; o teste de entrada só recomenda. */
const LEVELS = { b1: 'Básico 1', b2: 'Básico 2', i1: 'Intermediário', a1: 'Avançado', f1: 'Fluente' };
const LV_TRACK = { b1: 'base', b2: 'base', i1: 'inter', a1: 'avanc', f1: 'flu' };
const TRACK_LV = { base: 'b1', inter: 'i1', avanc: 'a1', flu: 'f1', rev: 'b1' };
const NEXT_TRACK = { base: 'inter', inter: 'avanc', avanc: 'flu', flu: 'rev' };
const trackById = id => C.tracks.find(t => t.id === id) || C.tracks[0];
function curTrack() { const t = st.profile.track; return C.tracks.some(x => x.id === t) ? t : (LV_TRACK[st.profile.level] || 'base'); }
/* ordem de uma trilha: da lição mais fácil para a mais difícil, em degraus (C.trackOrder).
   Dentro de cada degrau, primeiro as lições das situações escolhidas. Lição que não estiver
   na lista vai para o fim, para nunca sumir da trilha. */
function track(id) {
  id = id || curTrack();
  if (id === 'rev') return revOrder();
  const sel = st.profile.situations || [], byId = lid => C.lessons.find(l => l.id === lid);
  const inTrack = C.lessons.filter(l => (modById(l.module).track || 'base') === id);
  const tiers = (C.trackOrder && C.trackOrder[id]) || [inTrack.map(l => l.id)];
  const out = [];
  tiers.forEach(tier => {
    const ls = tier.map(byId).filter(l => l && !out.includes(l));
    const pref = l => sel.includes(modById(l.module).sit);
    ls.filter(pref).concat(ls.filter(l => !pref(l))).forEach(l => out.push(l));
  });
  inTrack.forEach(l => { if (!out.includes(l)) out.push(l); });
  return out;
}
/* Revisão geral: lições já feitas de qualquer trilha, primeiro as das regras com mais erros,
   sem repetir as três últimas. Sem nenhuma feita, usa o Básico. */
function revOrder() {
  const done = C.lessons.filter(l => st.done.includes(l.id));
  if (!done.length) return track('base');
  const n = Math.min(3, done.length - 1), recent = n > 0 ? st.sessions.filter(x => x.lesson).slice(-n).map(x => x.lesson) : [];
  const w = l => (st.grammar[l.g] && st.grammar[l.g].wrong) || 0;
  return done.filter(l => !recent.includes(l.id)).sort((a, b) => w(b) - w(a)).concat(done.filter(l => recent.includes(l.id)));
}
function nextLesson() {
  if (curTrack() === 'rev') return revOrder()[0];
  const t = track(), fresh = t.find(l => !st.done.includes(l.id));
  if (fresh) return fresh;
  const last = st.sessions.slice().reverse().find(x => x.lesson && t.some(l => l.id === x.lesson));
  return t[last ? (t.findIndex(l => l.id === last.lesson) + 1) % t.length : 0];
}

/* frases e revisão espaçada: 1, 3, 7 e 15 dias; errou, volta para 1 dia */
function addPhrase(id, en, pt, src) {
  if (st.phrases[id]) return false;
  st.phrases[id] = { en, pt, src, box: 0, due: addDays(today(), 1), reviews: 0, status: 'new', fav: false, pron: null, added: today() };
  return true;
}
function dueList() { const t = today(); return Object.keys(st.phrases).filter(k => st.phrases[k].status !== 'mastered' && st.phrases[k].due <= t); }
function grade(id, g) {
  const p = st.phrases[id], t = today(); if (!p) return;
  p.reviews++;
  if (g === 'errei') { p.box = 0; p.due = addDays(t, 1); p.status = 'learning'; }
  else if (g === 'dificil') { p.due = addDays(t, INTERVALS[p.box]); p.status = 'learning'; }
  else if (p.box >= 3) { p.status = 'mastered'; p.due = '9999-12-31'; p.mastered = t; }
  else { p.box++; p.due = addDays(t, INTERVALS[p.box]); p.status = 'learning'; }
}
const mastered = () => Object.values(st.phrases).filter(p => p.status === 'mastered').length;

/* gramática */
const gs = id => st.grammar[id] || (st.grammar[id] = { seen: false, right: 0, wrong: 0 });
function ruleStatus(id) {
  const g = st.grammar[id]; if (!g || !g.seen) return 'nova';
  const n = g.right + g.wrong;
  if (g.right >= 6 && g.right / n >= 0.8) return 'dominada';
  return n >= 3 ? 'pratica' : 'vista';
}
const RS = { nova: ['Nova', ''], vista: ['Vista', 'blue'], pratica: ['Em prática', 'amber'], dominada: ['Dominada', 'green'] };

/* dias, meta e sequência (um dia de folga por semana não quebra) */
/* resultados por dia (o tutor lê estes números): gr gramática, iv ida e volta, rv revisão, pr pronúncia */
function dayCount(k, f, n) { const t = today(); const d = st.days[t] || (st.days[t] = { min: 0, done: false }); const o = d[k] || (d[k] = {}); o[f] = (o[f] || 0) + (n == null ? 1 : n); }
function addMinutes(m, done) { const t = today(); const d = st.days[t] || (st.days[t] = { min: 0, done: false }); d.min += m; if (done) d.done = true; }
const metGoal = d => { const x = st.days[d]; return !!(x && (x.done || x.min >= st.profile.goal)); };
function streak() {
  let n = 0, skip = -99; const t = today();
  for (let i = 0; i < 400; i++) {
    const d = addDays(t, -i);
    if (metGoal(d)) { n++; continue; }
    if (i === 0) continue;
    if (i - skip >= 7) { skip = i; continue; }
    break;
  }
  return n;
}
const minutesOn = d => (st.days[d] ? st.days[d].min : 0);

/* ---------- voz: áudio pelo sintetizador do aparelho ---------- */
const TTS = { ok: 'speechSynthesis' in window, voices: [], token: 0, seq: 0 };
function loadVoices() { try { TTS.voices = speechSynthesis.getVoices() || []; } catch (e) {} }
if (TTS.ok) { loadVoices(); try { speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {} }
/* Vozes de efeito e robóticas que o iPhone e o Mac listam como inglês americano (Bad News, Bubbles,
   Zarvox, Albert, Fred...). Elas soam distorcidas de propósito e nunca devem ser escolhidas. */
const BAD_VOICE = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|princess|junior|ralph|kathy|fred|agnes|vicki|victoria|bruce)\b/i;
/* vozes antigas do iPhone e do Mac (Eloquence): funcionam, mas soam mais artificiais */
const OLD_VOICE = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b|eloquence/i;
/* vozes naturais conhecidas da Apple: preferidas no iPhone e no Mac */
const APPLE_GOOD = /^(samantha|aaron|nicky|ava|evan|zoe|allison|susan|tom|nathan|joelle|noelle|daniel|kate|serena|arthur|martha|oliver|stephanie|jamie)\b/i;
const badVoice = v => BAD_VOICE.test((v.name || '').trim()) || /speech\.synthesis\.voice\.(albert|badnews|bahh|bells|boing|bubbles|cellos|goodnews|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|princess|junior|ralph|kathy|fred)/i.test(v.voiceURI || '');
function voicesFor() {
  const acc = (st ? st.profile.accent : 'en-US').toLowerCase();
  if (!TTS.voices.length) loadVoices();
  const all = TTS.voices.filter(v => /^en[-_]/i.test(v.lang)), clean = all.filter(v => !badVoice(v));
  /* as vozes antigas do iPhone (Eddy, Reed, Grandma...) soam robóticas: só entram se não houver outra */
  const modern = clean.filter(v => !OLD_VOICE.test((v.name || '') + ' ' + (v.voiceURI || '')));
  const en = modern.length ? modern : clean.length ? clean : all;
  const same = en.filter(v => v.lang.replace('_', '-').toLowerCase() === acc);
  /* vozes mais naturais primeiro: as neurais (Natural, Online, Premium, Enhanced, de rede no Android),
     depois as do Google, depois as do próprio sistema */
  const q = v => { const n = v.name + ' ' + (v.voiceURI || ''); return (/natural|neural|online|premium|enhanced|wavenet|studio|-network/i.test(n) ? 2 : /google/i.test(n) ? 1 : 0) + (APPLE_GOOD.test((v.name || '').trim()) ? 1 : 0) - (OLD_VOICE.test(n) ? 3 : 0); };
  /* o teste silencioso das vozes (calVoices) vale mais que o nome: voz muda fica de fora,
     voz que respeita a velocidade vem antes da que ignora */
  const c = v => { const r = TTS.cal[vkey(v)]; return !r ? (isNetVoice(v) ? 0 : -2) : r.ok === false ? -100 : r.rate ? 4 : -1; };
  const list = (same.length ? same : en).filter(v => c(v) > -100);
  return (list.length ? list : (same.length ? same : en)).slice().sort((a, b) => (c(b) + q(b)) - (c(a) + q(a)));
}
/* Gênero de uma voz do aparelho, pelo nome dela. Os navegadores não informam o gênero, então
   o app reconhece os nomes mais comuns (Windows, Mac, iPhone, Chrome e as vozes do Google no Android).
   Devolve 'f', 'm' ou '' quando não sabe. */
const VOICE_F = /female|woman|zira|aria|jenny|samantha|karen|moira|tessa|fiona|victoria|allison|\bava\b|susan|serena|\bkate\b|hazel|libby|sonia|natasha|catherine|nicky|joanna|salli|kendra|kimberly|\bivy\b|\bemma\b|\bamy\b|michelle|clara|heera|veena|ana\b|\bzoe\b|joelle|noelle|martha|stephanie|\bkathy\b|\bflo\b|grandma|\bsandy\b|shelley|-x-(sfg|iob|iog|tpc|tpf|gba|gbc|gbg|afa|aua|auc)/i;
const VOICE_M = /\bmale\b|david|\bmark\b|\bguy\b|\balex\b|daniel|\bfred\b|aaron|arthur|oliver|george|ryan|thomas|\btom\b|james|brian|matthew|joey|justin|russell|\beric\b|christopher|roger|steffan|andrew|william|rishi|gordon|liam|\bevan\b|nathan|\beddy\b|\breed\b|rocko|grandpa|junior|ralph|albert|-x-(iol|iom|tpd|gbd|rjs|aub|aud)/i;
function voiceSex(v) { const n = (v.name || '') + ' ' + (v.voiceURI || ''); return VOICE_F.test(n) ? 'f' : VOICE_M.test(n) ? 'm' : ''; }
/* Escolhe a voz para quem fala no diálogo: uma voz feminina ou masculina no sotaque escolhido.
   Se o aparelho só tem uma voz (comum no Chrome do Android), muda o tom dela para diferenciar. */
function pickVoice(sex, who) {
  const pk = pickVoice0(sex, who);
  if (IOS) pk.pitch = 1;
  return pk;
}
function pickVoice0(sex, who) {
  const vs = voicesFor();
  if (!vs.length) return { v: null, pitch: sex === 'm' ? 0.85 : 1 };
  if (!sex) return { v: vs[(who === 'B' && vs.length > 1) ? 1 : 0], pitch: (who === 'B' && vs.length < 2) ? 1.15 : 1 };
  const exact = vs.find(v => voiceSex(v) === sex);
  if (exact) return { v: exact, pitch: 1 };
  const unknown = vs.find(v => !voiceSex(v)), v = unknown || vs[0], vsx = voiceSex(v) || 'f';
  return { v, pitch: sex === vsx ? 1 : sex === 'm' ? 0.85 : 1.15 };
}
/* ---------- velocidade: um só cálculo para o app todo ----------
   Ajustes guarda a velocidade (Devagar 0,75 · Normal 0,9 · Natural 1,1). "Mais devagar" é 75% dela.
   No Android, as vozes que vêm da internet ignoram a velocidade. Por isso o app testa as vozes em
   silêncio (volume zero) no primeiro toque: mede quanto uma frase demora em velocidade 1 e 0,6.
   Se a duração muda, a voz respeita a velocidade e passa a ser a preferida. Se nenhuma respeita,
   o "Mais devagar" fala em pedaços com pausas, e Ajustes explica como baixar a voz no celular. */
const SPEEDS = [[0.5, '0,5x'], [0.6, '0,60x'], [0.75, '0,75x'], [1, '1x']];
/* velocidade escolhida pelo aluno (1 = a velocidade natural da gravação). Quem tinha a escolha antiga
   (Devagar 0,75 · Normal 0,9 · Natural 1,1, para a voz do aparelho) recebe o valor mais próximo. */
function curSpeed() {
  /* no máximo 1x: o aluno pediu só para desacelerar. Quem tinha 1,25x ou 1,5x guardado volta para 1x */
  const s = st ? +st.profile.speed : 0;
  if (s >= 0.5) return Math.min(1, s);
  const r = st ? +st.profile.rate : 0.9;
  return r <= 0.8 ? 0.75 : 1;
}
const speedLabel = v => (SPEEDS.find(x => x[0] === v) || [v, String(v).replace('.', ',') + 'x'])[1];
const vkey = v => v ? (v.voiceURI || v.name) : '';
const isNetVoice = v => !!v && (v.localService === false || /-network/i.test((v.name || '') + ' ' + (v.voiceURI || '')));
TTS.cal = (() => { try { return JSON.parse(localStorage.getItem('tts-cal') || '{}'); } catch (e) { return {}; } })();
const baseRate = () => Math.round(0.9 * curSpeed() * 100) / 100;
function rateFor(slow) { const r = Math.round(baseRate() * (slow ? 0.75 : 1) * 100) / 100; return IOS ? Math.max(0.6, r) : r; }
const slowRate = () => rateFor(true);
/* true, false ou null (ainda não testada) */
const voiceRateOk = v => { if (IOS) return true; const r = TTS.cal[vkey(v)]; return r && r.ok !== false ? !!r.rate : null; };
let calBusy = false;
function calStop() { if (calBusy) { TTS.seq++; try { speechSynthesis.cancel(); } catch (e) {} } }
function measureVoice(v, rate) {
  return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance('one two three four five six seven eight');
      u.voice = v; u.lang = v.lang; u.rate = rate; u.volume = 0; TTS.keep.push(u);
      let t0 = 0, done = false, timer = 0; const fin = d => { if (!done) { done = true; clearTimeout(timer); TTS.keep = TTS.keep.filter(x => x !== u); res(d); } };
      u.onstart = () => { t0 = Date.now(); };
      u.onend = () => fin(t0 ? Date.now() - t0 : -1); u.onerror = () => fin(-1);
      /* sem resposta em 9 segundos: para só esta medição */
      timer = setTimeout(() => { if (!done) { try { speechSynthesis.cancel(); } catch (e) {} fin(-1); } }, 9000);
      speechSynthesis.speak(u);
    } catch (e) { res(-1); }
  });
}
/* testa as vozes ainda não testadas, uma de cada vez; para se o aluno pedir um áudio */
async function calVoices(force) {
  if (!TTS.ok || calBusy || IOS) return;
  if (force) TTS.cal = {};
  const en = TTS.voices.filter(v => /^en[-_]/i.test(v.lang)), acc = (st ? st.profile.accent : 'en-US').toLowerCase();
  /* no máximo quatro vozes: a melhor feminina e a melhor masculina, da internet e do aparelho */
  const same = en.filter(v => v.lang.replace('_', '-').toLowerCase() === acc), pool = same.length ? same : en, pick = [];
  ['f', 'm', ''].forEach(sx => [true, false].forEach(net => { const v = pool.find(x => (sx ? voiceSex(x) === sx : true) && isNetVoice(x) === net && !pick.includes(x)); if (v && pick.length < 4) pick.push(v); }));
  const todo = pick.filter(v => !TTS.cal[vkey(v)]);
  if (!todo.length) return;
  calBusy = true; const seq = TTS.seq; ttsLog('testando ' + todo.length + ' vozes em silêncio');
  for (const v of todo) {
    if (TTS.seq !== seq) break;
    const d1 = await measureVoice(v, 1); if (TTS.seq !== seq) break;
    if (d1 < 500) { TTS.cal[vkey(v)] = { ok: false }; ttsLog('voz ' + vkey(v) + ': não tocou'); continue; }
    const d6 = await measureVoice(v, 0.6); if (TTS.seq !== seq) break;
    TTS.cal[vkey(v)] = { ok: true, rate: d6 > d1 * 1.25, d1, d6 };
    ttsLog('voz ' + vkey(v) + ': ' + (d6 > d1 * 1.25 ? 'muda a velocidade' : 'ignora a velocidade') + ' (' + d1 + ' e ' + d6 + ' ms)');
  }
  calBusy = false;
  try { localStorage.setItem('tts-cal', JSON.stringify(TTS.cal)); } catch (e) {}
  if (tab === 'ajustes') route();
}
/* no primeiro toque na tela (o celular só deixa falar depois de um toque) */
document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first); setTimeout(() => calVoices(), 1500); }, { once: true });
/* Fala uma frase. Responde 'ok', 'parado' ou 'falhou'. Guarda a fala em TTS.keep até o fim, porque
   no Android uma fala sem referência pode ser descartada antes de tocar. TTS.log guarda o que o
   aparelho respondeu, para o teste de áudio em Ajustes. */
TTS.keep = TTS.keep || []; TTS.log = TTS.log || [];
function ttsLog(m) { TTS.log.push(new Date().toTimeString().slice(0, 8) + ' ' + m); if (TTS.log.length > 30) TTS.log.shift(); }
/* iPhone: com o modo silencioso ligado, ou depois de usar o microfone, a fala do sintetizador pode
   tocar sem som (o aparelho diz que começou e terminou, mas nada se ouve). Pedir a sessão de áudio
   "playback" e tocar um áudio mudo bem curto dentro do toque faz a voz sair pelo alto-falante. */
const SILENT_WAV = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
const IOSA = { el: null, played: false };
function iosAudioOn() {
  if (!IOS || Rec.sr) return;
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') { navigator.audioSession.type = 'playback'; ttsLog('som do iPhone: modo reprodução'); } } catch (e) {}
  try {
    if (!IOSA.el) { const a = document.createElement('audio'); a.src = SILENT_WAV; a.setAttribute('playsinline', ''); a.preload = 'auto'; IOSA.el = a; }
    const p = IOSA.el.play && IOSA.el.play();
    if (p && p.then) p.then(() => { if (!IOSA.played) { IOSA.played = true; ttsLog('som do iPhone liberado'); } }).catch(() => {});
  } catch (e) {}
}
function speakOne(text, o, pk) {
  return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance(text), v = pk.v;
      if (v) u.voice = v;
      u.volume = 1;
      u.lang = v ? v.lang : (st ? st.profile.accent : 'en-US');
      u.rate = rateFor(o.slow);
      u.pitch = pk.pitch;
      TTS.keep.push(u);
      let done = false; const fin = r => { if (!done) { done = true; TTS.keep = TTS.keep.filter(x => x !== u); res(r); } };
      u.onstart = () => ttsLog('começou: ' + (text.length > 60 ? text.slice(0, 60) + '…' : text));
      u.onend = () => { ttsLog('terminou'); fin('ok'); };
      u.onerror = e => { const why = (e && e.error) || '?'; ttsLog(/interrupted|canceled/.test(why) ? 'áudio anterior parado para o novo começar' : 'erro: ' + why); fin(e && /interrupted|canceled/.test(e.error) ? 'parado' : 'falhou'); };
      const timer = setTimeout(() => fin('ok'), 4000 + text.length * 220); u.addEventListener && 0;
      ttsLog('falar ' + (o.slow ? 'devagar ' : '') + 'velocidade ' + (Math.round(u.rate * 100) / 100) + ' voz ' + (v ? (v.name || vkey(v)) : 'padrão'));
      try { speechSynthesis.resume(); } catch (e) {}
      speechSynthesis.speak(u);
    } catch (e) { ttsLog('erro ao falar: ' + e.message); res('falhou'); }
  });
}
function slowChunks(text) {
  const out = [];
  text.split(/(?<=[,;:.!?])\s+/).forEach(part => {
    const w = part.split(/\s+/).filter(Boolean);
    let i = 0;
    while (i < w.length) { const n = w.length - i === 4 ? 4 : Math.min(3, w.length - i); out.push(w.slice(i, i + n).join(' ')); i += n; }
  });
  /* uma palavra sozinha vai junto com o pedaço anterior, para não soar picado demais */
  return out.reduce((a, c) => { if (a.length && !c.includes(' ') && !/[,;:.!?]$/.test(a[a.length - 1])) a[a.length - 1] += ' ' + c; else a.push(c); return a; }, []);
}
/* ---------- áudio gravado: as frases do conteúdo vêm prontas, em mp3, nas duas vozes e nos dois
   sotaques (voz Kokoro, licença Apache 2.0). Assim a velocidade muda de verdade em qualquer celular,
   como no YouTube: o navegador acelera ou desacelera o arquivo sem mudar o tom da voz. A voz do
   aparelho fica só para o que não tem gravação, como o texto livre do Traduzir. ---------- */
const AUD = { idx: null, el: null, blobs: new Map(), tok: 0, cur: null, ok: typeof Audio !== 'undefined' && typeof fetch === 'function' && typeof URL !== 'undefined' && !!URL.createObjectURL };
const akey = t => { t = String(t || '').replace(/\s+/g, ' ').trim(); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
function loadAudioIndex() {
  if (!AUD.ok || AUD.idx || AUD.loading) return; AUD.loading = true;
  fetch('audio/index.json').then(r => r.ok ? r.json() : null).then(j => {
    if (j && j.voices) { AUD.idx = {}; Object.keys(j.voices).forEach(v => { AUD.idx[v] = new Set(j.voices[v]); }); }
  }).catch(() => {}).then(() => { AUD.loading = false; });
}
if (AUD.ok) loadAudioIndex();
function audEl() {
  if (!AUD.el) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.preload = 'auto'; AUD.el = a; }
  return AUD.el;
}
/* qual gravação tocar: sotaque escolhido, voz do sexo da pessoa que fala (feminina se não houver) */
function clipFor(text, sex) {
  if (!AUD.idx) return null;
  const acc = (st ? st.profile.accent : 'en-US').toLowerCase() === 'en-gb' ? 'gb' : 'us', k = akey(text);
  const tryV = v => AUD.idx[v] && AUD.idx[v].has(k) ? { v, k, url: 'audio/' + v + '/' + k + '.mp3' } : null;
  return (sex === 'm' && tryV(acc + '-m')) || tryV(acc + '-f') || (sex !== 'm' && tryV(acc + '-m')) || null;
}
function clipBlob(c) {
  if (AUD.blobs.has(c.url)) return AUD.blobs.get(c.url);
  const p = fetch(c.url).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); }).then(b => URL.createObjectURL(b));
  p.catch(() => AUD.blobs.delete(c.url));
  AUD.blobs.set(c.url, p);
  if (AUD.blobs.size > 80) { const old = AUD.blobs.keys().next().value; const op = AUD.blobs.get(old); AUD.blobs.delete(old); op.then(u => { try { URL.revokeObjectURL(u); } catch (e) {} }).catch(() => {}); }
  return p;
}
/* busca antes a próxima fala de um diálogo, para não ter espera entre as falas */
function prefetchClip(text, sex) { const c = clipFor(text, sex); if (c) clipBlob(c).catch(() => {}); }
const setRate = (a, r) => { a.playbackRate = r; a.defaultPlaybackRate = r; try { a.preservesPitch = true; a.webkitPreservesPitch = true; a.mozPreservesPitch = true; } catch (e) {} };
/* toca a gravação. Responde 'ok', 'parado' ou 'falhou' (aí o app usa a voz do aparelho) */
function playClip(c, o) {
  const my = ++AUD.tok, a = audEl(), rate = Math.max(0.5, Math.min(1, curSpeed() * (o.slow ? 0.75 : 1)));
  /* ainda dentro do toque: libera o tocador antes de buscar o arquivo, senão o celular pode bloquear */
  if (!AUD.unlocked) { try { a.src = SILENT_WAV; const p0 = a.play(); if (p0 && p0.then) p0.then(() => { AUD.unlocked = true; }, () => {}); } catch (e) {} }
  AUD.cur = { slow: !!o.slow };
  return clipBlob(c).then(url => new Promise(res => {
    if (my !== AUD.tok) { res('parado'); return; }
    let done = false, timer = 0;
    const fin = r => { if (done) return; done = true; clearTimeout(timer); a.onended = a.onerror = a.onpause = null; if (my === AUD.tok) AUD.cur = null; res(r); };
    a.onended = () => { ttsLog('terminou'); fin('ok'); };
    a.onerror = () => { ttsLog('erro ao tocar a gravação'); fin('falhou'); };
    try { a.pause(); } catch (e) {}
    a.src = url; setRate(a, rate);
    const started = () => {
      setRate(a, rate); ttsLog('começou: gravação ' + c.v + ' em ' + speedLabel(Math.round(rate * 100) / 100));
      a.onpause = () => { if (!a.ended) fin('parado'); };
      const d = isFinite(a.duration) && a.duration > 0 ? a.duration : 8;
      timer = setTimeout(() => fin('ok'), (d / rate) * 1000 + 3000);
    };
    let p; try { p = a.play(); } catch (e) { p = null; }
    if (p && p.then) p.then(started, () => fin('falhou')); else fin('falhou');
  }), () => 'falhou');
}
function stopClip() { AUD.tok++; AUD.cur = null; if (AUD.el) { try { AUD.el.onpause = null; AUD.el.pause(); } catch (e) {} } }
/* muda a velocidade do áudio que está tocando agora, sem recomeçar a frase */
function liveSpeed() { if (AUD.el && AUD.cur && !AUD.el.paused) setRate(AUD.el, Math.max(0.5, Math.min(1, curSpeed() * (AUD.cur.slow ? 0.75 : 1)))); }
let calLater = null;
function calSoon() { clearTimeout(calLater); calLater = setTimeout(() => { let b = false; try { b = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {} if (!b) calVoices(); else calSoon(); }, 4000); }
async function speak(text, o) {
  o = o || {};
  const clip = AUD.ok ? clipFor(text, o.sex || (o.who === 'B' ? 'm' : 'f')) : null;
  if (!TTS.ok && !clip) return false;
  iosAudioOn();
  const tok = TTS.token, my = ++TTS.seq, live = () => tok === TTS.token && my === TTS.seq;
  if (clip) {
    try { if (TTS.ok && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) {}
    ttsLog('tocar gravação ' + clip.v + (o.slow ? ' mais devagar' : ''));
    const r = await playClip(clip, o);
    if (r !== 'falhou' || !live()) return r === 'ok';
    if (!TTS.ok) return false;
    ttsLog('a gravação não tocou; usando a voz do aparelho');
  }
  calSoon();
  /* parar um áudio e começar outro no mesmo instante faz o Android ignorar o novo */
  let busy = calBusy; try { busy = busy || speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {}
  if (busy) { try { speechSynthesis.cancel(); } catch (e) {} await new Promise(r => setTimeout(r, 150)); if (!live()) return false; }
  const pk = pickVoice(o.sex, o.who);
  /* frase inteira quando a voz respeita a velocidade; em pedaços com pausas quando ignora */
  if (!o.slow || voiceRateOk(pk.v) === true) return (await speakOne(text, o, pk)) === 'ok';
  const parts = slowChunks(String(text));
  let ok = true;
  for (let i = 0; i < parts.length; i++) {
    if (!live()) return false;
    const r = await speakOne(parts[i], o, pk);
    if (r === 'parado' || !live()) return false;
    ok = r === 'ok' && ok;
    if (i < parts.length - 1) await new Promise(r2 => setTimeout(r2, /[,;:.!?]$/.test(parts[i]) ? 280 : 160));
  }
  if (!ok) toast('O áudio devagar não tocou neste aparelho. Em Ajustes, Testar o áudio mostra o motivo.');
  return ok;
}
function stopSpeak() { TTS.token++; stopClip(); try { if (TTS.ok) speechSynthesis.cancel(); } catch (e) {} }

/* ---------- microfone: reconhecimento de fala e gravação que só fica na memória ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
/* iPhone e iPad (o iPad novo se apresenta como Mac com tela de toque) */
const IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent || ''));
/* app aberto pelo ícone da Tela de Início (fora do Safari) */
const STANDALONE = (() => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } })();
const Rec = { stream: null, mr: null, chunks: [], url: null, sr: null, srKill: null, stopWait: null };
/* Escuta uma frase. Sempre termina: se o navegador não abrir o reconhecimento em 6 segundos, ou
   não responder nada, o app desiste sozinho e explica o motivo. */
function listen(onAudio, lang) {
  return new Promise((res, rej) => {
    if (!SR) { rej(new Error('nosr')); return; }
    /* no iPhone, um áudio do app tocando ou o teste das vozes em silêncio pode travar o reconhecimento */
    calStop();
    if (IOS) { try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch (e) {} try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {} }
    let r; try { r = new SR(); } catch (e) { rej(e); return; }
    /* no iPhone o Safari só entrega a frase com resultados parciais ligados */
    r.lang = lang || st.profile.accent; r.interimResults = IOS; r.maxAlternatives = 4; r.continuous = false;
    const byIdx = {}, T = []; let done = false, alive = false, evt = false, quiet = 0;
    const got = () => {
      const ks = Object.keys(byIdx).map(Number).sort((a, b) => a - b);
      if (ks.length <= 1) return ks.length ? byIdx[ks[0]].slice() : [];
      return [ks.map(k => byIdx[k][0]).join(' ').replace(/\s+/g, ' ').trim()];
    };
    const finish = (err, val) => {
      if (done) return; done = true; T.forEach(clearTimeout); clearTimeout(quiet); Rec.sr = null; Rec.srKill = null;
      try { r.abort(); } catch (e) {}
      /* depois do microfone, o iPhone pode deixar o som no fone de chamada: volta ao alto-falante */
      if (IOS) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }
      if (err) rej(err); else res(val);
    };
    const up = () => { evt = true; if (alive) return; alive = true; if (onAudio) onAudio(); };
    r.onstart = () => { evt = true; up(); }; r.onaudiostart = up; r.onsoundstart = up; r.onspeechstart = up;
    r.onresult = e => {
      up();
      for (let i = e.resultIndex || 0; i < e.results.length; i++) { const alts = []; for (const alt of e.results[i]) if (alt.transcript && alt.transcript.trim()) alts.push(alt.transcript.trim()); if (alts.length) byIdx[i] = alts; }
      /* iPhone: a fala acabou quando nada novo chega por 1,5 segundo */
      if (IOS) { clearTimeout(quiet); quiet = setTimeout(() => { try { r.stop(); } catch (e) {} T.push(setTimeout(() => finish(null, got()), 1200)); }, 1500); }
    };
    r.onerror = e => { evt = true; const g = got(); if (g.length && (e.error === 'no-speech' || e.error === 'aborted')) finish(null, g); else finish(new Error(e.error || 'erro')); };
    r.onend = () => finish(null, got());
    try { r.start(); Rec.sr = r; } catch (e) { done = true; rej(new Error(e && e.name === 'NotAllowedError' ? 'not-allowed' : (e && e.message) || 'erro')); return; }
    Rec.srKill = () => { try { r.stop(); } catch (e) {} T.push(setTimeout(() => finish(null, got()), 1500)); };
    /* o reconhecimento nem começou: no app da Tela de Início do iPhone isso acontece com frequência */
    T.push(setTimeout(() => { if (!alive) finish(new Error(IOS && !evt ? (STANDALONE ? 'ios-app' : 'ios-stall') : 'noaudio')); }, 6000));
    T.push(setTimeout(() => { try { r.stop(); } catch (e) {} }, 10000));
    T.push(setTimeout(() => { const g = got(); finish(g.length ? null : new Error('timeout'), g); }, 13000));
  });
}
/* No computador: mede o volume do microfone enquanto o reconhecimento escuta (não grava nada).
   Assim o app sabe dizer se o problema é o microfone ou o reconhecimento de fala. */
const Meter = { s: null, ctx: null, t: null, peak: 0, err: '' };
async function meterStart() {
  meterStop(); Meter.peak = 0; Meter.err = '';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { Meter.err = 'none'; return false; }
  try {
    Meter.s = await navigator.mediaDevices.getUserMedia({ audio: true });
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return true;
    Meter.ctx = new AC(); const an = Meter.ctx.createAnalyser(); an.fftSize = 512;
    Meter.ctx.createMediaStreamSource(Meter.s).connect(an);
    const buf = new Uint8Array(an.fftSize);
    Meter.t = setInterval(() => {
      an.getByteTimeDomainData(buf); let m = 0;
      for (const v of buf) m = Math.max(m, Math.abs(v - 128));
      const lv = Math.min(100, Math.round(m / 128 * 250)); Meter.peak = Math.max(Meter.peak, lv);
      const el = document.getElementById('miclvl'); if (el) el.style.width = lv + '%';
    }, 100);
    return true;
  } catch (e) { Meter.err = (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) ? 'blocked' : (e && e.name === 'NotFoundError') ? 'nomic' : 'erro'; meterStop(); return false; }
}
function meterStop() {
  if (Meter.t) { clearInterval(Meter.t); Meter.t = null; }
  if (Meter.ctx) { try { Meter.ctx.close(); } catch (e) {} Meter.ctx = null; }
  if (Meter.s) { Meter.s.getTracks().forEach(t => t.stop()); Meter.s = null; }
}
async function recStart() {
  recClear();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return false;
  try {
    Rec.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    Rec.mr = new MediaRecorder(Rec.stream); Rec.chunks = [];
    Rec.mr.ondataavailable = e => { if (e.data && e.data.size) Rec.chunks.push(e.data); };
    Rec.mr.start(); return true;
  } catch (e) { recClear(); return false; }
}
function recStop() {
  return new Promise(res => {
    const mr = Rec.mr;
    if (!mr || mr.state === 'inactive') { res(null); return; }
    mr.onstop = () => {
      const b = new Blob(Rec.chunks, { type: mr.mimeType || 'audio/webm' }); Rec.chunks = [];
      Rec.url = b.size ? URL.createObjectURL(b) : null;
      if (Rec.stream) Rec.stream.getTracks().forEach(t => t.stop());
      Rec.stream = null; Rec.mr = null; res(Rec.url);
    };
    try { mr.stop(); } catch (e) { res(null); }
  });
}
/* apaga a gravação: chamado ao passar para a próxima frase ou sair */
function recClear() {
  if (Rec.url) { try { URL.revokeObjectURL(Rec.url); } catch (e) {} Rec.url = null; }
  if (Rec.stream) { Rec.stream.getTracks().forEach(t => t.stop()); Rec.stream = null; }
  Rec.mr = null; Rec.chunks = [];
}
function playUrl(url) { try { const a = new Audio(url); a.play().catch(() => {}); } catch (e) {} }

/* ---------- comparação de palavras ---------- */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function n2w(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + n2w(n % 100) : '');
}
function norm(s) {
  s = String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/%/g, ' percent ').replace(/o'clock/g, 'oclock')
    .replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/\blet's\b/g, 'let us')
    .replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is')
    .replace(/\bokay\b/g, 'ok').replace(/[-.]/g, '').replace(/[^a-z0-9\s]/g, ' ');
  const out = [];
  s.split(/\s+/).filter(Boolean).forEach(w => { if (/^\d+$/.test(w) && +w < 1000) n2w(+w).split(' ').forEach(x => out.push(x)); else out.push(w); });
  return out;
}
function lcs(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const okA = new Array(m).fill(false), okB = new Array(n).fill(false); let i = 0, j = 0;
  while (i < m && j < n) { if (a[i] === b[j]) { okA[i] = okB[j] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
  return { n: d[0][0], okA, okB };
}
/* nota de 0 a 100 e palavras que saíram diferentes, sobre as palavras da frase original */
function compare(target, heardList) {
  const words = target.split(/\s+/), toks = [], owner = [];
  words.forEach((w, i) => norm(w).forEach(t => { toks.push(t); owner.push(i); }));
  let best = { score: -1 };
  (heardList.length ? heardList : ['']).forEach(h => {
    const r = lcs(toks, norm(h));
    const score = toks.length ? Math.round(100 * r.n / toks.length) : 0;
    if (score > best.score) best = { score, r, heard: h };
  });
  const ok = words.map(() => true);
  toks.forEach((t, k) => { if (!best.r.okA[k]) ok[owner[k]] = false; });
  return { score: best.score, heard: best.heard, marks: words.map((w, i) => ({ w, ok: ok[i] })) };
}
/* O app decide o resultado (o aluno não escolhe): compara a resposta com a frase certa.
   A nota desconta palavras que faltaram e também palavras a mais. */
function judge(target, answer) {
  const c = compare(target, [answer || '']);
  const nT = norm(target).length, nA = norm(answer || '').length;
  const hit = Math.round(c.score * nT / 100);
  const score = (nT && nA) ? Math.round(100 * hit / Math.max(nT, nA)) : 0;
  return { score, marks: c.marks, level: score >= 90 ? 'acertei' : score >= 60 ? 'quase' : 'errei' };
}
/* Correção pelo sentido, só para respostas digitadas (as faladas seguem estritas).
   Aceita como certa a frase com o mesmo sentido: sinônimos comuns do trabalho, palavras de
   cortesia e artigos a mais ou a menos, e outra ordem das palavras. Nesses casos a tela mostra a
   frase mais recomendada logo abaixo da correção. */
const SYN = [
  ['hello', 'hi', 'hey'], ['ok', 'alright', 'sure', 'fine'], ['thanks', 'thank'],
  ['can', 'could'], ['will', 'gonna', 'shall'], ['want', 'wish'], ['like', 'love'],
  ['need', 'must'], ['start', 'begin', 'kick'], ['finish', 'end', 'complete', 'wrap', 'conclude'],
  ['help', 'assist', 'support'], ['buy', 'purchase'], ['get', 'receive', 'obtain'],
  ['tell', 'inform', 'notify', 'let'], ['problem', 'issue', 'trouble'], ['right', 'correct'],
  ['fast', 'quick', 'quickly', 'rapidly'], ['soon', 'shortly'], ['maybe', 'perhaps', 'possibly'],
  ['also', 'too', 'as'], ['big', 'large', 'huge'], ['small', 'little', 'tiny'],
  ['show', 'present', 'demonstrate'], ['check', 'verify', 'review', 'confirm'], ['fix', 'solve', 'resolve', 'repair'],
  ['meeting', 'call'], ['email', 'mail', 'message', 'note'], ['boss', 'manager', 'supervisor'],
  ['job', 'work', 'position', 'role'], ['company', 'firm', 'business'], ['customer', 'client'],
  ['delivery', 'shipment'], ['deliver', 'ship'], ['send', 'forward', 'email', 'mail'], ['late', 'delayed', 'behind'],
  ['delay', 'postpone', 'push', 'reschedule'], ['talk', 'speak', 'chat', 'discuss'],
  ['say', 'tell', 'mention'], ['ask', 'request'], ['answer', 'reply', 'respond'], ['idea', 'suggestion', 'proposal'],
  ['plan', 'schedule'], ['deadline', 'due'], ['busy', 'occupied'], ['free', 'available'], ['agree', 'accept', 'approve'], ['reject', 'refuse', 'decline'], ['anything', 'something'],
  ['great', 'good', 'nice', 'excellent', 'perfect'], ['bad', 'poor', 'terrible'], ['important', 'key', 'crucial', 'critical'],
  ['now', 'currently', 'presently'], ['today', 'tonight'], ['quite', 'pretty', 'fairly', 'rather'],
  ['understand', 'see', 'follow'], ['think', 'believe', 'guess', 'feel'], ['know', 'aware'],
  ['go', 'head', 'leave'], ['come', 'arrive', 'reach'], ['make', 'create', 'prepare', 'build'],
  ['use', 'utilize'], ['try', 'attempt'], ['keep', 'stay', 'remain'], ['look', 'seem', 'appear'],
  ['team', 'group'], ['office', 'workplace'], ['number', 'figure', 'amount'], ['price', 'cost'],
  ['report', 'document'], ['file', 'document'], ['about', 'regarding', 'concerning', 'around', 'approximately'],
  ['because', 'since', 'as'], ['but', 'however', 'though'], ['so', 'therefore'], ['all', 'every', 'everything'],
  ['wait', 'hold'], ['fine', 'well', 'good'], ['yes', 'yeah', 'yep'], ['no', 'nope']
];
/* A troca só vale palavra por palavra, na mesma estrutura da frase certa: as palavras de gramática
   (auxiliares como do/does, pronomes, artigos, preposições, palavras de pergunta, not) têm de ser
   as mesmas e na mesma ordem, e a palavra trocada tem de estar na mesma forma (leave/leaves,
   send/sent). Assim "when the truck leaves" não passa por "When does the truck leave?", mas
   "Can you send me the file by Friday?" passa por "Could you send me the report by Friday?". */
const COURTESY = new Set(['please', 'kindly', 'just', 'really', 'actually', 'oh', 'um', 'uh']);
const GRAM = new Set(('a an the do does did is are am was were be been being have has had will would can could shall should may might must ' +
  'i you we they he she it me us them him her my your our their his its mine yours ours theirs this that these those there here ' +
  'to of for at in on by with from about into onto over under after before since until up out off down ' +
  'what when where who whom whose which why how not no and or but if so than then because as while whether every each any some all both').split(' '));
const GSYN = [['can', 'could'], ['this', 'that']];
const gramEq = (a, b) => a === b || GSYN.some(g => g.includes(a) && g.includes(b));
const IRREG = new Set('sent got made told said went came left had did began saw took gave brought bought thought found kept met paid put read ran spoke wrote understood held built knew chose sold felt heard lost meant set spent stood taught won'.split(' '));
const form = w => IRREG.has(w) ? 'ed' : /ing$/.test(w) && w.length > 4 ? 'ing' : /ed$/.test(w) && w.length > 3 ? 'ed' : /[^s]s$/.test(w) && w.length > 3 ? 's' : '';
const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
const SYNMAP = {}; SYN.forEach(g => g.forEach(w => { [w, stem(w)].forEach(k => (SYNMAP[k] || (SYNMAP[k] = new Set())).add(g[0])); }));
const synKeys = w => { const k = SYNMAP[w] || SYNMAP[stem(w)] || SYNMAP[stem(w) + 'e']; return k ? [...k] : []; };
const MULTI = [[/\b(i am|you are|we are|they are|he is|she is|it is) going to\b/g, (m, p1) => p1.split(' ')[0] + ' will'], [/\bwould like\b/g, 'want'], [/\b(have|need) to\b/g, 'must'], [/\b(has|needs) to\b/g, 'musts'],
  [/\bas soon as possible\b/g, 'soon'], [/\basap\b/g, 'soon'], [/\bright now\b/g, 'now'], [/\bat the moment\b/g, 'now'], [/\bthank you\b/g, 'thanks'],
  [/\bget in touch with\b/g, 'contact'], [/\breach out to\b/g, 'contact'], [/\btalk about\b/g, 'discuss'], [/\bgo over\b/g, 'check'], [/\blook at\b/g, 'check'],
  [/\bput off\b/g, 'postpone'], [/\bcall off\b/g, 'cancel'], [/\bhand in\b/g, 'submit'], [/\bwrap up\b/g, 'finish'], [/\bfind out\b/g, 'learn'],
  [/\ba lot of\b/g, 'many'], [/\blots of\b/g, 'many'], [/\bplenty of\b/g, 'many']];
function meaningToks(s) {
  let t = norm(s).join(' ');
  MULTI.forEach(([re, to]) => { t = t.replace(re, to); });
  return t.split(' ').filter(w => w && !COURTESY.has(w));
}
/* true quando a resposta é a frase certa com palavras equivalentes, sem erro de estrutura */
function sameMeaning(target, answer) {
  const a = meaningToks(target), b = meaningToks(answer || '');
  if (!a.length || a.length !== b.length) return false;
  let swaps = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i], y = b[i];
    if (x === y) continue;
    if (GRAM.has(x) || GRAM.has(y)) { if (gramEq(x, y)) { swaps++; continue; } return false; }
    /* depois de is/are/was/were, "late" e "delayed" têm a mesma função */
    if (form(x) !== form(y) && !(i > 0 && /^(is|are|was|were|be|been|am)$/.test(a[i - 1]) && [form(x), form(y)].every(f => f === '' || f === 'ed'))) return false;
    const kx = synKeys(x), ky = synKeys(y);
    if (!kx.some(k => ky.includes(k))) return false;
    swaps++;
  }
  return true;
}
function meaningScore(target, answer) { return { score: sameMeaning(target, answer) ? 100 : 0, hardOk: true }; }
/* resposta digitada: se é a mesma frase com sinônimos, conta como certa e mostra a recomendada.
   Qualquer outra diferença segue a correção normal, palavra por palavra. */
function judgeText(target, answer, spoken) {
  const j = judge(target, answer);
  if (spoken || j.level === 'acertei') return j;
  if (sameMeaning(target, answer)) return Object.assign(j, { level: 'acertei', alt: true, best: target });
  return j;
}
const altNote = j => j && j.alt ? '<div class="card soft mt"><div class="small muted">' + (j.level === 'acertei' ? 'A sua resposta tem o mesmo sentido. A mais recomendada para a ocasião:' : 'O sentido está perto. A forma mais recomendada para a ocasião:') + '</div><div class="row"><div class="en grow">' + esc(j.best) + '</div><button class="ib" data-a="say" data-t="' + esc(j.best) + '" aria-label="Ouvir">' + ICON.play + '</button></div></div>' : '';
const LEVEL_TXT = { acertei: 'Acertou!', quase: 'Quase.', errei: 'Errou.' };
const LEVEL_CLS = { acertei: 'ok', quase: 'mid', errei: 'bad' };
/* Para "Fale uma frase nova": a resposta é livre, então o app confere se a frase usa a regra da lição. */
const SPEAK_KEY = {
  g1: /\b(i|we|they|you|he|she|it|team)\s+(?!was\b|were\b|will\b|did\b|am\b|are\b|is\b|going\b)[a-z]+/,
  g2: /\b(have|has)\b.*\b(for|since)\b/,
  g3: /\b[a-z]+ed\b|\b(went|saw|had|did|was|were|made|took|met|ate|slept|read|got|came|bought|spent|left|stayed)\b/,
  g4: /^(do|does|did|would|are|is|can|could|will|have|has)\b/,
  g5: /\b(have|has)\s+(already\s+|just\s+)?[a-z]+/,
  g6: /\b(could|would)\s+you\b/,
  g7: /\b(connection|internet|slow|hear|audio|signal|breaking|frozen|freezing)\b/,
  g8: /\b(could|can|would)\s+you\s+tell\s+me\b|\bdo\s+you\s+know\b/,
  g9: /\b(going\s+to|gonna|will)\b/,
  g10: /\b(please|could\s+you|would\s+you|kindly)\b/,
  g11: /\b([a-z]+er|more|less|better|worse)\s+than\b/,
  g12: /\bpercent\b/,
  g13: /\bif\b/,
  g14: /\b(should|might)\b/,
  g15: /\b(was|were)\s+[a-z]+ing\b/,
  g16: /\bused to\b|\bnot use to\b/,
  g17: /\b(have|has)\s+been\s+[a-z]+ing\b/,
  g18: /\b(is|are|was|were|be|been)\s+[a-z]+(ed|en|t)\b/,
  g19: /\b(who|which|that)\b/,
  g20: /\bif\b.*\bwould\b|\bwould\b.*\bif\b/,
  g21: /\b(said|told)\b/,
  g22: /\b(have to|has to|had to|must|need to|not have to)\b/,
  g23: /\b(would|could|might)( not)? have [a-z]+(ed|en|t|wn|ne|de)\b/,
  g24: /\bwish\b|\bif only\b/,
  g25: /\b(is|are|was|were)\s+(expected|believed|said|thought|estimated|known|supposed)\b/,
  g26: /\bnot only\b|\brarely\b|\bnever before\b|\bseldom\b|\bhardly\b/,
  g27: /\b(seems|might|slightly|a little|a bit|to be honest|suggest|perhaps|maybe)\b/,
  g28: /\b(must|might|may|could|can not|could not)\s+have\s+[a-z]+/,
  g29: /\b(really|sounds|how come|no way|tell me more|what happened|what happens|interesting|wow)\b/,
  g30: /\b(first|then|after that|meanwhile|in the end|finally|later|afterwards)\b/,
  g31: /\b(in my (opinion|view)|i would say|personally|i think|it seems to me|as far as i know|i believe|i feel)\b/,
  g32: /\b(see your point|not sure|you are right|fair enough|exactly|i agree|i disagree|good point)\b/,
  g33: /\b(good question|let me (think|see|check)|depends on|well)\b/,
  g34: /\b(you are saying|in other words|what i mean|you mean|make sure i understood|if i understood)\b/
};
function judgeSpeak(ex, said) {
  const w = norm(said || ''); if (w.length < 3) return false;
  const key = SPEAK_KEY[ex.r.id];
  return key ? key.test(w.join(' ')) : judge(ex.d.model, said).score >= 50;
}
const markHtml = marks => marks.map(m => '<span class="' + (m.ok ? 'ok' : 'no') + '">' + esc(m.w) + '</span>').join(' ');

/* ---------- interface básica ---------- */
const app = () => $('#app');
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2800); }
let dlgDone = null;
function dialog(title, body, buttons) {
  return new Promise(res => {
    dlgDone = res;
    const el = document.createElement('div'); el.className = 'dlg'; el.id = 'dlg';
    el.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-labelledby="dlgt"><h2 id="dlgt">' + esc(title) + '</h2>' + body +
      '<div class="stack mt">' + buttons.map((b, i) => '<button class="btn full ' + (b.cls || '') + '" data-a="dlg" data-v="' + i + '">' + esc(b.t) + '</button>').join('') + '</div></div>';
    document.body.appendChild(el);
    const b = el.querySelector('button'); if (b) b.focus();
  });
}
function closeDlg(v) { const el = $('#dlg'); if (el) el.remove(); const f = dlgDone; dlgDone = null; if (f) f(v); }
const scrollTop = () => { try { window.scrollTo(0, 0); } catch (e) {} };

/* ---------- acesso ---------- */
function renderAuth() {
  const local = !Auth.remote, m = authMode;
  let form = '';
  if (m === 'esqueci') {
    form = '<h2>Criar uma senha nova</h2><p class="muted">Digite o e-mail da sua conta. Você recebe um link para criar uma senha nova.</p>' +
      '<form data-f="reset"><div class="field"><label for="em">E-mail</label><input class="in" id="em" name="email" type="email" autocomplete="email" required></div>' +
      (authErr ? '<p class="err" role="alert">' + esc(authErr) + '</p>' : '') +
      '<button class="btn full" ' + (busy ? 'disabled' : '') + '>Enviar o link</button></form><p class="center mt"><button class="link" data-a="authmode" data-m="entrar">Voltar para entrar</button></p>';
  } else {
    const c = m === 'criar';
    form = '<div class="seg" role="group" aria-label="Acesso"><button aria-pressed="' + !c + '" data-a="authmode" data-m="entrar">Entrar</button><button aria-pressed="' + c + '" data-a="authmode" data-m="criar">Criar conta</button></div>' +
      '<button class="btn full gbtn mt" data-a="google">' + ICON.google + 'Entrar com Google</button><div class="or">ou com e-mail</div>' +
      '<form data-f="' + (c ? 'signup' : 'signin') + '">' +
      (c ? '<div class="field"><label for="nm">Seu nome</label><input class="in" id="nm" name="name" autocomplete="name" required></div>' : '') +
      '<div class="field"><label for="em">E-mail</label><input class="in" id="em" name="email" type="email" autocomplete="email" placeholder="qualquer e-mail: Gmail, Outlook, da empresa" required></div>' +
      '<div class="field"><label for="pw">Senha</label><input class="in" id="pw" name="pass" type="password" minlength="6" autocomplete="' + (c ? 'new-password' : 'current-password') + '" required>' + (c ? '<span class="small muted">Pelo menos 6 caracteres</span>' : '') + '</div>' +
      (c ? '<p class="small muted">' + TRACK_NOTE + ' O acesso abre depois que o tutor liberar.</p><label class="check"><input type="checkbox" name="terms" required><span>Li e aceito os termos de uso e a <button type="button" class="link" data-a="privacy" style="padding:0">política de privacidade</button>.</span></label>' : '') +
      (authErr ? '<p class="err" role="alert">' + esc(authErr) + '</p>' : '') +
      '<button class="btn full mt" ' + (busy ? 'disabled' : '') + '>' + (busy ? 'Aguarde…' : c ? 'Criar conta' : 'Entrar') + '</button></form>' +
      (c ? '' : '<p class="center"><button class="link" data-a="authmode" data-m="esqueci">Esqueci a senha</button></p>');
  }
  app().innerHTML = '<main class="auth"><div class="brand"><span class="logo">' + ICON.logo + '</span>English at Work</div>' +
    '<section class="pitch"><h1>Inglês para o seu dia a dia na empresa</h1><ul>' +
    '<li>Pratique 20 minutos por dia com conversas reais de trabalho.</li>' +
    '<li>Treine pronúncia, gramática e as frases de reuniões, ligações e e-mails.</li>' +
    '<li>As frases voltam para revisão até ficarem na memória.</li></ul></section>' + form +
    (local ? '<p class="small muted mt">Versão de teste: a conta e o progresso ficam guardados só neste aparelho.</p><button class="btn soft full" data-a="demo-tutor">Ver o painel do tutor com dados de exemplo</button>' : '') + '</main>';
}
async function afterLogin(u, isNew) {
  try { await openAccount(u); }
  catch (e) { console.error(e && e.stack); renderProblem((e && e.message) || 'Não consegui abrir o app agora.'); }
}
function renderProblem(m) {
  app().innerHTML = '<main class="auth"><div class="brand"><span class="logo">' + ICON.logo + '</span>English at Work</div>' +
    '<div class="notice mt"><div class="grow"><b>Não deu para abrir o app</b><p class="small" style="margin:6px 0 0">' + esc(m) + '</p></div></div>' +
    '<button class="btn full mt" data-a="reload">Tentar de novo</button><button class="btn ghost full mt" data-a="logout-now">Sair da conta</button></main>';
}
async function openAccount(u) {
  user = u; authErr = ''; busy = false; asStudent = false; acc = null;
  role = (await Auth.isTutor(u)) ? 'tutor' : 'aluno';
  if (role === 'tutor') { Tutor.reset(); const h = (location.hash || '').replace('#', ''); if (!['alunos', 'relatorio', 'conta'].includes(h)) history.replaceState(null, '', '#alunos'); Tutor.onHash(); }
  else acc = await Auth.access(u);
  st = loadLocal();
  const remote = await Auth.loadState(u.uid);
  if (remote && (!st || (remote.updated || 0) > (st.updated || 0))) { const b = blank(); remote.profile = Object.assign(b.profile, remote.profile || {}); st = Object.assign(b, remote); }
  if (!st) st = blank();
  fixWords();
  /* velocidades antigas (0,8 e 1) passam para as novas opções */
  if (+st.profile.rate === 0.8) st.profile.rate = 0.75; else if (+st.profile.rate === 1) st.profile.rate = 1.1;
  if (!st.profile.onboarded) OB = newOB();
  save(); if (role === 'tutor' && !asStudent) return; route();
}

const newOB = () => ({ step: 'nivel', i: -1, right: 0, hits: { b: 0, i: 0, a: 0, f: 0 }, P: null });
/* recomendação do teste: precisa acertar o nível de baixo para subir */
function lvlRec() {
  const h = OB.hits;
  /* 8 perguntas do básico, 4 do intermediário, 4 do avançado e 2 da fluência */
  if (h.a >= 3 && h.i >= 3 && h.b >= 7 && h.f >= 2) return 'f1';
  if (h.a >= 3 && h.i >= 3 && h.b >= 6) return 'a1';
  if (h.i >= 3 && h.b >= 6) return 'i1';
  return h.b >= 7 ? 'b2' : 'b1';
}
const TRACK_NOTE = 'O tutor do seu grupo acompanha o seu progresso: dias de estudo, minutos, acertos e erros e a nota de pronúncia. As gravações da sua voz não são guardadas.';
function renderWait() {
  const blocked = acc && acc.status === 'bloqueado';
  app().innerHTML = '<main class="auth"><div class="brand"><span class="logo">' + ICON.logo + '</span>English at Work</div>' +
    (blocked ? '<h1>Seu acesso está pausado</h1><p class="muted">O tutor do grupo pausou o seu acesso. Fale com ele para voltar a estudar. O seu histórico continua guardado.</p>'
      : '<h1>Quase lá, ' + esc(first(user.name) || 'tudo bem') + '</h1><p class="muted">O seu pedido de acesso foi para o tutor do grupo. Assim que ele liberar, o app abre para você.</p>' +
        '<div class="card soft mt"><p class="small" style="margin:0">' + TRACK_NOTE + '</p></div>' +
        '<button class="btn full mt" data-a="acc-check">Ver se já foi liberado</button>' +
        (!Auth.remote ? '<p class="small muted mt">No teste deste aparelho, você mesmo pode liberar: saia, toque em “Ver o painel do tutor” e libere o pedido.</p>' : '') +
        (acc && acc.erro ? '<p class="err">' + esc(acc.erro) + '</p>' : '')) +
    '<button class="btn ghost full mt" data-a="logout">Sair da conta</button><p class="small muted mt">' + esc(user.email) + '</p></main>';
}

/* ---------- primeiro acesso: teste de nível e perfil ---------- */
function renderLevel() {
  const T = C.levelTest, total = T.listen.length + T.speak.length;
  let body;
  if (OB.i < 0) {
    body = '<h1>Teste de nível</h1><p class="muted">Leva uns 5 minutos. Você ouve ' + T.listen.length + ' frases de trabalho, do básico ao avançado, e repete ' + T.speak.length + ' em voz alta. No fim, o app indica se você está no Básico, Intermediário, Avançado ou Fluente.</p><p class="muted">Depois você escolhe por qual trilha começar. Todas ficam abertas.</p>' +
      '<div class="stack mt"><button class="btn full" data-a="lvl-start">Começar o teste</button><button class="btn full ghost" data-a="lvl-skip">Pular o teste</button></div>';
  } else if (OB.i >= total) {
    const rec = OB.skipped ? null : lvlRec(), rt = rec && LV_TRACK[rec];
    body = (rec ? '<p class="muted small">Resultado do teste</p><h1>Seu nível: ' + LEVELS[rec] + '</h1><p class="muted">Você acertou ' + OB.right + ' de ' + total + '. A trilha indicada para você é a <b>' + esc(trackById(rt).name) + '</b>.</p>'
      : '<h1>Por qual trilha você quer começar?</h1>') +
      '<p class="muted">' + (rec ? 'Mas a escolha é sua: todas as trilhas ficam abertas. ' : '') + 'Dá para trocar de trilha quando quiser, em Ajustes.</p>' +
      '<div class="stack mt">' + C.tracks.filter(t => t.id !== 'rev').map(t => '<button class="rule pick" data-a="lvl-done" data-t="' + t.id + '"><span>' + esc(t.name) + '<span class="small muted" style="display:block;font-weight:500">' + esc(t.desc) + '</span></span>' +
        (t.id === rt ? '<span class="badge green">Indicada</span>' : ICON.next.replace('<svg', '<svg width="22" height="22"')) + '</button>').join('') + '</div>';
  } else if (OB.i < T.listen.length) {
    const q = T.listen[OB.i]; if (!OB.opts) OB.opts = shuffle(q.opts.map((t, k) => ({ t, k })));
    body = '<p class="muted small">Pergunta ' + (OB.i + 1) + ' de ' + total + '</p><h2>Ouça e escolha o que a frase quer dizer</h2>' +
      '<div class="row mt"><button class="btn soft" data-a="say" data-t="' + esc(q.en) + '">' + ICON.play + 'Ouvir a frase</button><button class="btn ghost" data-a="say" data-t="' + esc(q.en) + '" data-slow="1">' + ICON.slow + 'Mais devagar</button></div>' +
      '<div class="opts mt">' + OB.opts.map(o => '<button class="opt ' + (OB.pick != null ? (o.k === 0 ? 'ok' : o.k === OB.pick ? 'bad' : '') : '') + '" data-a="lvl-pick" data-k="' + o.k + '" ' + (OB.pick != null ? 'disabled' : '') + '>' + esc(o.t) + '</button>').join('') + '</div>' +
      (OB.pick != null ? '<button class="btn full mt" data-a="lvl-next">Próxima</button>' : '');
  } else {
    const q = T.speak[OB.i - T.listen.length];
    body = '<p class="muted small">Pergunta ' + (OB.i + 1) + ' de ' + total + '</p><h2>Ouça e repita em voz alta</h2><p class="big">' + esc(q.en) + '</p><p class="muted">' + esc(q.pt) + '</p>' +
      '<button class="btn soft" data-a="say" data-t="' + esc(q.en) + '">' + ICON.play + 'Ouvir</button>' + pronBlock(q.en, OB.P, 'lvl') +
      (OB.P && OB.P.phase === 'done' ? '<button class="btn full mt" data-a="lvl-next">Próxima</button>' : '');
  }
  app().innerHTML = '<main class="auth">' + body + '</main>';
}
function renderProfile() {
  const p = st.profile;
  app().innerHTML = '<main class="auth"><h1>Seu trabalho e sua meta</h1><p class="muted">Isso monta a trilha em volta do que você faz. Dá para mudar depois em Ajustes.</p>' +
    '<h3 class="mt">Em que situações você usa inglês?</h3><div class="chips">' + C.situations.map(s => '<button class="chip" aria-pressed="' + p.situations.includes(s.id) + '" data-a="sit" data-id="' + s.id + '">' + esc(s.label) + '</button>').join('') + '</div>' +
    '<h3 class="mt2">Sua área de trabalho <span class="muted small">(opcional)</span></h3><p class="small muted">Só serve para sugerir frases da sua área.</p><div class="chips">' + C.areas.map(a => '<button class="chip" aria-pressed="' + (p.area === a.id) + '" data-a="area" data-id="' + a.id + '">' + esc(a.label) + '</button>').join('') + '</div>' +
    '<h3 class="mt2">Meta diária</h3><div class="seg">' + [10, 20, 30].map(g => '<button aria-pressed="' + (p.goal === g) + '" data-a="goal" data-g="' + g + '">' + g + ' min</button>').join('') + '</div>' +
    '<h3 class="mt2">Horário do lembrete</h3><input class="in" type="time" value="' + esc(p.reminder) + '" data-ch="reminder" aria-label="Horário do lembrete" style="max-width:200px">' +
    ('Notification' in window ? '<p class="mt"><button class="btn ghost" data-a="notif">Permitir avisos no celular</button></p>' : '') +
    '<button class="btn full mt2" data-a="ob-done">Começar</button></main>';
}

/* bloco de pronúncia usado no teste, na sessão e na revisão */
function pronBlock(target, P, ctx) {
  P = P || { phase: 'idle' };
  if (P.phase === 'rec') {
    return '<div class="center mt"><button class="mic rec" data-a="pron-stop" aria-label="Parar a gravação">' + ICON.stop + '</button><p class="muted">' + (P.live ? 'Ouvindo… fale a frase agora e toque para parar.' : 'Abrindo o microfone…') + '</p>' + (P.meter ? '<div class="bar" style="max-width:220px;margin:8px auto 0" aria-hidden="true"><i id="miclvl" style="width:0%;transition:width .1s"></i></div><p class="small muted">A barra mexe quando o microfone capta a sua voz.</p>' : '') + '</div>';
  }
  if (P.phase === 'done') {
    let h = '';
    if (P.mode === 'score') {
      h += '<div class="score"><b>' + P.score + '</b><span>/ 100</span></div><p class="mk mt">' + markHtml(P.marks) + '</p>' +
        '<p class="center small muted">' + (P.score >= 85 ? 'Muito bem! Ficou claro.' : P.score >= 60 ? 'Quase. As palavras sublinhadas saíram diferentes.' : 'Tente de novo, mais devagar, palavra por palavra.') + '</p>';
    } else {
      h += '<p class="center mt"><b>Sem nota desta vez</b></p><p class="center small muted">' + (P.why || '') + '</p><p class="center small muted">Toque em Gravar de novo para tentar ter a nota. Esta frase conta como praticada, sem nota.</p>';
    }
    h += '<div class="row mt" style="justify-content:center">' + (P.url ? '<button class="btn ghost" data-a="pron-mine">' + ICON.ear + 'Minha voz</button>' : '') +
      '<button class="btn ghost" data-a="say" data-t="' + esc(target) + '">' + ICON.play + 'Original</button><button class="btn ghost" data-a="pron-go" data-ctx="' + ctx + '">' + ICON.redo + 'Gravar de novo</button></div>';
    return h;
  }
  return '<div class="center mt"><button class="mic" data-a="pron-go" data-ctx="' + ctx + '" aria-label="Gravar">' + ICON.mic + '</button><p class="muted">Toque e fale a frase</p></div>';
}
/* grava e, se houver reconhecimento de fala, dá a nota */
/* O microfone atende um de cada vez em muitos celulares e computadores: se o app grava ao mesmo
   tempo, o reconhecimento de fala fica sem som e não dá nota. Por isso, onde há reconhecimento de
   fala, o app só reconhece; a gravação para ouvir a própria voz fica para navegadores sem ele. */
const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') ||
  (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent || ''));
const IOS_MSG = {
  'not-allowed': 'O iPhone não deu ao Safari acesso ao microfone. Vá em Ajustes > Apps > Safari > Microfone e escolha Permitir (ou, no Safari, toque em aA ao lado do endereço > Ajustes do Site > Microfone > Permitir). Depois toque de novo no microfone.',
  'service-not-allowed': 'No iPhone, o reconhecimento de fala usa o Ditado do aparelho, e ele está desligado. Ative em Ajustes > Geral > Teclado > Ativar Ditado (confira também Ajustes > Siri). Depois feche e abra o app.',
  'ios-app': 'No app aberto pelo ícone da Tela de Início, o iPhone não liberou o reconhecimento de fala. Para treinar a fala, abra o English at Work pelo Safari, com o mesmo endereço e a mesma conta. O seu progresso é o mesmo. Se ainda falhar, confira se o Ditado está ativado em Ajustes > Geral > Teclado.',
  'ios-stall': 'O iPhone não abriu o reconhecimento de fala. Confira se o Ditado está ativado em Ajustes > Geral > Teclado > Ativar Ditado, encerre ligações ou apps que usam o microfone e toque de novo no microfone.',
  'audio-capture': 'O microfone do iPhone está ocupado. Encerre ligações, gravações ou vídeos e toque de novo no microfone.',
  'network': 'O reconhecimento de fala do iPhone precisou de internet e não conseguiu. Confira a conexão e tente de novo.',
  'noaudio': 'O iPhone não abriu o reconhecimento de fala. Confira se o Ditado está ativado em Ajustes > Geral > Teclado > Ativar Ditado e toque de novo no microfone.',
  'timeout': 'O iPhone não devolveu a frase. Toque no microfone, fale logo em seguida e espere um instante depois de terminar.'
};
IOS_MSG['language-not-supported'] = IOS_MSG['service-not-allowed'];
/* mensagem curta para os botões Falar (tradução, ida e volta, revisão) */
function micMsg(e) {
  const m = (e && e.message) || '';
  if (IOS && IOS_MSG[m]) return IOS_MSG[m];
  return null;
}
function srWhy(code, gravou) {
  const ouvir = gravou ? ' Ouça a sua voz e compare.' : ' Compare pelo ouvido.';
  if (IOS && IOS_MSG[code]) return IOS_MSG[code];
  if (code === 'not-allowed' || code === 'service-not-allowed') return 'O microfone está bloqueado para o app. Libere o microfone nas permissões do navegador (o cadeado ao lado do endereço, no computador) para ter a nota.';
  if (code === 'no-speech') return 'Não ouvi a sua voz. Toque no microfone e fale logo em seguida, perto do microfone.';
  if (code === 'audio-capture') return 'O microfone não respondeu. Veja se ele está ligado e escolhido no navegador, feche outros apps que usam o microfone e tente de novo.';
  if (code === 'noaudio' || code === 'timeout') return 'O navegador não abriu o reconhecimento de fala. No computador, use o Chrome ou o Edge e permita o microfone quando ele pedir.' + ouvir;
  if (code === 'mic-blocked') return 'O microfone está bloqueado para o app. Clique no cadeado ao lado do endereço, permita o microfone e recarregue a página.';
  if (code === 'mic-none') return 'O navegador não encontrou nenhum microfone. Veja se ele está ligado ou conectado.';
  if (code === 'mic-silent') return 'O microfone do computador não captou som. Veja se ele está ligado e sem mudo, e se é o microfone escolhido no navegador (cadeado ao lado do endereço, Microfone).';
  if (code === 'mic-ok') return 'O microfone captou a sua voz, mas o reconhecimento de fala não ouviu. Ele usa o microfone padrão do sistema: no Windows, deixe este microfone como padrão em Configurações, Sistema, Som, Entrada. Use o Chrome ou o Edge.';
  if (code === 'network') return 'O reconhecimento de fala precisa de internet. No computador, ele funciona no Chrome e no Edge.' + ouvir;
  return 'O reconhecimento de fala não respondeu agora.' + ouvir;
}
async function pronGo(target, holder) {
  stopSpeak();
  const P = { phase: 'rec' }; holder.P = P; route();
  const recOK = SR ? false : await recStart();
  const metered = SR && !MOBILE ? await meterStart() : false;
  if (holder.P === P) { P.meter = metered; if (!SR || metered) P.live = true; route(); }
  let heard = null, why = '';
  if (SR) {
    let code = '';
    try { heard = await listen(() => { if (holder.P === P && !P.live) { P.live = true; route(); } }); if (!heard.length) { heard = null; code = 'no-speech'; } }
    catch (e) { heard = null; code = e.message || 'erro'; }
    meterStop();
    if (code) {
      let c = code;
      if (!MOBILE && Meter.err === 'blocked') c = 'mic-blocked';
      else if (!MOBILE && Meter.err === 'nomic') c = 'mic-none';
      else if (metered && ['no-speech', 'noaudio', 'timeout', 'audio-capture'].includes(code)) c = Meter.peak >= 12 ? 'mic-ok' : 'mic-silent';
      why = srWhy(c, recOK) + ' (código: ' + code + ')';
    }
  } else if (recOK) {
    await new Promise(r => { Rec.stopWait = r; setTimeout(r, 12000); });
    why = 'Este navegador não dá nota de pronúncia. Ouça a sua voz e compare, ou use o Chrome ou o Edge para ter a nota.';
  } else {
    why = 'Fale a frase em voz alta e compare com o original.';
  }
  const url = recOK ? await recStop() : null;
  if (holder.P !== P) { return; }
  P.url = url; P.phase = 'done';
  if (heard) { const r = compare(target, heard); P.mode = 'score'; P.score = r.score; P.marks = r.marks; }
  else { P.mode = 'self'; P.why = why; if (!recOK && !SR) P.why = why; }
  route();
}
function pronStop() { if (Rec.srKill) Rec.srKill(); else if (Rec.sr) { try { Rec.sr.stop(); } catch (e) {} } if (Rec.stopWait) { const f = Rec.stopWait; Rec.stopWait = null; f(); } }

/* ---------- telas principais ---------- */
/* ---------- velocidade na própria tela: um botão "1x" no canto, como no YouTube ---------- */
const AUDIO_BTN = '[data-a="say"],[data-a="ln-play"],[data-a="dlg-play"],[data-a="dlg-slow"],[data-a="fa-play"],[data-a="es-play"],[data-a="es-say"],[data-a="rep-say"],[data-a="word"],[data-a="vc-en"],[data-a="tts-test"],[data-a="tr-say"],[data-a="tr-say-c"],[data-a="lvl-replay"]';
let spdOpen = false;
function spdPill() {
  const old = document.getElementById('spd'); if (old) old.remove();
  const has = !!document.querySelector(AUDIO_BTN); document.body.classList.toggle('has-spd', has);
  if (!has) { spdOpen = false; return; }
  const foot = document.querySelector('.foot'), tabs = document.querySelector('.tabs');
  const bottom = (foot ? foot.offsetHeight : tabs ? tabs.offsetHeight : 0) + 12;
  const cur = curSpeed(), d = document.createElement('div');
  d.id = 'spd'; d.className = 'spd' + (spdOpen ? ' open' : ''); d.style.bottom = 'calc(' + bottom + 'px + ' + (foot || tabs ? '0px' : 'env(safe-area-inset-bottom)') + ')';
  d.innerHTML = (spdOpen ? '<div class="spdm" role="group" aria-label="Velocidade do áudio"><div class="small muted">Velocidade do áudio</div>' +
    SPEEDS.map(x => '<button data-a="spd" data-v="' + x[0] + '" aria-pressed="' + (x[0] === cur) + '">' + x[1] + (x[0] === 1 ? ' <span class="small muted">normal</span>' : '') + '</button>').join('') + '</div>' : '') +
    '<button class="spdb" data-a="spd-open" aria-expanded="' + spdOpen + '" aria-label="Velocidade do áudio: ' + speedLabel(cur) + '">' + ICON.slow + '<b>' + speedLabel(cur) + '</b></button>';
  document.body.appendChild(d);
}
function paint(h) { app().innerHTML = h; spdPill(); }
function shell(content) {
  const T = [['hoje', 'Hoje', ICON.home], ['frases', 'Frases', ICON.list], ['praticar', 'Praticar', ICON.prat], ['traduzir', 'Traduzir', ICON.trans], ['progresso', 'Progresso', ICON.chart], ['ajustes', 'Ajustes', ICON.gear]];
  if (asStudent) content = '<div class="notice blue"><div class="grow">Você está no app de estudo. <button class="link" data-a="tutor-back" style="padding:0">Voltar ao painel do tutor</button></div></div><div style="height:12px"></div>' + content;
  paint('<main class="wrap">' + content + '</main><div class="tabs"><nav class="t6" aria-label="Menu principal">' +
    T.map(t => '<a class="tab" href="#' + t[0] + '" ' + ((tab === t[0] || (t[0] === 'praticar' && PR_TABS.includes(tab))) ? 'aria-current="page"' : '') + '>' + t[2] + '<span>' + t[1] + '</span></a>').join('') + '</nav></div>');
}
/* aparência: claro, escuro ou igual ao aparelho; fica guardado só neste aparelho */
const THEME_KEY = 'ingles-tema';
function getTheme() { try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { return 'auto'; } }
function applyTheme() {
  const t = getTheme(), r = document.documentElement;
  if (t === 'light' || t === 'dark') r.setAttribute('data-theme', t); else r.removeAttribute('data-theme');
  const dark = t === 'dark' || (t !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#0e1116' : '#f6f8fc');
}
applyTheme();
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) {}
function prog(steps, cur) {
  return '<div class="prog" aria-hidden="true">' + steps.map((s, i) => '<i class="' + (i < cur ? 'done' : i === cur ? 'now' : '') + '"></i>').join('') + '</div><div class="progt"><b>' + STEPS[steps[cur]][0] + '</b> · etapa ' + (cur + 1) + ' de ' + steps.length + '</div>';
}
function metro(steps, cur) {
  return '<div class="metro" aria-label="Etapas da sessão">' + steps.map((s, i) => '<div class="st ' + (cur == null ? '' : i < cur ? 'done' : i === cur ? 'now' : 'todo') + '"><span class="dot"></span><span>' + STEPS[s][0] + '</span></div>').join('') + '</div>';
}
function renderHome() {
  const p = st.profile, l = nextLesson(), m = modById(l.module), due = dueList().length, mins = minutesOn(today()), sk = streak();
  const d = new Date(), date = DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MES[d.getMonth()];
  const doneToday = st.days[today()] && st.days[today()].done;
  const tr = curTrack(), trName = trackById(tr).name, revEmpty = tr === 'rev' && !st.done.length;
  const allDone = tr !== 'rev' && track(tr).every(x => st.done.includes(x.id));
  let h = '<div class="top"><div><h1 style="margin:0">Olá, ' + esc(first(user.name) || 'tudo bem') + '</h1><div class="muted small">' + date + '</div></div><span class="logo">' + ICON.logo + '</span></div>';
  if (Auth.remote && user.provider === 'email' && !user.verified) h += '<div class="notice"><div class="grow">Confirme o seu e-mail pelo link que enviamos. <button class="link" data-a="resend" style="padding:0">Enviar de novo</button></div></div><div style="height:12px"></div>';
  const [hh, mm] = (p.reminder || '08:00').split(':').map(Number);
  if (!doneToday && (d.getHours() > hh || (d.getHours() === hh && d.getMinutes() >= mm))) h += '<div class="notice blue"><div>Passou do seu horário de prática. Que tal os ' + p.goal + ' minutos de hoje?</div></div><div style="height:12px"></div>';
  h += '<section class="hero"><span class="tag">' + (doneToday ? 'Sessão de hoje feita' : 'Situação de hoje') + '</span>' +
    '<h2>' + esc(l.title) + '</h2><div class="sub">' + (tr === 'rev' ? 'Revisão geral · ' : 'Trilha ' + esc(trName) + ' · ') + esc(m.name) + (allDone ? ' · repetindo' : '') + ' · ' + p.goal + ' minutos</div>' +
    '<ul class="hsteps" aria-label="Etapas da sessão">' + Object.keys(STEPS).map(k => '<li>' + STEPS[k][0] + '</li>').join('') + '</ul>' +
    '<button class="btn full hbtn mt" data-a="start">' + (doneToday ? 'Fazer mais uma sessão' : 'Começar a sessão') + '</button></section>' +
    '';
  if (revEmpty) h += '<div class="notice mt"><div>A revisão geral repete as lições que você já fez. Como ainda não há nenhuma, ela começa pelas lições do Básico.</div></div>';
  if (tr === 'rev') h += '<div class="card mt"><h3>Regras de todos os níveis</h3><p class="muted small">Na aba Gramática estão todas as regras, do básico ao avançado e da conversação.</p><a class="btn soft full" href="#gramatica">Consultar as regras</a></div>';
  if (allDone && NEXT_TRACK[tr]) h += '<div class="card mt"><h3>Você terminou a trilha ' + esc(trName) + '</h3><p class="muted small">Você pode continuar repetindo esta trilha ou seguir para a próxima.</p><button class="btn soft full" data-a="set-track" data-id="' + NEXT_TRACK[tr] + '">Ir para ' + esc(trackById(NEXT_TRACK[tr]).name) + '</button></div>';
  h += '<div class="card mt"><div class="row"><div class="grow"><h3>Revisão de hoje</h3><div class="muted">' + (due ? due + (due === 1 ? ' frase vence hoje' : ' frases vencem hoje') : 'Nenhuma frase vence hoje') + '</div></div>' +
    '<button class="btn ' + (due ? 'soft' : 'ghost') + '" data-a="review" ' + (due ? '' : 'disabled') + '>Só revisar</button></div></div>';
  h += '<div class="figs mt"><div class="fig"><b>' + sk + '</b><span>' + (sk === 1 ? 'dia seguido' : 'dias seguidos') + '</span></div>' +
    '<div class="fig"><b>' + Math.min(mins, 999) + '<span style="font-size:18px"> / ' + p.goal + ' min</span></b><span>meta de hoje</span><div class="bar"><i style="width:' + Math.min(100, Math.round(100 * mins / p.goal)) + '%"></i></div></div></div>' +
    '<div class="row trow mt"><span class="muted">Trilha: <b>' + esc(trName) + '</b></span><a class="tlink" href="#ajustes">Trocar de trilha</a></div>';
  const pack = p.area && C.areaPacks[p.area];
  if (pack && !st.packs.includes(p.area)) {
    const an = C.areas.find(a => a.id === p.area).label;
    h += '<div class="card mt"><h3>Frases da sua área: ' + esc(an) + '</h3><div class="list mt">' + pack.map(f => '<div class="row"><button class="ib" data-a="say" data-t="' + esc(f.en) + '" aria-label="Ouvir">' + ICON.play + '</button><div class="grow"><div class="en" style="font-size:17px">' + esc(f.en) + '</div><div class="pt">' + esc(f.pt) + '</div></div></div>').join('') + '</div>' +
      '<button class="btn soft full mt" data-a="addpack">Colocar na minha revisão</button></div>';
  }
  if (installEvt) h += '<button class="btn ghost full mt" data-a="install">Instalar o app no celular</button>';
  shell(h);
}

function renderPhrases() {
  const q = (sub && sub.q || '').toLowerCase(), f = (sub && sub.f) || 'todas';
  const all = Object.keys(st.phrases).map(k => Object.assign({ id: k }, st.phrases[k])).reverse();
  const list = all.filter(p => (f === 'todas' || (f === 'fav' ? p.fav : p.status === f)) && (!q || p.en.toLowerCase().includes(q) || p.pt.toLowerCase().includes(q)));
  const SL = { new: ['Nova', 'blue'], learning: ['Aprendendo', 'amber'], mastered: ['Dominada', 'green'] };
  const cnt = s => all.filter(p => p.status === s).length;
  let h = '<div class="top"><h1 style="margin:0">Minhas frases</h1></div>' +
    '<div class="cols"><div class="fig"><b>' + cnt('new') + '</b><span>novas</span></div><div class="fig"><b>' + cnt('learning') + '</b><span>aprendendo</span></div><div class="fig"><b>' + cnt('mastered') + '</b><span>dominadas</span></div></div>' +
    '<input class="in mt" type="search" placeholder="Buscar em inglês ou português" value="' + esc(sub && sub.q || '') + '" data-in="q" aria-label="Buscar frases">' +
    '<div class="chips mt">' + [['todas', 'Todas'], ['new', 'Novas'], ['learning', 'Aprendendo'], ['mastered', 'Dominadas'], ['fav', 'Favoritas']].map(c => '<button class="chip" aria-pressed="' + (f === c[0]) + '" data-a="pf" data-f="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' +
    '<div class="list mt" id="plist">';
  if (!all.length) h += '<div class="card soft center"><p>As frases aparecem aqui depois da sua primeira sessão.</p><button class="btn" data-a="start">Começar a sessão</button></div>';
  else if (!list.length) h += '<p class="muted">Nenhuma frase encontrada.</p>';
  else h += list.slice(0, 300).map(p => '<div class="item"><div><div class="en">' + esc(p.en) + '</div><div class="pt">' + esc(p.pt) + '</div><div class="row" style="margin-top:8px"><span class="badge ' + SL[p.status][1] + '">' + SL[p.status][0] + '</span>' +
    (p.status !== 'mastered' ? '<span class="small muted">revisão ' + (p.due <= today() ? 'hoje' : 'em ' + fmtDate(p.due)) + '</span>' : '') +
    '</div></div><div class="acts" style="flex-direction:column"><button class="ib" data-a="say" data-t="' + esc(p.en) + '" aria-label="Ouvir">' + ICON.play + '</button>' +
    '<button class="ib ' + (p.fav ? 'on' : '') + '" data-a="fav" data-id="' + esc(p.id) + '" aria-label="Favorita" aria-pressed="' + p.fav + '">' + (p.fav ? ICON.starf : ICON.star) + '</button>' +
    '<button class="ib" data-a="again" data-id="' + esc(p.id) + '" aria-label="Revisar hoje" title="Revisar hoje">' + ICON.redo + '</button></div></div>').join('');
  h += '</div>';
  shell(h);
}
function fmtDate(s) { const p = s.split('-').map(Number); return p[2] + '/' + pad(p[1]); }

function renderGrammar() {
  if (sub && sub.practice) return renderPractice();
  if (sub && sub.rule) return renderRule(ruleById(sub.rule));
  const weak = C.rules.filter(r => st.grammar[r.id] && st.grammar[r.id].wrong > 0);
  const q = (sub && sub.q || '').trim().toLowerCase(), gf = (sub && sub.gf) || 'todas';
  const tks = C.tracks.filter(t => t.id !== 'rev');
  let h = '<div class="top">' + backTo('praticar', 'Praticar') + '</div><h1>Gramática</h1><p class="muted">Todas as regras, do básico à conversação. Abra e pratique qualquer uma, mesmo de outra trilha.</p>' +
    '<label class="search">' + ICON.search + '<input type="search" placeholder="Buscar uma regra" value="' + esc(sub && sub.q || '') + '" data-in="q" aria-label="Buscar uma regra"></label>' +
    '<div class="chips scroll mt" role="group" aria-label="Filtrar por trilha">' + [['todas', 'Todas']].concat(tks.map(t => [t.id, t.name])).map(c => '<button class="chip" aria-pressed="' + (gf === c[0]) + '" data-a="gf" data-f="' + c[0] + '">' + esc(c[1]) + '</button>').join('') + '</div>' +
    (weak.length ? '<button class="btn soft full mt" data-a="weak">Praticar as regras com mais erros</button>' : '');
  let n = 0;
  tks.filter(t => gf === 'todas' || gf === t.id).forEach(t => {
    let th = '';
    C.modules.filter(m => m.track === t.id).forEach(m => {
      const rs = C.rules.filter(r => r.module === m.id && (!q || r.title.toLowerCase().includes(q) || (r.short || '').toLowerCase().includes(q)));
      if (!rs.length) return;
      n += rs.length;
      th += '<div class="mod">' + (m.gramOnly ? '' : m.id + '. ') + esc(m.name) + '</div><div class="stack">' + rs.map(r => {
        const s = RS[ruleStatus(r.id)], g = st.grammar[r.id], tot = g ? g.right + g.wrong : 0;
        const info = !tot ? 'Ainda não praticada' : g.wrong ? tot + (tot === 1 ? ' exercício · ' : ' exercícios · ') + g.wrong + (g.wrong === 1 ? ' erro' : ' erros') : tot + (tot === 1 ? ' exercício, sem erros' : ' exercícios, sem erros');
        return '<button class="rule" data-a="rule" data-id="' + r.id + '"><span class="rt"><span>' + esc(r.title) + '</span><span class="rm"><span class="badge ' + s[1] + '">' + s[0] + '</span><span>' + info + '</span></span></span>' + ICON.next.replace('<svg', '<svg width="22" height="22"') + '</button>';
      }).join('') + '</div>';
    });
    if (th) h += '<div class="sec">' + esc(t.name) + (t.id === curTrack() ? ' <span class="badge blue">Sua trilha</span>' : '') + '</div>' + th;
  });
  if (!n) h += '<p class="muted mt">Nenhuma regra encontrada.</p>';
  shell(h);
}
function renderRule(r) {
  const g = st.grammar[r.id], s = RS[ruleStatus(r.id)];
  let h = '<div class="top"><button class="btn ghost" data-a="rule-back" style="padding:0 14px">' + ICON.back + 'Gramática</button><span class="badge ' + s[1] + '">' + s[0] + '</span></div>' +
    '<p class="muted small">' + esc(trackById(modById(r.module).track).name) + ' · ' + esc(modById(r.module).name) + '</p><h1>' + esc(r.title) + '</h1><p style="font-size:19px">' + esc(r.short) + '</p>' +
    '<h3 class="mt">Exemplos no trabalho</h3><div class="list">' + r.ex.map(e => '<div class="item"><div><div class="en">' + esc(e.en) + '</div><div class="pt">' + esc(e.pt) + '</div></div><button class="ib" data-a="say" data-t="' + esc(e.en) + '" aria-label="Ouvir">' + ICON.play + '</button></div>').join('') + '</div>' +
    (g && (g.right + g.wrong) ? '<p class="muted mt">Você acertou ' + g.right + ' de ' + (g.right + g.wrong) + ' exercícios desta regra.</p>' : '') +
    '<button class="btn full mt" data-a="practice" data-id="' + r.id + '">Praticar esta regra</button>';
  shell(h);
}
function exList(r, types) {
  const out = [];
  types.forEach(t => {
    if (t === 'order') r.order.forEach((d, i) => out.push({ type: 'order', d, r, i }));
    if (t === 'gap') r.gap.forEach((d, i) => out.push({ type: 'gap', d, r, i }));
    if (t === 'fix') out.push({ type: 'fix', d: r.fix, r, i: 0 });
    if (t === 'speak') out.push({ type: 'speak', d: r.speak, r, i: 0 });
  });
  return out;
}
function startPractice(rules, withSpeak) {
  let q = [];
  rules.forEach(r => { q = q.concat(exList(r, ['order', 'gap', 'fix'])); });
  q = shuffle(q).slice(0, 10);
  if (withSpeak && rules.length === 1) q.push(exList(rules[0], ['speak'])[0]);
  rules.forEach(r => { gs(r.id).seen = true; });
  sub = Object.assign(sub || {}, { practice: { q, k: 0, right: 0, start: Date.now(), title: rules.length === 1 ? rules[0].title : 'Regras com mais erros', back: rules.length === 1 ? rules[0].id : null } });
  X = newX(q[0], nextPractice);
  save(); route(); scrollTop();
}
function nextPractice() {
  const P = sub.practice;
  if (X && X.first === 'ok') P.right++;
  P.k++;
  X = P.k < P.q.length ? newX(P.q[P.k], nextPractice) : null;
  /* os minutos da prática de gramática contam para a meta do dia */
  if (P.k >= P.q.length) roundMinutes(P);
  save(); route(); scrollTop();
}
function renderPractice() {
  const P = sub.practice;
  let h = '<div class="top"><button class="btn ghost" data-a="prac-exit" style="padding:0 14px">' + ICON.back + 'Sair</button><span class="muted small">' + Math.min(P.k + 1, P.q.length) + ' de ' + P.q.length + '</span></div><p class="muted small">' + esc(P.title) + '</p>';
  if (P.k >= P.q.length) h += '<h1>Prática concluída</h1><p style="font-size:20px">Você acertou <b>' + P.right + ' de ' + P.q.length + '</b> na primeira tentativa.</p><p class="muted">As frases que você errou foram para a sua revisão espaçada.</p><button class="btn full mt" data-a="prac-exit">Voltar para Gramática</button>';
  else h += exHtml(X);
  shell(h);
}

/* ---------- exercícios de gramática ---------- */
function newX(ex, onNext) {
  const x = { ex, onNext, status: null, first: null, picked: [], choice: null };
  if (ex.type === 'order') x.pool = shuffle(ex.d.words.map((w, i) => ({ w, i })));
  if (ex.type === 'gap' || ex.type === 'fix') x.opts = shuffle(ex.d.opts.map((t, k) => ({ t, k })));
  return x;
}
const sentenceOf = ex => ex.type === 'order' ? ex.d.words.join(' ') + ex.d.end : ex.type === 'gap' ? ex.d.en.replace('___', ex.d.opts[0]) : ex.type === 'fix' ? ex.d.opts[0] : ex.d.model;
function exResult(ok) {
  if (X.first == null) {
    X.first = ok ? 'ok' : 'bad';
    const g = gs(X.ex.r.id); g.seen = true; if (ok) g.right++; else g.wrong++;
    dayCount('gr', ok ? 'r' : 'w');
    if (!ok && X.ex.type !== 'speak') {
      const added = addPhrase('gr-' + X.ex.r.id + '-' + X.ex.type + X.ex.i, sentenceOf(X.ex), X.ex.d.pt, 'gramatica');
      if (added) X.added = true;
    }
    save();
  }
  X.status = ok ? 'ok' : 'bad';
}
function exHtml(x) {
  const ex = x.ex, d = ex.d;
  let h = '';
  const nextBtn = '<button class="btn full mt" data-a="ex-next">Continuar</button>';
  const resBox = (ok, extra) => '<div class="res ' + (ok ? 'ok' : 'bad') + '" role="status">' + (ok ? 'Certo!' : 'Ainda não.') + (extra || '') + '</div>';
  if (ex.type === 'order') {
    h += '<h2>Monte a frase</h2><p class="muted">Toque nos blocos na ordem certa.</p><p style="font-size:20px"><b>' + esc(d.pt) + '</b></p>' +
      '<div class="ans" aria-label="Sua frase">' + x.picked.map((p, j) => '<button class="blk" data-a="ex-unpick" data-j="' + j + '" ' + (x.status ? 'disabled' : '') + '>' + esc(p.w) + '</button>').join('') + '</div>' +
      '<div class="blocks">' + x.pool.map((p, j) => '<button class="blk ' + (x.picked.includes(p) ? 'used' : '') + '" data-a="ex-pick" data-j="' + j + '" ' + (x.status ? 'disabled' : '') + '>' + esc(p.w) + '</button>').join('') + '</div>';
    if (!x.status) h += '<div class="row mt"><button class="btn ghost" data-a="ex-clear">Limpar</button><button class="btn grow" data-a="ex-check" ' + (x.picked.length === x.pool.length ? '' : 'disabled') + '>Conferir</button></div>';
    else h += resBox(x.status === 'ok', '<div class="en mt">' + esc(sentenceOf(ex)) + '</div>') + (x.status === 'ok' ? nextBtn : '<div class="row mt"><button class="btn ghost grow" data-a="ex-retry">Tentar de novo</button><button class="btn grow" data-a="ex-next">Continuar</button></div>');
  } else if (ex.type === 'gap' || ex.type === 'fix') {
    h += ex.type === 'gap' ? '<h2>Complete a frase</h2><p class="big">' + esc(d.en).replace('___', '<mark>' + (x.status ? esc(d.opts[0]) : '&nbsp;?&nbsp;') + '</mark>') + '</p><p class="muted">' + esc(d.pt) + '</p>'
      : '<h2>Corrija a frase</h2><p class="muted">Esta frase tem um erro. Qual é a versão certa?</p><p class="big" style="text-decoration:line-through;text-decoration-color:var(--red)">' + esc(d.wrong) + '</p>';
    h += '<div class="opts mt">' + x.opts.map(o => '<button class="opt ' + (x.status ? (o.k === 0 ? 'ok' : o.k === x.choice ? 'bad' : '') : '') + '" data-a="ex-choose" data-k="' + o.k + '" ' + (x.status ? 'disabled' : '') + '>' + esc(o.t) + '</button>').join('') + '</div>';
    if (x.status) h += (x.status === 'bad' ? resBox(false, ' A certa está marcada em verde.') : resBox(true)) + nextBtn;
  } else {
    h += '<h2>Fale uma frase nova</h2><p style="font-size:20px"><b>' + esc(d.pt) + '</b></p>';
    if (!x.status) {
      if (SR && !x.noSR) h += x.listening ? '<div class="center"><button class="mic rec" data-a="pron-stop" aria-label="Parar">' + ICON.stop + '</button><p class="muted">Ouvindo…</p></div>'
        : '<div class="center"><button class="mic" data-a="ex-speak" aria-label="Falar">' + ICON.mic + '</button><p class="muted">Toque e fale em inglês</p></div>';
      if (x.heard != null) h += '<div class="card soft mt"><div class="small muted">Você disse</div><div class="en">' + esc(x.heard || '(não deu para ouvir)') + '</div></div>';
      if (x.heard != null) h += '<div class="row mt"><button class="btn grow" data-a="ex-judge">Conferir</button></div>';
      if (x.noSR && x.micErr) h += '<div class="notice"><div>' + esc(x.micErr) + '</div></div>';
      if (!SR || x.noSR) h += '<p class="muted">Escreva a sua frase em inglês.</p><label class="sr" for="exans">Sua frase em inglês</label><textarea class="in" id="exans" data-in="exans" placeholder="Escreva aqui em inglês" autocapitalize="sentences">' + esc(x.typed || '') + '</textarea><div class="row mt"><button class="btn grow" data-a="ex-judge">Conferir</button></div>';
    } else h += (x.said != null ? '<div class="card soft mt"><div class="small muted">Você disse</div><div class="en">' + esc(x.said || '(em branco)') + '</div></div>' : '') +
      resBox(x.status === 'ok', x.status === 'ok' ? ' Ótimo, você usou a regra da lição.' : ' A sua frase não usou a regra da lição. Veja um exemplo.') +
      '<div class="card mt"><div class="small muted">Um exemplo de resposta</div><div class="row"><div class="en grow">' + esc(d.model) + '</div><button class="ib" data-a="say" data-t="' + esc(d.model) + '" aria-label="Ouvir">' + ICON.play + '</button></div></div>' + nextBtn;
  }
  return h;
}

/* ---------- Praticar: Vocabulário, Fala e Escuta (e a Gramática) ----------
   Cada seção treina uma habilidade por vez, com frases e palavras de trabalho.
   Os resultados entram nos números do dia (o tutor lê): pv palavras, fa fala, es escuta. */
const PR_TABS = ['praticar', 'vocabulario', 'fala', 'escuta', 'gramatica'];
const trackOf = l => modById(l.module).track || 'base';
const prTracks = () => C.tracks.filter(t => t.id !== 'rev');
function prTrack() { const t = (sub && sub.tk) || curTrack(); return t === 'rev' ? 'base' : t; }
function trackChips(cur) {
  return '<div class="chips scroll mt" role="group" aria-label="Escolher o nível">' + prTracks().map(t => '<button class="chip" aria-pressed="' + (cur === t.id) + '" data-a="pr-tk" data-id="' + t.id + '">' + esc(t.name) + '</button>').join('') + '</div>';
}
const backTo = (href, label) => '<a class="btn ghost" href="#' + href + '" style="padding:0 14px">' + ICON.back + label + '</a>';
const sumDaysKey = k => Object.values(st.days || {}).reduce((a, d) => { const o = d && d[k]; if (o) Object.keys(o).forEach(f => { a[f] = (a[f] || 0) + o[f]; }); return a; }, {});
/* minutos de uma rodada: o total, menos o que já foi contado quando o app foi para o fundo */
function roundMinutes(R) { const m = Math.max(1, Math.round((Date.now() - (R.start || Date.now())) / 60000)), c = R.cred || 0; addMinutes(Math.max(0, m - c), false); R.cred = Math.max(m, c); }
function creditNow(o) { if (!o || !o.start) return; const m = Math.floor((Date.now() - o.start) / 60000) - (o.cred || 0); if (m > 0) { addMinutes(m, false); o.cred = (o.cred || 0) + m; } }
/* quando o app vai para o fundo ou é fechado, guarda os minutos já estudados e salva na hora (sem esperar) */
function flushStudy() {
  if (!user || !st) return;
  if (S && !S.end) creditNow(S);
  ['vr', 'fa', 'es', 'practice'].forEach(k => { const R = sub && sub[k]; if (R && R.k > 0 && R.k < R.q.length) creditNow(R); });
  st.updated = Date.now();
  try { localStorage.setItem(skey(), JSON.stringify(st)); } catch (e) {}
  clearTimeout(saveT); Auth.saveState(user.uid, st, user);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushStudy(); });
window.addEventListener('pagehide', flushStudy);
/* frases das lições de uma trilha, com quem fala (para a voz certa) */
function linePool(tk) {
  const out = [];
  C.lessons.filter(l => trackOf(l) === tk).forEach(l => l.lines.forEach((ln, i) => {
    const n = ln.en.split(/\s+/).length;
    if (n >= 3 && n <= 18) out.push({ id: l.id + '-' + i, en: ln.en, pt: ln.pt, s: ln.s, sex: (l.voices || {})[ln.s], lid: l.id });
  }));
  return out;
}
/* opções parecidas: frases de tamanho perto do da certa */
function nearOpts(it, pool, field) {
  const n = it.en.split(/\s+/).length, seen = { [it[field].toLowerCase()]: 1 };
  const cand = shuffle(pool.filter(x => x.lid !== it.lid)).sort((a, b) => Math.abs(a.en.split(/\s+/).length - n) - Math.abs(b.en.split(/\s+/).length - n)).slice(0, 12);
  const out = [];
  shuffle(cand).forEach(x => { const k = x[field].toLowerCase(); if (out.length < 3 && !seen[k]) { seen[k] = 1; out.push(x); } });
  return shuffle([it].concat(out)).map(x => ({ t: x[field], ok: x === it }));
}
const sayLine = (it, slow) => speak(it.en, { slow, sex: it.sex, who: it.s });

/* ---------- hub ---------- */
function renderPraticar() {
  const ws = Object.values(st.words || {}), wm = ws.filter(w => w.m).length, wt = wordGroups().reduce((a, g) => a + g.words.length, 0);
  const es = sumDaysKey('es'), fa = sumDaysKey('fa'), pr = sumDaysKey('pr');
  const seen = C.rules.filter(r => st.grammar[r.id] && st.grammar[r.id].seen).length;
  const esT = (es.r || 0) + (es.w || 0), faT = (fa.n || 0) + (fa.q || 0);
  const card = (href, icon, name, desc, info) => '<a class="pcard" href="#' + href + '"><span class="pi">' + icon + '</span><span class="pt2"><b>' + name + '</b><span>' + desc + '</span><span class="small muted">' + info + '</span></span>' + ICON.next.replace('<svg', '<svg width="22" height="22"') + '</a>';
  const h = '<div class="top"><h1 style="margin:0">Praticar</h1></div><p class="muted">Treine uma habilidade de cada vez, quando quiser. Tudo conta para a meta do dia.</p>' +
    card('vocabulario', ICON.abc, 'Vocabulário', 'Palavras do trabalho, com áudio e exemplos', wt + ' palavras · ' + wm + ' dominadas') +
    card('fala', ICON.mic, 'Fala', 'Repita frases, diga em inglês e responda perguntas', faT ? faT + (faT === 1 ? ' frase falada' : ' frases faladas') + (pr.n ? ' · nota média ' + Math.round(pr.s / pr.n) : '') : 'Nota de pronúncia de 0 a 100') +
    card('escuta', ICON.ear, 'Escuta', 'Ouça frases e conversas e mostre o que entendeu', esT ? (es.r || 0) + ' acertos em ' + esT : 'Áudio com velocidade normal ou mais devagar') +
    card('gramatica', ICON.book, 'Gramática', 'Todas as regras, do básico à conversação', seen + ' de ' + C.rules.length + ' regras vistas');
  shell(h);
}

/* ---------- Vocabulário ---------- */
let WG = null;
const reWord = en => new RegExp('\\b' + en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
function wordGroups() {
  if (WG) return WG;
  const out = (C.wordBank || []).map(g => Object.assign({ kind: 'tema' }, g));
  prTracks().forEach(t => {
    const seen = {}, words = [];
    C.lessons.filter(l => trackOf(l) === t.id).forEach(l => (l.vocab || []).forEach((v, i) => {
      const en = v[0], k = en.toLowerCase(); if (seen[k]) return; seen[k] = 1;
      const ln = l.lines.find(x => reWord(en).test(x.en));
      words.push({ id: 'l-' + l.id + '-' + i, en, pt: v[1], ex: ln ? ln.en : '', expt: ln ? ln.pt : '' });
    }));
    if (words.length) out.push({ id: 'lic-' + t.id, kind: 'licao', name: 'Lições: ' + t.name, desc: 'As palavras das lições desta trilha', lv: t.id, words });
  });
  return (WG = out);
}
const groupById = id => wordGroups().find(g => g.id === id);
const wordById = id => { for (const g of wordGroups()) { const w = g.words.find(x => x.id === id); if (w) return w; } return null; };
const WS = { nova: ['Nova', ''], aprendendo: ['Aprendendo', 'amber'], dominada: ['Dominada', 'green'] };
const wordStatus = id => { const w = st.words[id]; return !w ? 'nova' : w.m ? 'dominada' : 'aprendendo'; };
const wordSteps = id => { const w = st.words[id]; return w ? (w.m ? WORD_MASTER : Math.min(WORD_MASTER, w.box || 0)) : 0; };
const stepDots = n => '<span class="dots" aria-label="' + n + ' de ' + WORD_MASTER + ' acertos seguidos">' + Array.from({ length: WORD_MASTER }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</span>';
/* as palavras que já tinham 3 acertos seguidos pela regra antiga passam a contar como dominadas */
function fixWords() { Object.values((st && st.words) || {}).forEach(w => { if (!w.m && (w.box || 0) >= WORD_MASTER) { w.m = true; w.due = '9999-12-31'; } }); }
/* Uma palavra fica dominada com 3 acertos seguidos (box conta os acertos desde o último erro).
   Um erro zera a sequência. A palavra que ainda não está dominada volta em 1, 3 e 7 dias. */
const WORD_MASTER = 3;
function gradeWord(id, ok) {
  const w = st.words[id] || (st.words[id] = { r: 0, w: 0, box: 0, due: today() });
  if (ok) { w.r++; w.box = Math.min(WORD_MASTER, (w.box || 0) + 1); if (w.box >= WORD_MASTER) { w.m = true; w.due = '9999-12-31'; } else w.due = addDays(today(), INTERVALS[w.box - 1]); }
  else { w.w++; w.box = 0; w.m = false; w.due = addDays(today(), 1); }
  dayCount('pv', ok ? 'r' : 'w');
}
function wordRound(g) {
  const t = today(), w = id => st.words[id], open = g.words.filter(x => !(w(x.id) && w(x.id).m));
  /* primeiro as que vencem hoje, depois as que já estão a caminho (para chegar a dominadas), depois as novas */
  const due = shuffle(open.filter(x => w(x.id) && w(x.id).due <= t)), going = shuffle(open.filter(x => w(x.id) && w(x.id).due > t && w(x.id).box > 0)),
    fresh = open.filter(x => !w(x.id)), later = shuffle(open.filter(x => w(x.id) && w(x.id).due > t && !(w(x.id).box > 0)));
  let pick = due.concat(going, fresh, later).slice(0, 10);
  if (pick.length < 5) pick = pick.concat(shuffle(g.words.filter(x => !pick.includes(x)))).slice(0, Math.min(10, g.words.length));
  const all = wordGroups().flatMap(x => x.words);
  return shuffle(pick).map((x, k) => {
    let type = ['mean', 'say', 'ear', 'gap'][k % 4];
    if (type === 'gap' && !(x.ex && reWord(x.en).test(x.ex))) type = 'mean';
    const field = type === 'mean' ? 'pt' : 'en', seen = { [x[field].toLowerCase()]: 1 }, others = [];
    shuffle(g.words).concat(shuffle(all)).forEach(o => { const kk = o[field].toLowerCase(); if (others.length < 3 && o !== x && !seen[kk]) { seen[kk] = 1; others.push(o); } });
    return { w: x, type, opts: shuffle([x].concat(others)).map(o => ({ t: o[field], ok: o === x })) };
  });
}
function renderVocab() {
  if (sub && sub.vr) return renderWordRound(sub.vr);
  if (sub && sub.vg) return renderWordGroup(groupById(sub.vg));
  const ws = Object.values(st.words || {}), wt = wordGroups().reduce((a, g) => a + g.words.length, 0);
  const gRow = g => {
    const m = g.words.filter(w => wordStatus(w.id) === 'dominada').length, a = g.words.filter(w => wordStatus(w.id) === 'aprendendo').length;
    return '<button class="rule" data-a="vg-open" data-id="' + g.id + '"><span class="rt"><span>' + esc(g.name) + '</span><span class="rm"><span>' + esc(g.desc) + '</span></span><span class="rm"><span class="badge ' + (m === g.words.length ? 'green' : m || a ? 'blue' : '') + '">' + m + ' de ' + g.words.length + ' dominadas</span>' + (a ? '<span>' + a + ' a caminho</span>' : '') + '</span><span class="bar" style="margin-top:2px"><i style="width:' + Math.round(100 * g.words.reduce((t, w) => t + wordSteps(w.id), 0) / (g.words.length * WORD_MASTER)) + '%"></i></span></span>' + ICON.next.replace('<svg', '<svg width="22" height="22"') + '</button>';
  };
  const due = ws.filter(w => !w.m && w.due <= today()).length;
  let h = '<div class="top">' + backTo('praticar', 'Praticar') + '</div><h1>Vocabulário</h1><p class="muted">Palavras e expressões do trabalho. Cada rodada tem 10 palavras, com áudio e um exemplo. As que você erra voltam no dia seguinte.</p>' +
    '<div class="cols"><div class="fig"><b>' + wt + '</b><span>palavras</span></div><div class="fig"><b>' + ws.filter(w => !w.m).length + '</b><span>aprendendo</span></div><div class="fig"><b>' + ws.filter(w => w.m).length + '</b><span>dominadas</span></div></div>' +
    (due ? '<button class="btn full mt" data-a="vr-due">Revisar ' + due + (due === 1 ? ' palavra de hoje' : ' palavras de hoje') + '</button>' : '');
  h += '<div class="sec">Temas de trabalho</div><div class="stack">' + wordGroups().filter(g => g.kind === 'tema').map(gRow).join('') + '</div>';
  h += '<div class="sec">Palavras das lições</div><div class="stack">' + wordGroups().filter(g => g.kind === 'licao').map(gRow).join('') + '</div>';
  shell(h);
}
function renderWordGroup(g) {
  if (!g) { sub = null; return renderVocab(); }
  const q = (sub.q || '').trim().toLowerCase(), list = g.words.filter(w => !q || w.en.toLowerCase().includes(q) || w.pt.toLowerCase().includes(q));
  let h = '<div class="top"><button class="btn ghost" data-a="vg-back" style="padding:0 14px">' + ICON.back + 'Vocabulário</button></div><h1>' + esc(g.name) + '</h1><p class="muted">' + esc(g.desc) + '</p>' +
    '<button class="btn full" data-a="vr-start" data-id="' + g.id + '">Praticar 10 palavras</button>' +
    '<label class="search mt">' + ICON.search + '<input type="search" placeholder="Buscar uma palavra" value="' + esc(sub.q || '') + '" data-in="q" aria-label="Buscar uma palavra"></label><div class="list mt">';
  h += list.map(w => { const s = WS[wordStatus(w.id)]; return '<div class="item"><div><div class="en">' + esc(w.en) + '</div><div class="pt">' + esc(w.pt) + '</div>' + (w.ex ? '<div class="small muted mt">' + esc(w.ex) + '</div>' : '') + '<div class="row" style="margin-top:8px"><span class="badge ' + s[1] + '">' + s[0] + '</span>' + (wordStatus(w.id) === 'aprendendo' ? stepDots(wordSteps(w.id)) + '<span class="small muted">' + wordSteps(w.id) + ' de ' + WORD_MASTER + ' acertos seguidos</span>' : '') + '</div></div><div class="acts" style="flex-direction:column"><button class="ib" data-a="say" data-t="' + esc(w.en) + '" aria-label="Ouvir a palavra">' + ICON.play + '</button>' + (w.ex ? '<button class="ib" data-a="say" data-t="' + esc(w.ex) + '" aria-label="Ouvir o exemplo" title="Ouvir o exemplo">' + ICON.ear + '</button>' : '') + '</div></div>'; }).join('') || '<p class="muted">Nenhuma palavra encontrada.</p>';
  shell(h + '</div>');
}
function startWords(q, title, gid) {
  sub = Object.assign(sub || {}, { vr: { q, k: 0, right: 0, pick: null, title, gid, start: Date.now(), res: [] } });
  route(); scrollTop();
  if (q[0] && q[0].type === 'ear') speak(q[0].w.en);
}
function renderWordRound(R) {
  let h = '<div class="top"><button class="btn ghost" data-a="vr-exit" style="padding:0 14px">' + ICON.back + 'Sair</button><span class="muted small">' + Math.min(R.k + 1, R.q.length) + ' de ' + R.q.length + '</span></div><p class="muted small">' + esc(R.title) + '</p>';
  if (R.k >= R.q.length) {
    h += '<h1>Rodada concluída</h1><p style="font-size:20px">Você acertou <b>' + R.right + ' de ' + R.q.length + '</b>.</p>' + '<p class="muted">Cada palavra fica dominada com ' + WORD_MASTER + ' acertos seguidos. ' + (R.right < R.q.length ? 'As que você errou começam de novo e voltam amanhã.' : '') + '</p>' + (R.q.filter(q => wordStatus(q.w.id) === 'dominada').length ? '<div class="res ok" role="status">' + R.q.filter(q => wordStatus(q.w.id) === 'dominada').length + ' palavras desta rodada já estão dominadas.</div>' : '') +
      '<div class="list mt">' + R.q.map((q, i) => '<div class="item"><div><div class="en">' + esc(q.w.en) + '</div><div class="pt">' + esc(q.w.pt) + '</div></div><div class="acts">' + (wordStatus(q.w.id) === 'dominada' ? '<span class="badge green">Dominada</span>' : stepDots(wordSteps(q.w.id))) + '<span class="badge ' + (R.res[i] ? 'green' : 'red') + '">' + (R.res[i] ? 'Certo' : 'Errou') + '</span><button class="ib" data-a="say" data-t="' + esc(q.w.en) + '" aria-label="Ouvir">' + ICON.play + '</button></div></div>').join('') + '</div>' +
      (R.gid ? '<button class="btn full mt" data-a="vr-start" data-id="' + R.gid + '">Mais 10 palavras</button>' : '') + '<button class="btn ghost full mt" data-a="vr-exit">Voltar para Vocabulário</button>';
    return shell(h);
  }
  const q = R.q[R.k], w = q.w, ans = R.pick != null;
  if (q.type === 'mean') h += '<h2>O que significa?</h2><div class="row"><p class="big grow" style="margin:6px 0">' + esc(w.en) + '</p><button class="ib" data-a="say" data-t="' + esc(w.en) + '" aria-label="Ouvir">' + ICON.play + '</button></div>';
  else if (q.type === 'say') h += '<h2>Como se diz em inglês?</h2><p class="big">' + esc(w.pt) + '</p>';
  else if (q.type === 'ear') h += '<h2>Ouça e escolha a palavra</h2><div class="center"><button class="mic" data-a="say" data-t="' + esc(w.en) + '" aria-label="Ouvir de novo">' + ICON.play + '</button><p class="muted">Toque para ouvir de novo</p></div>';
  else h += '<h2>Complete a frase</h2><p class="big">' + esc(w.ex).replace(reWord(esc(w.en)), '<mark>' + (ans ? esc(w.en) : '&nbsp;?&nbsp;') + '</mark>') + '</p><p class="muted">' + esc(w.expt) + '</p>';
  h += '<div class="opts mt">' + q.opts.map((o, i) => '<button class="opt ' + (ans ? (o.ok ? 'ok' : i === R.pick ? 'bad' : '') : '') + '" data-a="vr-pick" data-k="' + i + '" ' + (ans ? 'disabled' : '') + '>' + esc(o.t) + '</button>').join('') + '</div>';
  if (ans) {
    const ok = q.opts[R.pick].ok;
    h += '<div class="res ' + (ok ? 'ok' : 'bad') + '" role="status">' + (ok ? 'Certo!' : 'Ainda não. A certa está marcada em verde.') + '</div>' +
      '<div class="card mt"><div class="row"><div class="grow"><div class="en">' + esc(w.en) + '</div><div class="pt">' + esc(w.pt) + '</div></div><button class="ib" data-a="say" data-t="' + esc(w.en) + '" aria-label="Ouvir">' + ICON.play + '</button></div>' +
      (w.ex ? '<div class="row mt"><div class="grow"><div class="small">' + esc(w.ex) + '</div><div class="small muted">' + esc(w.expt) + '</div></div><button class="ib" data-a="say" data-t="' + esc(w.ex) + '" aria-label="Ouvir o exemplo">' + ICON.ear + '</button></div>' : '') + '</div>' +
      '<button class="btn full mt" data-a="vr-next">Continuar</button>';
  }
  shell(h);
}

/* ---------- Fala ---------- */
function renderFala() {
  if (sub && sub.fa) return renderFalaRound(sub.fa);
  const tk = prTrack(), fa = sumDaysKey('fa'), pr = sumDaysKey('pr');
  const mode = (m, t, d) => '<button class="pcard" data-a="fa-start" data-m="' + m + '"><span class="pt2"><b>' + t + '</b><span>' + d + '</span></span>' + ICON.next.replace('<svg', '<svg width="22" height="22"') + '</button>';
  let h = '<div class="top">' + backTo('praticar', 'Praticar') + '</div><h1>Fala</h1><p class="muted">Fale em voz alta. O app escuta e dá a nota de pronúncia. A sua voz não fica guardada.</p>' +
    (!SR ? '<div class="notice"><div>Este navegador não dá nota de pronúncia. No Chrome ou no Edge você recebe a nota; aqui você pode falar e comparar com o áudio.</div></div>' : '') +
    '<h3 class="mt2">Nível das frases</h3>' + trackChips(tk) +
    mode('rep', 'Ouvir e repetir', 'Ouça uma frase do trabalho e repita. Nota de 0 a 100.') +
    mode('diga', 'Diga em inglês', 'Veja a frase em português e diga em inglês.') +
    mode('perg', 'Responder perguntas', 'Responda do seu jeito a perguntas comuns no trabalho.');
  if (fa.n || fa.q) h += '<p class="small muted mt">' + ((fa.n || 0) + (fa.q || 0)) + ' frases faladas até hoje' + (pr.n ? ' · nota média de pronúncia ' + Math.round(pr.s / pr.n) : '') + '.</p>';
  shell(h);
}
function falaItems(m, tk) {
  if (m === 'perg') {
    const order = ['base', 'inter', 'avanc', 'flu'], i = order.indexOf(tk);
    let qs = shuffle(C.speakQs.filter(q => q.lv === tk));
    if (qs.length < 5) qs = qs.concat(shuffle(C.speakQs.filter(q => order.indexOf(q.lv) < i && order.indexOf(q.lv) >= 0)));
    return qs.slice(0, 5);
  }
  return shuffle(linePool(tk)).slice(0, 8);
}
function renderFalaRound(F) {
  let h = '<div class="top"><button class="btn ghost" data-a="fa-exit" style="padding:0 14px">' + ICON.back + 'Sair</button><span class="muted small">' + Math.min(F.k + 1, F.q.length) + ' de ' + F.q.length + '</span></div>';
  if (F.k >= F.q.length) {
    const avg = F.scores.length ? Math.round(F.scores.reduce((a, b) => a + b, 0) / F.scores.length) : null;
    h += '<h1>Rodada concluída</h1>' + (F.m === 'perg' ? '<p style="font-size:20px">Você respondeu <b>' + F.done + ' de ' + F.q.length + '</b> perguntas.</p>' :
      avg != null ? '<div class="score"><b>' + avg + '</b><span>/ 100</span></div><p class="center muted">Nota média de pronúncia em ' + F.scores.length + (F.scores.length === 1 ? ' frase' : ' frases') + '.</p>' : '<p class="muted">Desta vez não houve nota. Você pode praticar ouvindo e comparando com o áudio.</p>') +
      (F.added ? '<p class="muted">As frases com nota abaixo de 60 foram para a sua revisão em Frases.</p>' : '') +
      '<button class="btn full mt" data-a="fa-start" data-m="' + F.m + '">Mais uma rodada</button><button class="btn ghost full mt" data-a="fa-exit">Voltar para Fala</button>';
    return shell(h);
  }
  const it = F.q[F.k], done = F.P && F.P.phase === 'done';
  const enCard = '<div class="card soft mt"><div class="small muted">Em inglês</div><div class="row"><div class="en grow" style="font-size:20px">' + esc(it.en) + '</div><button class="ib" data-a="fa-play" aria-label="Ouvir">' + ICON.play + '</button></div><div class="pt">' + esc(it.pt) + '</div></div>';
  if (F.m === 'rep') {
    h += '<h2>Ouça e repita</h2>' + enCard.replace(' soft mt', ' mt') + '<div class="row mt"><button class="btn ghost" data-a="fa-play" data-slow="1">' + ICON.slow + 'Mais devagar</button></div>' + pronBlock(it.en, F.P, 'fala');
  } else if (F.m === 'diga') {
    h += '<h2>Diga em inglês</h2><p class="big">' + esc(it.pt) + '</p>' + (done || F.show ? enCard : '<button class="link" data-a="fa-show" style="padding:0">Ver a frase em inglês</button>') + pronBlock(it.en, F.P, 'fala');
  } else {
    h += '<h2>Responda em inglês</h2><div class="card mt"><div class="row"><div class="en grow" style="font-size:20px">' + esc(it.q) + '</div><button class="ib" data-a="fa-play" aria-label="Ouvir a pergunta">' + ICON.play + '</button></div><div class="pt">' + esc(it.pt) + '</div></div>';
    if (F.ans == null) {
      if (SR && !F.noSR) h += F.listening ? '<div class="center mt"><button class="mic rec" data-a="pron-stop" aria-label="Parar">' + ICON.stop + '</button><p class="muted">Ouvindo… responda e toque para parar.</p></div>'
        : '<div class="center mt"><button class="mic" data-a="fa-mic" aria-label="Responder falando">' + ICON.mic + '</button><p class="muted">Toque e responda em inglês</p></div>' + (F.err ? '<p class="center small muted">' + esc(F.err) + '</p>' : '');
      else h += '<p class="muted mt">Fale a sua resposta em voz alta e escreva aqui para conferir.</p><label class="sr" for="fwrite">Sua resposta em inglês</label><textarea class="in" id="fwrite" data-in="fwrite" placeholder="Escreva aqui em inglês" autocapitalize="sentences">' + esc(F.typed || '') + '</textarea><button class="btn full mt" data-a="fa-written">Conferir</button>';
    } else {
      const n = norm(F.ans).length;
      h += '<div class="card soft mt"><div class="small muted">Você disse</div><div class="en">' + esc(F.ans || '(não deu para ouvir)') + '</div></div>' +
        '<div class="res ' + (n >= 4 ? 'ok' : 'bad') + '" role="status">' + (n >= 4 ? 'Boa! Você respondeu com ' + n + ' palavras.' : 'Tente responder com uma frase completa.') + '</div>' +
        '<div class="card mt"><div class="small muted">Um exemplo de resposta</div><div class="row"><div class="en grow">' + esc(it.model) + '</div><button class="ib" data-a="say" data-t="' + esc(it.model) + '" aria-label="Ouvir o exemplo">' + ICON.play + '</button></div></div>' +
        '<div class="row mt"><button class="btn ghost" data-a="fa-again">' + ICON.redo + 'Responder de novo</button></div>';
    }
  }
  const answered = F.m === 'perg' ? F.ans != null : done;
  h += '<button class="btn full mt' + (answered ? '' : ' ghost') + '" data-a="fa-next">' + (answered ? 'Continuar' : 'Pular') + '</button>';
  shell(h);
}
function falaPlay(F, slow) { const it = F.q[F.k]; if (!it) return; if (F.m === 'perg') speak(it.q, { slow }); else sayLine(it, slow); }

/* ---------- Escuta ---------- */
function renderEscuta() {
  if (sub && sub.es) return renderEscutaRound(sub.es);
  const tk = prTrack(), es = sumDaysKey('es'), tot = (es.r || 0) + (es.w || 0);
  const mode = (m, t, d) => '<button class="pcard" data-a="es-start" data-m="' + m + '"><span class="pt2"><b>' + t + '</b><span>' + d + '</span></span>' + ICON.next.replace('<svg', '<svg width="22" height="22"') + '</button>';
  let h = '<div class="top">' + backTo('praticar', 'Praticar') + '</div><h1>Escuta</h1><p class="muted">Treine o ouvido com frases e conversas de trabalho. Você pode ouvir de novo ou mais devagar quantas vezes quiser.</p>' +
    '<h3 class="mt2">Nível do áudio</h3>' + trackChips(tk) +
    mode('ouvi', 'O que você ouviu?', 'Ouça uma frase e escolha a que foi falada.') +
    mode('sent', 'Qual é o sentido?', 'Ouça e escolha a tradução certa.') +
    mode('dita', 'Ditado', 'Ouça e escreva o que entendeu.') +
    mode('dial', 'Conversa sem texto', 'Ouça uma conversa inteira e responda o que ouviu.');
  if (tot) h += '<p class="small muted mt">' + (es.r || 0) + ' acertos em ' + tot + ' exercícios de escuta até hoje.</p>';
  shell(h);
}
function escutaItems(m, tk) {
  const pool = linePool(tk);
  if (m === 'dial') {
    const ls = C.lessons.filter(l => trackOf(l) === tk && l.lines.length >= 4), l = ls[Math.floor(Math.random() * ls.length)];
    const own = l.lines.map((ln, i) => ({ id: l.id + '-' + i, en: ln.en, pt: ln.pt, s: ln.s, sex: (l.voices || {})[ln.s], lid: l.id })).filter(x => x.en.split(/\s+/).length >= 3);
    const qs = shuffle(own).slice(0, 3).map(it => ({ it, opts: nearOpts(it, pool, 'en') }));
    return { lesson: l, q: qs };
  }
  return { q: shuffle(pool).slice(0, 8).map(it => ({ it, opts: m === 'dita' ? null : nearOpts(it, pool, m === 'sent' ? 'pt' : 'en') })) };
}
async function playConversation(E, slow) {
  const tok = ++TTS.token, l = E.lesson; E.playing = true; E.heard = true; route();
  for (let i = 0; i < l.lines.length; i++) {
    if (tok !== TTS.token || !sub || sub.es !== E) return;
    await speak(l.lines[i].en, { slow, who: l.lines[i].s, sex: (l.voices || {})[l.lines[i].s] });
    if (tok !== TTS.token) return;
    await new Promise(r => setTimeout(r, 350));
  }
  E.playing = false; if (sub && sub.es === E) route();
}
function renderEscutaRound(E) {
  let h = '<div class="top"><button class="btn ghost" data-a="es-exit" style="padding:0 14px">' + ICON.back + 'Sair</button><span class="muted small">' + Math.min(E.k + 1, E.q.length) + ' de ' + E.q.length + '</span></div>';
  if (E.k >= E.q.length) {
    h += '<h1>Rodada concluída</h1><p style="font-size:20px">Você acertou <b>' + E.right + ' de ' + E.q.length + '</b>.</p>' +
      (E.added ? '<p class="muted">As frases que você errou foram para a sua revisão em Frases.</p>' : '');
    if (E.m === 'dial') h += '<h3 class="mt">A conversa</h3><div class="list">' + E.lesson.lines.map(ln => '<div class="item"><div><div class="small muted">' + esc(ln.s) + '</div><div class="en">' + esc(ln.en) + '</div><div class="pt">' + esc(ln.pt) + '</div></div><button class="ib" data-a="say" data-t="' + esc(ln.en) + '" aria-label="Ouvir">' + ICON.play + '</button></div>').join('') + '</div>';
    else h += '<div class="list mt">' + E.q.map((q, i) => '<div class="item"><div><div class="en">' + esc(q.it.en) + '</div><div class="pt">' + esc(q.it.pt) + '</div></div><div class="acts"><span class="badge ' + (E.res[i] ? 'green' : 'red') + '">' + (E.res[i] ? 'Certo' : 'Errou') + '</span><button class="ib" data-a="es-say" data-i="' + i + '" aria-label="Ouvir">' + ICON.play + '</button></div></div>').join('') + '</div>';
    h += '<button class="btn full mt" data-a="es-start" data-m="' + E.m + '">Mais uma rodada</button><button class="btn ghost full mt" data-a="es-exit">Voltar para Escuta</button>';
    return shell(h);
  }
  const Q = E.q[E.k], it = Q.it, ans = E.pick != null || E.res[E.k] != null;
  const ctl = (lbl) => '<div class="center"><button class="mic" data-a="es-play" aria-label="' + lbl + '">' + ICON.play + '</button><p class="muted">' + lbl + '</p></div><div class="row" style="justify-content:center"><button class="btn ghost" data-a="es-play" data-slow="1">' + ICON.slow + 'Mais devagar</button></div>';
  if (E.m === 'dial') {
    h += '<h2>' + (E.k === 0 ? 'Ouça a conversa' : 'Mais uma pergunta') + '</h2><p class="muted">' + esc(E.lesson.title) + '</p>' +
      (E.playing ? '<div class="center"><button class="mic rec" data-a="es-stop" aria-label="Parar">' + ICON.stop + '</button><p class="muted">Tocando a conversa…</p></div>' : ctl(E.heard ? 'Ouvir a conversa de novo' : 'Ouvir a conversa'));
    if (E.heard) h += '<h3 class="mt">Qual destas frases você ouviu na conversa?</h3>';
  } else {
    h += '<h2>' + { ouvi: 'Qual frase você ouviu?', sent: 'O que a frase quer dizer?', dita: 'Escreva o que você ouviu' }[E.m] + '</h2>' + ctl('Ouvir de novo');
  }
  if (E.m === 'dita') {
    if (!E.rs) h += '<label class="sr" for="dita">O que você ouviu</label><textarea class="in mt" id="dita" data-in="dita" placeholder="Escreva aqui em inglês" autocapitalize="sentences">' + esc(E.typed || '') + '</textarea><button class="btn full mt" data-a="es-check">Conferir</button>';
    else h += '<div class="res ' + LEVEL_CLS[E.rs.level] + '" role="status">' + { acertei: 'Certo!', quase: 'Quase. As palavras em vermelho ficaram diferentes.', errei: 'Ainda não. Compare com a frase certa.' }[E.rs.level] + '</div><p class="mk mt">' + markHtml(E.rs.marks) + '</p><p class="center muted">' + esc(it.pt) + '</p><button class="btn full mt" data-a="es-next">Continuar</button>';
  } else if (E.m !== 'dial' || E.heard) {
    h += '<div class="opts mt">' + Q.opts.map((o, i) => '<button class="opt ' + (ans ? (o.ok ? 'ok' : i === E.pick ? 'bad' : '') : '') + '" data-a="es-pick" data-k="' + i + '" ' + (ans ? 'disabled' : '') + '>' + esc(o.t) + '</button>').join('') + '</div>';
    if (ans) h += '<div class="res ' + (E.res[E.k] ? 'ok' : 'bad') + '" role="status">' + (E.res[E.k] ? 'Certo!' : 'Ainda não. A certa está marcada em verde.') + '</div>' +
      (E.m !== 'dial' ? '<div class="card mt"><div class="row"><div class="grow"><div class="en">' + esc(it.en) + '</div><div class="pt">' + esc(it.pt) + '</div></div><button class="ib" data-a="es-play" aria-label="Ouvir">' + ICON.play + '</button></div></div>' : '') +
      '<button class="btn full mt" data-a="es-next">Continuar</button>';
  }
  shell(h);
}
function escutaPlay(E, slow) { if (E.m === 'dial') return playConversation(E, slow); const Q = E.q[E.k]; if (Q) sayLine(Q.it, slow); }
function escutaResult(E, ok) {
  const it = E.q[E.k].it; E.res[E.k] = ok; if (ok) E.right++;
  dayCount('es', ok ? 'r' : 'w');
  if (!ok && E.m !== 'dial' && addPhrase('es-' + it.id, it.en, it.pt, 'escuta')) E.added = true;
  save();
}

/* ações das seções de prática */
const PRA = {
  'pr-tk': d => { sub = Object.assign(sub || {}, { tk: d.id }); route(); },
  'vg-open': d => { sub = { vg: d.id, tk: sub && sub.tk }; route(); scrollTop(); },
  'vg-back': () => { sub = sub && sub.tk ? { tk: sub.tk } : null; route(); scrollTop(); },
  'vr-start': d => { const g = groupById(d.id); if (g) startWords(wordRound(g), g.name, g.id); },
  'vr-due': () => {
    const t = today(), words = shuffle(Object.keys(st.words).filter(k => !st.words[k].m && st.words[k].due <= t).map(wordById).filter(Boolean)).slice(0, 10);
    if (words.length) startWords(wordRound({ words }), 'Revisão de palavras', null);
  },
  'vr-pick': d => {
    const R = sub.vr; if (!R || R.pick != null) return;
    R.pick = +d.k; const q = R.q[R.k], ok = q.opts[R.pick].ok; R.res[R.k] = ok; if (ok) R.right++;
    gradeWord(q.w.id, ok); save(); route(); speak(q.w.en);
  },
  'vr-next': () => {
    const R = sub.vr; R.k++; R.pick = null;
    if (R.k >= R.q.length) { roundMinutes(R); save(); }
    route(); scrollTop();
    const q = R.q[R.k]; if (q && q.type === 'ear') speak(q.w.en);
  },
  'vr-exit': () => { stopSpeak(); const g = sub && sub.vr && sub.vr.gid; if (sub && sub.vr && sub.vr.k > 0 && sub.vr.k < sub.vr.q.length) { roundMinutes(sub.vr); save(); } sub = g ? { vg: g } : null; route(); scrollTop(); },
  'fa-start': d => {
    stopSpeak(); recClear();
    const F = { m: d.m, q: falaItems(d.m, prTrack()), k: 0, scores: [], done: 0, P: null, ans: null, start: Date.now() };
    sub = Object.assign(sub || {}, { fa: F }); route(); scrollTop();
    if (d.m !== 'diga') falaPlay(F);
  },
  'fa-play': d => { if (sub && sub.fa) falaPlay(sub.fa, d.slow === '1'); },
  'fa-show': () => { sub.fa.show = true; route(); },
  'fa-mic': async () => {
    const F = sub.fa; stopSpeak(); F.listening = true; F.err = ''; route();
    try { const r = await listen(); F.listening = false; if (sub.fa !== F) return; if (r.length) F.ans = r[0]; else F.err = srWhy('no-speech'); }
    catch (e) { F.listening = false; if (sub.fa !== F) return; if (e.message === 'nosr') F.noSR = true; else F.err = srWhy(e.message || 'erro'); }
    route();
  },
  'fa-written': () => { const F = sub.fa, t = $('#fwrite'); F.ans = (t ? t.value : F.typed || '').trim(); route(); },
  'fa-again': () => { sub.fa.ans = null; sub.fa.typed = ''; route(); },
  'fa-next': () => {
    const F = sub.fa, it = F.q[F.k];
    if (F.m === 'perg') { if (F.ans) { F.done++; dayCount('fa', 'q'); } }
    else if (F.P && F.P.phase === 'done') {
      if (F.P.mode === 'score') { F.scores.push(F.P.score); dayCount('pr', 's', F.P.score); dayCount('pr', 'n'); if (F.P.score < 60 && addPhrase('fa-' + it.id, it.en, it.pt, 'fala')) F.added = true; }
      else dayCount('pa', 'sem');
      dayCount('fa', 'n');
    }
    recClear(); stopSpeak(); F.P = null; F.ans = null; F.typed = ''; F.show = false; F.err = ''; F.k++;
    if (F.k >= F.q.length) roundMinutes(F);
    save(); route(); scrollTop();
    if (F.k < F.q.length && F.m !== 'diga') falaPlay(F);
  },
  'fa-exit': () => { stopSpeak(); recClear(); pronStop(); const F = sub && sub.fa; if (F && F.k > 0 && F.k < F.q.length) { roundMinutes(F); save(); } sub = sub && sub.tk ? { tk: sub.tk } : null; route(); scrollTop(); },
  'es-start': d => {
    stopSpeak();
    const x = escutaItems(d.m, prTrack()), E = { m: d.m, q: x.q, lesson: x.lesson, k: 0, right: 0, pick: null, res: [], start: Date.now() };
    sub = Object.assign(sub || {}, { es: E }); route(); scrollTop();
    if (d.m !== 'dial') escutaPlay(E);
  },
  'es-play': d => { if (sub && sub.es) escutaPlay(sub.es, d.slow === '1'); },
  'es-stop': () => { stopSpeak(); if (sub && sub.es) { sub.es.playing = false; route(); } },
  'es-say': d => { const q = sub.es.q[+d.i]; if (q) sayLine(q.it); },
  'es-pick': d => { const E = sub.es; if (E.res[E.k] != null) return; stopSpeak(); E.playing = false; E.pick = +d.k; escutaResult(E, E.q[E.k].opts[E.pick].ok); route(); },
  'es-check': () => {
    const E = sub.es, t = $('#dita'), typed = (t ? t.value : E.typed || '').trim(); E.typed = typed;
    E.rs = judge(E.q[E.k].it.en, typed); escutaResult(E, E.rs.level !== 'errei'); route();
  },
  'es-next': () => {
    const E = sub.es; E.k++; E.pick = null; E.rs = null; E.typed = '';
    if (E.k >= E.q.length) { stopSpeak(); roundMinutes(E); save(); }
    route(); scrollTop();
    if (E.k < E.q.length && E.m !== 'dial') escutaPlay(E);
  },
  'es-exit': () => { stopSpeak(); const E = sub && sub.es; if (E && E.k > 0 && E.k < E.q.length) { roundMinutes(E); save(); } sub = sub && sub.tk ? { tk: sub.tk } : null; route(); scrollTop(); }
};

/* ---------- progresso ---------- */
function renderProgress() {
  /* a mesma visão que o tutor tem da ficha do aluno, calculada com o estado deste aparelho */
  const per = (sub && sub.per) || 7, t = today();
  const good = C.rules.filter(r => ruleStatus(r.id) === 'dominada').length, ms = mastered();
  const seen = C.rules.filter(r => st.grammar[r.id] && st.grammar[r.id].seen).length;
  const av = acc && acc.avaliacao, CN = { atencao: ['Precisa de atenção', 'amber'], bom: ['Bom', 'blue'], otimo: ['Ótimo', 'green'] };
  const aval = av && CN[av.conceito] ? '<div class="card mt"><h3>Avaliação do tutor</h3><div class="row"><span class="badge ' + CN[av.conceito][1] + '">' + CN[av.conceito][0] + '</span><span class="small muted">' + fmtDate(av.data) + '</span></div>' + (av.texto ? '<p class="mt" style="margin-bottom:0">' + esc(av.texto) + '</p>' : '') + '</div>' : '';
  let h = '<div class="top"><h1 style="margin:0">Progresso</h1></div><div class="seg"><button aria-pressed="' + (per === 7) + '" data-a="per" data-p="7">Semana</button><button aria-pressed="' + (per === 30) + '" data-a="per" data-p="30">Mês</button></div>' +
    Tutor.detail(st, t, per, { mine: true, after: aval,
      totals: '<div class="setrow"><span>Regras de gramática</span><b>' + seen + ' de ' + C.rules.length + ' vistas · ' + good + ' dominadas</b></div>' +
        '<div class="setrow"><span>Sequência</span><b>' + streak() + ' dias seguidos com a meta</b></div>' });
  const lv = st.profile.level;
  h += '<div class="card mt"><h3>Nível: ' + (LEVELS[lv] || 'Básico 1') + '</h3><p class="small" style="margin:0 0 6px">Trilha atual: <b>' + esc(trackById(curTrack()).name) + '</b></p>' + (lv === 'b1' ? '<p class="muted small">Você passa para Básico 2 com 40 frases dominadas e 5 regras dominadas.</p><div class="bar"><i style="width:' + Math.round(50 * Math.min(1, ms / 40) + 50 * Math.min(1, good / 5)) + '%"></i></div>' : '<p class="muted small">Continue praticando para manter o ritmo. Você pode refazer o teste de nível em Ajustes.</p>') + '</div>';
  shell(h);
}

/* ---------- ajustes ---------- */
/* o que o app sabe da voz em uso, dito com franqueza */
function speedNote() {
  const st2 = sx => { const pk = pickVoice(sx, 'A'), v = pk.v; if (!v) return null; const ok = voiceRateOk(v); return { ok, name: (n => /english|google|united|ingl|microsoft|-x-|#|\d/i.test(n) || n.length > 18 ? '' : n)((v.name || '').replace(/\s*\(.*\)\s*$/, '').trim()), same: !sx || voiceSex(v) === sx || !voiceSex(v) }; };
  const f = st2('f'), m = st2('m'), word = r => !r ? 'sem voz' : r.ok === true ? 'muda a velocidade' : r.ok === false ? 'ignora a velocidade' : 'ainda não testada';
  let t;
  if (!f && !m) t = 'Este aparelho não informou nenhuma voz em inglês.';
  else {
    t = 'Voz feminina' + (f && f.name ? ' (' + f.name + ')' : '') + ': ' + word(f) + '. Voz masculina' + (m && m.name ? ' (' + m.name + ')' : '') + ': ' + word(m) + '.';
    if ((f && f.ok === false) || (m && m.ok === false)) t += ' Onde a voz ignora a velocidade, as velocidades soam iguais e o Mais devagar usa pausas entre os trechos. Para mudar de verdade, baixe as vozes em inglês no celular: Configurações > Acessibilidade > Texto para fala > Mecanismo Google > Instalar dados de voz > Inglês (Estados Unidos). Depois toque em Testar as vozes de novo.';
    else if (f && f.ok === true && (!m || m.ok === true)) t += ' A velocidade e o Mais devagar valem também nessa voz.';
    if (calBusy) t = 'Testando as vozes do celular em silêncio…';
  }
  if (AUD.idx) t = 'As frases do app têm áudio gravado, então a velocidade muda em qualquer celular. A voz do aparelho só fala o que não tem gravação, como o texto livre do Traduzir. ' + t;
  return '<p class="small muted" style="margin-top:8px">' + esc(t) + '</p><button class="link small" data-a="tts-cal" style="padding:0">Testar as vozes de novo</button>';
}
function renderSettings() {
  const p = st.profile;
  const seg = (k, opts) => '<div class="seg">' + opts.map(o => '<button aria-pressed="' + (p[k] === o[0]) + '" data-a="pset" data-k="' + k + '" data-v="' + o[0] + '" data-num="' + (typeof o[0] === 'number') + '">' + o[1] + '</button>').join('') + '</div>';
  const ct = curTrack();
  let h = '<div class="top"><h1 style="margin:0">Ajustes</h1></div>' +
    '<div class="sec">Trilha</div><div class="card"><p class="muted small">Todas as trilhas ficam abertas. ' + (p.recTrack ? 'O teste indicou a trilha ' + esc(trackById(p.recTrack).name) + '.' : 'Escolha a que quiser praticar.') + '</p><div class="stack">' +
    C.tracks.map(t => '<button class="rule pick" data-a="set-track" data-id="' + t.id + '" aria-pressed="' + (t.id === ct) + '"><span>' + esc(t.name) + '<span class="small muted" style="display:block;font-weight:500">' + esc(t.desc) + '</span></span>' +
      (t.id === ct ? '<span class="badge blue">Atual</span>' : t.id === p.recTrack ? '<span class="badge green">Indicada</span>' : '') + '</button>').join('') + '</div>' +
    '<button class="btn ghost full mt" data-a="retest">Refazer o teste de nível</button></div>' +
    '<div class="sec">Prática</div><div class="card"><h3>Meta diária</h3>' + seg('goal', [[10, '10 min'], [20, '20 min'], [30, '30 min']]) +
    '<h3 class="mt">Horário do lembrete</h3><input class="in" type="time" value="' + esc(p.reminder) + '" data-ch="reminder" aria-label="Horário do lembrete" style="max-width:200px">' +
    '<p class="small muted" style="margin-top:8px">Nesta versão de teste, o lembrete aparece quando você abre o app depois desse horário.</p>' +
    '<h3 class="mt">Velocidade do áudio</h3>' + ((p.speed = curSpeed()), seg('speed', SPEEDS)) + '<p class="small muted" style="margin-top:8px">Vale para todo o app. Nas telas com áudio, o botão de velocidade no canto da tela muda na hora, como no YouTube.</p>' + speedNote() +
    '<h3 class="mt">Sotaque</h3>' + seg('accent', [['en-US', 'Americano'], ['en-GB', 'Britânico']]) +
    '<div class="row mt"><button class="btn ghost" data-a="tts-test">' + ICON.play + 'Testar o áudio</button><button class="btn ghost" data-a="tts-test" data-slow="1">' + ICON.slow + 'Testar mais devagar</button></div>' +
    (IOS ? '<p class="small muted mt">Não ouviu nada no iPhone? Aumente o volume pelos botões laterais enquanto o áudio toca, tire o modo silencioso (chave na lateral ou botão de Ação) e confira se não há fone Bluetooth conectado. Depois toque em Testar o áudio de novo.</p>' : '') +
    (TTS.log.length ? '<div class="card soft mt"><div class="small muted">O que o aparelho respondeu (' + TTS.voices.filter(v => /^en/i.test(v.lang)).length + ' vozes em inglês)</div><pre class="small" style="white-space:pre-wrap;margin:6px 0 0;font:inherit">' + esc(TTS.log.slice(-12).join('\n')) + '</pre></div>' : '') + '</div>' +
    micTestHtml() +
    '<div class="sec">Aparência</div><div class="card"><div class="seg">' + [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(o => '<button aria-pressed="' + (getTheme() === o[0]) + '" data-a="theme" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div><p class="small muted" style="margin:10px 0 0">Automático segue o modo claro ou escuro do celular ou computador.</p></div>' +
    '<div class="sec">Situações de trabalho</div><div class="card"><p class="muted small">A trilha começa pelas situações que você marcar.</p><div class="chips">' + C.situations.map(s => '<button class="chip" aria-pressed="' + p.situations.includes(s.id) + '" data-a="sit" data-id="' + s.id + '">' + esc(s.label) + '</button>').join('') + '</div>' +
    '<h3 class="mt">Área <span class="small muted">(opcional)</span></h3><div class="chips">' + C.areas.map(a => '<button class="chip" aria-pressed="' + (p.area === a.id) + '" data-a="area" data-id="' + a.id + '">' + esc(a.label) + '</button>').join('') + '</div></div>' +
    '<div class="sec">Acompanhamento</div><div class="card"><p class="small" style="margin:0">' + TRACK_NOTE + '</p></div>' +
    '<div class="sec">Conta</div><div class="card"><div class="setrow"><span>Nome</span><b>' + esc(user.name || '—') + '</b></div><div class="setrow"><span>E-mail</span><b style="overflow-wrap:anywhere;text-align:right">' + esc(user.email) + '</b></div>' +
    '<div class="setrow"><span>Entrada</span><b>' + (user.provider === 'google' ? 'Google' : 'E-mail e senha') + '</b></div><div class="setrow"><span>Meu plano</span><span class="badge blue">Gratuito</span></div>' +
    '<div class="setrow"><button class="link" data-a="privacy">Política de privacidade</button></div></div>' +
    (installEvt ? '<button class="btn soft full mt" data-a="install">Instalar o app no celular</button>' : '<p class="small muted mt">Para instalar no iPhone: no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p>') +
    '<div class="stack mt"><button class="btn ghost full" data-a="logout">Sair da conta</button><button class="btn danger full" data-a="delacc">Excluir minha conta</button></div>' +
    '<p class="small muted mt center">English at Work · versão ' + VERSION + (Auth.remote ? '' : ' · teste neste aparelho') + '</p>';
  shell(h);
}

/* ---------- sessão diária ---------- */
function scale(n) { return Math.max(2, Math.round(n * st.profile.goal / 20)); }
function startSession(kind) {
  stopSpeak(); recClear();
  const l = nextLesson();
  const steps = kind === 'full' ? ['ouvir', 'vocab', 'repetir', 'gramatica', 'idavolta', 'revisao'] : ['revisao'];
  S = { kind, lesson: l, steps, i: 0, start: Date.now(), pron: [], newCount: 0 };
  enterStep(); route(); scrollTop();
}
function enterStep() {
  stopSpeak(); recClear();
  const s = S.steps[S.i], l = S.lesson;
  S.stepStart = Date.now();
  if (s === 'ouvir') S.sub = { show: false, slow: false, playing: -1, pt: {}, word: null };
  if (s === 'vocab') { const n = (l.vocab || []).length, ix = Array.from({ length: n }, (_, i) => i); S.sub = { en: shuffle(ix.slice()), pt: shuffle(ix.slice()), selE: null, selP: null, ok: [], bad: null, errs: 0 }; if (!n) { S.steps.splice(S.i, 1); return enterStep(); } }
  if (s === 'repetir') S.sub = { list: l.repeat.slice(0, scale(5) > 5 ? 5 : Math.min(5, scale(5))), k: 0, P: null, best: {} };
  if (s === 'gramatica') { const r = ruleById(l.g); S.sub = { k: 0, list: [exList(r, ['order'])[0], exList(r, ['gap'])[0], exList(r, ['speak'])[0]] }; gs(r.id).seen = true; }
  if (s === 'idavolta') S.sub = { list: l.round.slice(0, Math.min(4, Math.max(2, Math.round(4 * st.profile.goal / 20)))), k: 0, ans: '', checked: false, res: {} };
  if (s === 'revisao') {
    const max = { 10: 8, 20: 15, 30: 30 }[st.profile.goal] || 15;
    const q = S.kind === 'pratica' ? S.practiceIds : shuffle(dueList()).slice(0, max);
    S.sub = { q, k: 0, flip: false, heard: null, ans: '', judged: null };
  }
  if (s === 'gramatica') X = newX(S.sub.list[0], nextGrammarEx);
}
/* vocabulário: quando há uma palavra e uma tradução escolhidas, o app confere */
function vcCheck() {
  const sb = S.sub;
  if (sb.selE != null && sb.selP != null) {
    if (sb.selE === sb.selP) { sb.ok.push(sb.selE); dayCount('vc', 'r'); }
    else { sb.bad = [sb.selE, sb.selP]; sb.errs++; dayCount('vc', 'w'); }
    sb.selE = sb.selP = null;
  }
  route();
}
function nextGrammarEx() { S.sub.k++; if (S.sub.k < S.sub.list.length) { X = newX(S.sub.list[S.sub.k], nextGrammarEx); route(); scrollTop(); } else nextStep(); }
function nextStep() { S.i++; if (S.i >= S.steps.length) finishSession(); else { enterStep(); route(); scrollTop(); } }
function finishSession() {
  stopSpeak(); recClear();
  const mins = Math.max(1, Math.round((Date.now() - S.start) / 60000));
  let newCount = 0;
  if (S.kind === 'full') {
    const l = S.lesson, idx = Array.from(new Set(l.repeat.concat(l.round))).sort((a, b) => a - b);
    idx.forEach(i => { if (addPhrase(l.id + '-' + i, l.lines[i].en, l.lines[i].pt, 'trilha')) newCount++; });
    Object.keys(S.pronBy || {}).forEach(i => { const p = st.phrases[l.id + '-' + i]; if (p) p.pron = S.pronBy[i]; });
    if (!st.done.includes(l.id)) st.done.push(l.id);
    gs(l.g).seen = true;
  }
  const pron = S.pron.length ? Math.round(S.pron.reduce((a, b) => a + b, 0) / S.pron.length) : null;
  addMinutes(Math.max(0, mins - (S.cred || 0)), S.kind === 'full');
  if (S.kind !== 'pratica') {
    st.sessions.push({ date: today(), min: mins, newP: newCount, pron, lesson: S.kind === 'full' ? S.lesson.id : null, kind: S.kind });
  }
  if (st.profile.level === 'b1' && mastered() >= 40 && C.rules.filter(r => ruleStatus(r.id) === 'dominada').length >= 5) { st.profile.level = 'b2'; S.levelUp = true; }
  save();
  S.end = { mins, newCount, pron, streak: streak() };
  route(); scrollTop();
}
function exitSession() {
  if (S && !S.end) { const m = Math.round((Date.now() - S.start) / 60000) - (S.cred || 0); if (m > 0) addMinutes(m, false); save(); }
  stopSpeak(); recClear(); S = null; X = null; route(); scrollTop();
}

async function playDialog() {
  const s = S.sub, tok = ++TTS.token, lines = S.lesson.lines;
  for (let i = 0; i < lines.length; i++) {
    if (tok !== TTS.token || !S || S.steps[S.i] !== 'ouvir') return;
    s.playing = i; markPlaying();
    await speak(lines[i].en, { slow: s.slow, who: lines[i].s, sex: (S.lesson.voices || {})[lines[i].s] });
    if (tok !== TTS.token) return;
    await new Promise(r => setTimeout(r, 350));
  }
  s.playing = -1; markPlaying();
}
function markPlaying() { document.querySelectorAll('.ln').forEach((el, i) => el.classList.toggle('play', S && S.sub && i === S.sub.playing)); }
function wordsHtml(en, li) {
  return en.split(/(\s+)/).map(tk => {
    const k = tk.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
    return C.dict[k] ? '<button class="w ' + (S.sub.word && S.sub.word.li === li && S.sub.word.k === k ? 'sel' : '') + '" data-a="word" data-li="' + li + '" data-k="' + k + '">' + esc(tk) + '</button>' : esc(tk);
  }).join('');
}

function renderSession() {
  if (S.end) return renderEnd();
  const s = S.steps[S.i], l = S.lesson, sb = S.sub, tgt = Math.max(1, Math.round(STEPS[s][1] * st.profile.goal / 20));
  let h = '<main class="sess"><div class="shead"><button class="ib" data-a="sess-exit" aria-label="Sair da sessão">' + ICON.x + '</button><div class="t">' + (S.kind === 'full' ? esc(modById(l.module).name) : S.kind === 'pratica' ? 'Rodada extra' : 'Só revisão') + '</div><span class="badge" aria-label="Tempo da sessão" id="tmr">' + fmt(Date.now() - S.start) + '</span></div>';
  if (S.steps.length > 1) h += prog(S.steps, S.i);
  let foot = '';
  if (s === 'ouvir') {
    h += '<h1 class="step-title">Ouça a conversa</h1><p class="muted">' + esc(l.title) + '. Ouça antes de ler. Meta: ' + tgt + ' min.</p>' +
      '<div class="row"><button class="btn" data-a="dlg-play">' + ICON.play + (sb.playing >= 0 ? 'Tocando…' : 'Ouvir a conversa') + '</button>' +
      '<button class="btn ' + (sb.slow ? 'soft' : 'ghost') + '" data-a="dlg-slow" aria-pressed="' + sb.slow + '">' + ICON.slow + 'Mais devagar</button>' +
      '<button class="btn ' + (sb.show ? 'soft' : 'ghost') + '" data-a="dlg-show" aria-pressed="' + sb.show + '">' + ICON.eye + (sb.show ? 'Esconder texto' : 'Mostrar texto') + '</button></div><div class="lines">';
    l.lines.forEach((ln, i) => {
      h += '<div class="ln ' + (sb.playing === i ? 'play' : '') + '"><span class="who ' + (ln.s === 'B' ? 'b' : '') + '">' + ln.s + '</span><div>';
      if (sb.show) {
        h += '<div class="en">' + wordsHtml(ln.en, i) + '</div>';
        if (sb.word && sb.word.li === i) h += '<div class="gloss"><b>' + esc(sb.word.k) + '</b>: ' + esc(C.dict[sb.word.k]) + '</div>';
        h += sb.pt[i] ? '<div class="pt">' + esc(ln.pt) + '</div>' : '<button class="link small" data-a="ln-pt" data-i="' + i + '">Ver tradução</button>';
      } else h += '<div class="hid" aria-label="Texto escondido">' + ln.en.split(' ').slice(0, 7).map(w => '<i style="width:' + (12 + w.length * 7) + 'px"></i>').join('') + '</div>';
      h += '</div><button class="ib" data-a="ln-play" data-i="' + i + '" aria-label="Ouvir esta fala">' + ICON.play + '</button></div>';
    });
    h += '</div><p class="mt"><button class="link small" data-a="report">Reportar erro neste diálogo</button></p>';
    foot = '<button class="btn" data-a="next-step">Continuar</button>';
  } else if (s === 'vocab') {
    const V = l.vocab, all = sb.ok.length === V.length;
    h += '<h1 class="step-title">Vocabulário</h1><p class="muted">Palavras-chave da conversa. Toque numa palavra em inglês e depois na tradução certa. O app confere sozinho.</p>' +
      '<div class="vgrid mt"><div class="opts">' + sb.en.map(i => '<button class="opt ' + (sb.ok.includes(i) ? 'ok' : sb.bad && sb.bad[0] === i ? 'bad' : sb.selE === i ? 'sel' : '') + '" data-a="vc-en" data-i="' + i + '" ' + (sb.ok.includes(i) ? 'disabled' : '') + ' lang="en">' + esc(V[i][0]) + '</button>').join('') + '</div>' +
      '<div class="opts">' + sb.pt.map(i => '<button class="opt ' + (sb.ok.includes(i) ? 'ok' : sb.bad && sb.bad[1] === i ? 'bad' : sb.selP === i ? 'sel' : '') + '" data-a="vc-pt" data-i="' + i + '" ' + (sb.ok.includes(i) ? 'disabled' : '') + '>' + esc(V[i][1]) + '</button>').join('') + '</div></div>';
    if (all) {
      const lv = sb.errs === 0 ? 'acertei' : sb.errs <= 2 ? 'quase' : 'errei';
      h += '<div class="res ' + LEVEL_CLS[lv] + ' mt" role="status">' + (sb.errs === 0 ? 'Acertou todas!' : 'Pronto.') + ' <span style="font-weight:500">' + (sb.errs === 0 ? 'Nenhum erro.' : sb.errs === 1 ? 'Você errou uma ligação antes de acertar.' : 'Você errou ' + sb.errs + ' ligações antes de acertar.') + '</span></div>';
    } else if (sb.bad) h += '<p class="small mt" role="status" style="color:var(--red);font-weight:700">Essa não combina. Tente de novo.</p>';
    foot = all ? '<button class="btn" data-a="next-step">Continuar</button>' : '<button class="btn" disabled>Ligue as ' + V.length + ' palavras</button>';
  } else if (s === 'repetir') {
    const i = sb.list[sb.k], ln = l.lines[i];
    h += '<h1 class="step-title">Repita junto</h1><p class="muted">Frase ' + (sb.k + 1) + ' de ' + sb.list.length + '. Ouça, depois grave a sua voz. A gravação é apagada quando você passa para a próxima.</p>' +
      '<div class="card"><p class="big">' + esc(ln.en) + '</p><p class="muted">' + esc(ln.pt) + '</p><div class="row"><button class="btn soft" data-a="rep-say" data-i="' + i + '">' + ICON.play + 'Ouvir</button><button class="btn ghost" data-a="rep-say" data-i="' + i + '" data-slow="1">' + ICON.slow + 'Mais devagar</button></div></div>' +
      pronBlock(ln.en, sb.P, 'rep');
    foot = '<button class="btn" data-a="rep-next">' + (sb.k + 1 < sb.list.length ? 'Próxima frase' : 'Continuar') + '</button>';
  } else if (s === 'gramatica') {
    const r = ruleById(l.g), ln = l.lines[l.gLine];
    if (sb.k === 0 && !sb.intro) {
      const en = esc(ln.en).replace(esc(l.gMark), '<mark>' + esc(l.gMark) + '</mark>');
      h += '<h1 class="step-title">Gramática na frase</h1><p class="muted small">' + esc(r.title) + '</p><div class="card soft"><p class="big">' + en + '</p><p class="muted">' + esc(ln.pt) + '</p>' +
        '<button class="btn ghost" data-a="say" data-t="' + esc(ln.en) + '">' + ICON.play + 'Ouvir</button></div><p class="mt" style="font-size:19px">' + esc(r.short) + '</p>';
      foot = '<button class="btn" data-a="gram-intro">Fazer os 3 exercícios</button>';
    } else {
      h += '<p class="muted small mt">' + esc(r.title) + ' · exercício ' + (sb.k + 1) + ' de 3</p>' + exHtml(X);
    }
  } else if (s === 'idavolta') {
    const i = sb.list[sb.k], ln = l.lines[i];
    h += '<h1 class="step-title">Ida e volta</h1><p class="muted">Frase ' + (sb.k + 1) + ' de ' + sb.list.length + '. Diga ou escreva em inglês.</p><div class="card soft"><div class="small muted">Em português</div><p class="big">' + esc(ln.pt) + '</p></div>';
    if (!sb.checked) {
      h += '<label class="sr" for="ans">Sua frase em inglês</label><textarea class="in mt" id="ans" data-in="ans" placeholder="Escreva aqui em inglês" autocapitalize="sentences">' + esc(sb.ans) + '</textarea>' +
        '<div class="row mt">' + (SR ? '<button class="btn ghost" data-a="iv-speak">' + (sb.listening ? ICON.stop + 'Parar' : ICON.mic + 'Falar') + '</button>' : '') + '<button class="btn grow" data-a="iv-check">Conferir</button></div>';
    } else {
      const j = sb.judged || (sb.judged = judgeText(ln.en, sb.ans, sb.ans && sb.ans === sb.spoken));
      h += '<div class="res ' + LEVEL_CLS[j.level] + '" role="status">' + LEVEL_TXT[j.level] + ' <span style="font-weight:500">' + (j.level === 'acertei' ? (j.alt ? 'O sentido está certo.' : 'A sua frase bate com a original.') : j.level === 'quase' ? 'Faltaram ou sobraram algumas palavras.' : 'A sua frase ficou longe da original.') + '</span></div>' +
        '<div class="card mt"><div class="small muted">Você escreveu</div><div class="en">' + esc(sb.ans || '(em branco)') + '</div></div>' +
        (j.alt ? altNote(j) : '<div class="card mt"><div class="small muted">A frase certa (o que faltou está sublinhado)</div><p class="mk" style="text-align:left">' + markHtml(j.marks) + '</p><button class="btn ghost" data-a="say" data-t="' + esc(ln.en) + '">' + ICON.play + 'Ouvir</button></div>');
      foot = '<button class="btn" data-a="iv-res">Continuar</button>';
    }
  } else if (s === 'revisao') {
    h += '<h1 class="step-title">' + (S.kind === 'pratica' ? 'Mais uma rodada' : 'Revisão espaçada') + '</h1>';
    if (!sb.q.length) {
      h += '<div class="card soft mt"><p>Nenhuma frase vence hoje. As frases desta sessão voltam amanhã, depois em 3, 7 e 15 dias.</p></div>';
      foot = '<button class="btn" data-a="next-step">Terminar a sessão</button>';
    } else {
      const p = st.phrases[sb.q[sb.k]];
      h += '<p class="muted">Cartão ' + (sb.k + 1) + ' de ' + sb.q.length + '. Diga ou escreva em inglês e toque em Conferir.</p><div class="flash"><div class="lbl">' + (sb.flip ? 'Em inglês' : 'Em português') + '</div>' +
        '<p class="big">' + esc(sb.flip ? p.en : p.pt) + '</p>' + (sb.flip ? '<p class="muted">' + esc(p.pt) + '</p>' : '') + '</div>';
      if (!sb.flip) {
        h += '<label class="sr" for="ans">Sua frase em inglês</label><textarea class="in mt" id="ans" data-in="rvans" placeholder="Escreva aqui em inglês" autocapitalize="sentences">' + esc(sb.ans) + '</textarea>' +
          '<div class="row mt">' + (SR ? '<button class="btn ghost" data-a="rv-speak">' + (sb.listening ? ICON.stop + 'Parar' : ICON.mic + 'Falar') + '</button>' : '') + '<button class="btn grow" data-a="rv-flip">Conferir</button></div>';
      } else {
        const j = sb.judged || (sb.judged = judgeText(p.en, sb.ans, sb.ans && sb.ans === sb.spoken));
        h += '<div class="res ' + LEVEL_CLS[j.level] + '" role="status">' + LEVEL_TXT[j.level] + ' <span style="font-weight:500">' + (j.level === 'acertei' ? 'Esta frase volta mais tarde.' : j.level === 'quase' ? 'Esta frase volta em breve.' : 'Esta frase volta amanhã.') + '</span></div>' +
          '<div class="card mt"><div class="small muted">Você respondeu</div><div class="en">' + esc(sb.ans || '(em branco)') + '</div><p class="mk mt" style="text-align:left">' + markHtml(j.marks) + '</p>' +
          '<button class="btn ghost" data-a="say" data-t="' + esc(p.en) + '">' + ICON.play + 'Ouvir de novo</button></div>' + altNote(j);
        foot = '<button class="btn" data-a="rv-grade">Continuar</button>';
      }
    }
  }
  h += '</main>';
  if (foot) h += '<div class="foot"><div class="in">' + foot + '</div></div>';
  paint(h);
}
function renderEnd() {
  const e = S.end;
  let h = '<main class="sess"><div class="center mt2"><span class="logo" style="width:64px;height:64px;margin:0 auto;border-radius:18px">' + ICON.flame.replace('<svg', '<svg style="color:#fff;width:34px;height:34px"') + '</span>' +
    '<h1 class="mt">' + (S.kind === 'full' ? 'Sessão concluída' : 'Revisão concluída') + '</h1><p class="muted">' + (S.kind === 'full' ? esc(S.lesson.title) : 'Bom trabalho') + '</p></div>' +
    '<div class="figs mt"><div class="fig"><b>' + e.mins + '</b><span>minutos</span></div><div class="fig"><b>' + e.newCount + '</b><span>frases novas</span></div>' +
    '<div class="fig"><b>' + (e.pron == null ? '—' : e.pron) + '</b><span>nota de pronúncia</span></div><div class="fig"><b>' + e.streak + '</b><span>' + (e.streak === 1 ? 'dia seguido' : 'dias seguidos') + '</span></div></div>' +
    (S.levelUp ? '<div class="notice blue mt">Você passou para o Básico 2.</div>' : '') +
    (e.newCount ? '<p class="mt">As frases novas voltam para revisão amanhã, depois em 3, 7 e 15 dias.</p>' : '') + '</main>' +
    '<div class="foot"><div class="in" style="flex-direction:column">' + (S.kind === 'full' ? '<button class="btn ghost" data-a="extra">Mais uma rodada de revisão</button>' : '') + '<button class="btn" data-a="sess-close">Voltar ao início</button></div></div>';
  app().innerHTML = h;
}

/* ---------- tradutor: texto e voz, entre português e inglês ----------
   Primeiro tenta traduzir no próprio aparelho (tradutor embutido do Chrome no computador, quando existe).
   Se não der, usa o serviço grátis MyMemory (até 5.000 letras por dia por aparelho ou rede, 500 bytes por pedido).
   Nada do que é traduzido fica salvo no app. */
const TR = { dir: 'pt', text: '', out: '', via: '', busy: false, err: '', lis: '', conv: [] };
const trLangs = dir => {
  const en = st ? st.profile.accent : 'en-US';
  return dir === 'pt' ? { from: 'pt-BR', to: en } : { from: en, to: 'pt-BR' };
};
const trName = l => /^pt/i.test(l) ? 'Português' : 'Inglês';
const TR_ERR = {
  offline: 'Sem internet agora. Conecte-se e tente de novo.',
  rede: 'Não consegui falar com o serviço de tradução. Confira a internet e tente de novo.',
  cota: 'O limite grátis de tradução de hoje acabou nesta rede. Amanhã ele volta.',
  servico: 'O serviço de tradução não respondeu direito. Tente de novo em instantes.',
  longo: 'O texto é longo demais. Traduza até 1.500 letras por vez.'
};
function trBytes(s) { try { return new TextEncoder().encode(s).length; } catch (e) { return s.length * 2; } }
function trChunks(text) {
  const parts = text.replace(/[ \t]+/g, ' ').trim().match(/[^.!?\n]+[.!?]*\s*|\n+/g) || [text];
  const out = []; let cur = '';
  const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
  for (let p of parts) {
    while (trBytes(p) > 450) {
      const w = p.split(' '); let a = '';
      while (w.length && trBytes(a + w[0] + ' ') <= 450) a += w.shift() + ' ';
      if (!a) a = w.shift() + ' ';
      push(); out.push(a.trim()); p = w.join(' ');
    }
    if (trBytes(cur + p) > 450) push();
    cur += p;
  }
  push();
  return out;
}
function trClean(s) { const d = document.createElement('textarea'); d.innerHTML = String(s || ''); return d.value; }
async function trDevice(text, from, to) {
  if (!('Translator' in self)) return null;
  try {
    const o = { sourceLanguage: from.slice(0, 2), targetLanguage: to.slice(0, 2) };
    if (await Translator.availability(o) !== 'available') return null;
    const t = await Translator.create(o);
    const r = await t.translate(text);
    try { t.destroy(); } catch (e) {}
    return r || null;
  } catch (e) { return null; }
}
async function trWeb(text, from, to) {
  const out = [];
  for (const c of trChunks(text)) {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
    let j;
    try {
      const r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(c) + '&langpair=' + encodeURIComponent(from + '|' + to), { signal: ctl.signal });
      j = await r.json();
    } catch (e) { throw new Error(navigator.onLine === false ? 'offline' : 'rede'); }
    finally { clearTimeout(tm); }
    const tx = j && j.responseData && j.responseData.translatedText;
    if (j && (j.quotaFinished || +j.responseStatus === 429 || /^MYMEMORY WARNING/i.test(tx || ''))) throw new Error('cota');
    if (!j || +j.responseStatus !== 200 || !tx) throw new Error('servico');
    out.push(trClean(tx));
  }
  return out.join(' ');
}
async function translate(text, from, to) {
  const d = await trDevice(text, from, to);
  if (d) return { out: d, via: 'aparelho' };
  return { out: await trWeb(text, from, to), via: 'web' };
}
function speakIn(text, lang) {
  if (/^en/i.test(lang)) return speak(text);
  return new Promise(res => {
    if (!TTS.ok) { res(false); return; }
    iosAudioOn();
    /* parar um áudio e começar outro no mesmo instante faz o aparelho ignorar o novo */
    let busy = false; try { busy = speechSynthesis.speaking || speechSynthesis.pending; if (busy) speechSynthesis.cancel(); } catch (e) {}
    const go = () => { try {
      const u = new SpeechSynthesisUtterance(text); TTS.keep.push(u);
      const done = r => { TTS.keep = TTS.keep.filter(x => x !== u); res(r); };
      const v = TTS.voices.find(x => /^pt[-_]br/i.test(x.lang)) || TTS.voices.find(x => /^pt/i.test(x.lang));
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'pt-BR'; u.rate = 1; u.volume = 1;
      u.onend = () => done(true); u.onerror = () => done(false);
      speechSynthesis.speak(u);
    } catch (e) { res(false); } };
    if (busy) setTimeout(go, 150); else go();
  });
}
/* falha do microfone num botão Falar: no iPhone explica o que fazer, nos outros avisa rápido */
function micFail(e) {
  const m = micMsg(e);
  if (m) dialog('O microfone não funcionou', '<p>' + esc(m) + '</p><p class="small muted">Enquanto isso, você pode escrever a frase.</p>', [{ t: 'Entendi' }]);
  else toast('Não deu para usar o microfone agora. Escreva a frase.');
}
/* teste do microfone em Ajustes */
const MT = { busy: false, out: '' };
function micTestHtml() {
  let h = '<div class="sec">Microfone</div><div class="card"><p class="small muted" style="margin-top:0">Toque em Testar o microfone e diga “Good morning”. O app mostra o que ouviu.</p>';
  if (IOS && STANDALONE) h += '<div class="notice"><div>No iPhone, se o microfone não funcionar no app da Tela de Início, use o English at Work pelo Safari, com a mesma conta.</div></div>';
  if (!SR) h += '<p class="small">' + esc(IOS ? IOS_MSG['service-not-allowed'] : 'Este navegador não reconhece a fala. Use o Chrome ou o Edge para ter a nota de pronúncia.') + '</p>';
  else h += '<button class="btn ' + (MT.busy ? 'soft' : 'ghost') + ' full" data-a="mic-test" ' + (MT.busy ? 'disabled' : '') + '>' + ICON.mic + (MT.busy ? 'Ouvindo… fale agora' : 'Testar o microfone') + '</button>';
  if (MT.out && !MT.busy) {
    if (MT.out.startsWith('ok:')) h += '<div class="res ok mt" role="status">Funcionou. Ouvi: “' + esc(MT.out.slice(3)) + '”.</div>';
    else h += '<div class="res bad mt" role="status">' + esc(srWhy(MT.out.slice(4))) + '</div>';
  }
  return h + '</div>';
}
function trMicMsg(e) {
  const m = e && e.message; if (micMsg(e)) return micMsg(e);
  if (m === 'nosr') return 'Este navegador não reconhece a fala. Use o Chrome ou o Edge, ou digite o texto.';
  if (m === 'not-allowed' || m === 'service-not-allowed') return 'O microfone está bloqueado para o app. Libere o microfone nas permissões do navegador e tente de novo.';
  if (m === 'audio-capture') return 'Não encontrei um microfone. Confira se ele está ligado e escolhido no computador.';
  if (m === 'network') return 'O reconhecimento de fala precisa de internet. Confira a conexão.';
  return 'Não ouvi nada. Toque de novo e fale perto do microfone.';
}
const trShow = () => { if (user && st && tab === 'traduzir' && !S) route(); };
async function trRun() {
  const t = (TR.text || '').trim();
  if (!t) { toast('Digite ou fale um texto primeiro.'); return; }
  TR.err = ''; TR.out = '';
  if (t.length > 1500) { TR.err = TR_ERR.longo; trShow(); return; }
  const L = trLangs(TR.dir); TR.busy = true; trShow();
  try { const r = await translate(t, L.from, L.to); TR.out = r.out; TR.via = r.via; }
  catch (e) { TR.err = TR_ERR[e.message] || TR_ERR.servico; }
  TR.busy = false; trShow();
}
async function trHear(lang, who) {
  if (TR.lis) return null;
  stopSpeak(); TR.err = ''; TR.lis = who; trShow();
  let got = null;
  try { const alts = await listen(null, lang); got = alts && alts[0] ? alts[0].trim() : ''; if (!got) throw new Error('noaudio'); }
  catch (e) { TR.err = trMicMsg(e); got = null; }
  TR.lis = ''; trShow();
  return got;
}
function renderTranslate() {
  const L = trLangs(TR.dir), pt = TR.dir === 'pt';
  const talk = (who, a, b) => '<button class="btn ' + (who === 'eu' ? '' : 'soft') + '" data-a="' + (TR.lis === who ? 'tr-stop' : 'tr-talk') + '" data-w="' + who + '" ' + (TR.lis && TR.lis !== who ? 'disabled' : '') + '>' +
    (TR.lis === who ? ICON.stop + 'Parar' : ICON.mic + a) + '<small>' + (TR.lis === who ? 'Ouvindo…' : b) + '</small></button>';
  let h = '<div class="top"><h1 style="margin:0">Traduzir</h1></div><p class="muted">Digite ou fale. O app traduz entre português e inglês e lê a tradução em voz alta.</p>' +
    '<div class="seg tr" role="group" aria-label="Sentido da tradução"><button aria-pressed="' + pt + '" data-a="tr-dir" data-v="pt">Português → Inglês</button><button aria-pressed="' + !pt + '" data-a="tr-dir" data-v="en">Inglês → Português</button></div>' +
    '<div class="card mt"><label class="small muted" for="trin">' + trName(L.from) + '</label>' +
    '<textarea id="trin" class="in mt" data-in="tr" lang="' + (pt ? 'pt-BR' : 'en') + '" maxlength="1500" placeholder="' + (pt ? 'Digite em português' : 'Type in English') + '">' + esc(TR.text) + '</textarea>' +
    '<div class="row mt"><button class="btn ghost" data-a="' + (TR.lis === 'box' ? 'tr-stop' : 'tr-mic') + '" ' + (TR.lis && TR.lis !== 'box' ? 'disabled' : '') + '>' + (TR.lis === 'box' ? ICON.stop + 'Parar' : ICON.mic + 'Falar') + '</button>' +
    '<button class="btn grow" data-a="tr-go" ' + (TR.busy ? 'disabled' : '') + '>' + (TR.busy ? 'Traduzindo…' : 'Traduzir') + '</button></div>' +
    (TR.lis === 'box' ? '<p class="small muted mt" role="status">Ouvindo… fale em ' + trName(L.from).toLowerCase() + '.</p>' : '') + '</div>';
  if (TR.err) h += '<div class="notice mt" role="alert">' + esc(TR.err) + '</div>';
  if (TR.out) h += '<div class="card mt"><div class="row"><span class="small muted grow">' + trName(L.to) + '</span><button class="link small" data-a="tr-swap">Inverter</button></div>' +
    '<p class="trout" lang="' + (pt ? 'en' : 'pt-BR') + '">' + esc(TR.out) + '</p>' +
    '<div class="row mt"><button class="btn soft grow" data-a="tr-say">' + ICON.play + 'Ouvir</button><button class="btn ghost grow" data-a="tr-copy">Copiar</button></div>' +
    '<p class="small muted mt">' + (TR.via === 'aparelho' ? 'Traduzido no próprio aparelho.' : 'Traduzido pelo serviço MyMemory.') + '</p></div>';
  h += '<div class="sec">Conversa por voz</div><div class="card"><p class="muted small" style="margin-top:0">Para conversar com quem fala inglês: toque no seu botão, fale, e o app diz a tradução em voz alta.</p>' +
    '<div class="trtalk">' + talk('eu', 'Eu falo', 'em português') + talk('outro', 'Outra pessoa', 'fala em inglês') + '</div>' +
    (TR.conv.length ? '<div class="trlog mt">' + TR.conv.map((c, i) => '<div class="trmsg ' + c.who + '"><div class="tx"><span class="small muted">' + (c.who === 'eu' ? 'Você: ' : 'Outra pessoa: ') + esc(c.src) + '</span><b lang="' + (/^pt/i.test(c.to) ? 'pt-BR' : 'en') + '">' + esc(c.out) + '</b></div>' +
      '<button class="ib" data-a="tr-say-c" data-i="' + i + '" aria-label="Ouvir de novo">' + ICON.play + '</button></div>').join('') + '</div>' +
      '<button class="link small mt" data-a="tr-conv-clear">Limpar conversa</button>' : '') + '</div>' +
    '<p class="small muted mt">Para traduzir, o texto vai para o serviço grátis MyMemory, a não ser que o navegador traduza no próprio aparelho. Evite informações confidenciais da empresa. Nada fica salvo no app.</p>';
  shell(h);
}

/* ---------- rotas ---------- */
function route() {
  if (!user) return renderAuth();
  if (role === 'tutor' && !asStudent) return Tutor.render();
  if (role === 'aluno' && acc && acc.status !== 'liberado') return renderWait();
  if (!st.profile.onboarded) return OB && OB.step === 'perfil' ? renderProfile() : renderLevel();
  if (S) return renderSession();
  ({ hoje: renderHome, frases: renderPhrases, praticar: renderPraticar, vocabulario: renderVocab, fala: renderFala, escuta: renderEscuta, gramatica: renderGrammar, traduzir: renderTranslate, progresso: renderProgress, ajustes: renderSettings }[tab] || renderHome)();
}
function setTab() {
  if (user && role === 'tutor' && !asStudent) return Tutor.onHash();
  const t = (location.hash || '').replace('#', '');
  const nt = ['hoje', 'frases', 'praticar', 'vocabulario', 'fala', 'escuta', 'gramatica', 'traduzir', 'progresso', 'ajustes'].includes(t) ? t : 'hoje';
  if (nt !== tab) { tab = nt; sub = null; X = null; stopSpeak(); recClear(); } else if (!t) tab = 'hoje';
  if (user && st) { route(); scrollTop(); }
}
window.addEventListener('hashchange', setTab);

/* ---------- ações ---------- */
const A = {
  'tr-dir': d => { if (TR.lis || TR.busy) return; if (TR.dir !== d.v) { TR.dir = d.v; TR.out = ''; TR.err = ''; } route(); },
  'tr-swap': () => { if (TR.lis || TR.busy) return; const o = TR.out; TR.dir = TR.dir === 'pt' ? 'en' : 'pt'; TR.text = o; TR.out = ''; TR.err = ''; route(); },
  'tr-go': () => trRun(),
  'mic-test': async () => {
    if (MT.busy) return;
    MT.busy = true; MT.out = ''; route();
    try { const r = await listen(null, 'en-US'); MT.out = r[0] ? 'ok:' + r[0] : 'err:no-speech'; } catch (e) { MT.out = 'err:' + ((e && e.message) || 'erro'); }
    MT.busy = false; if (tab === 'ajustes' && !S) route();
  },
  'tr-mic': async () => { const g = await trHear(trLangs(TR.dir).from, 'box'); if (g) { TR.text = TR.text.trim() ? TR.text.trim() + ' ' + g : g; await trRun(); } },
  'tr-stop': () => { if (Rec.srKill) Rec.srKill(); },
  'tr-say': () => { if (TR.out) speakIn(TR.out, trLangs(TR.dir).to); },
  'tr-copy': async () => { try { await navigator.clipboard.writeText(TR.out); toast('Tradução copiada.'); } catch (e) { toast('Não consegui copiar. Selecione o texto e copie.'); } },
  'tr-talk': async d => {
    const en = st.profile.accent, eu = d.w === 'eu', from = eu ? 'pt-BR' : en, to = eu ? en : 'pt-BR';
    const g = await trHear(from, d.w); if (!g) return;
    TR.busy = true; trShow();
    try { const r = await translate(g, from, to); TR.conv.unshift({ who: d.w, src: g, out: r.out, to }); TR.conv = TR.conv.slice(0, 20); TR.busy = false; trShow(); speakIn(r.out, to); }
    catch (e) { TR.busy = false; TR.err = TR_ERR[e.message] || TR_ERR.servico; trShow(); }
  },
  'tr-say-c': d => { const c = TR.conv[+d.i]; if (c) speakIn(c.out, c.to); },
  'tr-conv-clear': () => { TR.conv = []; route(); },
  dlg: d => closeDlg(+d.v),
  say: d => speak(d.t, { slow: d.slow === '1' }),
  'tts-cal': () => { calVoices(true).then(() => { if (tab === 'ajustes') route(); }); route(); },
  'tts-test': d => { TTS.log = []; speak('Good morning, everyone. Shall we get started?', { slow: d.slow === '1' }).then(() => { if (tab === 'ajustes') route(); }); setTimeout(() => { if (tab === 'ajustes') route(); }, 2500); },
  'rep-say': d => { const ln = S && S.lesson.lines[+d.i]; if (ln) speak(ln.en, { slow: d.slow === '1', who: ln.s, sex: (S.lesson.voices || {})[ln.s] }); },
  authmode: d => { authMode = d.m; authErr = ''; renderAuth(); },
  privacy: () => dialog('Política de privacidade', '<p class="small">Versão de teste. O app guarda o seu nome, e-mail, forma de entrada e o seu progresso de estudo (frases, acertos, minutos e preferências) para mostrar a sua evolução em qualquer aparelho.</p><p class="small">O tutor do seu grupo vê esses resultados (dias de estudo, minutos, acertos e erros, nota de pronúncia) para acompanhar a turma, e pode deixar uma avaliação para você.</p><p class="small">As gravações da sua voz não são guardadas: ficam só no celular durante o exercício e são apagadas quando você passa para a próxima frase. Para dar a nota de pronúncia, o reconhecimento de fala do navegador pode enviar o áudio ao serviço do próprio navegador (no Android, o do Google).</p><p class="small">Você pode excluir a sua conta e todos os dados em Ajustes, a qualquer momento.</p>', [{ t: 'Fechar' }]),
  google: async () => {
    authErr = ''; try { busy = true; const u = await Auth.google(); busy = false; if (u) afterLogin(u, false); } catch (e) { busy = false; authErr = e.message; renderAuth(); }
  },
  resend: async () => { try { await Auth.resendVerify(); toast('Link de confirmação enviado.'); } catch (e) { toast('Não foi possível enviar agora.'); } },
  'lvl-start': () => { OB.i = 0; OB.opts = null; OB.pick = null; renderLevel(); speak(C.levelTest.listen[0].en); },
  'lvl-skip': () => { OB.skipped = true; OB.i = C.levelTest.listen.length + C.levelTest.speak.length; renderLevel(); scrollTop(); },
  'lvl-pick': d => { OB.pick = +d.k; if (OB.pick === 0) { OB.right++; OB.hits[C.levelTest.listen[OB.i].lv]++; } renderLevel(); },
  'lvl-next': () => {
    if (OB.P && OB.P.phase === 'done' && (OB.P.mode === 'score' && OB.P.score >= 70)) { OB.right++; OB.hits[C.levelTest.speak[OB.i - C.levelTest.listen.length].lv]++; }
    recClear(); OB.i++; OB.opts = null; OB.pick = null; OB.P = null; renderLevel(); scrollTop();
    const nq = C.levelTest.listen[OB.i]; if (nq) speak(nq.en);
  },
  'lvl-done': d => {
    const rec = OB.skipped ? null : lvlRec();
    st.profile.level = rec || TRACK_LV[d.t]; st.profile.track = d.t; st.profile.recTrack = rec ? LV_TRACK[rec] : '';
    st.profile.rate = st.profile.level === 'b1' ? 0.75 : 0.9; OB.step = 'perfil'; save(); route(); scrollTop();
  },
  'set-track': d => { st.profile.track = d.id; save(); toast('Trilha escolhida: ' + trackById(d.id).name + '.'); route(); },
  retest: () => { st.profile.onboarded = false; OB = newOB(); save(); route(); scrollTop(); },
  sit: d => { const a = st.profile.situations, i = a.indexOf(d.id); if (i >= 0) a.splice(i, 1); else a.push(d.id); save(); route(); },
  area: d => { st.profile.area = st.profile.area === d.id ? '' : d.id; save(); route(); },
  goal: d => { st.profile.goal = +d.g; save(); route(); },
  notif: async () => { try { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Avisos permitidos.' : 'Os avisos continuam desligados.'); } catch (e) { toast('Este navegador não permite avisos aqui.'); } },
  'ob-done': () => { st.profile.onboarded = true; OB = null; save(); tab = 'hoje'; route(); scrollTop(); },
  'pron-go': d => {
    if (d.ctx === 'fala') { const F = sub && sub.fa; if (F && F.q[F.k]) pronGo(F.q[F.k].en, F); return; }
    if (d.ctx === 'lvl') { const q = C.levelTest.speak[OB.i - C.levelTest.listen.length]; pronGo(q.en, OB); }
    else { const ln = S.lesson.lines[S.sub.list[S.sub.k]]; pronGo(ln.en, S.sub); }
  },
  'pron-stop': () => pronStop(),
  'pron-mine': () => { if (Rec.url) playUrl(Rec.url); },
  start: () => startSession('full'),
  review: () => startSession('review'),
  extra: () => { const ids = Object.keys(st.phrases).filter(k => k.startsWith(S.lesson.id + '-')); S = { kind: 'pratica', lesson: S.lesson, steps: ['revisao'], i: 0, start: Date.now(), pron: [], practiceIds: shuffle(ids) }; enterStep(); route(); scrollTop(); },
  'sess-exit': async () => {
    if (S.end) return exitSession();
    const v = await dialog('Sair da sessão?', '<p>Os minutos contam para hoje, mas as frases novas só entram quando você termina a sessão.</p>', [{ t: 'Continuar a sessão' }, { t: 'Sair', cls: 'ghost' }]);
    if (v === 1) exitSession();
  },
  'sess-close': () => exitSession(),
  'acc-check': async () => { acc = await Auth.access(user); route(); if (acc.status === 'pendente') toast('Ainda esperando a liberação do tutor.'); },
  'demo-tutor': async () => { const u = await Auth.demoTutor(Tutor.sample(today(), C, addDays), today()); history.replaceState(null, '', '#alunos'); afterLogin(u, false); },
  'tutor-back': () => { asStudent = false; S = null; X = null; history.replaceState(null, '', '#alunos'); Tutor.onHash(); },
  'next-step': () => nextStep(),
  'vc-en': d => { const sb = S.sub; sb.bad = null; sb.selE = +d.i; speak(S.lesson.vocab[+d.i][0]); vcCheck(); },
  'vc-pt': d => { const sb = S.sub; sb.bad = null; sb.selP = +d.i; vcCheck(); },
  'dlg-play': () => { if (S.sub.playing >= 0) { stopSpeak(); S.sub.playing = -1; route(); } else { playDialog().then(() => { if (S && S.sub && S.steps[S.i] === 'ouvir') route(); }); route(); } },
  /* ligar o Mais devagar já toca a conversa devagar, para o toque ter efeito na hora */
  'dlg-slow': () => { S.sub.slow = !S.sub.slow; stopSpeak(); S.sub.playing = -1; if (S.sub.slow) { playDialog().then(() => { if (S && S.sub && S.steps[S.i] === 'ouvir') route(); }); } route(); },
  'dlg-show': () => { S.sub.show = !S.sub.show; route(); },
  'ln-play': d => { stopSpeak(); const ln = S.lesson.lines[+d.i]; S.sub.playing = +d.i; markPlaying(); speak(ln.en, { slow: S.sub.slow, who: ln.s, sex: (S.lesson.voices || {})[ln.s] }).then(() => { if (S && S.sub) { S.sub.playing = -1; markPlaying(); } }); },
  'ln-pt': d => { S.sub.pt[d.i] = true; route(); },
  word: d => { const w = S.sub.word; S.sub.word = w && w.li === +d.li && w.k === d.k ? null : { li: +d.li, k: d.k }; route(); },
  report: async () => {
    const v = await dialog('Reportar erro', '<p>Achou algo errado neste diálogo? Ele sai da lista para ser revisado.</p>', [{ t: 'Reportar' }, { t: 'Cancelar', cls: 'ghost' }]);
    if (v === 0) { st.reports.push({ lesson: S.lesson.id, date: today() }); save(); toast('Obrigado. Vamos revisar este diálogo.'); }
  },
  'rep-next': () => {
    const sb = S.sub, i = sb.list[sb.k];
    if (sb.P && sb.P.phase === 'done' && sb.P.mode === 'score') { S.pron.push(sb.P.score); S.pronBy = S.pronBy || {}; S.pronBy[i] = sb.P.score; dayCount('pr', 's', sb.P.score); dayCount('pr', 'n'); }
    else if (sb.P && sb.P.phase === 'done') dayCount('pa', 'sem');
    recClear(); sb.P = null; sb.k++;
    if (sb.k >= sb.list.length) nextStep(); else { route(); scrollTop(); }
  },
  'gram-intro': () => { S.sub.intro = true; route(); scrollTop(); },
  'ex-pick': d => { const p = X.pool[+d.j]; if (!X.picked.includes(p)) X.picked.push(p); route(); },
  'ex-unpick': d => { X.picked.splice(+d.j, 1); route(); },
  'ex-clear': () => { X.picked = []; route(); },
  'ex-retry': () => { X.picked = []; X.status = null; route(); },
  'ex-check': () => { const ok = X.picked.map(p => p.w).join(' ') === X.ex.d.words.join(' '); exResult(ok); route(); },
  'ex-choose': d => { X.choice = +d.k; exResult(X.choice === 0); route(); },
  'ex-speak': async () => {
    X.listening = true; route();
    try { const r = await listen(); X.heard = r[0] || ''; } catch (e) { X.noSR = true; X.heard = null; X.micErr = micMsg(e); }
    X.listening = false; route();
  },
  'ex-judge': () => { const t = $('#exans'); const said = t ? t.value : (X.heard || ''); X.said = said; exResult(judgeSpeak(X.ex, said)); route(); },
  'ex-next': () => { const f = X.onNext; f(); },
  'iv-speak': async () => {
    const sb = S.sub; if (sb.listening) { pronStop(); return; }
    sb.listening = true; route();
    try { const r = await listen(); if (r[0]) sb.ans = sb.spoken = r[0]; } catch (e) { micFail(e); }
    sb.listening = false; route();
  },
  'iv-check': () => { const t = $('#ans'); if (t) S.sub.ans = t.value; S.sub.judged = null; S.sub.checked = true; route(); },
  'iv-res': d => {
    const sb = S.sub, i = sb.list[sb.k]; if (!sb.checked) return;
    const lv = (sb.judged || judgeText(S.lesson.lines[i].en, sb.ans, sb.ans && sb.ans === sb.spoken)).level;
    sb.res[i] = lv; dayCount('iv', lv); save();
    sb.k++; sb.ans = ''; sb.spoken = null; sb.checked = false; sb.judged = null;
    if (sb.k >= sb.list.length) nextStep(); else { route(); scrollTop(); setTimeout(() => { const t = $('#ans'); if (t) t.focus(); }, 50); }
  },
  'rv-speak': async () => {
    const sb = S.sub; if (sb.listening) { pronStop(); return; }
    sb.listening = true; route();
    try { const r = await listen(); if (r[0]) sb.ans = sb.spoken = r[0]; else toast('Não ouvi a sua voz. Tente de novo ou escreva.'); } catch (e) { micFail(e); }
    sb.listening = false; route();
  },
  'rv-flip': () => { const sb = S.sub, t = $('#ans'); if (t) sb.ans = t.value; sb.judged = null; sb.flip = true; route(); speak(st.phrases[sb.q[sb.k]].en); },
  'rv-grade': d => {
    const sb = S.sub; if (!sb.flip) return;
    const lv = (sb.judged || judgeText(st.phrases[sb.q[sb.k]].en, sb.ans, sb.ans && sb.ans === sb.spoken)).level;
    const v = lv === 'acertei' ? 'facil' : lv === 'quase' ? 'dificil' : 'errei';
    dayCount('rv', v);
    if (S.kind !== 'pratica') { grade(sb.q[sb.k], v); save(); }
    else if (v === 'errei') { const p = st.phrases[sb.q[sb.k]]; if (p) { p.box = 0; p.due = addDays(today(), 1); save(); } }
    else save();
    sb.k++; sb.flip = false; sb.heard = null; sb.ans = ''; sb.spoken = null; sb.judged = null;
    if (sb.k >= sb.q.length) nextStep(); else route();
  },
  pf: d => { sub = Object.assign(sub || {}, { f: d.f }); route(); },
  gf: d => { sub = Object.assign(sub || {}, { gf: d.f }); route(); },
  theme: d => { try { localStorage.setItem(THEME_KEY, d.v); } catch (e) {} applyTheme(); route(); toast(d.v === 'auto' ? 'Aparência igual à do aparelho.' : d.v === 'dark' ? 'Modo escuro ligado.' : 'Modo claro ligado.'); },
  fav: d => { const p = st.phrases[d.id]; p.fav = !p.fav; save(); route(); },
  again: d => { const p = st.phrases[d.id]; p.box = 0; p.due = today(); if (p.status === 'mastered') p.status = 'learning'; save(); toast('A frase entrou na revisão de hoje.'); route(); },
  addpack: () => { const p = st.profile.area; C.areaPacks[p].forEach((f, i) => addPhrase('area-' + p + '-' + i, f.en, f.pt, 'area')); st.packs.push(p); save(); toast('4 frases entram na sua revisão a partir de amanhã.'); route(); },
  rule: d => { sub = { rule: d.id, q: sub && sub.q, gf: sub && sub.gf }; route(); scrollTop(); },
  'rule-back': () => { sub = sub && (sub.q || sub.gf) ? { q: sub.q, gf: sub.gf } : null; route(); scrollTop(); },
  gorule: d => { tab = 'gramatica'; sub = { rule: d.id }; history.replaceState(null, '', '#gramatica'); route(); scrollTop(); },
  practice: d => startPractice([ruleById(d.id)], true),
  weak: () => { const r = C.rules.filter(x => st.grammar[x.id] && st.grammar[x.id].wrong).sort((a, b) => (st.grammar[b.id].wrong / (st.grammar[b.id].right + st.grammar[b.id].wrong)) - (st.grammar[a.id].wrong / (st.grammar[a.id].right + st.grammar[a.id].wrong))).slice(0, 3); startPractice(r, false); },
  'prac-exit': () => { const P = sub && sub.practice; if (P && P.k > 0 && P.k < P.q.length) { roundMinutes(P); save(); } const b = P && P.back; sub = b ? { rule: b } : null; X = null; route(); scrollTop(); },
  per: d => { sub = { per: +d.p }; route(); },
  'spd-open': () => { spdOpen = !spdOpen; spdPill(); },
  spd: d => {
    const v = +d.v; if (!(v >= 0.5 && v <= 1)) return;
    st.profile.speed = v; save(); liveSpeed(); spdOpen = false; spdPill();
    if (tab === 'ajustes') route();
    toast('Velocidade ' + speedLabel(v));
  },
  pset: d => { st.profile[d.k] = d.num === 'true' ? +d.v : d.v; save(); if (d.k === 'speed') liveSpeed(); route(); },
  install: async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; route(); },
  reload: () => location.reload(),
  'logout-now': async () => { try { await Auth.signOut(); } catch (e) {} user = null; st = null; S = null; acc = null; role = 'aluno'; asStudent = false; authMode = 'entrar'; history.replaceState(null, '', '#'); route(); },
  logout: async () => { const v = await dialog('Sair da conta?', '<p>O seu progresso fica guardado na conta.</p>', [{ t: 'Sair' }, { t: 'Cancelar', cls: 'ghost' }]); if (v === 0) { await Auth.signOut(); user = null; st = null; S = null; acc = null; role = 'aluno'; asStudent = false; authMode = 'entrar'; history.replaceState(null, '', '#'); route(); } },
  delacc: async () => {
    const v = await dialog('Excluir a sua conta?', '<p>Isso apaga a conta e todo o progresso: frases, acertos e minutos. Não dá para desfazer.</p>', [{ t: 'Cancelar' }, { t: 'Excluir minha conta', cls: 'danger' }]);
    if (v !== 1) return;
    try { await Auth.remove(user); try { localStorage.removeItem(skey()); } catch (e) {} user = null; st = null; S = null; authMode = 'criar'; route(); toast('Conta excluída.'); }
    catch (e) { toast(e.message); }
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  const fn = el && !el.disabled && (A[el.dataset.a] || (window.Tutor && Tutor.A[el.dataset.a]));
  if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
  iosVoiceUnlock(); audUnlock();
});
/* o celular só deixa um áudio tocar sozinho (como a próxima fala do diálogo) se ele já tocou num
   toque. Um som mudo no primeiro toque libera o tocador das gravações. */
function audUnlock() {
  if (!AUD.ok || AUD.unlocked || AUD.cur || Rec.sr) return;
  try { const a = audEl(); if (!a.paused) return; a.src = SILENT_WAV; setRate(a, 1); const p = a.play(); if (p && p.then) p.then(() => { AUD.unlocked = true; }, () => {}); } catch (e) {}
}
/* iPhone: a voz só toca depois de uma fala começada dentro de um toque. Uma fala muda no primeiro
   toque libera as próximas, inclusive as que tocam em sequência (diálogo, teste de nível). */
let voiceUnlocked = false;
function iosVoiceUnlock() {
  if (!IOS || voiceUnlocked || !TTS.ok || Rec.sr) return;
  voiceUnlocked = true;
  try { if (speechSynthesis.speaking || speechSynthesis.pending) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.rate = 1; TTS.keep.push(u); u.onend = u.onerror = () => { TTS.keep = TTS.keep.filter(x => x !== u); }; speechSynthesis.speak(u); } catch (e) {}
}
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-f]'); if (!f) return;
  e.preventDefault(); if (busy) return;
  const v = Object.fromEntries(new FormData(f).entries());
  if (f.dataset.f.startsWith('t-')) { Tutor.submit(f.dataset.f, v); return; }
  busy = true; authErr = ''; renderAuth();
  try {
    if (f.dataset.f === 'signup') { const u = await Auth.signUp(v.name || '', v.email || '', v.pass || ''); await afterLogin(u, true); }
    else if (f.dataset.f === 'signin') { const u = await Auth.signIn(v.email || '', v.pass || ''); await afterLogin(u, false); }
    else if (f.dataset.f === 'reset') { await Auth.reset(v.email || ''); busy = false; authMode = 'entrar'; renderAuth(); toast('Enviamos o link para o seu e-mail.'); }
  } catch (err) { busy = false; authErr = err.message; renderAuth(); }
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.in; if (!k) return;
  if ((k === 'ans' || k === 'rvans') && S) S.sub.ans = e.target.value;
  if (k === 'exans' && X) X.typed = e.target.value;
  if (k === 'tr') TR.text = e.target.value;
  if (k === 'dita' && sub && sub.es) sub.es.typed = e.target.value;
  if (k === 'fwrite' && sub && sub.fa) sub.fa.typed = e.target.value;
  if (k.startsWith('t-')) Tutor.input(k, e.target.value);
  if (k === 'q') {
    sub = Object.assign(sub || {}, { q: e.target.value });
    const pos = e.target.selectionStart; route();
    const n = $('input[data-in="q"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} }
  }
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.ch; if (!k || !st) return;
  st.profile[k] = e.target.value; save();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#dlg')) closeDlg(-1); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (user && st && !S) route(); });
setInterval(() => { const t = $('#tmr'); if (t && S && !S.end) t.textContent = fmt(Date.now() - S.start); }, 1000);

/* ---------- início ---------- */
function boot() {
  const t = (location.hash || '').replace('#', ''); if (['hoje', 'frases', 'praticar', 'vocabulario', 'fala', 'escuta', 'gramatica', 'traduzir', 'progresso', 'ajustes'].includes(t)) tab = t;
  app().innerHTML = '<main class="auth"><div class="brand"><span class="logo">' + ICON.logo + '</span>English at Work</div><p class="muted mt">Carregando…</p></main>';
  Auth.init((u, err) => { if (u) afterLogin(u, false); else { user = null; authErr = err || ''; renderAuth(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} }
}
Tutor.init({ esc, ICON, toast, dialog, today, addDays, dstr, fmtDate, first, WD, C, app, scrollTop, user: () => user,
  asStudent: on => { asStudent = !!on; tab = 'hoje'; sub = null; history.replaceState(null, '', '#hoje'); route(); scrollTop(); } });
Object.assign(A, PRA);
window.__app = { get st() { return st; }, get role() { return role; }, compare, norm, grade, streak, addDays };
boot();
})();
