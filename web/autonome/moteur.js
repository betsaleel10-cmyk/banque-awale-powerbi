/* Moteur autonome du tableau de bord web.
   web/index.html a été écrit pour un hôte qui fournit l'objet global `dash` (calculs, dessins, paramètres).
   Ce fichier recrée cette interface pour que la même page fonctionne seule, par exemple sur GitHub Pages.
   Les données sont lues dans data/<source>.json, au format {"rows": [...]}. */
(function () {
  const SOURCES = ['activite_mensuelle', 'agences_annuel', 'campagnes_objectif', 'canaux_annuel', 'reclamations_motif'];
  const COLORS = ['#0F2A4A', '#C9A24D', '#4C7093', '#8C97A8', '#2E7D5B', '#B0463E', '#6E5A7D', '#232B36'];
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) COLORS[0] = '#7FA7D6';

  const store = {};
  const calcs = {};
  const draws = {};
  const onDataCbs = [];
  const params = {};

  const annee = Number(new URLSearchParams(location.search).get('annee'));
  if (annee) params.annee = annee;

  function recompute() {
    Object.entries(calcs).forEach(([name, def]) => {
      const inputs = (def.inputs || []).map((i) => store[i]);
      if (inputs.some((g) => !g || g.status === 'loading')) { store[name] = { status: 'loading' }; return; }
      if (inputs.some((g) => g.status !== 'ok')) { store[name] = { status: 'error' }; return; }
      try {
        store[name] = { status: 'ok', data: def.fn(...inputs.map((g) => g.data)) };
      } catch (e) {
        console.error('Calcul « ' + name + ' » en échec', e);
        store[name] = { status: 'error' };
      }
    });
  }

  function run(name) {
    const fn = draws[name];
    if (!fn) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      try { fn(el); } catch (e) { console.error('Dessin « ' + name + ' » en échec', e); }
    });
  }

  function refresh() {
    recompute();
    onDataCbs.forEach((cb) => { try { cb(); } catch (e) { console.error(e); } });
    Object.keys(draws).forEach(run);
  }

  window.dash = {
    colors: COLORS,
    calc(name, def) { calcs[name] = def; store[name] = { status: 'loading' }; },
    data(name) { return store[name] || { status: 'loading' }; },
    draw(name, fn) { if (fn) draws[name] = fn; else run(name); },
    params() { return Object.assign({}, params); },
    setParams(p) {
      Object.assign(params, p);
      const url = new URL(location.href);
      if (params.annee) url.searchParams.set('annee', params.annee);
      history.replaceState(null, '', url);
      refresh();
    },
    onData(cb) { onDataCbs.push(cb); },
    async _start() {
      SOURCES.forEach((s) => { store[s] = { status: 'loading' }; });
      refresh();
      await Promise.all(SOURCES.map(async (s) => {
        try {
          const r = await fetch('data/' + s + '.json');
          if (!r.ok) throw new Error(r.status);
          store[s] = { status: 'ok', data: (await r.json()).rows };
        } catch (e) {
          console.error('Chargement de ' + s + ' impossible', e);
          store[s] = { status: 'error' };
        }
      }));
      refresh();
      let t;
      let largeur = window.innerWidth;
      window.addEventListener('resize', () => {
        if (window.innerWidth === largeur) return;
        largeur = window.innerWidth;
        clearTimeout(t);
        t = setTimeout(() => Object.keys(draws).forEach(run), 150);
      });
    },
  };
})();
