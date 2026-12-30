/**
 * ============================================================
 * dashboard-graphiques.js — Les 5 graphiques Chart.js
 * ============================================================
 * RÔLE : créer (ou recréer) les 5 graphiques du tableau de bord à
 * partir des données préparées dans dashboard-donnees.js :
 *   1. Pie      : médicaments par catégorie ;
 *   2. Doughnut : CA par mode de paiement ;
 *   3. Bar      : ventes par jour (ou par mois) ;
 *   4. Line     : évolution du CA ;
 *   5. Doughnut : alertes stock (en stock / faible / rupture).
 *
 * CONCEPTS : Chart.js (new Chart, destroy, update via recréation),
 * callbacks de tooltips, tableaux de couleurs.
 */

// Couleurs de la charte (docs/design.md, section 2).
const COULEURS_GRAPHIQUES = {
  primaire: '#16a34a',
  secondaire: '#0ea5e9',
  avertissement: '#f59e0b',
  danger: '#dc2626',
  succes: '#22c55e'
};

// Instances Chart.js par clé ('categories', 'paiements', 'ventes', 'ca', 'stock').
const graphiques = {};

/** RÔLE : Indique si la page est affichée de droite à gauche (arabe). */
function estRtl() {
  return document.documentElement.dir === 'rtl';
}

/** RÔLE : Applique la police et la couleur de texte Chart.js (une seule fois). */
function configurerChartJs() {
  Chart.defaults.font.family = 'system-ui, "Segoe UI", Roboto, sans-serif';
  Chart.defaults.color = '#475569';
}

/** RÔLE : Détruit le graphique existant d'une clé (pour le recréer proprement). */
function viderGraphique(cle) {
  if (graphiques[cle]) {
    graphiques[cle].destroy();
    graphiques[cle] = null;
  }
}

/** RÔLE : Détruit l'ancien graphique puis en crée un nouveau sur le canvas. */
function creerGraphique(cle, idCanvas, configuration) {
  viderGraphique(cle);
  graphiques[cle] = new Chart(document.getElementById(idCanvas), configuration);
}

/**
 * RÔLE : Affiche le graphique ou le message « aucune vente » selon les données.
 * @returns {boolean} true s'il faut créer le graphique (données non vides).
 */
function zoneGraphiqueDisponible(cle, idZone, idMessage, estVide) {
  document.getElementById(idZone).classList.toggle('d-none', estVide);
  document.getElementById(idMessage).classList.toggle('d-none', !estVide);
  if (estVide) viderGraphique(cle);
  return !estVide;
}

/** RÔLE : Options communes (responsive, légende en bas, sens RTL). */
function optionsCommunes(afficherLegende) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: afficherLegende,
        position: 'bottom',
        rtl: estRtl(),
        labels: { boxWidth: 14, padding: 14, font: { size: 12 } }
      }
    }
  };
}

/**
 * RÔLE : Options d'un graphique à axes (Bar / Line) avec tooltip formaté.
 * @param {boolean} estMonnaie - true : tooltip en MAD ; false : nombre de ventes.
 */
function optionsAxe(estMonnaie) {
  const options = optionsCommunes(false);
  const axeY = { beginAtZero: true };
  if (!estMonnaie) axeY.ticks = { precision: 0 };

  options.scales = {
    x: { reverse: estRtl(), grid: { display: false } },
    y: axeY
  };
  options.plugins.tooltip = {
    callbacks: {
      label: function (contexte) {
        if (estMonnaie) return formaterPrix(contexte.parsed.y);
        return t('tooltip_ventes').replace('{nombre}', contexte.parsed.y);
      }
    }
  };
  return options;
}

/** RÔLE : Graphique 1 — Pie des médicaments par catégorie (couleurs des catégories). */
function creerGraphiqueCategories() {
  const donnees = donneesCategories();
  const options = optionsCommunes(true);
  options.plugins.tooltip = {
    callbacks: {
      label: function (contexte) {
        return contexte.label + ' : ' + t('tooltip_medicaments').replace('{nombre}', contexte.parsed);
      }
    }
  };

  creerGraphique('categories', 'graphique-categories', {
    type: 'pie',
    data: {
      labels: donnees.libelles,
      datasets: [{
        data: donnees.valeurs,
        backgroundColor: donnees.couleurs,
        borderColor: '#ffffff',
        borderWidth: 2
      }]
    },
    options: options
  });
}

