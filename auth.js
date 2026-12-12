/* Acesso: Firebase Authentication (e-mail e senha + Google) e Firestore para o progresso.
   Sem chaves em firebase-config.js, usa o modo de teste local. */
window.Auth = (function () {
  const cfg = window.FIREBASE_CONFIG || {};
  const remote = !!(cfg.apiKey && cfg.projectId);
  const V = '10.12.5';
  let fb = null, fbP = null; // módulos do Firebase quando ligados
  const DEMO_TUTOR = 'tutor@exemplo.com';
  // Tempo limite: nenhuma espera fica pendurada para sempre.
  const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('Tempo esgotado'), { code: 'timeout' })), ms))]);

  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  async function sha(text) {
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
    } catch (e) { return 'x' + text.length + text.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); }
  }

  const ERR = {
    'auth/email-already-in-use': 'Este e-mail já tem conta. Toque em Entrar.',
    'auth/invalid-email': 'Confira o e-mail digitado.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/invalid-credential': 'E-mail ou senha não conferem.',
    'auth/wrong-password': 'E-mail ou senha não conferem.',
    'auth/user-not-found': 'Não achamos uma conta com este e-mail.',
    'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
    'auth/popup-closed-by-user': 'A janela do Google foi fechada antes de terminar.',
    'auth/network-request-failed': 'Sem internet no momento. Tente de novo.',
    'auth/requires-recent-login': 'Por segurança, saia e entre de novo antes de excluir a conta.',
    'permission-denied': 'Sem permissão para isso. Confira se o seu acesso foi liberado.'
  };
  const msg = e => (e && e.code === 'timeout' ? 'O servidor demorou para responder. Confira a internet e tente de novo.' : null) || ERR[e && e.code] || (e && e.message) || 'Algo deu errado. Tente de novo.';

  async function load() {
    if (fb) return fb;
    if (!fbP) fbP = limit(loadSdk(), 20000).then(x => (fb = x)).catch(e => { fbP = null; throw e; });
    return fbP;
  }
  async function loadSdk() {
    const base = 'https://www.gstatic.com/firebasejs/' + V + '/';
    const [app, auth, store] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
    ]);
    const a = app.initializeApp(cfg);
    const x = { auth, store, A: auth.getAuth(a), D: store.getFirestore(a) };
    x.A.languageCode = 'pt';
    return x;
  }

  const toUser = u => u && ({ uid: u.uid, name: u.displayName || '', email: u.email || '', verified: !!u.emailVerified,
    provider: (u.providerData[0] && u.providerData[0].providerId === 'google.com') ? 'google' : 'email' });

  /* ---------- modo de teste local ---------- */
  const local = {
    init(cb) { const s = ls.get('ingles.session', null); const acc = s && ls.get('ingles.accounts', {})[s]; cb(acc ? acc.user : null); },
    async signUp(name, email, pass) {
      email = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Confira o e-mail digitado.');
      if (pass.length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
      const accs = ls.get('ingles.accounts', {});
      if (accs[email]) throw new Error('Este e-mail já tem conta neste aparelho. Toque em Entrar.');
      const user = { uid: 'local-' + (await sha(email)).slice(0, 16), name: name.trim(), email, verified: false, provider: 'email' };
      accs[email] = { user, hash: await sha(email + ':' + pass) };
      ls.set('ingles.accounts', accs); ls.set('ingles.session', email);
      return user;
    },
    async signIn(email, pass) {
      email = email.trim().toLowerCase();
      const acc = ls.get('ingles.accounts', {})[email];
      if (!acc || acc.hash !== await sha(email + ':' + pass)) throw new Error('E-mail ou senha não conferem.');
      ls.set('ingles.session', email); return acc.user;
    },
    async google() { throw new Error('O acesso com Google entra quando ligarmos o Firebase. No teste, use e-mail e senha.'); },
    async reset() { throw new Error('No modo de teste a conta fica só neste aparelho, então não há e-mail para enviar o link.'); },
    async resendVerify() {},
    async signOut() { ls.del('ingles.session'); },
    async remove(user) { const accs = ls.get('ingles.accounts', {}); delete accs[user.email]; ls.set('ingles.accounts', accs); ls.del('ingles.session'); ls.del('ingles.state.' + user.uid); const m = ls.get('ingles.acesso', {}); delete m[user.email]; ls.set('ingles.acesso', m); },
    async loadState() { return null; },
    async saveState() {},
    /* acesso e tutor no modo de teste */
    isTutor(u) { return !!u && u.email === DEMO_TUTOR; },
    async access(u) {
      const m = ls.get('ingles.acesso', {}), e = u.email;
      if (!m[e]) m[e] = { status: 'pendente', nome: u.name || '', uid: u.uid, pedido: Date.now() };
      else { if (!m[e].uid) m[e].uid = u.uid; if (!m[e].nome) m[e].nome = u.name || ''; }
      ls.set('ingles.acesso', m); return m[e];
    },
    async listStudents() {
      const m = ls.get('ingles.acesso', {}), accs = ls.get('ingles.accounts', {});
      return Object.keys(m).filter(e => e !== DEMO_TUTOR).map(e => {
        const a = m[e], acc = accs[e], uid = a.uid || (acc && acc.user.uid) || null;
        return { email: e, uid, nome: a.nome || (acc && acc.user.name) || '', status: a.status, pedido: a.pedido || null, avaliacao: a.avaliacao || null, estado: uid ? ls.get('ingles.state.' + uid, null) : null };
      });
    },
    async setAccess(email, patch) { const m = ls.get('ingles.acesso', {}), e = email.trim().toLowerCase(); m[e] = Object.assign(m[e] || {}, patch); ls.set('ingles.acesso', m); },
    async removeAccess(email) { const m = ls.get('ingles.acesso', {}); delete m[email.trim().toLowerCase()]; ls.set('ingles.acesso', m); },
    async demoTutor(samples, day) {
      const accs = ls.get('ingles.accounts', {}), m = ls.get('ingles.acesso', {}), fresh = ls.get('ingles.demo', '') !== day;
      for (const x of samples) {
        const uid = x.estado ? 'demo-' + (await sha(x.email)).slice(0, 12) : null;
        if (uid) { accs[x.email] = { user: { uid, name: x.nome, email: x.email, verified: true, provider: 'email' }, hash: 'demo' }; if (fresh || !ls.get('ingles.state.' + uid, null)) ls.set('ingles.state.' + uid, x.estado); }
        if (!m[x.email]) m[x.email] = { status: x.status, nome: x.nome, uid, pedido: x.pedido || null, avaliacao: x.avaliacao || null };
      }
      const user = { uid: 'demo-tutor', name: 'Tutor de exemplo', email: DEMO_TUTOR, verified: true, provider: 'email' };
      accs[DEMO_TUTOR] = { user, hash: 'demo' };
      ls.set('ingles.accounts', accs); ls.set('ingles.acesso', m); ls.set('ingles.demo', day); ls.set('ingles.session', DEMO_TUTOR);
      return user;
    }
  };

  /* ---------- Firebase ---------- */
  const firebase = {
    async init(cb) {
      try {
        const f = await load();
        let first = true;
        const t = setTimeout(() => { if (first) { first = false; cb(null, 'O servidor demorou para responder. Confira a internet e tente de novo.'); } }, 20000);
        f.auth.onAuthStateChanged(f.A, u => { if (first) { first = false; clearTimeout(t); } cb(toUser(u)); });
        f.auth.getRedirectResult(f.A).catch(() => {});
      } catch (e) { console.error(e); cb(null, 'Não foi possível conectar ao servidor. Confira a internet.'); }
    },
    async signUp(name, email, pass) {
      const f = await load();
      try {
        const c = await f.auth.createUserWithEmailAndPassword(f.A, email.trim(), pass);
        await f.auth.updateProfile(c.user, { displayName: name.trim() });
        f.auth.sendEmailVerification(c.user).catch(() => {});
        return toUser(c.user);
      } catch (e) { throw new Error(msg(e)); }
    },
    async signIn(email, pass) {
      const f = await load();
      try { return toUser((await f.auth.signInWithEmailAndPassword(f.A, email.trim(), pass)).user); } catch (e) { throw new Error(msg(e)); }
    },
    async google() {
      const f = await load();
      const p = new f.auth.GoogleAuthProvider();
      try { return toUser((await f.auth.signInWithPopup(f.A, p)).user); }
      catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') { await f.auth.signInWithRedirect(f.A, p); return null; }
        throw new Error(msg(e));
      }
    },
    async reset(email) { const f = await load(); try { await f.auth.sendPasswordResetEmail(f.A, email.trim()); } catch (e) { throw new Error(msg(e)); } },
    async resendVerify() { const f = await load(); if (f.A.currentUser) await f.auth.sendEmailVerification(f.A.currentUser); },
    async signOut() { const f = await load(); await f.auth.signOut(f.A); },
    async remove(user) {
      const f = await load();
      try {
        await f.store.deleteDoc(f.store.doc(f.D, 'usuarios', user.uid));
        await f.auth.deleteUser(f.A.currentUser);
        ls.del('ingles.state.' + user.uid);
      } catch (e) { throw new Error(msg(e)); }
    },
    async loadState(uid) {
      try { const f = await load(); const s = await limit(f.store.getDoc(f.store.doc(f.D, 'usuarios', uid)), 15000); return s.exists() ? JSON.parse(s.data().estado) : null; }
      catch (e) { console.warn(e); return null; }
    },
    async saveState(uid, state, u) {
      try { const f = await load(); await f.store.setDoc(f.store.doc(f.D, 'usuarios', uid), { estado: JSON.stringify(state), atualizado: Date.now(), email: ((u && u.email) || '').toLowerCase(), nome: (u && u.name) || '' }); }
      catch (e) { console.warn(e); }
    },
    /* acesso e tutor: coleção acesso/{e-mail} e leitura de usuarios/* pelo tutor */
    /* Quem é tutor fica só nas regras do Firestore (não aparece no código):
       só o tutor consegue listar a coleção acesso; para os outros a leitura é recusada. */
    async isTutor(u) {
      if (!u || !u.verified) return false;
      const f = await load();
      try { await limit(f.store.getDocs(f.store.query(f.store.collection(f.D, 'acesso'), f.store.limit(1))), 15000); return true; }
      catch (e) { if (e && e.code === 'permission-denied') return false; throw new Error('Não consegui falar com o servidor. Confira a internet e tente de novo.'); }
    },
    async access(u) {
      const f = await load(), ref = f.store.doc(f.D, 'acesso', u.email.toLowerCase());
      try {
        const s = await limit(f.store.getDoc(ref), 15000); if (s.exists()) return s.data();
        const d = { status: 'pendente', nome: u.name || '', uid: u.uid, pedido: Date.now() };
        await limit(f.store.setDoc(ref, d), 15000); return d;
      } catch (e) { console.warn(e); return { status: 'pendente', erro: msg(e) }; }
    },
    async listStudents() {
      const f = await load(), me = ((f.A.currentUser && f.A.currentUser.email) || '').toLowerCase();
      try {
        const [a, us] = await Promise.all([f.store.getDocs(f.store.collection(f.D, 'acesso')), f.store.getDocs(f.store.collection(f.D, 'usuarios'))]);
        const byEmail = {};
        us.forEach(d => { const x = d.data(); if (x.email) { let e = null; try { e = x.estado ? JSON.parse(x.estado) : null; } catch (er) {} byEmail[x.email] = { uid: d.id, estado: e, nome: x.nome || '' }; } });
        const out = [];
        a.forEach(d => { const x = d.data(), e = d.id; if (me && e === me) return; const s = byEmail[e] || {};
          out.push({ email: e, uid: s.uid || x.uid || null, nome: x.nome || s.nome || '', status: x.status, pedido: x.pedido || null, avaliacao: x.avaliacao || null, estado: s.estado || null }); });
        return out;
      } catch (e) { throw new Error(msg(e)); }
    },
    async setAccess(email, patch) { const f = await load(); try { await f.store.setDoc(f.store.doc(f.D, 'acesso', email.trim().toLowerCase()), patch, { merge: true }); } catch (e) { throw new Error(msg(e)); } },
    async removeAccess(email) { const f = await load(); try { await f.store.deleteDoc(f.store.doc(f.D, 'acesso', email.trim().toLowerCase())); } catch (e) { throw new Error(msg(e)); } }
  };

  return Object.assign({ remote }, remote ? firebase : local);
})();
