// AKILI ESG · petits comportements (menu, onglets, filtres, simulateur)
(function () {
  var groupes = document.querySelectorAll('.menu details');
  var large = window.matchMedia('(min-width: 961px)');

  groupes.forEach(function (d) {
    // Un seul menu ouvert à la fois
    d.addEventListener('toggle', function () {
      if (d.open) groupes.forEach(function (o) { if (o !== d) o.open = false; });
    });
    // Sur ordinateur : ouverture au survol
    var li = d.parentElement, minuteur;
    li.addEventListener('mouseenter', function () {
      if (large.matches) { clearTimeout(minuteur); d.open = true; }
    });
    // Sur ordinateur, un clic ouvre toujours le menu (il se ferme en quittant la zone, par Échap ou un clic ailleurs)
    d.querySelector('summary').addEventListener('click', function (e) {
      if (large.matches && d.open) e.preventDefault();
    });
    li.addEventListener('mouseleave', function () { if (large.matches) minuteur = setTimeout(function () { d.open = false; }, 150); });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.menu')) groupes.forEach(function (d) { d.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') groupes.forEach(function (d) { d.open = false; });
  });

  // Onglets de la plateforme
  document.querySelectorAll('[data-onglets]').forEach(function (bloc) {
    var boutons = bloc.querySelectorAll('[role=tab]');
    boutons.forEach(function (b) {
      b.addEventListener('click', function () {
        boutons.forEach(function (x) {
          var actif = x === b;
          x.setAttribute('aria-selected', actif);
          document.getElementById(x.getAttribute('aria-controls')).hidden = !actif;
        });
      });
    });
  });

  // Filtres du blog
  var filtres = document.querySelectorAll('.filtres button');
  filtres.forEach(function (f) {
    f.addEventListener('click', function () {
      filtres.forEach(function (x) { x.setAttribute('aria-pressed', x === f); });
      var cat = f.dataset.cat;
      document.querySelectorAll('.article-carte').forEach(function (a) {
        a.hidden = cat !== 'tous' && a.dataset.cat !== cat;
      });
    });
  });

  // Contact : formule choisie depuis la page Reporting
  var formule = new URLSearchParams(location.search).get('formule');
  var champ = document.getElementById('formule');
  if (formule && champ) {
    formule = formule.slice(0, 40);
    champ.value = formule;
    var note = document.getElementById('choix-formule');
    note.textContent = 'Formule qui vous intéresse : ' + formule;
    note.hidden = false;
    var message = document.querySelector('textarea[name=message]');
    if (message && !message.value) message.value = 'Bonjour, je souhaite parler de la formule ' + formule + '.';
  }

  // Simulateur
  var sim = document.getElementById('simulateur');
  if (sim) {
    sim.addEventListener('change', function () {
      var v = function (n) { return sim.elements[n].value; };
      var q1 = v('q1'), q2 = v('q2'), q3 = v('q3'), q4 = v('q4');
      if (!q1 || !q2 || !q3 || !q4) return;
      var t, d;
      if (q1 === 'filiale') {
        t = 'CSRD / ESRS · Formule Premium';
        d = "En tant que filiale d'un groupe européen, vous pouvez être concerné par la CSRD. Si votre groupe dépasse 1 000 salariés et 450 M€ de chiffre d'affaires, votre maison mère a besoin de vos données ESG selon les normes ESRS. Nous recommandons la formule Premium (modules 1 à 6) avec formation des équipes locales.";
      } else if (q2 === 'oui') {
        t = 'Note 35 OHADA + BRVM · Formule Essential';
        d = "Votre cotation BRVM vous soumet à des obligations de reporting extra-financier. La formule Essential (modules 1 à 4) avec score RADF est la solution adaptée pour répondre aux attentes des investisseurs et régulateurs.";
      } else if (q3 === 'oui' && q1 === 'eti') {
        t = 'VSME + Note 35 OHADA · Formule Essential';
        d = "Vos clients européens vous demandent des données ESG. Le standard VSME est le premier pas recommandé, complété par la Note 35 OHADA. La formule Essential couvre les deux.";
      } else if (q1 === 'pme' && q3 === 'oui') {
        t = 'VSME · Formule Starter';
        d = "Pour répondre aux demandes de vos partenaires européens, le standard VSME est votre priorité. La formule Starter (modules 1, 3 et 4) vous permet de produire un premier rapport crédible en 8 semaines.";
      } else if (q3 === 'non') {
        t = 'Note 35 OHADA · Formule Starter';
        d = "Sans obligation européenne directe, la Note 35 OHADA est votre cadre de référence. La formule Starter est idéale pour une première publication structurée, avec score RADF.";
      } else {
        t = 'Diagnostic ESG personnalisé · Module 01';
        d = "Votre situation mérite une analyse sur mesure. Nous recommandons de commencer par le module 01 (diagnostic ESG et double matérialité) pour cartographier précisément vos obligations.";
      }
      document.getElementById('sim-titre').textContent = t;
      document.getElementById('sim-texte').textContent = d;
      document.getElementById('sim-resultat').hidden = false;
    });
  }
})();