/** RÔLE : Graphique 2 — Doughnut du CA par mode de paiement. */
function creerGraphiquePaiements() {
  const donnees = donneesPaiements();
  const total = donnees.reduce(function (somme, element) { return somme + element.valeur; }, 0);
  if (!zoneGraphiqueDisponible('paiements', 'zone-graphique-paiements', 'vide-paiements', total === 0)) {
    return;
  }

  const options = optionsCommunes(true);
  options.plugins.tooltip = {
    callbacks: {
      label: function (contexte) {
        return contexte.label + ' : ' + formaterPrix(contexte.parsed);
      }
    }
  };

  creerGraphique('paiements', 'graphique-paiements', {
    type: 'doughnut',
    data: {
      labels: donnees.map(function (element) { return element.libelle; }),
      datasets: [{
        data: donnees.map(function (element) { return element.valeur; }),
        backgroundColor: [
          COULEURS_GRAPHIQUES.primaire,
          COULEURS_GRAPHIQUES.secondaire,
          COULEURS_GRAPHIQUES.avertissement
        ],
        borderColor: '#ffffff',
        borderWidth: 2
      }]
    },
    options: options
  });
}

/** RÔLE : Graphique 3 — Bar des ventes par jour (ou par mois pour l'année). */
function creerGraphiqueVentes() {
  const donnees = donneesParBucket();
  const total = donnees.nombres.reduce(function (somme, valeur) { return somme + valeur; }, 0);

  // Le titre s'adapte : « Ventes par mois » quand la période est l'année.
  document.getElementById('titre-graphique-ventes').textContent =
    t(periodeActive === 'annee' ? 'graphique_ventes_mois' : 'graphique_ventes_jour');

  if (!zoneGraphiqueDisponible('ventes', 'zone-graphique-ventes', 'vide-ventes', total === 0)) {
    return;
  }

  creerGraphique('ventes', 'graphique-ventes', {
    type: 'bar',
    data: {
      labels: donnees.libelles,
      datasets: [{
        label: t('graphique_ventes_jour'),
        data: donnees.nombres,
        backgroundColor: COULEURS_GRAPHIQUES.primaire,
        borderRadius: 6,
        maxBarThickness: 36
      }]
    },
    options: optionsAxe(false)
  });
}

/** RÔLE : Graphique 4 — Line de l'évolution du CA sur la période. */
function creerGraphiqueCa() {
  const donnees = donneesParBucket();
  const total = donnees.montants.reduce(function (somme, valeur) { return somme + valeur; }, 0);
  if (!zoneGraphiqueDisponible('ca', 'zone-graphique-ca', 'vide-ca', total === 0)) {
    return;
  }

  creerGraphique('ca', 'graphique-ca', {
    type: 'line',
    data: {
      labels: donnees.libelles,
      datasets: [{
        label: t('graphique_ca'),
        data: donnees.montants,
        borderColor: COULEURS_GRAPHIQUES.secondaire,
        backgroundColor: 'rgba(14, 165, 233, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: COULEURS_GRAPHIQUES.secondaire
      }]
    },
    options: optionsAxe(true)
  });
}

/** RÔLE : Graphique 5 — Doughnut des alertes stock (en stock / faible / rupture). */
function creerGraphiqueStock() {
  const donnees = donneesStock();
  const options = optionsCommunes(true);
  options.plugins.tooltip = {
    callbacks: {
      label: function (contexte) {
        return contexte.label + ' : ' + t('tooltip_medicaments').replace('{nombre}', contexte.parsed);
      }
    }
  };

  creerGraphique('stock', 'graphique-stock', {
    type: 'doughnut',
    data: {
      labels: donnees.libelles,
      datasets: [{
        data: donnees.valeurs,
        backgroundColor: [
          COULEURS_GRAPHIQUES.succes,
          COULEURS_GRAPHIQUES.avertissement,
          COULEURS_GRAPHIQUES.danger
        ],
        borderColor: '#ffffff',
        borderWidth: 2
      }]
    },
    options: options
  });
}

/** RÔLE : (Re)construit les 5 graphiques avec les filtres actifs. */
function afficherGraphiques() {
  // Si le CDN de Chart.js n'a pas répondu, on n'affiche aucun graphique.
  if (typeof Chart === 'undefined') return;

  configurerChartJs();
  creerGraphiqueCategories();
  creerGraphiquePaiements();
  creerGraphiqueVentes();
  creerGraphiqueCa();
  creerGraphiqueStock();
}
