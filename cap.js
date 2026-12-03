/* Mon Temps — module « Mon cap » v10 (refonte du 02/12/2026)
 * Ajouté à la fin de index.html, après l'appli. Il ne modifie pas le code de l'appli : il pose par-dessus
 *   - un écran « Aujourd'hui » épuré (3 priorités, tournage du jour, petites listes), profils Tous et Bilal ;
 *   - un espace « Tournage » (routine, 15 questions, scripts en grand, message d'accord, réglages) ;
 *   - une vue « Semaine » (tournées, tournages, publications, priorités ; on déplace d'un jour à l'autre) ;
 *   - un écran « Plus » (idées, corrections du site, offres, rythme, plan à coller, et les écrans de l'appli).
 * Pour le profil Nelly, rien ne change : l'appli s'affiche comme avant.
 * Données : localStorage « cap:v1 », et, si la synchro de l'appli est réglée, une ligne à part dans tm_state
 * (id = <code>::cap). Les données de l'appli ne sont jamais touchées.
 * Corrections du site : ligne à part <code>::corrections, lue et mise à jour par l'agent Site.
 * Plan du Hub (plan-hub.txt) : P, L, OFFRE, VIDER, et T (tournage) depuis la v10.
 */
(function () {
  'use strict';
  if (window.__capLoaded) return;
  window.__capLoaded = true;

  var KEY = 'cap:v1';
  var MAX_P = 3;
  var JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var ORDRE_JOURS = [1, 2, 3, 4, 5, 6, 0];

  /* ---------- dates ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function parseISO(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); }
  function diffDays(a, b) { return Math.round((parseISO(b) - parseISO(a)) / 86400000); }
  function maj1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function jourCourt(s) {
    var d = parseISO(s);
    return d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '') + ' ' + d.getDate();
  }
  function jourLong(s) {
    var d = parseISO(s);
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function jourNom(s) { return parseISO(s).toLocaleDateString('fr-FR', { weekday: 'long' }); }
  function dateLisible(s) {
    var d = parseISO(s);
    return d.getDate() + '/' + pad(d.getMonth() + 1);
  }
  /* « 2026-11-23 », « 23/11 », « 23/11/2026 » */
  function lireDate(txt) {
    txt = (txt || '').trim();
    var m = txt.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]);
    m = txt.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if (m) {
      var an = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : new Date().getFullYear();
      var res = an + '-' + pad(+m[2]) + '-' + pad(+m[1]);
      if (!m[3] && diffDays(res, today()) > 60) res = (an + 1) + '-' + pad(+m[2]) + '-' + pad(+m[1]);
      return res;
    }
    return null;
  }

  /* ---------- contenu du tournage (doc « Une semaine avec le micro », 02/12/2026) ---------- */
  var QUESTIONS = [
    ['« C\'est quoi TON parfum D\'Or Blanc ? »', '« Les Réunionnais ont choisi » : 8 réponses à la suite'],
    ['« Ta pépite chez D\'Or Blanc, c\'est laquelle ? »', 'Même montage. S\'il répond « la Pépite », garde-le'],
    ['« Décris-le en un seul mot. »', 'Compilation rapide, un mot par plan'],
    ['« On t\'a déjà fait un compliment avec ? Raconte. »', '« Le parfum qui fait le plus de compliments »'],
    ['« Tu m\'as connu comment ? »', 'Le bouche-à-oreille et Snap'],
    ['« Ça fait combien de temps que tu commandes ? Tu as combien de flacons ? »', 'La fidélité : « elle en est à son 12e flacon »'],
    ['« Pourquoi tu commandes chez moi ? »', 'Le service à domicile, dit par eux'],
    ['« La première fois que tu l\'as senti, tu as pensé quoi ? »', 'Les coups de cœur'],
    ['« Sens celui-là sans regarder. Tu le reconnais ? »', 'Réactions à chaud, « devine le parfum »'],
    ['« Tu le mets pour quelle occasion ? »', 'Travail, soirée, mariage : un parfum par moment'],
    ['« Tu l\'offrirais à qui ? »', 'Noël et coffrets, jusqu\'au samedi 19'],
    ['« Ton ami hésite. Tu lui dis quoi, en une phrase ? »', 'Les premières secondes de tes vidéos'],
    ['« Note-le sur 10. »', 'Le classement des best-sellers par les clients'],
    ['« C\'est quoi le parfum qu\'on te pique le plus à la maison ? »', 'Humour : le mari ou la sœur qui se sert'],
    ['« Termine la phrase : D\'Or Blanc, c\'est… »', 'La fin de toutes les vidéos']
  ];
  var Q_FORTES = [1, 4, 9, 12];
  var SCRIPTS = [
    ['Jour 1', 'Sur Snap, plus de 55 000 Réunionnais me suivent. Ici, personne ne me connaît. Alors je repars de zéro. Moi c\'est Bilal, je vends les parfums D\'Or Blanc à La Réunion, et je viens chez toi te les faire sentir avant que tu choisisses. Plus de 2 000 clients, plus de 180 avis 5 étoiles… et ici, zéro abonné. Jour 1. On se revoit dans un mois.', ''],
    ['Pourquoi je viens chez toi', 'On ne tombe pas amoureux d\'un parfum en lisant une fiche. On en tombe amoureux en le sentant. C\'est pour ça que je ne vends pas sur photo : je viens chez toi avec mes flacons, partout sur l\'île. Tu sens, tu prends ton temps, tu choisis, et tu paies à la livraison. Écris-moi sur WhatsApp, je passe.', ''],
    ['Le plus commandé', 'Le parfum que les Réunionnais me commandent le plus ? Noor Beïda. 379 flacons. (pschitt) Je ne vais pas te le décrire : il faut le sentir. Mais mes clients, eux, vont te le dire.', 'Ensuite, le Monteur enchaîne les réponses des clients qui l\'ont choisi.'],
    ['Noël', 'Tu ne sais pas quoi offrir ? J\'ai trois coffrets : L\'Essentiel à 89 €, Le Cocon à 119 €, Le Prestige à 189 €. Tu choisis les parfums dedans, et si tu hésites, je viens te les faire sentir. Commande jusqu\'au samedi 19 décembre, je livre partout sur l\'île jusqu\'au 24.', ''],
    ['Les avis', 'Plus de 180 avis 5 étoiles sur Google, et je ne les ai jamais lus à voix haute. Alors on y va.', 'Ensuite, tu lis trois vrais avis, ta réaction comprise.'],
    ['Une journée de tournée (voix off)', '7 h. Le coffre est chargé. Aujourd\'hui, [nombre] livraisons, secteur [Sud / Nord-Ouest-Est]. Chaque client sent avant de choisir. Viens, je t\'emmène.', 'Et le soir : « [nombre] livraisons. À demain. »']
  ];
  var ACCORD = 'Coucou [prénom], merci pour la petite vidéo de tout à l\'heure !\nTu es d\'accord que je la publie sur Instagram, TikTok, Facebook et Snap, avec ton visage et ta voix ?\nRéponds juste *oui* et c\'est bon. Si un jour tu changes d\'avis, tu me le dis et je la retire.';
  var ROUTINE = [
    ['La remise · 5 s', 'Le sac ou le coffret passe de ta main à la sienne. Que des mains.'],
    ['Le geste · 5 s', 'Le client vaporise ou sent son poignet. Que des mains.'],
    ['La question du jour · 10 s', 'La même pour tous les clients de la journée.']
  ];
  var QUOI_DIRE = [
    '« Je fais des petites vidéos pour Insta et TikTok avec mes clients. C\'est la question du jour : tu me réponds en 10 secondes ? »',
    '« Pas obligé de montrer ta tête : je filme juste tes mains, le parfum et ta voix. »',
    '« Et si ça ne te plaît pas après, tu me le dis et je ne la publie pas. »',
    'S\'il hésite : « Zéro souci, je filme juste le sac. » Et tu passes à la suite.'
  ];
  var JAMAIS = ['Pas d\'enfant.', 'Pas de numéro de maison, de plaque d\'immatriculation ni de nom de quartier.', 'Toujours après la vente, jamais avant.'];
  var REGLAGES = {
    '16': { nom: '16 Pro Max', note: 'Les clips en Log sont gris sur le téléphone : ils sont pour le Monteur, pas pour une story.', l: [['Rôle', 'Les séances prévues'], ['Appli', 'Blackmagic Camera'], ['Cadre', 'Vertical, 4K'], ['Images par seconde', '25'], ['Couleur', 'Apple Log'], ['Format', 'H.265'], ['Balance des blancs', 'Bloquée (Lumière du jour dehors)'], ['Exposition', 'Auto ; 1/50 si une lampe clignote'], ['Aperçu', 'LUT d\'affichage activée']] },
    '14': { nom: '14 Pro Max', note: 'Il reste dans ta poche. Ses fichiers vont dans ton iCloud.', l: [['Rôle', 'La routine de livraison'], ['Appli', 'Blackmagic Camera'], ['Cadre', 'Vertical, 4K'], ['Images par seconde', '25'], ['Couleur', 'Rec.709 (pas de Log sur ce modèle)'], ['Format', 'H.265'], ['Balance des blancs', 'Bloquée'], ['Exposition', 'Auto'], ['Aperçu', 'Normal']] },
    'micro': { nom: 'Micro DJI', note: 'Le client reprend ta question dans sa réponse : « Mon parfum D\'Or Blanc, c\'est Noor Beïda. »', l: [['Où', 'Sur le col du client, à une main de sa bouche'], ['Le second émetteur', 'Sur toi, pour tes questions'], ['Copie de secours', 'Active l\'enregistrement interne'], ['À éviter', 'Le vent et la route : filme à l\'abri'], ['Le client', 'Face à la lumière, téléphone à hauteur des yeux'], ['Avant et après', 'Deux secondes de silence']] }
  };

  /* ---------- état ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function vide() {
    return {
      v: 1, updatedAt: 0, items: [], offres: [], idees: [],
      rythme: { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
    };
  }
  function graine() {
    var s = vide();
    s.rythme = {
      1: ['Tournée Sud'],
      2: ['Tournée Nord · Ouest · Est'],
      3: ['Tournée Sud', 'Soir : le site (1 h, pas plus)'],
      4: ['Tournée Sud'],
      5: [],
      6: [],
      0: ['Tournée Nord · Ouest · Est', '20 min : le plan de la semaine avec le Hub']
    };
    s.updatedAt = Date.now();
    return s;
  }

  var etat = (function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.v === 1) return s; }
    } catch (e) {}
    return null;
  })();
  var premierLancement = !etat;
  if (!etat) etat = graine();
  function completer() {
    if (!etat.idees) etat.idees = [];
    if (!etat.items) etat.items = [];
    if (!etat.offres) etat.offres = [];
    if (!etat.rythme) etat.rythme = vide().rythme;
    if (!etat.filmes) etat.filmes = {};
  }
  completer();

  function garder() { try { localStorage.setItem(KEY, JSON.stringify(etat)); } catch (e) {} }
  function sauver(sansSynchro) {
    etat.updatedAt = Date.now();
    garder();
    if (!sansSynchro) pousserBientot();
    rendre();
  }

  /* Ce qui n'est pas fait glisse au jour même ; on garde le jour d'origine. Ménage des vieux « faits ».
     Un tournage (T) reste sur son jour : sa question du jour ne vaut que ce jour-là. */
  function normaliser() {
    var t = today(), change = false;
    /* réparation (19/11) : une ancienne version a pu créer des doubles dont le texte contient « | détail » */
    etat.items = etat.items.filter(function (it) {
      if (!it.hub || String(it.text).indexOf(' | ') < 0) return true;
      var morceaux = String(it.text).split(' | '), base = morceaux[0].trim();
      var jumeau = etat.items.some(function (x) { return x !== it && x.text === base && (x.date === it.date || x.orig === it.date || x.date === it.orig); });
      change = true;
      if (jumeau) return false;
      it.text = base; it.detail = morceaux.slice(1).join(' | ').replace(/\\n/g, '\n'); return true;
    });
    etat.items.forEach(function (it) {
      /* un appareil resté sur l'ancienne version a pu reporter un tournage : on le remet sur son jour */
      if (it.type === 'T') { if (it.orig) { it.date = it.orig; it.orig = null; change = true; } return; }
      if (!it.done && it.date < t) { if (!it.orig) it.orig = it.date; it.date = t; change = true; }
    });
    var avant = etat.items.length;
    etat.items = etat.items.filter(function (it) {
      if (it.type === 'T') return diffDays(it.date, t) <= 30;
      return !(it.done && diffDays(it.date, t) > 60);
    });
    if (etat.items.length !== avant) change = true;
    Object.keys(etat.filmes || {}).forEach(function (d) { if (diffDays(d, t) > 14) { delete etat.filmes[d]; change = true; } });
    if (change) { garder(); pousserBientot(); }
  }

  function itemsDuJour(date, type) {
    return etat.items.filter(function (it) { return it.date === date && it.type === type; })
      .sort(function (a, b) { return ((a.done ? 1 : 0) - (b.done ? 1 : 0)) || ((a.ordre || 0) - (b.ordre || 0)); });
  }
  function nbP(date) { return etat.items.filter(function (it) { return it.date === date && it.type === 'P'; }).length; }

  function ajouter(type, date, text) {
    text = (text || '').trim();
    if (!text) return 'vide';
    if (type === 'P' && nbP(date) >= MAX_P) return 'plein';
    etat.items.push({ id: uid(), type: type, date: date, text: text, done: false, maj: Date.now(), ordre: Date.now() });
    sauver();
    return 'ok';
  }
  function trouver(id) { for (var i = 0; i < etat.items.length; i++) if (etat.items[i].id === id) return etat.items[i]; return null; }
  function deplacer(id, date) {
    var it = trouver(id); if (!it) return 'ok';
    if (it.type === 'P' && it.date !== date && nbP(date) >= MAX_P) return 'plein';
    it.date = date; it.orig = null; it.maj = Date.now(); sauver(); return 'ok';
  }

  function offresActives() {
    var t = today();
    return etat.offres.filter(function (o) { return o.fin >= t && diffDays(t, o.debut) <= 3; })
      .sort(function (a, b) { return a.debut < b.debut ? -1 : 1; });
  }

  /* ---------- synchro (même Supabase que l'appli, ligne à part) ---------- */
  function cfg() {
    try {
      var url = localStorage.getItem('tm:sb_url'), key = localStorage.getItem('tm:sb_key'), code = localStorage.getItem('tm:sb_code');
      if (url && key && code && /^https:\/\//.test(url)) return { url: url.replace(/\/+$/, ''), key: key, id: code + '::cap' };
    } catch (e) {}
    return null;
  }
  var synchro = 'local';
  function entetes(c) {
    return { 'apikey': c.key, 'Authorization': 'Bearer ' + c.key, 'Content-Type': 'application/json' };
  }
  function tirer() {
    var c = cfg(); if (!c || !window.fetch) { synchro = 'local'; return Promise.resolve(); }
    return fetch(c.url + '/rest/v1/tm_state?select=data&id=eq.' + encodeURIComponent(c.id), { headers: entetes(c) })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (rows) {
        synchro = 'ok';
        if (!rows || !rows.length) { if (!premierLancement || etat.items.length) pousser(); return; }
        var d = rows[0].data; if (typeof d === 'string') d = JSON.parse(d);
        if (d && d.v === 1 && (premierLancement || d.updatedAt > etat.updatedAt)) {
          etat = d; premierLancement = false; completer();
          garder();
          rendre();
        } else if (d && d.updatedAt < etat.updatedAt) { pousser(); }
        premierLancement = false;
      })
      .catch(function () { synchro = 'erreur'; });
  }
  function pousser() {
    var c = cfg(); if (!c || !window.fetch) return;
    var h = entetes(c); h['Prefer'] = 'resolution=merge-duplicates';
    fetch(c.url + '/rest/v1/tm_state', {
      method: 'POST', headers: h,
      body: JSON.stringify({ id: c.id, data: JSON.stringify(etat), updated_at: new Date().toISOString() })
    }).then(function (r) { synchro = r.ok ? 'ok' : 'erreur'; }).catch(function () { synchro = 'erreur'; });
  }
  var minuteur = null;
  function pousserBientot() { clearTimeout(minuteur); minuteur = setTimeout(pousser, 1200); }

  /* ---------- styles ---------- */
  var CSS = [
    /* --- panneau « Mon cap » (idées, corrections, offres, rythme, plan) : inchangé --- */
    '.cap-label{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:750;letter-spacing:1.2px;text-transform:uppercase;color:var(--accent-d);margin:10px 0 6px;}',
    '.cap-label .cap-count{color:var(--text-soft);letter-spacing:0;text-transform:none;font-weight:650;}',
    '.cap-row{display:flex;align-items:flex-start;gap:10px;padding:8px 2px;border-top:1px solid var(--border);}',
    '.cap-row:first-of-type{border-top:0;}',
    '.cap-row .cap-text{flex:1;font-size:15px;line-height:1.35;word-break:break-word;}',
    '.cap-tag{font-size:11px;font-weight:700;color:var(--accent-d);background:var(--surface-2);border-radius:6px;padding:2px 6px;margin-left:6px;white-space:nowrap;}',
    '.cap-more{border:0;background:transparent;color:var(--text-soft);font-size:18px;line-height:1;padding:0 4px;cursor:pointer;}',
    '.cap-vide{font-size:14px;color:var(--text-soft);padding:6px 2px;}',
    '.cap-form{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;}',
    '.cap-form input[type=text]{flex:1 1 180px;min-width:0;border:1px solid var(--border);border-radius:10px;padding:9px 11px;font-size:15px;background:var(--bg);color:var(--text);}',
    '.cap-form input[type=date],.cap-form select{border:1px solid var(--border);border-radius:10px;padding:8px;font-size:14px;background:var(--bg);color:var(--text);}',
    '.cap-msg{font-size:13px;color:var(--accent-d);margin-top:6px;font-weight:650;}',
    '.cap-overlay{position:fixed;inset:0;z-index:9999;background:rgba(20,16,12,.45);display:flex;align-items:flex-end;justify-content:center;}',
    '.cap-sheet{background:var(--bg);color:var(--text);width:100%;max-width:760px;max-height:92vh;border-radius:22px 22px 0 0;display:flex;flex-direction:column;overflow:hidden;font-family:inherit;}',
    '@media(min-width:761px){.cap-overlay{align-items:center;}.cap-sheet{border-radius:22px;max-height:88vh;}}',
    '.cap-sheet-head{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 8px;flex-shrink:0;}',
    '.cap-sheet-head h2{margin:0;font-size:21px;font-weight:800;}',
    '.cap-x{border:0;background:var(--surface-2);color:var(--text);width:34px;height:34px;border-radius:50%;font-size:18px;cursor:pointer;}',
    '.cap-tabs{display:flex;gap:6px;padding:4px 18px 10px;overflow-x:auto;flex-shrink:0;}',
    '.cap-tab{border:1px solid var(--border);background:var(--surface);color:var(--text);border-radius:999px;padding:7px 13px;font-size:13.5px;font-weight:650;cursor:pointer;white-space:nowrap;}',
    '.cap-tab.on{background:var(--accent);border-color:var(--accent);color:#fff;}',
    '.cap-body{flex:1;min-height:0;overflow-y:auto;padding:4px 18px 28px;-webkit-overflow-scrolling:touch;}',
    '.cap-offre-l{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:11px 13px;margin-bottom:10px;}',
    '.cap-offre-l .cap-o-t{flex:1;}',
    '.cap-offre-l b{display:block;font-size:15px;}',
    '.cap-offre-l small{color:var(--text-soft);font-size:13px;}',
    '.cap-etat{font-size:12px;font-weight:700;border-radius:999px;padding:3px 9px;background:var(--surface-2);color:var(--text-soft);white-space:nowrap;}',
    '.cap-etat.encours{background:var(--accent);color:#fff;}',
    '.cap-rj{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;}',
    '.cap-rj label{width:92px;flex-shrink:0;font-weight:700;font-size:14px;padding-top:9px;}',
    '.cap-rj textarea,.cap-plan textarea{flex:1;width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:14px;font-family:inherit;background:var(--surface);color:var(--text);resize:vertical;}',
    '.cap-plan textarea{min-height:170px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;}',
    '.cap-aide{font-size:13px;color:var(--text-soft);line-height:1.5;margin:6px 0 10px;}',
    '.cap-aide code{background:var(--surface-2);border-radius:5px;padding:1px 5px;}',
    '.cap-prev{margin-top:10px;font-size:14px;}',
    '.cap-prev div{padding:5px 0;border-top:1px solid var(--border);}',
    '.cap-prev .err{color:#C0392B;}',
    '.cap-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;}',
    '.cap-corr{border:1px solid var(--border);border-radius:14px;padding:10px 12px;margin:8px 0;background:var(--surface);}',
    '.cap-corr .cap-corr-t{font-size:15px;line-height:1.4;word-break:break-word;}',
    '.cap-corr .cap-corr-p{font-size:12px;font-weight:700;color:var(--text-soft);margin-bottom:3px;}',
    '.cap-corr .cap-corr-r{font-size:13.5px;line-height:1.45;background:var(--surface-2);border-radius:10px;padding:8px 10px;margin-top:8px;word-break:break-word;}',
    '.cap-corr .cap-corr-r a{color:var(--accent-d);font-weight:700;}',
    '.cap-st{display:inline-block;font-size:11px;font-weight:750;border-radius:999px;padding:2px 8px;margin-left:6px;white-space:nowrap;background:var(--surface-2);color:var(--text-soft);}',
    '.cap-st.a_valider{background:var(--accent);color:#fff;}',
    '.cap-st.refaire{background:#c0392b;color:#fff;}',
    '.cap-st.en_ligne{background:#2e7d32;color:#fff;}',
    '.cap-corr-page{width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:10px;padding:9px 11px;font-size:15px;background:var(--surface);color:var(--text);margin-bottom:6px;}',
    '.cap-idee textarea{width:100%;box-sizing:border-box;border:1px solid var(--border);border-radius:12px;padding:10px 12px;font-size:16px;font-family:inherit;background:var(--surface);color:var(--text);min-height:96px;resize:vertical;}',
    '.cap-menu{position:fixed;inset:0;z-index:10000;background:rgba(20,16,12,.35);display:flex;align-items:flex-end;justify-content:center;}',
    '.cap-menu-box{background:var(--surface);color:var(--text);width:100%;max-width:420px;border-radius:18px 18px 0 0;padding:10px 12px 22px;}',
    '.cap-menu-box button{display:block;width:100%;text-align:left;border:0;background:transparent;color:var(--text);font-size:16px;padding:13px 10px;border-radius:10px;cursor:pointer;}',
    '.cap-menu-box button:hover{background:var(--surface-2);}',
    '.cap-menu-box .danger{color:#C0392B;}',
    '.cap-menu-box .cap-menu-t{font-size:13px;color:var(--text-soft);padding:6px 10px 8px;}',

    /* --- v10 : couleurs en plus (les autres viennent de l'appli) --- */
    '.tm-app{--cx-line:#CDC4B6;--cx-film:#2A6E73;--cx-pub:#73559F;--cx-ok:#3E8E5A;--cx-on:#fff;--cx-nav:64px;}',
    '.tm-app[data-theme="dark"]{--cx-line:#5C5349;--cx-film:#74BCC0;--cx-pub:#B9A0DE;--cx-ok:#58A876;--cx-on:#1B1A18;}',

    /* --- l'appli d'origine, quand la nouvelle interface est active (profils Tous et Bilal) --- */
    'html.cap-on .tm-nav{display:none!important;}',
    'html.cap-on.cap-today .tm-topbar,html.cap-on.cap-today .tm-today-head{display:none!important;}',
    'html.cap-on .tm-main{padding-bottom:calc(var(--cx-nav) + 56px + env(safe-area-inset-bottom,0px));}',
    '@media(min-width:761px){html.cap-on .tm-shell{padding-left:212px;}html.cap-on .tm-main{padding-bottom:60px;}}',

    /* --- base --- */
    '.capx,.capx *{box-sizing:border-box;}',
    '.capx button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent;}',
    '.capx h1,.capx h2,.capx h3,.capx p{margin:0;}',
    '.capx :focus-visible{outline:2px solid var(--accent-d);outline-offset:2px;border-radius:8px;}',
    '.capx svg{flex:none;display:block;}',

    /* --- barre de navigation --- */
    '.capx-nav{position:fixed;left:0;right:0;bottom:0;z-index:30;display:grid;grid-template-columns:repeat(4,1fr);background:var(--surface);border-top:1px solid var(--border);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));color:var(--text);}',
    '.capx-nav .capx-marque,.capx-nav .capx-nav-d{display:none;}',
    '.capx-nav button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;color:var(--text-soft);font-size:11.5px;font-weight:650;border-radius:14px;}',
    '.capx-nav button.on{color:var(--accent-d);}',
    '.capx-nav button.on svg{stroke-width:2.4;}',
    '.capx-pastille{position:absolute;top:8px;left:calc(50% + 8px);width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 2px var(--surface);}',
    '@media(min-width:761px){',
    '.capx-nav{top:0;right:auto;bottom:0;width:212px;display:flex;flex-direction:column;gap:4px;padding:22px 14px;border-top:0;border-right:1px solid var(--border);}',
    '.capx-nav .capx-marque{display:flex;align-items:center;gap:10px;padding:6px 10px 18px;font-weight:700;font-size:16px;}',
    '.capx-nav .capx-marque i{width:22px;height:22px;border-radius:7px;background:linear-gradient(135deg,#F7A6C2,#E0795F);}',
    '.capx-nav .capx-nav-d{display:flex;}',
    '.capx-nav button{flex-direction:row;justify-content:flex-start;gap:12px;min-height:0;padding:11px 12px;font-size:14.5px;border-radius:12px;}',
    '.capx-nav button:hover{background:var(--surface-2);color:var(--text);}',
    '.capx-nav button.on{background:var(--accent);color:#fff;}',
    '.capx-nav .capx-sep{height:1px;background:var(--border);margin:8px 6px;display:block;}',
    '.capx-pastille{top:16px;left:auto;right:12px;}',
    '}',
    '.capx-nav .capx-sep{display:none;}',
    '@media(min-width:761px){.capx-nav .capx-sep{display:block;}}',

    /* --- écrans plein cadre (Tournage, Semaine, Plus) --- */
    '.capx-screen{position:fixed;inset:0 0 calc(var(--cx-nav) + env(safe-area-inset-bottom,0px)) 0;z-index:25;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--bg);color:var(--text);}',
    '.capx-in{max-width:660px;margin:0 auto;padding:calc(20px + env(safe-area-inset-top,0px)) 18px 110px;}',
    '@media(min-width:761px){.capx-screen{left:212px;bottom:0;}.capx-in{padding:30px 30px 80px;}}',
    '.capx-jour{max-width:660px;margin:0 0 28px;color:var(--text);}',

    /* --- titres --- */
    '.capx-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;}',
    '.capx-eyebrow{font-size:13px;font-weight:700;color:var(--accent-d);letter-spacing:.2px;}',
    '.capx h1{font-size:30px;line-height:1.1;font-weight:800;letter-spacing:-.6px;}',
    '.capx-ctx{margin-top:8px!important;font-size:14.5px;line-height:1.4;color:var(--text-soft);font-weight:550;}',
    '.capx-pill{flex:none;display:inline-flex!important;align-items:center;gap:6px;padding:8px 12px!important;border-radius:999px;background:var(--surface)!important;border:1px solid var(--border)!important;font-size:13.5px;font-weight:700;}',
    '.capx-pill svg{transform:rotate(90deg);color:var(--text-soft);}',
    '.capx-etat{width:8px;height:8px;border-radius:50%;background:var(--cx-line);}',
    '.capx-etat.online{background:var(--cx-ok);}.capx-etat.error{background:#C0392B;}.capx-etat.connecting{background:#B7791F;}',
    '.capx-sec{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:30px 0 6px;}',
    '.capx-sec h2{font-size:19px;font-weight:780;letter-spacing:-.2px;}',
    '.capx-cnt{font-size:14px;font-weight:700;color:var(--text-soft);font-variant-numeric:tabular-nums;}',
    '.capx-cnt.plein{color:var(--cx-ok);}',
    '.capx-vide{font-size:14.5px;color:var(--text-soft);padding:10px 0;}',
    '.capx-avis{display:flex!important;align-items:center;justify-content:space-between;gap:10px;width:100%;margin-top:16px!important;padding:12px 14px!important;border-radius:14px;background:var(--surface)!important;border:1px solid var(--accent)!important;font-size:14.5px;font-weight:700;}',
    '.capx-reste{font-size:19px;font-weight:780;letter-spacing:-.2px;margin:34px 0 0!important;}',

    /* --- lignes --- */
    '.capx-list > * + *{border-top:1px solid var(--border);}',
    '.capx-sw{position:relative;overflow:hidden;touch-action:pan-y;border-radius:12px;}',
    '.capx-sw-bg{position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;padding:0 14px;font-weight:750;font-size:14px;visibility:hidden;}',
    '.capx-sw-bg span{display:inline-flex;align-items:center;gap:6px;}',
    '.capx-sw.g .capx-sw-bg{visibility:visible;background:var(--cx-ok);color:var(--cx-on);}.capx-sw.g .capx-sw-d{visibility:hidden;}',
    '.capx-sw.d .capx-sw-bg{visibility:visible;background:var(--surface-2);color:var(--text);}.capx-sw.d .capx-sw-g{visibility:hidden;}',
    '.capx-row{position:relative;display:flex;align-items:center;gap:14px;min-height:64px;padding:9px 0;background:var(--bg);transition:transform .18s ease;}',
    '.capx-sw.tire .capx-row{transition:none;}',
    '.capx-ck{position:relative;flex:none;width:30px;height:30px;border:2px solid var(--cx-line)!important;border-radius:9px;display:flex!important;align-items:center;justify-content:center;color:var(--cx-on)!important;background:var(--surface)!important;transition:background .15s,border-color .15s,transform .15s;}',
    '.capx-ck::after{content:"";position:absolute;inset:-10px;}',
    '.capx-ck.rond{border-radius:50%;}',
    '.capx-ck.on{background:var(--accent)!important;border-color:var(--accent)!important;}',
    '.capx-ck:active{transform:scale(.9);}',
    '.capx-ck.petit{width:24px;height:24px;border-radius:50%;}',
    '.capx-main{flex:1;min-width:0;display:flex!important;flex-direction:column;gap:2px;padding:3px 0!important;}',
    '.capx-t{font-size:16.5px;line-height:1.3;font-weight:600;overflow-wrap:anywhere;}',
    '.capx-row.fait .capx-t{text-decoration:line-through;color:var(--text-soft);font-weight:500;}',
    '.capx-m{font-size:13px;color:var(--text-soft);font-weight:550;}',
    '.capx-chev{flex:none;color:var(--text-soft);transition:transform .18s;}',
    '.capx-chev.haut{transform:rotate(90deg);}',
    '.capx-tag{display:inline-block;font-size:11.5px;font-weight:750;border-radius:6px;padding:1px 6px;background:var(--surface-2);color:var(--text-soft);margin-right:6px;}',
    '.capx-tag.acc{background:var(--accent);color:#fff;}',
    '.capx-gl{flex:none;width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;}',
    '.capx-gl.film{color:var(--cx-film);background:rgba(42,110,115,.15);}',
    '.capx-gl.pub{color:var(--cx-pub);background:rgba(115,85,159,.16);}',
    '.capx-mv{flex:none;width:44px;height:44px;display:flex!important;align-items:center;justify-content:center;color:var(--text-soft)!important;border-radius:12px;margin-right:-8px!important;}',
    '.capx-mv.on{background:var(--accent)!important;color:#fff!important;}',

    /* --- détail d'une ligne --- */
    '.capx-detail{margin:0 0 12px 44px;padding:12px 14px;background:var(--surface-2);border-radius:14px;}',
    '.capx-note{font-size:14px;line-height:1.45;color:var(--text-soft);margin-bottom:4px!important;}',
    '.capx-part{font-size:12.5px;font-weight:780;letter-spacing:.8px;text-transform:uppercase;color:var(--text-soft);margin:10px 0 2px!important;}',
    '.capx-step{display:flex;align-items:flex-start;gap:11px;padding:8px 0;}',
    '.capx-step-b{flex:1;min-width:0;}',
    '.capx-step-t{font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:anywhere;}',
    '.capx-step.fait .capx-step-t{text-decoration:line-through;color:var(--text-soft);font-weight:500;}',
    '.capx-step-s{font-size:13.5px;line-height:1.4;color:var(--text-soft);margin-top:2px;overflow-wrap:anywhere;}',
    '.capx-pre{white-space:pre-wrap;word-break:break-word;font-family:inherit;font-size:13.5px;line-height:1.45;margin:6px 0 0;padding:10px 12px;background:var(--surface);border-radius:10px;}',
    '.capx-lien{font-size:13px!important;font-weight:700;color:var(--accent-d)!important;margin-top:3px!important;}',
    '.capx-btn{flex:none;display:inline-flex!important;align-items:center;justify-content:center;gap:6px;padding:10px 15px!important;border-radius:999px;background:var(--accent)!important;color:#fff!important;font-weight:750;font-size:14.5px;}',
    '.capx-btn.creux{background:transparent!important;color:var(--text)!important;box-shadow:inset 0 0 0 1.5px var(--cx-line);}',
    '.capx-btn.petit{padding:7px 11px!important;font-size:13px;}',
    '.capx-btn.grand{width:100%;padding:16px!important;font-size:17px;border-radius:18px;}',
    '.capx-btn.film{background:var(--cx-film)!important;color:var(--bg)!important;}',
    '.capx-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--cx-line);}',
    '.capx-acts .danger{color:#C0392B!important;}',

    /* --- carte tournage --- */
    '.capx-tcard{background:var(--surface);border:1px solid var(--border);border-radius:22px;padding:0 16px;}',
    '.capx-tcard .capx-row{background:var(--surface);}',
    '.capx-tcard > * + *{border-top:1px solid var(--border);}',
    '.capx-tcard .capx-detail{background:var(--bg);margin-left:0;}',
    '.capx-tq{display:flex!important;flex-direction:column;gap:9px;width:100%;padding:18px 0 17px!important;}',
    '.capx-tq-l{font-size:12.5px;font-weight:780;letter-spacing:1px;text-transform:uppercase;color:var(--cx-film);}',
    '.capx-tq-t{font-size:23px;line-height:1.2;font-weight:780;letter-spacing:-.3px;}',
    '.capx-tq-b{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:750;color:var(--cx-film);}',
    '.capx-tnote{padding:12px 0;font-size:14px;line-height:1.45;color:var(--text-soft);}',

    /* --- tournage --- */
    '.capx-num{flex:none;width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--cx-line);display:flex;align-items:center;justify-content:center;font-weight:750;font-size:14.5px;}',
    '.capx-num.fort{background:var(--cx-film);color:var(--bg);box-shadow:none;}',
    '.capx-compteur{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;padding:10px 12px 10px 16px;background:var(--surface);border:1px solid var(--border);border-radius:18px;}',
    '.capx-compteur b{font-size:15px;}.capx-compteur small{display:block;font-size:12.5px;color:var(--text-soft);font-weight:550;}',
    '.capx-pm{display:flex;align-items:center;gap:6px;}',
    '.capx-pm button{width:46px;height:46px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--cx-line);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600;}',
    '.capx-pm button.plus{background:var(--cx-film);color:var(--bg);box-shadow:none;}',
    '.capx-pm output{min-width:34px;text-align:center;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;}',
    '.capx-fold{display:flex!important;align-items:center;justify-content:space-between;width:100%;padding:14px 0!important;font-size:15.5px;font-weight:650;}',
    '.capx-fold-c{padding:0 0 12px;font-size:15px;line-height:1.45;}',
    '.capx-fold-c p{padding:7px 0;}',
    '.capx-fold-c p + p{border-top:1px dashed var(--border);}',
    '.capx-back{display:inline-flex!important;align-items:center;gap:4px;font-size:15px;font-weight:700;color:var(--accent-d)!important;padding:6px 8px 6px 0!important;margin:-6px 0 8px -4px!important;}',
    '.capx-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;background:var(--surface-2);border-radius:14px;margin:16px 0 6px;}',
    '.capx-seg button{text-align:center;padding:10px 4px;border-radius:11px;font-size:13.5px;font-weight:700;color:var(--text-soft);}',
    '.capx-seg button.on{background:var(--surface);color:var(--text);box-shadow:0 1px 4px var(--shadow);}',
    '.capx-kv{display:flex;justify-content:space-between;gap:16px;padding:13px 0;font-size:15px;line-height:1.35;}',
    '.capx-kv span:first-child{color:var(--text-soft);font-weight:550;flex:none;}',
    '.capx-kv span:last-child{font-weight:700;text-align:right;min-width:0;overflow-wrap:anywhere;}',
    '.capx-field{width:100%;padding:14px 16px;border-radius:16px;border:1.5px solid var(--cx-line);background:var(--surface);color:var(--text);font:inherit;font-size:17px;}',
    '.capx-msg{white-space:pre-wrap;margin:14px 0;padding:16px;border-radius:18px;background:var(--surface);border:1px solid var(--border);font-size:15.5px;line-height:1.45;}',
    '.capx-msg mark{background:rgba(224,121,95,.24);color:inherit;border-radius:5px;padding:0 3px;}',
    '.capx-hint{font-size:13.5px;line-height:1.45;color:var(--text-soft);margin-top:10px!important;}',

    /* --- semaine --- */
    '.capx-semnav{display:flex;gap:6px;}',
    '.capx-semnav button{width:42px;height:42px;border-radius:50%;background:var(--surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;}',
    '.capx-semnav button:disabled{opacity:.35;}',
    '.capx-strip{position:sticky;top:0;z-index:3;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;padding:12px 0 10px;background:var(--bg);}',
    '.capx-wd{display:flex!important;flex-direction:column;align-items:center;gap:2px;padding:8px 0 9px!important;border-radius:14px;background:var(--surface)!important;box-shadow:inset 0 0 0 1px var(--border);}',
    '.capx-wd.auj{box-shadow:inset 0 0 0 2px var(--accent);}',
    '.capx-wd.pose{box-shadow:inset 0 0 0 2px var(--accent);background:rgba(224,121,95,.14)!important;}',
    '.capx-wd.complet{opacity:.38;}',
    '.capx-wd-j{font-size:11px;font-weight:750;color:var(--text-soft);text-transform:capitalize;}',
    '.capx-wd-n{font-size:18px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;}',
    '.capx-wd-t{font-size:10px;font-weight:700;color:var(--text-soft);min-height:14px;}',
    '.capx-wd-m{display:flex;gap:2px;height:6px;margin-top:2px;}','.capx-wd-m .capx-pt{width:6px;height:6px;}',
    '.capx-pt{width:7px;height:7px;border-radius:50%;display:block;}',
    '.capx-pt.p{box-shadow:inset 0 0 0 1.5px var(--accent);}.capx-pt.p.ok{background:var(--accent);}',
    '.capx-pt.t{background:var(--cx-film);}.capx-pt.u{background:var(--cx-pub);}',
    '.capx-chips{display:flex;gap:5px;flex-wrap:wrap;margin:4px 0;}',
    '.capx-chips.ligne{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;}',
    '.capx-chip{flex:none;display:inline-flex!important;align-items:center;gap:6px;padding:7px 10px!important;border-radius:999px;box-shadow:inset 0 0 0 1.5px var(--border);font-size:12.5px;font-weight:700;color:var(--text-soft)!important;}',
    '.capx-chip.on{background:var(--text)!important;color:var(--bg)!important;box-shadow:none;}',
    '.capx-handbar{position:sticky;top:88px;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-radius:14px;background:var(--text);color:var(--bg);font-size:14px;font-weight:650;margin-bottom:6px;}',
    '.capx-handbar button{font-weight:800;text-decoration:underline;flex:none;color:var(--bg)!important;}',
    '.capx-wday{padding:18px 0 4px;scroll-margin-top:104px;}',
    '.capx-wday + .capx-wday{border-top:1px solid var(--border);}',
    '.capx-wday-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:2px;}',
    '.capx-wday-h h3{font-size:18px;font-weight:780;letter-spacing:-.2px;}',
    '.capx-wday-r{margin-left:auto;font-size:13px;font-weight:650;color:var(--text-soft);text-align:right;}',
    '.capx-wday-plus{width:36px;height:36px;border-radius:50%;display:flex!important;align-items:center;justify-content:center;color:var(--text-soft)!important;box-shadow:inset 0 0 0 1.5px var(--border);}',
    '.capx-wday .capx-row{min-height:56px;}',
    '.capx-wday .capx-row.enmain{background:var(--surface-2);border-radius:12px;padding-left:8px;padding-right:8px;}',

    /* --- plus --- */
    '.capx-grp{margin-top:26px;}',
    '.capx-grp h2{font-size:13px;font-weight:780;letter-spacing:1px;text-transform:uppercase;color:var(--text-soft);margin-bottom:4px;}',
    '.capx-lrow{display:flex!important;align-items:center;gap:12px;width:100%;min-height:56px;padding:8px 0!important;}',
    '.capx-lrow + .capx-lrow{border-top:1px solid var(--border);}',
    '.capx-lrow > span{flex:1;font-size:16.5px;font-weight:600;}',
    '.capx-lrow > span{white-space:nowrap;}','.capx-lrow small{font-size:13px;color:var(--text-soft);font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.capx-lrow svg{color:var(--text-soft);}',

    /* --- bouton + --- */
    '.capx-fab{position:fixed;right:18px;bottom:calc(var(--cx-nav) + 18px + env(safe-area-inset-bottom,0px));z-index:28;width:58px;height:58px;border-radius:50%;background:var(--accent)!important;color:#fff!important;display:flex!important;align-items:center;justify-content:center;box-shadow:0 8px 22px var(--shadow);border:0;cursor:pointer;}',
    '@media(min-width:761px){.capx-fab{bottom:28px;right:28px;}}',

    /* --- feuilles --- */
    '.capx-scrim{position:fixed;inset:0;z-index:10000;background:rgba(20,16,12,.45);display:flex;align-items:flex-end;justify-content:center;}',
    '.capx-feuille{width:100%;max-width:560px;max-height:88vh;overflow-y:auto;background:var(--bg);color:var(--text);border-radius:26px 26px 0 0;padding:10px 18px calc(24px + env(safe-area-inset-bottom,0px));}',
    '@media(min-width:761px){.capx-scrim{align-items:center;}.capx-feuille{border-radius:26px;}}',
    '.capx-grab{width:40px;height:5px;border-radius:3px;background:var(--cx-line);margin:0 auto 14px;}',
    '.capx-feuille h2{font-size:21px;font-weight:800;margin-bottom:12px;}',
    '.capx-feuille .capx-btn.grand{margin-top:14px!important;}',
    '.capx-err{font-size:13.5px;font-weight:700;color:var(--accent-d);margin-top:8px!important;min-height:18px;}',
    '.capx-feuille textarea{width:100%;min-height:150px;border-radius:14px;border:1.5px solid var(--cx-line);background:var(--surface);color:var(--text);font:inherit;font-size:14.5px;padding:12px;}',
    '.capx-date{border:1.5px solid var(--border);border-radius:999px;padding:6px 10px;font:inherit;font-size:13px;font-weight:700;background:transparent;color:var(--text);}',

    /* --- lecture en grand --- */
    '.capx-reader{position:fixed;inset:0;z-index:10001;background:var(--text);color:var(--bg);display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 20px env(safe-area-inset-bottom,0px);}',
    '.capx-r-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 0 6px;}',
    '.capx-r-top > span:last-child{display:flex;gap:8px;}',
    '.capx-rb{width:46px;height:46px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(128,128,128,.55);display:flex!important;align-items:center;justify-content:center;font-weight:800;font-size:15px;}',
    '.capx-r-c{font-size:14px;font-weight:700;opacity:.75;font-variant-numeric:tabular-nums;}',
    '.capx-r-body{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;padding:14px 0 20px;touch-action:pan-y;max-width:760px;width:100%;margin:0 auto;}',
    '.capx-r-body.milieu{justify-content:center;}',
    '.capx-r-l{font-size:13px;font-weight:780;letter-spacing:1.2px;text-transform:uppercase;opacity:.7;margin-bottom:14px!important;}',
    '.capx-r-t{font-weight:780;line-height:1.16;letter-spacing:-.4px;overflow-wrap:anywhere;}',
    '.capx-r-t.script{font-weight:650;line-height:1.36;letter-spacing:0;}',
    '.capx-r-n{font-size:15px;line-height:1.4;opacity:.7;margin-top:18px!important;font-weight:550;}',
    '.capx-r-nav{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 0 18px;max-width:760px;width:100%;margin:0 auto;}',
    '.capx-r-nav button{min-height:58px;border-radius:18px;box-shadow:inset 0 0 0 1.5px rgba(128,128,128,.55);display:flex;align-items:center;justify-content:center;gap:6px;font-size:16px;font-weight:750;}',
    '.capx-r-nav button:disabled{opacity:.3;}',

    '.capx-toast{position:fixed;left:14px;right:14px;bottom:calc(var(--cx-nav) + 14px + env(safe-area-inset-bottom,0px));z-index:10002;max-width:520px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;border-radius:16px;background:var(--text);color:var(--bg);font-size:14.5px;font-weight:650;box-shadow:0 8px 24px var(--shadow);}',
    '.capx-toast button{font-weight:800;text-decoration:underline;flex:none;color:var(--bg)!important;}',
    '@media (prefers-reduced-motion: reduce){.capx *{transition:none!important;}}'
  ].join('\n');

  /* ---------- petits outils de rendu ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ICONES = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    film: '<path d="M15 10l4.6-2.3A1 1 0 0 1 21 8.6v6.8a1 1 0 0 1-1.4.9L15 14"/><rect x="3" y="6" width="12" height="12" rx="2.5"/>',
    cal: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    mois: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 10h18M9 14h.01M15 14h.01M9 18h.01"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.7 12.4a1.5 1.5 0 0 0 1.5 1.1h8.9a1.5 1.5 0 0 0 1.4-1.1L21 8H6"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    move: '<path d="M7 8l-4 4 4 4M17 8l4 4-4 4M3 12h18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
  };
  function ic(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[n] + '</svg>'; }

  /* ---------- le détail d'une ligne ----------
     Une phrase, des étapes à cocher (« - titre :: précision »), des parties (« # titre »), des textes à copier ([[ … ]]). */
  function lireDetail(txt) {
    var copies = [];
    txt = String(txt || '').replace(/\[\[([\s\S]*?)\]\]/g, function (m, c) { copies.push(c.trim()); return '\n§' + (copies.length - 1) + '§\n'; });
    var racine = { titre: '', notes: [], etapes: [] }, parts = [racine], cur = racine;
    txt.split('\n').forEach(function (l) {
      l = l.trim(); if (!l) return;
      var m = l.match(/^§(\d+)§$/);
      if (m) { cur.etapes.push({ copie: copies[+m[1]] }); return; }
      if (l.charAt(0) === '#') { cur = { titre: l.replace(/^#+\s*/, ''), notes: [], etapes: [] }; parts.push(cur); return; }
      if (l.slice(0, 2) === '- ') { var x = l.slice(2).split(' :: '); cur.etapes.push({ titre: x[0].trim(), sous: x.slice(1).join(' :: ').trim() }); return; }
      cur.notes.push(l);
    });
    return parts;
  }
  function etapesDe(it) {
    var n = 0, f = 0, fait = it.etapes || {};
    lireDetail(it.detail).forEach(function (p, s) { p.etapes.forEach(function (e) { if (e.copie) return; n++; if (fait[s + ':' + e.titre]) f++; }); });
    return { n: n, f: f };
  }
  var ouverts = {}, copieBlocs = {};
  function htmlEtape(it, cle, e, copie, suffixe) {
    var ok = !!(it.etapes && it.etapes[cle]), kc = it.id + ':' + cle, vu = !!ouverts['c' + kc];
    if (copie) copieBlocs[kc] = copie;
    return '<div class="capx-step' + (ok ? ' fait' : '') + '">' +
      '<button class="capx-ck petit' + (ok ? ' on' : '') + '" data-cx="etape" data-id="' + it.id + '" data-cle="' + esc(cle) + '" aria-label="Fait">' + (ok ? ic('check', 15) : '') + '</button>' +
      '<div class="capx-step-b"><div class="capx-step-t">' + esc(e.titre) + (suffixe || '') + '</div>' + (e.sous ? '<div class="capx-step-s">' + esc(e.sous) + '</div>' : '') +
      (copie ? '<button class="capx-lien" data-cx="plie" data-k="c' + esc(kc) + '">' + (vu ? 'cacher le texte' : 'voir le texte') + '</button>' + (vu ? '<pre class="capx-pre">' + esc(copie) + '</pre>' : '') : '') + '</div>' +
      (copie ? '<button class="capx-btn petit creux" data-cx="copier" data-k="' + esc(kc) + '">' + ic('copy', 15) + ' Copier</button>' : '') + '</div>';
  }
  function htmlCopieSeule(it, s, j, copie) {
    var kc = it.id + ':' + s + ':copie' + j, vu = !!ouverts['c' + kc]; copieBlocs[kc] = copie;
    return '<div class="capx-step"><div class="capx-step-b"><div class="capx-step-s">' + esc(copie.replace(/\s+/g, ' ').slice(0, 70)) + (copie.length > 70 ? '…' : '') + '</div>' +
      '<button class="capx-lien" data-cx="plie" data-k="c' + esc(kc) + '">' + (vu ? 'cacher le texte' : 'voir le texte') + '</button>' + (vu ? '<pre class="capx-pre">' + esc(copie) + '</pre>' : '') + '</div>' +
      '<button class="capx-btn petit" data-cx="copier" data-k="' + esc(kc) + '">' + ic('copy', 15) + ' Copier</button></div>';
  }
  /* les étapes d'une partie ; un texte à copier se range sur l'étape juste avant lui */
  function htmlPartie(it, p, s, suffixeDe) {
    var h = '';
    p.notes.forEach(function (n) { h += '<p class="capx-note">' + esc(n) + '</p>'; });
    for (var j = 0; j < p.etapes.length; j++) {
      var e = p.etapes[j];
      if (e.copie) { h += htmlCopieSeule(it, s, j, e.copie); continue; }
      var suivant = p.etapes[j + 1], suit = !!(suivant && suivant.copie), copie = suit ? suivant.copie : '';
      /* dans un tournage, l'étape « message d'accord » a toujours son bouton Copier */
      if (!copie && it.type === 'T' && /accord/i.test(e.titre)) copie = ACCORD;
      h += htmlEtape(it, s + ':' + e.titre, e, copie, suffixeDe ? suffixeDe(e) : '');
      if (suit) j++;
    }
    return h;
  }
  function htmlActions(it) {
    function b(a, t, cl) { return '<button class="capx-btn petit creux' + (cl || '') + '" data-cx="' + a + '" data-id="' + it.id + '">' + t + '</button>'; }
    var h = '<div class="capx-acts">';
    if (it.type !== 'T') h += b('demain', 'Demain');
    h += b('autrejour', 'Autre jour');
    if (it.type !== 'T') h += b('modifier', 'Modifier') + b('changertype', it.type === 'P' ? 'En petite liste' : 'En priorité');
    return h + b('supprimer', 'Supprimer', ' danger') + '</div>';
  }
  function htmlDetail(it) {
    var h = '<div class="capx-detail">';
    lireDetail(it.detail).forEach(function (p, s) {
      if (p.titre) h += '<p class="capx-part">' + esc(p.titre) + '</p>';
      h += htmlPartie(it, p, s);
    });
    return h + htmlActions(it) + '</div>';
  }
  /* une ligne (priorité ou petite liste). o.semaine : bouton « déplacer », pas de glissé. o.date : étiquette de date. */
  function htmlLigne(it, o) {
    o = o || {};
    var pr = it.detail ? etapesDe(it) : { n: 0, f: 0 }, ouvert = !!ouverts[it.id], meta = '';
    if (it.orig) meta += '<span class="capx-tag">reporté</span>';
    if (pr.n) meta += pr.f + '/' + pr.n + ' étapes';
    var ligne = '<div class="capx-row' + (it.done ? ' fait' : '') + (enMain === it.id ? ' enmain' : '') + '">' +
      '<button class="capx-ck' + (it.type === 'L' ? ' rond' : '') + (it.done ? ' on' : '') + '" data-cx="cocher" data-id="' + it.id + '" aria-label="' + (it.done ? 'Remettre à faire' : 'Fait') + '">' + (it.done ? ic('check', 18) : '') + '</button>' +
      '<button class="capx-main" data-cx="ouvrir" data-id="' + it.id + '" aria-expanded="' + ouvert + '"><span class="capx-t">' + esc(it.text) + '</span>' + (meta ? '<span class="capx-m">' + meta + '</span>' : '') + '</button>' +
      (o.semaine ? '<button class="capx-mv' + (enMain === it.id ? ' on' : '') + '" data-cx="enmain" data-id="' + it.id + '" aria-label="Déplacer">' + ic('move', 19) + '</button>'
        : '<span class="capx-chev' + (ouvert ? ' haut' : '') + '">' + ic('chev', 18) + '</span>') + '</div>';
    if (!o.semaine) ligne = '<div class="capx-sw" data-sw="' + it.id + '"><div class="capx-sw-bg"><span class="capx-sw-g">' + ic('check', 18) + (it.done ? 'À refaire' : 'Fait') + '</span><span class="capx-sw-d">Demain' + ic('chev', 18) + '</span></div>' + ligne + '</div>';
    return '<div>' + ligne + (ouvert ? htmlDetail(it) : '') + '</div>';
  }
  function htmlSec(titre, f, n) {
    return '<div class="capx-sec"><h2>' + titre + '</h2>' + (n ? '<span class="capx-cnt' + (f === n ? ' plein' : '') + '">' + f + '/' + n + '</span>' : '') + '</div>';
  }

  /* ---------- tournage (lignes T) ----------
     Détail d'une ligne T : « Q: 4 » (numéro parmi les 15, ou la question en toutes lettres), « SCRIPTS: 1, 2 »,
     « PUBLIER: titre de la vidéo du soir », puis les étapes habituelles. La partie « # Ce soir » regroupe le soir. */
  function lireT(it) {
    var m = { q: 0, qTexte: '', scripts: [], publier: '' }, reste = [];
    String(it.detail || '').split('\n').forEach(function (l) {
      var x = l.trim().match(/^(Q|QUESTION|SCRIPTS?|PUBLIER)\s*:\s*(.*)$/i);
      if (!x) { reste.push(l); return; }
      var k = x[1].toUpperCase(), v = x[2].trim();
      if (k === 'Q' || k === 'QUESTION') { if (/^\d+$/.test(v) && QUESTIONS[+v - 1]) m.q = +v; else m.qTexte = v; }
      else if (k === 'PUBLIER') m.publier = v;
      else m.scripts = (v.match(/\d+/g) || []).map(Number).filter(function (n) { return !!SCRIPTS[n - 1]; });
    });
    m.parts = lireDetail(reste.join('\n'));
    return m;
  }
  function questionDe(m) { return m.q ? QUESTIONS[m.q - 1][0] : m.qTexte; }
  function groupesT(it) {
    var m = lireT(it), g = [], fait = it.etapes || {};
    m.parts.forEach(function (p, s) {
      var cles = p.etapes.filter(function (e) { return !e.copie; }).map(function (e) { return s + ':' + e.titre; });
      if (!cles.length && !(p.titre && p.notes.length)) return;
      g.push({ id: 'p' + s, s: s, titre: p.titre || 'À filmer', part: p, cles: cles });
    });
    if (m.scripts.length) {
      var sc = { id: 'sc', titre: 'À dire', scripts: m.scripts, cles: m.scripts.map(function (n) { return 'sc:' + n; }) };
      if (g.length && !g[0].part.titre) g.splice(1, 0, sc); else g.unshift(sc);
    }
    if (m.publier) {
      var soir = null; g.forEach(function (x) { if (x.part && /soir|publi/i.test(x.titre)) soir = x; });
      if (soir) soir.meta = 'Publier : ' + m.publier; else g.push({ id: 'pub', titre: 'À publier ce soir', pub: m.publier, meta: m.publier, cles: ['pub'] });
    }
    g.forEach(function (x) { x.n = x.cles.length; x.f = x.cles.filter(function (k) { return fait[k]; }).length; x.ok = x.n > 0 && x.f === x.n; });
    return { meta: m, groupes: g, notes: m.parts[0] ? m.parts[0].notes : [] };
  }
  function tFini(it) { var g = groupesT(it).groupes; return g.length > 0 && g.every(function (x) { return x.ok || !x.n; }); }
  function nbFilmes(d) { return (etat.filmes && etat.filmes[d]) || 0; }
  function htmlGroupeT(it, x) {
    var ko = 'g' + it.id + x.id, ouvert = !!ouverts[ko], corps = '';
    if (ouvert) {
      if (x.scripts) corps = x.scripts.map(function (n) {
        var ok = !!(it.etapes && it.etapes['sc:' + n]);
        return '<div class="capx-step' + (ok ? ' fait' : '') + '"><button class="capx-ck petit' + (ok ? ' on' : '') + '" data-cx="etape" data-id="' + it.id + '" data-cle="sc:' + n + '" aria-label="Fait">' + (ok ? ic('check', 15) : '') + '</button>' +
          '<div class="capx-step-b"><div class="capx-step-t">' + n + ' · ' + esc(SCRIPTS[n - 1][0]) + '</div><div class="capx-step-s">' + esc(SCRIPTS[n - 1][1].slice(0, 58)) + '…</div></div>' +
          '<button class="capx-btn petit film" data-cx="lire" data-genre="s" data-i="' + (n - 1) + '">' + ic('expand', 14) + ' Lire</button></div>';
      }).join('');
      else if (x.pub) corps = htmlEtape(it, 'pub', { titre: 'Publier : ' + x.pub, sous: 'TikTok + Reels, et la story Snap qui renvoie.' });
      else {
        var n = nbFilmes(it.date);
        corps = htmlPartie(it, { notes: x.part.titre ? x.part.notes : [], etapes: x.part.etapes }, x.s, function (e) {
          return n && /accord/i.test(e.titre) ? ' <span class="capx-tag acc">' + n + ' client' + (n > 1 ? 's' : '') + '</span>' : '';
        });
      }
    }
    var meta = x.scripts ? 'Script' + (x.n > 1 ? 's ' : ' ') + x.scripts.join(', ').replace(/, (\d+)$/, ' et $1') : (x.meta ? esc(x.meta) : x.n + ' étape' + (x.n > 1 ? 's' : ''));
    return '<div><div class="capx-row' + (x.ok ? ' fait' : '') + '">' +
      '<button class="capx-ck rond' + (x.ok ? ' on' : '') + '" data-cx="cochergroupe" data-id="' + it.id + '" data-g="' + x.id + '" aria-label="Fait">' + (x.ok ? ic('check', 18) : '') + '</button>' +
      '<button class="capx-main" data-cx="plie" data-k="' + ko + '" aria-expanded="' + ouvert + '"><span class="capx-t">' + esc(x.titre) + '</span><span class="capx-m">' + meta + (x.n > 1 ? ' · ' + x.f + '/' + x.n : '') + '</span></button>' +
      '<span class="capx-chev' + (ouvert ? ' haut' : '') + '">' + ic('chev', 18) + '</span></div>' + (ouvert ? '<div class="capx-detail">' + corps + '</div>' : '') + '</div>';
  }
  function htmlQuestion(it, m) {
    var q = questionDe(m); if (!q) return '';
    return '<button class="capx-tq" data-cx="lire" data-genre="' + (m.q ? 'q' : 'x') + '" data-i="' + (m.q ? m.q - 1 : 0) + '" data-id="' + it.id + '"><span class="capx-tq-l">La question du jour</span><span class="capx-tq-t">' + esc(q) + '</span><span class="capx-tq-b">' + ic('expand', 15) + ' Lire en grand</span></button>';
  }
  function htmlCarteT(it) {
    var t = groupesT(it), g = t.groupes.filter(function (x) { return x.n; });
    var h = htmlSec('Mon tournage · ' + esc(it.text), g.filter(function (x) { return x.ok; }).length, g.length) + '<section class="capx-tcard">' + htmlQuestion(it, t.meta);
    if (t.notes.length) h += '<div class="capx-tnote">' + t.notes.map(esc).join('<br>') + '</div>';
    t.groupes.forEach(function (x) { h += htmlGroupeT(it, x); });
    return h + '</section>';
  }

  /* ---------- écran Aujourd'hui (posé dans l'écran de l'appli, sous sa date masquée) ---------- */
  function htmlRythmeTexte(date) { return (etat.rythme[parseISO(date).getDay()] || []).filter(Boolean); }
  function htmlOffresTexte() {
    var t = today();
    return offresActives().slice(0, 2).map(function (o) {
      var enCours = o.debut <= t, reste = enCours ? diffDays(t, o.fin) : diffDays(t, o.debut);
      return o.titre + ' : ' + (enCours ? (reste === 0 ? 'dernier jour' : 'encore ' + (reste + 1) + ' j') : (reste === 1 ? 'demain' : 'dans ' + reste + ' j'));
    });
  }
  function salut() { var h = new Date().getHours(); return h < 5 ? 'Bonsoir' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; }
  function htmlCarte() {
    var t = today(), P = itemsDuJour(t, 'P'), L = itemsDuJour(t, 'L'), T = itemsDuJour(t, 'T');
    var ctx = htmlRythmeTexte(t).concat(htmlOffresTexte()), av = nbCorrAValider(), nuage = etatNuage();
    var h = '<header class="capx-top"><div><p class="capx-eyebrow">' + salut() + '</p><h1>' + esc(maj1(jourLong(t))) + '</h1></div>' +
      '<button class="capx-pill" data-cx="feuille" data-f="profil"><i class="capx-etat ' + nuage.c + '"></i>' + esc(profilNom()) + ic('chev', 14) + '</button></header>';
    if (ctx.length) h += '<p class="capx-ctx">' + ctx.map(esc).join(' · ') + '</p>';
    if (av) h += '<button class="capx-avis" data-cx="panneau" data-o="corrections"><span>' + av + ' correction' + (av > 1 ? 's' : '') + ' du site à valider</span>' + ic('chev', 18) + '</button>';
    h += htmlSec('Mes 3 priorités', P.filter(function (x) { return x.done; }).length, P.length) +
      '<div class="capx-list">' + (P.map(function (x) { return htmlLigne(x); }).join('') || '<p class="capx-vide">Rien de prévu. Choisis tes trois choses avec le +.</p>') + '</div>';
    T.forEach(function (x) { h += htmlCarteT(x); });
    h += htmlSec(L.length > 1 ? 'Mes petites listes' : 'Ma petite liste', L.filter(function (x) { return x.done; }).length, L.length) +
      '<div class="capx-list">' + (L.map(function (x) { return htmlLigne(x); }).join('') || '<p class="capx-vide">Rien de plus.</p>') + '</div>';
    return h + '<h2 class="capx-reste">Le reste de ma journée</h2>';
  }

  /* ---------- écran Tournage ---------- */
  var sous = null, tel = '16', prenom = '';
  function tDuJour() { return itemsDuJour(today(), 'T')[0] || null; }
  function htmlRetour(titre, texte) { return '<button class="capx-back" data-cx="sous" data-s="">' + ic('back', 18) + 'Tournage</button><h1>' + titre + '</h1><p class="capx-ctx">' + texte + '</p>'; }
  function htmlLrow(cx, attrs, titre, meta) { return '<button class="capx-lrow" data-cx="' + cx + '"' + (attrs || '') + '><span>' + titre + '</span>' + (meta ? '<small>' + esc(meta) + '</small>' : '') + ic('chev', 18) + '</button>'; }
  function htmlPli(k, titre, lignes) {
    var o = !!ouverts['f' + k];
    return '<div><button class="capx-fold" data-cx="plie" data-k="f' + k + '" aria-expanded="' + o + '"><span>' + titre + '</span><span class="capx-chev' + (o ? ' haut' : '') + '">' + ic('chev', 18) + '</span></button>' + (o ? '<div class="capx-fold-c">' + lignes.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>' : '') + '</div>';
  }
  function msgAccordHtml() { var p = prenom.trim(); return esc(ACCORD).replace('[prénom]', '<mark>' + (p ? esc(p) : 'prénom') + '</mark>'); }
  function msgAccordTexte() { var p = prenom.trim(); return p ? ACCORD.replace('[prénom]', p) : ACCORD; }
  function htmlTournage() {
    var T = tDuJour(), m = T ? lireT(T) : null, t = today();
    if (sous === 'questions') {
      return htmlRetour('Mes 15 questions', 'Touche une question pour la lire en grand. Les 4 pleines sont les plus fortes.') + '<div class="capx-list" style="margin-top:10px">' + QUESTIONS.map(function (x, i) {
        return '<button class="capx-row" style="width:100%" data-cx="lire" data-genre="q" data-i="' + i + '"><span class="capx-num' + (Q_FORTES.indexOf(i + 1) >= 0 ? ' fort' : '') + '">' + (i + 1) + '</span><span class="capx-main"><span class="capx-t">' + esc(x[0]) + '</span><span class="capx-m">' + (m && m.q === i + 1 ? '<span class="capx-tag acc">aujourd\'hui</span>' : '') + esc(x[1]) + '</span></span></button>';
      }).join('') + '</div>';
    }
    if (sous === 'scripts') {
      return htmlRetour('Mes 6 scripts', '20 à 30 secondes chacun. Dis-le deux fois : la deuxième, attaque par la phrase choc.') + '<div class="capx-list" style="margin-top:10px">' + SCRIPTS.map(function (x, i) {
        return '<button class="capx-row" style="width:100%" data-cx="lire" data-genre="s" data-i="' + i + '"><span class="capx-num">' + (i + 1) + '</span><span class="capx-main"><span class="capx-t">' + esc(x[0]) + '</span><span class="capx-m">' + (m && m.scripts.indexOf(i + 1) >= 0 ? '<span class="capx-tag acc">aujourd\'hui</span>' : '') + esc(x[1].slice(0, 46)) + '…</span></span><span class="capx-chev">' + ic('chev', 18) + '</span></button>';
      }).join('') + '</div>';
    }
    if (sous === 'accord') {
      return htmlRetour('Message d\'accord', 'Le soir, à chaque client filmé avec son visage. Garde sa réponse « oui ».') +
        '<div style="margin-top:18px"><input class="capx-field" id="capx-prenom" type="text" placeholder="Son prénom" autocomplete="off" value="' + esc(prenom) + '"></div>' +
        '<div class="capx-msg" id="capx-msg">' + msgAccordHtml() + '</div><button class="capx-btn grand" data-cx="copieraccord">' + ic('copy', 19) + ' Copier le message</button>' +
        '<p class="capx-hint">Pas d\'enfant à l\'image. Pas de numéro de maison, de plaque ni de nom de quartier dans le cadre.</p>';
    }
    if (sous === 'reglages') {
      var r = REGLAGES[tel];
      return htmlRetour('Mes réglages', '25 images par seconde : à La Réunion le courant est en 50 Hz, les lampes ne clignotent pas.') +
        '<div class="capx-seg">' + ['16', '14', 'micro'].map(function (k) { return '<button class="' + (tel === k ? 'on' : '') + '" data-cx="tel" data-p="' + k + '">' + REGLAGES[k].nom + '</button>'; }).join('') + '</div>' +
        '<div class="capx-list">' + r.l.map(function (x) { return '<div class="capx-kv"><span>' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div><p class="capx-hint">' + esc(r.note) + '</p>';
    }
    var h = '<header class="capx-top"><div><p class="capx-eyebrow">' + (T ? 'Aujourd\'hui · ' + esc(T.text) : 'Pas de tournage prévu aujourd\'hui') + '</p><h1>Tournage</h1></div></header>';
    if (T && questionDe(m)) h += '<section class="capx-tcard" style="margin-top:18px">' + htmlQuestion(T, m) + '</section>';
    h += htmlSec('À chaque livraison') + '<p class="capx-ctx" style="margin:0 0 4px!important">Trois plans, moins d\'une minute, avec le 14 Pro Max.</p><div class="capx-list">' +
      ROUTINE.map(function (x, i) { return '<div class="capx-row"><span class="capx-num">' + (i + 1) + '</span><div class="capx-main"><span class="capx-t">' + x[0] + '</span><span class="capx-m">' + x[1] + '</span></div></div>'; }).join('') + '</div>' +
      '<div class="capx-compteur"><div><b>Clients filmés aujourd\'hui</b><small>Ce soir : un message d\'accord par client</small></div><div class="capx-pm"><button data-cx="filme" data-d="-1" aria-label="Un de moins">−</button><output>' + nbFilmes(t) + '</output><button class="plus" data-cx="filme" data-d="1" aria-label="Un de plus">+</button></div></div>' +
      '<div class="capx-list" style="margin-top:8px">' + htmlPli('dire', 'Quoi dire pour demander', QUOI_DIRE) + htmlPli('jamais', 'Jamais à l\'image', JAMAIS) + '</div>';
    h += htmlSec('Sous la main') + '<div class="capx-list">' +
      htmlLrow('sous', ' data-s="questions"', 'Mes 15 questions', '4 fortes') +
      htmlLrow('sous', ' data-s="scripts"', 'Mes 6 scripts', m && m.scripts.length ? 'aujourd\'hui : ' + m.scripts.join(', ') : '') +
      '<div class="capx-lrow"><button data-cx="sous" data-s="accord" style="flex:1;font-size:16.5px;font-weight:600">Message d\'accord WhatsApp</button><button class="capx-btn petit" data-cx="copieraccord">' + ic('copy', 15) + ' Copier</button></div>' +
      htmlLrow('sous', ' data-s="reglages"', 'Réglages iPhone et micro', '') + '</div>';
    return h;
  }

  /* ---------- écran Semaine ---------- */
  var semDecal = 0, enMain = null, filtre = 'tout';
  function tourneeCourte(d) {
    var l = htmlRythmeTexte(d), r = '';
    l.forEach(function (x) { var m = !r && x.match(/tourn[ée]e\s+(.+)/i); if (m) r = m[1]; });
    if (!r) return '';
    var mots = r.split(/\s*[·,\/]\s*|\s+et\s+/).filter(Boolean);
    return mots.length > 1 ? mots.map(function (w) { return w.charAt(0).toUpperCase(); }).join('·') : mots[0].slice(0, 6);
  }
  function htmlLigneT(it) {
    var t = groupesT(it), m = t.meta, o = !!ouverts[it.id], meta = [];
    if (m.q) meta.push('Question ' + m.q); else if (m.qTexte) meta.push('Question du jour');
    if (m.scripts.length) meta.push('script' + (m.scripts.length > 1 ? 's ' : ' ') + m.scripts.join(', '));
    var h = '<div><div class="capx-row' + (enMain === it.id ? ' enmain' : '') + '"><span class="capx-gl film">' + ic('film', 17) + '</span>' +
      '<button class="capx-main" data-cx="ouvrir" data-id="' + it.id + '" aria-expanded="' + o + '"><span class="capx-t">Tournage : ' + esc(it.text) + '</span>' + (meta.length ? '<span class="capx-m">' + esc(meta.join(' · ')) + '</span>' : '') + '</button>' +
      '<button class="capx-mv' + (enMain === it.id ? ' on' : '') + '" data-cx="enmain" data-id="' + it.id + '" aria-label="Déplacer">' + ic('move', 19) + '</button></div>';
    if (o) {
      h += '<div class="capx-detail">';
      if (questionDe(m)) h += '<p class="capx-step-t" style="padding:4px 0 6px">' + esc(questionDe(m)) + '</p>';
      m.parts.forEach(function (p, s) { if (p.titre) h += '<p class="capx-part">' + esc(p.titre) + '</p>'; h += htmlPartie(it, p, s); });
      h += htmlActions(it) + '</div>';
    }
    return h + '</div>';
  }
  function htmlSemaine() {
    var t = today(), debut = addDays(t, semDecal * 7), jours = [], i, main = enMain ? trouver(enMain) : null;
    for (i = 0; i < 7; i++) jours.push(addDays(debut, i));
    var h = '<header class="capx-top"><div><p class="capx-eyebrow">Du ' + esc(jourCourt(jours[0])) + ' au ' + esc(jourCourt(jours[6])) + ' ' + esc(parseISO(jours[6]).toLocaleDateString('fr-FR', { month: 'long' })) + '</p><h1>Ma semaine</h1></div>' +
      '<div class="capx-semnav"><button data-cx="sem" data-d="-1" aria-label="Semaine d\'avant"' + (semDecal <= 0 ? ' disabled' : '') + '>' + ic('back', 18) + '</button><button data-cx="sem" data-d="1" aria-label="Semaine d\'après">' + ic('chev', 18) + '</button></div></header>';
    h += '<div class="capx-strip">' + jours.map(function (d) {
      var ps = itemsDuJour(d, 'P'), ts = itemsDuJour(d, 'T'), complet = main && main.type === 'P' && main.date !== d && ps.length >= MAX_P;
      var pub = ts.some(function (x) { return !!lireT(x).publier; });
      return '<button class="capx-wd' + (d === t ? ' auj' : '') + (main ? (complet ? ' complet' : ' pose') : '') + '" data-cx="jour" data-d="' + d + '"' + (complet ? ' disabled' : '') + ' aria-label="' + esc(jourLong(d)) + '"><span class="capx-wd-j">' + esc(jourCourt(d).split(' ')[0]) + '</span><span class="capx-wd-n">' + parseISO(d).getDate() + '</span><span class="capx-wd-t">' + (esc(tourneeCourte(d)) || '·') + '</span><span class="capx-wd-m">' +
        ps.map(function (p) { return '<i class="capx-pt p' + (p.done ? ' ok' : '') + '"></i>'; }).join('') + (ts.length ? '<i class="capx-pt t"></i>' : '') + (pub ? '<i class="capx-pt u"></i>' : '') + '</span></button>';
    }).join('') + '</div>';
    if (main) h += '<div class="capx-handbar"><span>Touche le jour où la poser</span><button data-cx="lacher">Annuler</button></div>';
    else h += '<div class="capx-chips ligne">' + [['tout', 'Tout', ''], ['P', 'Priorités', 'p ok'], ['T', 'Tournages', 't'], ['U', 'Publications', 'u']].map(function (x) {
      return '<button class="capx-chip' + (filtre === x[0] ? ' on' : '') + '" data-cx="filtre" data-f="' + x[0] + '">' + (x[2] ? '<i class="capx-pt ' + x[2] + '"></i>' : '') + x[1] + '</button>';
    }).join('') + '</div>';
    jours.forEach(function (d) {
      var corps = '', ts = itemsDuJour(d, 'T'), r = htmlRythmeTexte(d), ecart = diffDays(t, d);
      if (filtre === 'tout' || filtre === 'P') corps += itemsDuJour(d, 'P').map(function (x) { return htmlLigne(x, { semaine: true }); }).join('');
      if (filtre === 'tout' || filtre === 'T') corps += ts.map(htmlLigneT).join('');
      if (filtre === 'tout' || filtre === 'U') ts.forEach(function (x) {
        var p = lireT(x).publier; if (!p) return;
        corps += '<div><div class="capx-row"><span class="capx-gl pub">' + ic('send', 16) + '</span><div class="capx-main"><span class="capx-t">Publier : ' + esc(p) + '</span><span class="capx-m">Le soir, quand le Monteur l\'a fini</span></div></div></div>';
      });
      if (filtre === 'tout') corps += itemsDuJour(d, 'L').map(function (x) { return htmlLigne(x, { semaine: true }); }).join('');
      h += '<section class="capx-wday" id="capx-j-' + d + '"><div class="capx-wday-h"><h3>' + esc(maj1(jourNom(d))) + ' ' + parseISO(d).getDate() + '</h3>' +
        (ecart === 0 ? '<span class="capx-tag acc">Aujourd\'hui</span>' : ecart === 1 ? '<span class="capx-tag">Demain</span>' : '') +
        '<span class="capx-wday-r">' + esc(r.length ? r.join(' · ') : 'Pas de tournée') + '</span><button class="capx-wday-plus" data-cx="feuille" data-f="ajout" data-date="' + d + '" aria-label="Ajouter ce jour-là">' + ic('plus', 18) + '</button></div>' +
        '<div class="capx-list">' + (corps || '<p class="capx-vide">Rien de prévu.</p>') + '</div></section>';
    });
    return h;
  }

  /* ---------- écran Plus ---------- */
  function htmlPlus() {
    var av = nbCorrAValider(), nuage = etatNuage(), nbOffres = offresActives().length;
    return '<header class="capx-top"><div><h1>Plus</h1></div></header>' +
      '<div class="capx-grp"><h2>Mon cap</h2>' +
      htmlLrow('panneau', ' data-o="idees"', 'Mes idées', nbIdees() ? String(nbIdees()) : '') +
      htmlLrow('panneau', ' data-o="corrections"', 'Corrections du site', av ? av + ' à voir' : '') +
      htmlLrow('panneau', ' data-o="offres"', 'Mes offres', nbOffres ? nbOffres + ' en cours' : '') +
      htmlLrow('panneau', ' data-o="rythme"', 'Mon rythme', '') +
      htmlLrow('panneau', ' data-o="plan"', 'Plan à coller', '') + '</div>' +
      '<div class="capx-grp"><h2>Mon Temps</h2>' +
      htmlLrow('nav', ' data-k="habits"', 'Habitudes', '') + htmlLrow('nav', ' data-k="matrix"', 'Matrice', '') + htmlLrow('nav', ' data-k="calendar"', 'Calendrier', '') +
      htmlLrow('nav', ' data-k="shopping"', 'Courses', '') + htmlLrow('nav', ' data-k="pomodoro"', 'Pomodoro', '') + '</div>' +
      '<div class="capx-grp"><h2>Réglages</h2>' +
      htmlLrow('feuille', ' data-f="profil"', 'Profil', profilNom()) +
      htmlLrow('synchro', '', 'Synchro et notifications', nuage.t) +
      htmlLrow('theme', '', themeSombre() ? 'Passer en clair' : 'Passer en sombre', '') + '</div>';
  }

  /* ---------- panneau « Mon cap » (idées, corrections, offres, rythme, plan à coller) ---------- */
  var onglet = 'idees', apercu = null;
  function htmlPanneau() {
    var tabs = [['idees', 'Idées'], ['corrections', '🛠 Site'], ['offres', 'Offres'], ['rythme', 'Mon rythme'], ['plan', 'Plan à coller']];
    var h = '<div class="cap-sheet" role="dialog" aria-label="Mon cap"><div class="cap-sheet-head"><h2>Mon cap</h2><button class="cap-x" data-cap-close aria-label="Fermer">✕</button></div>';
    h += '<div class="cap-tabs">' + tabs.map(function (x) { return '<button class="cap-tab' + (onglet === x[0] ? ' on' : '') + '" data-cap-tab="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="cap-body">';
    if (onglet === 'offres') h += htmlOngletOffres();
    else if (onglet === 'idees') h += htmlOngletIdees();
    else if (onglet === 'corrections') h += htmlOngletCorrections();
    else if (onglet === 'rythme') h += htmlOngletRythme();
    else h += htmlOngletPlan();
    return h + '</div></div>';
  }
  function htmlOngletOffres() {
    var t = today();
    var list = etat.offres.slice().sort(function (a, b) { return a.debut < b.debut ? -1 : 1; });
    var h = '<p class="cap-aide">Tes offres et tes temps forts : celle en cours s\'affiche sous la date de ta journée, et celle qui arrive trois jours avant.</p>';
    if (!list.length) h += '<div class="cap-vide">Aucune offre pour l\'instant.</div>';
    list.forEach(function (o) {
      var etiquette = o.fin < t ? ['fini', 'Fini'] : o.debut <= t ? ['encours', 'En cours'] : ['', 'Dans ' + diffDays(t, o.debut) + ' j'];
      h += '<div class="cap-offre-l"><div class="cap-o-t"><b>' + esc(o.titre) + '</b><small>du ' + dateLisible(o.debut) + ' au ' + dateLisible(o.fin) + '</small></div>' +
        '<span class="cap-etat ' + etiquette[0] + '">' + etiquette[1] + '</span><button class="cap-more" data-cap-offre-suppr="' + o.id + '" aria-label="Supprimer">✕</button></div>';
    });
    h += '<div class="cap-label">Nouvelle offre</div><div class="cap-form" id="cap-offre-form">' +
      '<input type="text" id="cap-o-titre" placeholder="Ex. Semaine des offres">' +
      '<input type="date" id="cap-o-debut" value="' + t + '"><input type="date" id="cap-o-fin" value="' + addDays(t, 6) + '">' +
      '<button class="tm-btn small primary" data-cap-offre-ajout>Ajouter</button></div><div class="cap-msg" id="cap-o-msg"></div>';
    return h;
  }
  function htmlOngletRythme() {
    var h = '<p class="cap-aide">Ce qui revient chaque semaine : tes tournées, ton créneau site, tes vidéos, ton rendez-vous du dimanche. Une ligne par créneau. Ça s\'affiche sous la date de chaque jour ; une ligne qui commence par « Tournée » donne le secteur dans la vue Semaine.</p>';
    ORDRE_JOURS.forEach(function (j) {
      h += '<div class="cap-rj"><label for="cap-r-' + j + '">' + JOURS[j] + '</label><textarea rows="2" id="cap-r-' + j + '" data-cap-rythme="' + j + '">' + esc((etat.rythme[j] || []).join('\n')) + '</textarea></div>';
    });
    return h;
  }
  function htmlOngletPlan() {
    var h = '<div class="cap-plan"><p class="cap-aide">Le Hub écrit ton plan dans plan-hub.txt : il arrive tout seul. Tu peux aussi coller un plan ici. Une ligne par chose :<br>' +
      '<code>P | 2026-11-23 | Publier le carrousel des coffrets</code> (priorité)<br>' +
      '<code>L | 24/11 | Récupérer les boîtes</code> (petite liste)<br>' +
      '<code>T | 07/12 | Les compliments | Q: 4\\nPUBLIER: Les compliments</code> (tournage)<br>' +
      '<code>OFFRE | 23/11 | 29/11 | Semaine des offres</code></p>' +
      '<textarea id="cap-plan-txt" placeholder="Colle ton plan ici"></textarea>' +
      '<div class="cap-btns"><button class="tm-btn small" data-cap-plan-lire>Lire le plan</button>' +
      (apercu && apercu.ok.length ? '<button class="tm-btn small primary" data-cap-plan-ok>Ajouter ' + apercu.ok.length + ' ligne' + (apercu.ok.length > 1 ? 's' : '') + '</button>' : '') +
      '<button class="tm-btn small" data-cap-plan-export>Copier ma semaine</button></div><div class="cap-prev" id="cap-plan-prev">';
    if (apercu) {
      apercu.ok.forEach(function (l) { h += '<div>✓ ' + esc(l.resume) + '</div>'; });
      apercu.err.forEach(function (l) { h += '<div class="err">✗ ' + esc(l) + '</div>'; });
    }
    return h + '</div></div>';
  }

  /* ---------- idées en vrac ---------- */
  function nbIdees() { return (etat.idees || []).filter(function (x) { return !x.faite; }).length; }
  function htmlOngletIdees() {
    var micro = (window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button class="tm-btn small" data-cap-micro>🎙 Parler</button>' : '';
    var h = '<p class="cap-aide">Tout ce qui te passe par la tête, en vrac : écris-le, ou touche le micro du clavier de ton téléphone pour le dicter. Le dimanche, on fait le point ensemble : chaque idée devient une chose de ta semaine, ou elle attend.</p>' +
      '<div class="cap-idee"><textarea id="cap-idee-txt" placeholder="Mon idée…"></textarea></div>' +
      '<div class="cap-btns"><button class="tm-btn small primary" data-cap-idee-ajout>Garder l\'idée</button>' + micro +
      '<button class="tm-btn small" data-cap-idees-export>Copier mes idées</button></div><div class="cap-msg" id="cap-idee-msg"></div>';
    var list = (etat.idees || []).filter(function (x) { return !x.faite; }).sort(function (a, b) { return b.ts - a.ts; });
    h += '<div class="cap-label">Mes idées <span class="cap-count">' + list.length + '</span></div>';
    if (!list.length) h += '<div class="cap-vide">Aucune idée en attente.</div>';
    list.forEach(function (x) {
      h += '<div class="cap-row"><span class="cap-text">' + esc(x.text) + '<span class="cap-tag">' + dateLisible(x.date) + '</span></span>' +
        '<button class="cap-more" data-cap-idee-menu="' + x.id + '" aria-label="Plus">⋯</button></div>';
    });
    return h;
  }
  function garderIdee(t) { etat.idees.push({ id: uid(), text: t, date: today(), ts: Date.now() }); sauver(); }
  function ajouterIdee() {
    var ta = document.getElementById('cap-idee-txt'), t = ((ta && ta.value) || '').trim();
    if (!t) return;
    if (reco) reco.stop();
    ta.value = ''; garderIdee(t);
  }
  function exporterIdees() {
    return ['# Mes idées au ' + dateLisible(today())].concat((etat.idees || []).filter(function (x) { return !x.faite; })
      .map(function (x) { return 'IDEE | ' + x.date + ' | ' + x.text; })).join('\n');
  }
  var reco = null;
  function micro(btn) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    if (reco) { reco.stop(); return; }
    var ta = document.getElementById(btn.getAttribute('data-cap-micro') || 'cap-idee-txt'), base = ta.value ? ta.value + ' ' : '';
    reco = new SR(); reco.lang = 'fr-FR'; reco.interimResults = true; reco.continuous = true;
    reco.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; };
    reco.onend = function () { reco = null; btn.textContent = '🎙 Parler'; };
    reco.onerror = function () { var m = document.getElementById(ta.id === 'cap-corr-txt' ? 'cap-corr-msg' : 'cap-idee-msg'); if (m) m.textContent = 'Le micro ne marche pas ici : utilise le micro du clavier.'; };
    btn.textContent = '■ Arrêter'; reco.start();
  }
  /* copie un texte ; si le presse-papiers refuse, on montre le texte à sélectionner */
  function copier(btn, txt, label) {
    var avant = btn.innerHTML;
    var fini = function () { btn.textContent = 'Copié ✓'; setTimeout(function () { if (label) btn.textContent = label; else btn.innerHTML = avant; }, 1800); };
    var repli = function () { feuille = { f: 'texte', texte: txt }; rendreCouche(); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(fini, repli);
      else repli();
    } catch (e) { repli(); }
  }
  function menuIdee(id) {
    var x = null; (etat.idees || []).forEach(function (y) { if (y.id === id) x = y; }); if (!x) return;
    var m = document.createElement('div'); m.className = 'cap-menu';
    m.innerHTML = '<div class="cap-menu-box"><div class="cap-menu-t">' + esc(x.text) + '</div>' +
      '<button data-m="L">Dans ma petite liste, un jour…</button><button data-m="P">En faire une priorité, un jour…</button>' +
      '<button data-m="faite">C\'est traité</button><button data-m="suppr" class="danger">Supprimer</button><button data-m="x">Annuler</button></div>';
    (hote() || document.body).appendChild(m);
    function fin() { if (m.parentNode) m.parentNode.removeChild(m); }
    m.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]');
      if (!b) { if (e.target === m) fin(); return; }
      var a = b.getAttribute('data-m'); fin();
      if (a === 'L' || a === 'P') {
        var d = lireDate(window.prompt('Quel jour ? (ex. 24/11)', dateLisible(addDays(today(), 1))));
        if (!d) return;
        if (ajouter(a, d, x.text) === 'plein') { window.alert('Trois priorités, ça suffit pour ce jour-là : choisis un autre jour.'); return; }
        x.faite = true; sauver();
      }
      else if (a === 'faite') { x.faite = true; sauver(); }
      else if (a === 'suppr') { etat.idees = etat.idees.filter(function (y) { return y.id !== id; }); sauver(); }
    });
  }

  /* ---------- corrections du site (20/11/2026) ----------
   * Ligne à part dans tm_state : id = <code>::corrections, data = { v:1, items:[…] }.
   * Chaque correction : { id, ts, maj, page, texte, statut, commentaire, lien_test, reponse }.
   * statut : nouvelle → en_cours → a_valider → (ok → en_ligne) | (refaire → en_cours …) ; supprimee = cachée.
   * Fusion élément par élément (le plus récent « maj » gagne) : l'agent Site et l'appli écrivent sans s'écraser. */
  var CKEY = 'cap:corrections:v1';
  var corr = { v: 1, items: [] };
  try { var cl = JSON.parse(localStorage.getItem(CKEY) || 'null'); if (cl && cl.v === 1 && cl.items) corr = cl; } catch (e) {}
  var ST = { nouvelle: 'Envoyée', en_cours: 'En cours', a_valider: 'À valider', ok: 'Validée, mise en ligne au prochain passage', refaire: 'À refaire', en_ligne: 'En ligne' };
  function cfgCorr() { var c = cfg(); if (!c) return null; c.id = c.id.replace(/::cap$/, '::corrections'); return c; }
  function fusionCorr(a, b) {
    var m = {};
    (a || []).forEach(function (x) { m[x.id] = x; });
    (b || []).forEach(function (x) { if (!m[x.id] || (x.maj || 0) > (m[x.id].maj || 0)) m[x.id] = x; });
    return Object.keys(m).map(function (k) { return m[k]; });
  }
  function garderCorr() { try { localStorage.setItem(CKEY, JSON.stringify(corr)); } catch (e) {} }
  function lireCorr() {
    var c = cfgCorr(); if (!c || !window.fetch) return Promise.resolve(null);
    return fetch(c.url + '/rest/v1/tm_state?select=data&id=eq.' + encodeURIComponent(c.id), { headers: entetes(c) })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (rows) {
        if (!rows || !rows.length) return { v: 1, items: [] };
        var d = rows[0].data; if (typeof d === 'string') d = JSON.parse(d);
        return (d && d.items) ? d : { v: 1, items: [] };
      });
  }
  function tirerCorr() {
    return lireCorr().then(function (d) {
      if (!d) return;
      var avant = JSON.stringify(corr.items);
      corr.items = fusionCorr(corr.items, d.items);
      garderCorr();
      if (JSON.stringify(corr.items) !== avant) rendre();
      if (JSON.stringify(d.items) !== JSON.stringify(corr.items)) envoyerCorr(corr.items);
    }).catch(function () {});
  }
  function envoyerCorr(items) {
    var c = cfgCorr(); if (!c || !window.fetch) return;
    var h = entetes(c); h['Prefer'] = 'resolution=merge-duplicates';
    fetch(c.url + '/rest/v1/tm_state', {
      method: 'POST', headers: h,
      body: JSON.stringify({ id: c.id, data: JSON.stringify({ v: 1, items: items }), updated_at: new Date().toISOString() })
    }).catch(function () {});
  }
  /* relit juste avant d'écrire, pour ne jamais effacer ce que l'agent vient de poser */
  function sauverCorr() {
    garderCorr(); rendre();
    lireCorr().then(function (d) {
      if (d) { corr.items = fusionCorr(corr.items, d.items); garderCorr(); }
      envoyerCorr(corr.items); rendre();
    }).catch(function () { envoyerCorr(corr.items); });
  }
  function trouverCorr(id) { var x = null; corr.items.forEach(function (y) { if (y.id === id) x = y; }); return x; }
  function nbCorrAValider() { return corr.items.filter(function (x) { return x.statut === 'a_valider'; }).length; }
  function lienSur(u) { return /^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : ''; }
  function htmlOngletCorrections() {
    var microBtn = (window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button class="tm-btn small" data-cap-micro="cap-corr-txt">🎙 Parler</button>' : '';
    var h = '<p class="cap-aide">Une remarque sur le site (toi ou un client) : dis la page et ce qui ne va pas, au micro du clavier. L\'agent Site passe régulièrement : il corrige, te met un <b>lien de test</b> ici, et rien ne part en ligne sans ton <b>OK</b>.</p>' +
      (cfgCorr() ? '' : '<p class="cap-aide"><b>⚠️ La synchro de l\'appli n\'est pas réglée sur cet appareil : l\'agent ne verra pas tes corrections.</b></p>') +
      '<input class="cap-corr-page" id="cap-corr-page" type="text" placeholder="Page (ex. Journal, page produit, panier…)">' +
      '<div class="cap-idee"><textarea id="cap-corr-txt" placeholder="Ce qui ne va pas, ce que tu veux à la place…"></textarea></div>' +
      '<div class="cap-btns"><button class="tm-btn small primary" data-cap-corr-ajout>Envoyer à l\'agent Site</button>' + microBtn + '</div><div class="cap-msg" id="cap-corr-msg"></div>';
    var ordre = { a_valider: 0, refaire: 1, nouvelle: 2, en_cours: 3, ok: 4, en_ligne: 5 };
    var list = corr.items.filter(function (x) { return x.statut !== 'supprimee'; })
      .sort(function (a, b) { var d = (ordre[a.statut] || 0) - (ordre[b.statut] || 0); return d || b.ts - a.ts; });
    var actives = list.filter(function (x) { return x.statut !== 'en_ligne'; }), finies = list.filter(function (x) { return x.statut === 'en_ligne'; }).slice(0, 10);
    h += '<div class="cap-label">Mes corrections <span class="cap-count">' + actives.length + '</span></div>';
    if (!actives.length) h += '<div class="cap-vide">Rien en attente.</div>';
    function bloc(x) {
      var r = '<div class="cap-corr"><div class="cap-corr-p">' + esc(x.page || 'Site') + ' · ' + dateLisible(iso(new Date(x.ts))) + '<span class="cap-st ' + esc(x.statut) + '">' + esc(ST[x.statut] || x.statut) + '</span></div>' +
        '<div class="cap-corr-t">' + esc(x.texte) + '</div>';
      if (x.commentaire && x.statut === 'refaire') r += '<div class="cap-corr-r">Ta remarque : ' + esc(x.commentaire) + '</div>';
      if (x.reponse || x.lien_test) {
        var l = lienSur(x.lien_test);
        r += '<div class="cap-corr-r">' + (x.reponse ? esc(x.reponse) : '') + (l ? (x.reponse ? '<br>' : '') + '<a href="' + esc(l) + '" target="_blank" rel="noopener">Voir la version de test →</a>' : '') + '</div>';
      }
      r += '<div class="cap-btns">';
      if (x.statut === 'a_valider') r += '<button class="tm-btn small primary" data-cap-corr-ok="' + x.id + '">OK, mets en ligne</button><button class="tm-btn small" data-cap-corr-refaire="' + x.id + '">Refaire</button>';
      if (x.statut === 'nouvelle' || x.statut === 'refaire') r += '<button class="tm-btn small" data-cap-corr-suppr="' + x.id + '">Annuler</button>';
      if (x.statut === 'en_ligne') r += '<button class="tm-btn small" data-cap-corr-suppr="' + x.id + '">Retirer de la liste</button>';
      return r + '</div></div>';
    }
    actives.forEach(function (x) { h += bloc(x); });
    if (finies.length) { h += '<div class="cap-label">En ligne <span class="cap-count">' + finies.length + '</span></div>'; finies.forEach(function (x) { h += bloc(x); }); }
    return h;
  }
  function ajouterCorr() {
    var ta = document.getElementById('cap-corr-txt'), pg = document.getElementById('cap-corr-page');
    var t = ((ta && ta.value) || '').trim(), p = ((pg && pg.value) || '').trim();
    var msg = document.getElementById('cap-corr-msg');
    if (!t) { if (msg) msg.textContent = 'Dis d\'abord ce qui ne va pas.'; return; }
    if (reco) reco.stop();
    var n = Date.now();
    corr.items.push({ id: uid(), ts: n, maj: n, page: p, texte: t, statut: 'nouvelle', commentaire: '', lien_test: '', reponse: '' });
    ta.value = ''; if (pg) pg.value = '';
    sauverCorr();
    msg = document.getElementById('cap-corr-msg'); if (msg) msg.textContent = 'Envoyé ✓ L\'agent Site la prendra à son prochain passage.';
  }
  function changerCorr(id, statut, commentaire) {
    var x = trouverCorr(id); if (!x) return;
    x.statut = statut; x.maj = Date.now(); if (commentaire !== undefined) x.commentaire = commentaire;
    sauverCorr();
  }

  /* ---------- plan du Hub, chargé tout seul (plan-hub.txt du dépôt) ---------- */
  var PLAN_URL = 'https://raw.githubusercontent.com/laadissabilalpro-ui/gestion-du-temps/main/plan-hub.txt';
  function cle(type, a, b, c) { return [type, a, b, c || ''].join('|').toLowerCase(); }
  /* les cases déjà cochées suivent leur étape quand le détail change (même titre d'étape) */
  function reporterEtapes(vieux, detail) {
    var neuf = {}, parTitre = {};
    lireT({ detail: detail }).parts.forEach(function (p, s) { p.etapes.forEach(function (e) { if (!e.copie) parTitre[e.titre.toLowerCase()] = s + ':' + e.titre; }); });
    Object.keys(vieux || {}).forEach(function (k) {
      if (/^(sc:|pub$)/.test(k)) { neuf[k] = true; return; }
      var t = k.replace(/^\d+:/, '').toLowerCase(); if (parTitre[t]) neuf[parTitre[t]] = true;
    });
    return neuf;
  }
  function importerPlan(txt) {
    if (!etat.importes) etat.importes = [];
    var t = today(), ajout = 0;
    /* VIDER | AAAA-MM-JJ | repère (23/11) : une seule fois par ligne, avant d'importer le plan, retire ce que le Hub a posé jusqu'à cette date
       et qui n'est pas fait (lignes du plan et lignes de départ, reports compris), et les offres qui commencent avant.
       Le plan ré-annonce ce qu'il garde. Les lignes ajoutées par Bilal ne bougent pas. */
    if (!etat.vidages) etat.vidages = [];
    txt.split(/\r?\n/).forEach(function (brut) {
      var q = brut.trim().split('|').map(function (x) { return x.trim(); });
      if ((q[0] || '').toUpperCase() !== 'VIDER') return;
      var fin = lireDate(q[1]); if (!fin) return;
      var marque = q.length > 2 ? 'vider|' + fin + '|' + q.slice(2).join('|').toLowerCase() : fin;
      if (etat.vidages.indexOf(marque) >= 0) return;
      etat.vidages.push(marque); ajout++;
      var oublier = function (k) { var i = etat.importes.indexOf(k); if (i >= 0) etat.importes.splice(i, 1); };
      etat.items = etat.items.filter(function (it) {
        var d0 = it.orig || it.date, duHub = it.hub || !('ordre' in it);
        if (!duHub || it.done || d0 > fin) return true;
        oublier(cle('p', d0, it.text)); oublier(cle('l', d0, it.text)); oublier(cle('t', d0, it.text));
        return false;
      });
      etat.offres = (etat.offres || []).filter(function (o) {
        if (o.debut > fin) return true;
        oublier(cle('o', o.debut, o.fin, o.titre));
        return false;
      });
    });
    txt.split(/\r?\n/).forEach(function (brut) {
      var ligne = brut.trim(); if (!ligne || ligne.charAt(0) === '#') return;
      var p = ligne.split('|').map(function (x) { return x.trim(); });
      var type = (p[0] || '').toUpperCase();
      if (type === 'OFFRE' || type === 'O') {
        var d1 = lireDate(p[1]), d2 = lireDate(p[2]), titre = p.slice(3).join(' | ');
        if (!d1 || !d2 || !titre || d2 < t) return;
        var k = cle('O', d1, d2, titre); if (etat.importes.indexOf(k) >= 0) return;
        etat.importes.push(k);
        if (!etat.offres.some(function (o) { return o.titre.toLowerCase() === titre.toLowerCase() && o.debut === d1; })) { etat.offres.push({ id: uid(), titre: titre, debut: d1, fin: d2 }); ajout++; }
        return;
      }
      if (type !== 'P' && type !== 'L' && type !== 'T') return;
      var d = lireDate(p[1]), texte = p[2] || '', detail = p.slice(3).join(' | ').replace(/\\n/g, '\n');
      if (!d || !texte || d < t) return;
      var k2 = cle(type, d, texte), existant = null;
      etat.items.forEach(function (it) { if (it.text.toLowerCase() === texte.toLowerCase() && (it.date === d || it.orig === d) && (type === 'T') === (it.type === 'T')) existant = it; });
      if (existant) {
        if (detail && existant.detail !== detail) { if (existant.type === 'T') existant.etapes = reporterEtapes(existant.etapes, detail); existant.detail = detail; ajout++; }
        if (etat.importes.indexOf(k2) < 0) etat.importes.push(k2);
        return;
      }
      if (etat.importes.indexOf(k2) >= 0) return;
      etat.importes.push(k2);
      if (type === 'T') {
        /* v10 : l'ancienne petite liste « Tournage … » du même jour devient la ligne T, sans doublon ; ce qui est coché reste coché */
        var ancien = null;
        etat.items.forEach(function (it) { if (it.type === 'L' && it.hub && /^tournage\b/i.test(it.text) && (it.date === d || it.orig === d)) ancien = it; });
        if (ancien) {
          ancien.type = 'T'; ancien.text = texte; ancien.etapes = reporterEtapes(ancien.etapes, detail); ancien.detail = detail;
          ancien.date = d; ancien.orig = null; ancien.done = false; ancien.maj = Date.now(); ajout++;
          return;
        }
      }
      var ty = (type === 'P' && nbP(d) >= MAX_P) ? 'L' : type;
      etat.items.push({ id: uid(), type: ty, date: d, text: texte, detail: detail, done: false, maj: Date.now(), ordre: Date.now(), hub: true });
      ajout++;
    });
    if (etat.importes.length > 400) etat.importes = etat.importes.slice(-400);
    return ajout;
  }
  function chargerPlanHub() {
    if (!window.fetch) return;
    fetch(PLAN_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (txt) {
      if (!txt) return;
      if (importerPlan(txt)) sauver(); else garder();
    }).catch(function () {});
  }

  /* ---------- plan collé ---------- */
  function lirePlan(txt) {
    var ok = [], err = [], compte = {};
    (txt || '').split(/\r?\n/).forEach(function (brut, n) {
      var ligne = brut.trim(); if (!ligne || ligne.charAt(0) === '#') return;
      var p = ligne.split('|').map(function (x) { return x.trim(); });
      var type = (p[0] || '').toUpperCase();
      if (type === 'VIDER') return;
      if (type === 'OFFRE' || type === 'O') {
        var d1 = lireDate(p[1]), d2 = lireDate(p[2]), titre = p.slice(3).join(' | ');
        if (!d1 || !d2 || !titre) { err.push('Ligne ' + (n + 1) + ' : offre incomplète (OFFRE | début | fin | titre)'); return; }
        if (d2 < d1) { err.push('Ligne ' + (n + 1) + ' : la fin est avant le début'); return; }
        ok.push({ kind: 'offre', titre: titre, debut: d1, fin: d2, resume: 'Offre « ' + titre + ' » du ' + dateLisible(d1) + ' au ' + dateLisible(d2) });
        return;
      }
      if (type !== 'P' && type !== 'L' && type !== 'T') { err.push('Ligne ' + (n + 1) + ' : je ne comprends pas « ' + ligne.slice(0, 40) + ' »'); return; }
      var d = lireDate(p[1]), texte = p[2] || '', detail = p.slice(3).join(' | ').replace(/\\n/g, '\n');
      if (!d || !texte) { err.push('Ligne ' + (n + 1) + ' : il manque la date ou le texte'); return; }
      if (type === 'P') {
        compte[d] = (compte[d] || nbP(d)) + 1;
        if (compte[d] > MAX_P) { err.push('Ligne ' + (n + 1) + ' : déjà 3 priorités le ' + dateLisible(d) + ' (« ' + texte + ' »)'); return; }
      }
      ok.push({ kind: type, date: d, text: texte, detail: detail, resume: (type === 'P' ? 'Priorité' : type === 'T' ? 'Tournage' : 'Petite liste') + ' · ' + jourCourt(d) + ' · ' + texte });
    });
    return { ok: ok, err: err };
  }
  function appliquerPlan() {
    if (!apercu) return;
    apercu.ok.forEach(function (l) {
      if (l.kind === 'offre') etat.offres.push({ id: uid(), titre: l.titre, debut: l.debut, fin: l.fin });
      else etat.items.push({ id: uid(), type: l.kind, date: l.date, text: l.text, detail: l.detail || '', done: false, maj: Date.now(), ordre: Date.now() });
    });
    apercu = null; fermer(); allerA('semaine'); sauver();
  }
  function exporterSemaine() {
    var t = today(), lignes = ['# Ma semaine au ' + dateLisible(t)];
    etat.offres.filter(function (o) { return o.fin >= t; }).forEach(function (o) { lignes.push('OFFRE | ' + o.debut + ' | ' + o.fin + ' | ' + o.titre); });
    etat.items.filter(function (it) { return it.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })
      .forEach(function (it) { lignes.push(it.type + ' | ' + it.date + ' | ' + it.text + (it.done ? '  (fait)' : '')); });
    return lignes.join('\n');
  }

  /* ---------- ce que l'on lit dans l'appli d'origine (sans y toucher) ---------- */
  function hote() { return document.querySelector('.tm-app'); }
  function profilNelly() {
    var on = document.querySelector('.tm-pf.on');
    return !!(on && /nelly/i.test(on.textContent || ''));
  }
  function profilNom() { var on = document.querySelector('.tm-pf.on'); return on ? (on.textContent || '').trim() : 'Tous'; }
  function etatNuage() {
    var n = document.querySelector('.tm-cloud'), c = n ? (n.className.replace('tm-cloud', '').trim() || 'local') : 'local';
    return { c: c, t: n ? (n.textContent || '').trim() : 'Local' };
  }
  function themeSombre() { var h = hote(); return !!(h && h.getAttribute('data-theme') === 'dark'); }
  function boutonsAppli() { return document.querySelectorAll('.tm-nav-items .tm-nav-btn'); }
  function ecranAppli() { var b = boutonsAppli(); for (var i = 0; i < b.length; i++) if (/(^| )on( |$)/.test(b[i].className)) return i; return 0; }
  function cliquerAppli(i) { var b = boutonsAppli()[i]; if (b) b.click(); }

  /* ---------- navigation ---------- */
  var NAV = [
    { k: 'today', t: 'Aujourd\'hui', i: 'sun', r: 0, m: 1 },
    { k: 'tournage', t: 'Tournage', i: 'film', m: 1 },
    { k: 'semaine', t: 'Semaine', i: 'cal', m: 1 },
    { sep: 1 },
    { k: 'habits', t: 'Habitudes', i: 'repeat', r: 1 },
    { k: 'matrix', t: 'Matrice', i: 'grid', r: 2 },
    { k: 'calendar', t: 'Calendrier', i: 'mois', r: 3 },
    { k: 'shopping', t: 'Courses', i: 'cart', r: 4 },
    { k: 'pomodoro', t: 'Pomodoro', i: 'timer', r: 5 },
    { sep: 1 },
    { k: 'plus', t: 'Plus', i: 'more', m: 1 }
  ];
  var ecran = null; /* null = un écran de l'appli (Aujourd'hui, Habitudes…) ; sinon « tournage », « semaine », « plus » */
  function navItem(k) { for (var i = 0; i < NAV.length; i++) if (NAV[i].k === k) return NAV[i]; return null; }
  function allerA(k) {
    var n = navItem(k); if (!n) return;
    enMain = null; sous = null;
    if (n.r !== undefined) { ecran = null; cliquerAppli(n.r); window.scrollTo(0, 0); }
    else ecran = k;
    monter(); rendreEcran(true);
  }
  function htmlNav() {
    var r = ecranAppli(), av = nbCorrAValider();
    return '<div class="capx-marque"><i></i>Mon Temps</div>' + NAV.map(function (n) {
      if (n.sep) return '<span class="capx-sep"></span>';
      var on = n.r !== undefined ? (!ecran && r === n.r) : ecran === n.k;
      /* sur téléphone, « Plus » reste allumé quand on est dans un écran rangé dedans */
      var onMobile = n.k === 'plus' && !ecran && r > 0;
      return '<button class="' + (n.m ? '' : 'capx-nav-d') + (on ? ' on' : '') + (onMobile ? ' capx-on-m' : '') + '" data-cx="nav" data-k="' + n.k + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(n.i, 23) + '<span>' + n.t + '</span>' + (n.k === 'plus' && av ? '<i class="capx-pastille"></i>' : '') + '</button>';
    }).join('');
  }

  /* ---------- montage dans l'appli ---------- */
  function styleOk() {
    if (document.getElementById('cap-style')) return;
    var s = document.createElement('style'); s.id = 'cap-style';
    s.textContent = CSS + '\n@media(max-width:760px){.capx-nav button.capx-on-m{color:var(--accent-d);}}';
    document.head.appendChild(s);
  }
  function poser(id, cls, tag) {
    var h = hote(), el = document.getElementById(id);
    if (el && el.parentNode !== h) { if (el.parentNode) el.parentNode.removeChild(el); el = null; }
    if (!el && h) { el = document.createElement(tag || 'div'); el.id = id; el.className = cls; h.appendChild(el); }
    return el;
  }
  function oter(id) { var el = document.getElementById(id); if (el && el.parentNode) el.parentNode.removeChild(el); }
  var signNav = '';
  function monter() {
    var h = hote(), actif = !!h && !profilNelly(), racine = document.documentElement;
    racine.classList.toggle('cap-on', actif);
    var head = document.querySelector('.tm-today-head'), carte = document.getElementById('cap-card');
    racine.classList.toggle('cap-today', actif && !!head);
    if (!actif) {
      /* profil Nelly (ou appli pas encore affichée) : on retire tout, l'appli s'affiche comme avant */
      ecran = null; signNav = '';
      ['capx-nav', 'capx-screen', 'capx-fab', 'cap-card'].forEach(oter);
      verrou(); return;
    }
    var nav = poser('capx-nav', 'capx capx-nav', 'nav');
    var sign = [ecran, ecranAppli(), nbCorrAValider()].join('|');
    if (nav && (sign !== signNav || !nav.firstChild)) { signNav = sign; nav.innerHTML = htmlNav(); }
    var scr = document.getElementById('capx-screen');
    if (ecran) { if (!scr || scr.parentNode !== h) { scr = poser('capx-screen', 'capx capx-screen'); scr.innerHTML = '<div class="capx-in" id="capx-in"></div>'; rendreEcran(true); } }
    else if (scr) oter('capx-screen');
    if (head) {
      if (!carte || !carte.parentNode) {
        carte = document.createElement('section');
        carte.id = 'cap-card'; carte.className = 'capx capx-jour';
        head.parentNode.insertBefore(carte, head.nextSibling);
        carte.innerHTML = htmlCarte();
      }
    }
    var fabOk = !ecran && !!head;
    if (fabOk) { var fab = poser('capx-fab', 'capx-fab', 'button'); if (fab && !fab.firstChild) { fab.setAttribute('data-cx', 'feuille'); fab.setAttribute('data-f', 'ajout'); fab.setAttribute('aria-label', 'Ajouter'); fab.innerHTML = ic('plus', 26); } }
    else oter('capx-fab');
    verrou();
  }
  /* la page de l'appli ne défile pas derrière un écran plein cadre, une feuille ou la lecture en grand */
  function verrou() { document.documentElement.style.overflow = (ecran || panneau() || feuille || lecture) ? 'hidden' : ''; }
  function remplirCarte() { var c = document.getElementById('cap-card'); if (c) c.innerHTML = htmlCarte(); }
  function rendreEcran(haut) {
    var scr = document.getElementById('capx-screen'), dans = document.getElementById('capx-in');
    if (!scr || !dans || !ecran) return;
    var pos = scr.scrollTop, champ = document.getElementById('capx-prenom'), focus = champ && document.activeElement === champ;
    dans.innerHTML = ecran === 'tournage' ? htmlTournage() : ecran === 'semaine' ? htmlSemaine() : htmlPlus();
    scr.scrollTop = haut ? 0 : pos;
    if (focus) { champ = document.getElementById('capx-prenom'); if (champ) { champ.focus(); champ.setSelectionRange(champ.value.length, champ.value.length); } }
  }
  function panneau() { return document.getElementById('cap-overlay'); }
  function ouvrir(o) {
    onglet = o || 'idees';
    if (onglet === 'corrections') tirerCorr();
    var ov = panneau();
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'cap-overlay'; ov.className = 'cap-overlay';
      (hote() || document.body).appendChild(ov);
    }
    remplirPanneau(); verrou();
    if (onglet === 'idees') { var ta = document.getElementById('cap-idee-txt'); if (ta) ta.focus(); }
  }
  function fermer() {
    var ov = panneau(); if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    apercu = null; verrou();
  }
  function remplirPanneau() {
    var ov = panneau(); if (!ov) return;
    var body = ov.querySelector('.cap-body'), pos = body ? body.scrollTop : 0;
    var txt = ov.querySelector('#cap-plan-txt'), garde = txt ? txt.value : null;
    var tid = ov.querySelector('#cap-idee-txt'), gardeIdee = tid ? tid.value : null;
    var tc = ov.querySelector('#cap-corr-txt'), gardeC = tc ? tc.value : null, tp = ov.querySelector('#cap-corr-page'), gardeP = tp ? tp.value : null;
    ov.innerHTML = htmlPanneau();
    body = ov.querySelector('.cap-body'); if (body) body.scrollTop = pos;
    txt = ov.querySelector('#cap-plan-txt'); if (txt && garde !== null) txt.value = garde;
    tid = ov.querySelector('#cap-idee-txt'); if (tid && gardeIdee !== null) tid.value = gardeIdee;
    tc = ov.querySelector('#cap-corr-txt'); if (tc && gardeC !== null) tc.value = gardeC;
    tp = ov.querySelector('#cap-corr-page'); if (tp && gardeP !== null) tp.value = gardeP;
  }
  function rendre() {
    normaliser();
    remplirCarte();
    rendreEcran();
    remplirPanneau();
    signNav = ''; monter();
  }

  /* ---------- feuilles (ajouter, déplacer, modifier, profil) et lecture en grand ---------- */
  var feuille = null, lecture = null, veille = null;
  function tailleLecture() { var n = 44; try { n = +localStorage.getItem('cap:lecture') || 44; } catch (e) {} return Math.max(28, Math.min(76, n)); }
  function htmlFeuille() {
    var f = feuille, t = today(), h = '';
    if (!f) return '';
    if (f.f === 'ajout') {
      var d = f.date || t, e = diffDays(t, d);
      h = '<h2>Ajouter</h2><div class="capx-seg" style="margin-top:0">' + [['P', 'Priorité'], ['L', 'Petite liste'], ['I', 'Idée']].map(function (x) { return '<button class="' + (f.type === x[0] ? 'on' : '') + '" data-cx="ajouttype" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<input class="capx-field" id="capx-ajout" type="text" maxlength="140" placeholder="' + (f.type === 'P' ? 'Ma priorité' : f.type === 'L' ? 'À faire' : 'Mon idée, en vrac') + '" value="' + esc(f.texte || '') + '" style="margin-top:8px">';
      if (f.type !== 'I') h += '<div class="capx-chips" style="margin-top:12px;align-items:center">' +
        '<button class="capx-chip' + (e === 0 ? ' on' : '') + '" data-cx="ajoutjour" data-d="' + t + '">Aujourd\'hui</button><button class="capx-chip' + (e === 1 ? ' on' : '') + '" data-cx="ajoutjour" data-d="' + addDays(t, 1) + '">Demain</button>' +
        (e > 1 || e < 0 ? '<span class="capx-chip on">' + esc(jourCourt(d)) + '</span>' : '') + '<input class="capx-date" id="capx-ajout-date" type="date" min="' + t + '" value="' + d + '" aria-label="Un autre jour"></div>';
      h += '<p class="capx-err" id="capx-err"></p><button class="capx-btn grand" data-cx="ajoutok">Ajouter</button>' +
        '<div class="capx-list" style="margin-top:14px">' + htmlLrow('appliajout', ' data-i="0"', 'Une tâche', '') + htmlLrow('appliajout', ' data-i="1"', 'Un rendez-vous', '') + '</div>';
    }
    else if (f.f === 'jour') {
      var it = trouver(f.id); if (!it) return '';
      h = '<h2>Quel jour ?</h2><p class="capx-note">' + esc(it.text) + '</p><div class="capx-list">';
      for (var i = 0; i < 7; i++) {
        var dj = addDays(t, i), plein = it.type === 'P' && it.date !== dj && nbP(dj) >= MAX_P;
        h += '<button class="capx-lrow" data-cx="poserjour" data-d="' + dj + '"' + (plein ? ' disabled style="opacity:.4"' : '') + '><span>' + (i === 0 ? 'Aujourd\'hui' : i === 1 ? 'Demain' : esc(maj1(jourLong(dj)))) + '</span><small>' + (plein ? '3 priorités déjà' : it.date === dj ? 'elle est ici' : esc(htmlRythmeTexte(dj)[0] || '')) + '</small></button>';
      }
      h += '</div><div class="capx-chips" style="margin-top:12px;align-items:center"><span class="capx-m">Plus tard :</span><input class="capx-date" id="capx-jour-date" type="date" min="' + t + '" value="' + it.date + '" aria-label="Une autre date"></div><p class="capx-err" id="capx-err"></p>';
    }
    else if (f.f === 'modifier') {
      var im = trouver(f.id); if (!im) return '';
      h = '<h2>Modifier</h2><input class="capx-field" id="capx-modif" type="text" maxlength="140" value="' + esc(im.text) + '"><button class="capx-btn grand" data-cx="modifok">Enregistrer</button>';
    }
    else if (f.f === 'profil') {
      var nom = profilNom(), nuage = etatNuage();
      h = '<h2>Profil</h2><div class="capx-list">' + ['Tous', 'Bilal', 'Nelly'].map(function (p, i) { return '<button class="capx-lrow" data-cx="profil" data-i="' + i + '"><span>' + p + '</span>' + (nom === p ? ic('check', 20) : '') + '</button>'; }).join('') + '</div>' +
        '<p class="capx-hint">Pour Nelly, l\'écran reste celui d\'avant.</p><div class="capx-list" style="margin-top:10px">' + htmlLrow('synchro', '', 'Synchro et notifications', nuage.t) + '</div>';
    }
    else if (f.f === 'texte') h = '<h2>Copie ce texte</h2><textarea id="capx-texte" readonly>' + esc(f.texte) + '</textarea><button class="capx-btn grand creux" data-cx="fermerfeuille">Fermer</button>';
    return '<div class="capx-scrim" data-cx="fermerfeuille" data-fond="1"><div class="capx-feuille" role="dialog"><div class="capx-grab"></div>' + h + '</div></div>';
  }
  function itemsLecture() {
    var l = lecture; if (!l) return [];
    if (l.genre === 'q') return QUESTIONS.map(function (x, i) { var T = tDuJour(); return { label: 'Question ' + (i + 1) + (T && lireT(T).q === i + 1 ? ' · la question du jour' : ''), texte: x[0], note: 'Sert à : ' + x[1] }; });
    if (l.genre === 's') return SCRIPTS.map(function (x, i) { return { label: 'Script ' + (i + 1) + ' · ' + x[0], texte: '« ' + x[1] + ' »', note: x[2], script: true }; });
    var it = trouver(l.id); return [{ label: 'La question du jour', texte: it ? questionDe(lireT(it)) : '', note: '' }];
  }
  function htmlLecture() {
    var l = lecture, liste = itemsLecture(), x = liste[l.i] || liste[0], taille = tailleLecture();
    return '<div class="capx-reader"><div class="capx-r-top"><button class="capx-rb" data-cx="lecturefin" aria-label="Fermer">' + ic('x', 20) + '</button><span class="capx-r-c">' + (liste.length > 1 ? (l.i + 1) + ' / ' + liste.length : '') + '</span><span><button class="capx-rb" data-cx="lecturetaille" data-d="-1" aria-label="Plus petit">A−</button><button class="capx-rb" data-cx="lecturetaille" data-d="1" aria-label="Plus grand">A+</button></span></div>' +
      '<div class="capx-r-body' + (x.script ? '' : ' milieu') + '" id="capx-rbody"><p class="capx-r-l">' + esc(x.label) + '</p><p class="capx-r-t' + (x.script ? ' script' : '') + '" style="font-size:' + (x.script ? Math.round(taille * .62) : taille) + 'px">' + esc(x.texte) + '</p>' + (x.note ? '<p class="capx-r-n">' + esc(x.note) + '</p>' : '') + '</div>' +
      (liste.length > 1 ? '<div class="capx-r-nav"><button data-cx="lecturepas" data-d="-1"' + (l.i === 0 ? ' disabled' : '') + '>' + ic('back', 18) + 'Avant</button><button data-cx="lecturepas" data-d="1"' + (l.i === liste.length - 1 ? ' disabled' : '') + '>Après' + ic('chev', 18) + '</button></div>' : '<div class="capx-r-nav"></div>') + '</div>';
  }
  function rendreCouche() {
    var c = (feuille || lecture) ? poser('capx-couche', 'capx') : document.getElementById('capx-couche');
    if (!c) { verrou(); return; }
    if (!feuille && !lecture) { oter('capx-couche'); verrou(); return; }
    c.innerHTML = (lecture ? htmlLecture() : '') + htmlFeuille();
    verrou();
    if (feuille && feuille.f === 'texte') { var ta = document.getElementById('capx-texte'); if (ta) { ta.focus(); ta.select(); } }
  }
  function ouvrirFeuille(f) { feuille = f; rendreCouche(); var c = document.getElementById(f.f === 'ajout' ? 'capx-ajout' : f.f === 'modifier' ? 'capx-modif' : ''); if (c) c.focus(); }
  function fermerFeuille() { feuille = null; rendreCouche(); }
  function ouvrirLecture(genre, i, id) {
    lecture = { genre: genre, i: i || 0, id: id }; rendreCouche();
    /* l'écran reste allumé pendant qu'on filme */
    try { if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (w) { veille = w; }, function () {}); } catch (e) {}
  }
  function fermerLecture() { lecture = null; rendreCouche(); try { if (veille) { veille.release(); veille = null; } } catch (e) {} }
  function pasLecture(d) { var n = itemsLecture().length, i = lecture.i + d; if (i < 0 || i >= n) return; lecture.i = i; rendreCouche(); }

  var minuteurToast = null, annuler = null;
  function toast(msg, fn) {
    var t = poser('capx-toast', 'capx capx-toast'); if (!t) return;
    annuler = fn || null;
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (fn ? '<button data-cx="annuler">Annuler</button>' : '');
    clearTimeout(minuteurToast); minuteurToast = setTimeout(function () { oter('capx-toast'); annuler = null; }, fn ? 4500 : 2600);
  }

  /* ---------- actions sur une ligne ---------- */
  function cocher(it) {
    it.done = !it.done; it.maj = Date.now(); if (it.done) it.orig = null; sauver();
  }
  function aDemain(it) {
    var avant = it.date, orig = it.orig, d = addDays(today(), 1);
    if (it.date >= d) d = addDays(it.date, 1);
    if (deplacer(it.id, d) === 'plein') { toast(maj1(jourNom(d)) + ' a déjà 3 priorités.'); return; }
    toast('Reporté à ' + jourNom(d) + '.', function () { it.date = avant; it.orig = orig; it.maj = Date.now(); sauver(); });
  }
  function poserLe(it, d) {
    var avant = it.date, orig = it.orig;
    if (avant === d) return 'ok';
    if (deplacer(it.id, d) === 'plein') return 'plein';
    toast('Déplacé à ' + jourCourt(d) + '.', function () { it.date = avant; it.orig = orig; it.maj = Date.now(); sauver(); });
    return 'ok';
  }
  function supprimer(it) {
    var i = etat.items.indexOf(it); if (i < 0) return;
    etat.items.splice(i, 1); delete ouverts[it.id]; sauver();
    toast('Supprimé.', function () { etat.items.splice(Math.min(i, etat.items.length), 0, it); sauver(); });
  }
  /* « Une tâche » / « Un rendez-vous » : on ouvre le formulaire d'origine de l'appli */
  function ajoutAppli(i) {
    feuille = null; rendreCouche(); ecran = null; enMain = null;
    var go = function () { var b = document.querySelectorAll('.tm-today-actions button')[i]; if (b) b.click(); };
    if (!document.querySelector('.tm-today-head')) { cliquerAppli(0); setTimeout(go, 160); } else go();
    monter();
  }

  var ACTIONS = {
    nav: function (b) { allerA(b.getAttribute('data-k')); },
    cocher: function (b, it) { if (it) cocher(it); },
    ouvrir: function (b, it) { if (it) { ouverts[it.id] = !ouverts[it.id]; rendre(); } },
    plie: function (b) { var k = b.getAttribute('data-k'); ouverts[k] = !ouverts[k]; rendre(); },
    etape: function (b, it) {
      if (!it) return; var c = b.getAttribute('data-cle');
      it.etapes = it.etapes || {}; if (it.etapes[c]) delete it.etapes[c]; else it.etapes[c] = true;
      if (it.type === 'T') it.done = tFini(it);
      it.maj = Date.now(); sauver();
    },
    cochergroupe: function (b, it) {
      if (!it) return; var gid = b.getAttribute('data-g'), g = null;
      groupesT(it).groupes.forEach(function (x) { if (x.id === gid) g = x; }); if (!g) return;
      it.etapes = it.etapes || {};
      g.cles.forEach(function (k) { if (g.ok) delete it.etapes[k]; else it.etapes[k] = true; });
      it.done = tFini(it); it.maj = Date.now(); sauver();
    },
    copier: function (b) { copier(b, copieBlocs[b.getAttribute('data-k')] || ''); },
    copieraccord: function (b) { copier(b, msgAccordTexte()); },
    lire: function (b) { ouvrirLecture(b.getAttribute('data-genre'), +b.getAttribute('data-i'), b.getAttribute('data-id')); },
    lecturefin: fermerLecture,
    lecturepas: function (b) { pasLecture(+b.getAttribute('data-d')); },
    lecturetaille: function (b) { try { localStorage.setItem('cap:lecture', String(Math.max(28, Math.min(76, tailleLecture() + 6 * (+b.getAttribute('data-d')))))); } catch (e) {} rendreCouche(); },
    sous: function (b) { sous = b.getAttribute('data-s') || null; rendreEcran(true); },
    tel: function (b) { tel = b.getAttribute('data-p'); rendreEcran(); },
    filme: function (b) { var t = today(); etat.filmes[t] = Math.max(0, nbFilmes(t) + (+b.getAttribute('data-d'))); if (!etat.filmes[t]) delete etat.filmes[t]; sauver(); },
    filtre: function (b) { filtre = b.getAttribute('data-f'); rendreEcran(); },
    sem: function (b) { semDecal = Math.max(0, semDecal + (+b.getAttribute('data-d'))); rendreEcran(true); },
    enmain: function (b, it) { if (it) { enMain = enMain === it.id ? null : it.id; rendreEcran(); } },
    lacher: function () { enMain = null; rendreEcran(); },
    jour: function (b) {
      var d = b.getAttribute('data-d');
      if (enMain) { var it = trouver(enMain); enMain = null; if (it && poserLe(it, d) === 'plein') toast('Ce jour-là a déjà 3 priorités.'); rendreEcran(); }
      else { var el = document.getElementById('capx-j-' + d); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    },
    feuille: function (b) {
      var f = b.getAttribute('data-f');
      if (f === 'ajout') ouvrirFeuille({ f: 'ajout', type: 'P', date: b.getAttribute('data-date') || today(), texte: '' });
      else ouvrirFeuille({ f: f });
    },
    fermerfeuille: function (b, it, e) { if (b.getAttribute('data-fond') && e.target !== b) return; fermerFeuille(); },
    ajouttype: function (b) { var c = document.getElementById('capx-ajout'); feuille.texte = c ? c.value : ''; feuille.type = b.getAttribute('data-t'); ouvrirFeuille(feuille); },
    ajoutjour: function (b) { var c = document.getElementById('capx-ajout'); feuille.texte = c ? c.value : ''; feuille.date = b.getAttribute('data-d'); ouvrirFeuille(feuille); },
    ajoutok: function () {
      var c = document.getElementById('capx-ajout'), txt = ((c && c.value) || '').trim(), err = document.getElementById('capx-err'), f = feuille;
      if (!txt) { if (err) err.textContent = 'Écris d\'abord quelque chose.'; return; }
      if (f.type === 'I') { fermerFeuille(); garderIdee(txt); toast('Idée gardée.'); return; }
      if (ajouter(f.type, f.date, txt) === 'plein') { if (err) err.textContent = 'Trois priorités, ça suffit pour ce jour-là : mets-la un autre jour, ou en petite liste.'; return; }
      fermerFeuille(); toast('Ajouté ' + (f.date === today() ? 'à aujourd\'hui' : 'à ' + jourCourt(f.date)) + '.');
    },
    appliajout: function (b) { ajoutAppli(+b.getAttribute('data-i')); },
    demain: function (b, it) { if (it) aDemain(it); },
    autrejour: function (b, it) { if (it) ouvrirFeuille({ f: 'jour', id: it.id }); },
    poserjour: function (b) { var it = trouver(feuille.id), d = b.getAttribute('data-d'); fermerFeuille(); if (it && poserLe(it, d) === 'plein') toast('Ce jour-là a déjà 3 priorités.'); },
    modifier: function (b, it) { if (it) ouvrirFeuille({ f: 'modifier', id: it.id }); },
    modifok: function () { var it = trouver(feuille.id), c = document.getElementById('capx-modif'), t = ((c && c.value) || '').trim(); fermerFeuille(); if (it && t) { it.text = t; it.maj = Date.now(); sauver(); } },
    changertype: function (b, it) {
      if (!it) return;
      if (it.type === 'L' && nbP(it.date) >= MAX_P) { toast('Ce jour-là a déjà 3 priorités.'); return; }
      it.type = it.type === 'P' ? 'L' : 'P'; it.maj = Date.now(); sauver();
    },
    supprimer: function (b, it) { if (it) supprimer(it); },
    profil: function (b) {
      var nom = ['Tous', 'Bilal', 'Nelly'][+b.getAttribute('data-i')], tous = document.querySelectorAll('.tm-pf'), p = null;
      for (var i = 0; i < tous.length; i++) if ((tous[i].textContent || '').trim().toLowerCase() === nom.toLowerCase()) p = tous[i];
      fermerFeuille(); if (p) p.click(); setTimeout(rendre, 60);
    },
    synchro: function () { feuille = null; rendreCouche(); var s = document.querySelector('.tm-topbar .tm-btn'); if (s) s.click(); },
    theme: function () { var t = document.querySelector('.tm-nav-btn.theme'); if (t) t.click(); setTimeout(rendre, 60); },
    panneau: function (b) { ouvrir(b.getAttribute('data-o')); },
    annuler: function () { var fn = annuler; oter('capx-toast'); annuler = null; if (fn) fn(); }
  };

  /* ---------- gestes : glisser une ligne (droite : fait ; gauche : à demain) ---------- */
  var g = null, vientDeGlisser = false;
  document.addEventListener('pointerdown', function (e) {
    var sw = e.target.closest && e.target.closest('.capx-sw'); if (!sw || e.button > 0) return;
    g = { sw: sw, row: sw.querySelector('.capx-row'), x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId };
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!g || e.pointerId !== g.id) return;
    var dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dx) < 12) { if (Math.abs(dy) > 12) g = null; return; }
      if (Math.abs(dy) > Math.abs(dx)) { g = null; return; }
      g.on = true; g.sw.classList.add('tire'); try { g.sw.setPointerCapture(e.pointerId); } catch (er) {}
    }
    g.dx = Math.max(-150, Math.min(150, dx));
    g.row.style.transform = 'translateX(' + g.dx + 'px)';
    g.sw.classList.toggle('g', g.dx > 0); g.sw.classList.toggle('d', g.dx < 0);
  }, true);
  function finGlisse() {
    if (!g) return; var x = g; g = null;
    if (!x.on) return;
    vientDeGlisser = true; setTimeout(function () { vientDeGlisser = false; }, 80);
    x.sw.classList.remove('tire'); x.row.style.transform = '';
    var it = trouver(x.sw.getAttribute('data-sw'));
    setTimeout(function () { x.sw.classList.remove('g', 'd'); }, 180);
    if (!it) return;
    if (x.dx > 84) setTimeout(function () { cocher(it); }, 130);
    else if (x.dx < -84) setTimeout(function () { aDemain(it); }, 130);
  }
  document.addEventListener('pointerup', finGlisse, true);
  document.addEventListener('pointercancel', finGlisse, true);
  /* dans la lecture en grand : glisser à gauche ou à droite pour changer de question */
  var gl = null;
  document.addEventListener('pointerdown', function (e) { if (lecture && e.target.closest && e.target.closest('#capx-rbody')) gl = { x: e.clientX, y: e.clientY }; });
  document.addEventListener('pointerup', function (e) {
    if (!gl || !lecture) { gl = null; return; }
    var dx = e.clientX - gl.x, dy = e.clientY - gl.y; gl = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) pasLecture(dx < 0 ? 1 : -1);
  });

  /* ---------- touches ---------- */
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var c = e.target.closest('[data-cx]');
    if (c) {
      /* un toucher dans une feuille (champ, date) n'est pas un toucher sur le fond */
      if (c.getAttribute('data-fond') && e.target !== c) return;
      e.preventDefault();
      if (vientDeGlisser) return;
      var fn = ACTIONS[c.getAttribute('data-cx')], id = c.getAttribute('data-id');
      if (fn) fn(c, id ? trouver(id) : null, e);
      return;
    }
    var t = e.target.closest('[data-cap-close],[data-cap-tab],[data-cap-offre-ajout],[data-cap-offre-suppr],[data-cap-plan-lire],[data-cap-plan-ok],[data-cap-plan-export],[data-cap-idee-ajout],[data-cap-idees-export],[data-cap-micro],[data-cap-idee-menu],[data-cap-corr-ajout],[data-cap-corr-ok],[data-cap-corr-refaire],[data-cap-corr-suppr]');
    if (!t) { if (e.target && e.target.id === 'cap-overlay') fermer(); return; }
    e.preventDefault();
    if (t.hasAttribute('data-cap-close')) fermer();
    else if (t.hasAttribute('data-cap-tab')) { onglet = t.getAttribute('data-cap-tab'); if (onglet === 'corrections') tirerCorr(); apercu = null; remplirPanneau(); var bd = panneau().querySelector('.cap-body'); if (bd) bd.scrollTop = 0; }
    else if (t.hasAttribute('data-cap-offre-ajout')) {
      var titre = document.getElementById('cap-o-titre').value.trim(), d1 = document.getElementById('cap-o-debut').value, d2 = document.getElementById('cap-o-fin').value;
      var msg = document.getElementById('cap-o-msg');
      if (!titre || !d1 || !d2) { msg.textContent = 'Il faut un titre, un début et une fin.'; return; }
      if (d2 < d1) { msg.textContent = 'La fin est avant le début.'; return; }
      etat.offres.push({ id: uid(), titre: titre, debut: d1, fin: d2 }); sauver();
    }
    else if (t.hasAttribute('data-cap-offre-suppr')) {
      var ido = t.getAttribute('data-cap-offre-suppr');
      if (window.confirm('Supprimer cette offre ?')) { etat.offres = etat.offres.filter(function (o) { return o.id !== ido; }); sauver(); }
    }
    else if (t.hasAttribute('data-cap-plan-lire')) { apercu = lirePlan(document.getElementById('cap-plan-txt').value); remplirPanneau(); }
    else if (t.hasAttribute('data-cap-plan-ok')) appliquerPlan();
    else if (t.hasAttribute('data-cap-idee-ajout')) ajouterIdee();
    else if (t.hasAttribute('data-cap-corr-ajout')) ajouterCorr();
    else if (t.hasAttribute('data-cap-corr-ok')) changerCorr(t.getAttribute('data-cap-corr-ok'), 'ok');
    else if (t.hasAttribute('data-cap-corr-refaire')) {
      var rem = window.prompt('Qu\'est-ce qui ne va pas ? (l\'agent reprend avec ta remarque)', '');
      if (rem !== null && rem.trim()) changerCorr(t.getAttribute('data-cap-corr-refaire'), 'refaire', rem.trim());
    }
    else if (t.hasAttribute('data-cap-corr-suppr')) { if (window.confirm('La retirer de la liste ?')) changerCorr(t.getAttribute('data-cap-corr-suppr'), 'supprimee'); }
    else if (t.hasAttribute('data-cap-idees-export')) copier(t, exporterIdees(), 'Copier mes idées');
    else if (t.hasAttribute('data-cap-micro')) micro(t);
    else if (t.hasAttribute('data-cap-idee-menu')) menuIdee(t.getAttribute('data-cap-idee-menu'));
    else if (t.hasAttribute('data-cap-plan-export')) copier(t, exporterSemaine(), 'Copier ma semaine');
  }, true);

  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.getAttribute) return;
    if (el.id === 'capx-ajout-date' && feuille && el.value) { var c = document.getElementById('capx-ajout'); feuille.texte = c ? c.value : ''; feuille.date = el.value; ouvrirFeuille(feuille); return; }
    if (el.id === 'capx-jour-date' && feuille && el.value) {
      var it = trouver(feuille.id), d = el.value;
      if (it && d >= today()) { if (poserLe(it, d) === 'plein') { var er = document.getElementById('capx-err'); if (er) er.textContent = 'Ce jour-là a déjà 3 priorités.'; return; } fermerFeuille(); }
      return;
    }
    var r = el.getAttribute('data-cap-rythme');
    if (r === null || r === undefined) return;
    etat.rythme[r] = el.value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    sauver();
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'capx-prenom') { prenom = e.target.value; var m = document.getElementById('capx-msg'); if (m) m.innerHTML = msgAccordHtml(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (lecture) fermerLecture(); else if (feuille) fermerFeuille(); else if (panneau()) fermer(); else if (enMain) { enMain = null; rendreEcran(); } }
    if (lecture && e.key === 'ArrowRight') pasLecture(1);
    if (lecture && e.key === 'ArrowLeft') pasLecture(-1);
    if (e.key === 'Enter' && e.target && e.target.id === 'capx-ajout') { e.preventDefault(); ACTIONS.ajoutok(); }
    if (e.key === 'Enter' && e.target && e.target.id === 'capx-modif') { e.preventDefault(); ACTIONS.modifok(); }
  });

  /* ---------- démarrage ---------- */
  function lienDirect() {
    var h = location.hash;
    if (/plan/.test(h)) ouvrir('plan');
    else if (/ma-semaine|semaine/.test(h)) allerA('semaine');
    else if (/tournage/.test(h)) allerA('tournage');
    else if (/idee/.test(h)) ouvrir('idees');
    else if (/correction|site/.test(h)) ouvrir('corrections');
  }
  function demarrer() {
    styleOk(); normaliser(); monter();
    var root = document.getElementById('root') || document.body;
    var prevu = false;
    /* l'appli redessine souvent son écran (changement d'onglet, de profil…) : on se remet en place */
    new MutationObserver(function () {
      if (prevu) return;
      prevu = true;
      requestAnimationFrame(function () { prevu = false; monter(); });
    }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-theme'] });
    tirer().then(chargerPlanHub); tirerCorr();
    /* liens directs : …/#ma-semaine, #tournage, #idee, #corrections, #ma-semaine-plan */
    if (location.hash.length > 1) setTimeout(lienDirect, 300);
    window.addEventListener('hashchange', lienDirect);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { tirer().then(chargerPlanHub); tirerCorr(); rendre(); } });
    var jour = today();
    setInterval(function () { if (today() !== jour) { jour = today(); rendre(); } if (panneau() && onglet === 'corrections' && !document.hidden) tirerCorr(); }, 60000);
  }
  /* pour les essais : lire l'état, et faire lire un plan comme le ferait plan-hub.txt */
  window.__capTest = { importerPlan: function (txt) { var n = importerPlan(txt); sauver(true); return n; }, etat: function () { return etat; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
