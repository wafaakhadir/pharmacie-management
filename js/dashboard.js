/**
 * ============================================================
 * dashboard.js — Tableau de bord : KPI, filtres et initialisation
 * ============================================================
 * RÔLE : charger les données, calculer et afficher les 6 cartes KPI,
 * gérer les filtres (période, catégorie) et déclencher le rendu des
 * graphiques (dashboard-graphiques.js) à partir des calculs de
 * dashboard-donnees.js.
 *
 * CONCEPTS : filter, reduce, dates ISO, événements change, état.
 */

// Données chargées depuis le localStorage.
let medicaments = [];
let categories = [];
let clients = [];
let ventes = [];

// État des filtres (utilisé par dashboard-donnees.js et dashboard-graphiques.js).
let periodeActive = 'annee';
let categorieActive = '';

/** RÔLE : Charge les quatre listes nécessaires au tableau de bord. */
async function chargerDonnees() {
  await initialiserSiVide();
  medicaments = toutRecuperer('medicaments');
  categories = toutRecuperer('categories');
  clients = toutRecuperer('clients');
  ventes = toutRecuperer('ventes');
}

/** RÔLE : Arrondit un montant à 2 décimales. */
function arrondirMontant(valeur) {
  return Math.round(valeur * 100) / 100;
}

/**
 * RÔLE : Calcule les 6 indicateurs (KPI) à partir des données.
 * @returns {Object} Valeurs et détails des 6 cartes.
 * CONCEPT UTILISÉ : filter() + reduce() + comparaison de dates ISO
 */
function calculerIndicateurs() {
  const aujourdHui = dateAuFormatIso(0);
  const mois = aujourdHui.slice(0, 7);

  const ventesJour = ventes.filter(function (vente) { return vente.date === aujourdHui; });
  const ventesMois = ventes.filter(function (vente) { return vente.date.slice(0, 7) === mois; });
  const somme = function (liste) {
    return arrondirMontant(liste.reduce(function (total, vente) { return total + vente.total; }, 0));
  };

  return {
    nbMedicaments: medicaments.length,
    nbCategories: categories.length,
    // reduce() : valeur du stock = somme des prix × quantités.
    valeurStock: arrondirMontant(medicaments.reduce(function (total, medicament) {
      return total + medicament.prix * medicament.stock;
    }, 0)),
    stockTotal: medicaments.reduce(function (total, medicament) {
      return total + medicament.stock;
    }, 0),
    nbFaibles: medicaments.filter(function (m) { return statutStockMedicament(m) === 'faible'; }).length,
    nbRuptures: medicaments.filter(function (m) { return statutStockMedicament(m) === 'rupture'; }).length,
    nbClients: clients.length,
    nbVentesJour: ventesJour.length,
    caJour: somme(ventesJour),
    nbVentesMois: ventesMois.length,
    caMois: somme(ventesMois)
  };
}

/** RÔLE : Remplit les valeurs et les détails des 6 cartes KPI. */
function afficherKpis() {
  const kpi = calculerIndicateurs();

  document.getElementById('kpi-medicaments').textContent = kpi.nbMedicaments;
  document.getElementById('kpi-medicaments-detail').textContent =
    t('kpi_medicaments_detail').replace('{nombre}', kpi.nbCategories);

  // Les montants sont isolés en LTR (.valeur-ltr) pour rester lisibles en arabe.
  document.getElementById('kpi-valeur-stock').innerHTML =
    '<span class="valeur-ltr">' + formaterPrix(kpi.valeurStock) + '</span>';
  document.getElementById('kpi-valeur-stock-detail').textContent =
    t('kpi_valeur_stock_detail').replace('{nombre}', kpi.stockTotal);

  document.getElementById('kpi-stock-faible').textContent = kpi.nbFaibles;
  document.getElementById('kpi-stock-faible-detail').textContent =
    t('kpi_stock_faible_detail').replace('{nombre}', kpi.nbRuptures);

  document.getElementById('kpi-clients').textContent = kpi.nbClients;
  document.getElementById('kpi-clients-detail').textContent =
    t('kpi_clients_detail').replace('{nombre}', ventes.length);

  document.getElementById('kpi-ventes-jour').textContent = kpi.nbVentesJour;
  document.getElementById('kpi-ventes-jour-detail').innerHTML =
    t('kpi_ventes_jour_detail').replace('{montant}',
      '<span class="valeur-ltr">' + formaterPrix(kpi.caJour) + '</span>');

  document.getElementById('kpi-ca-mois').innerHTML =
    '<span class="valeur-ltr">' + formaterPrix(kpi.caMois) + '</span>';
  document.getElementById('kpi-ca-mois-detail').textContent =
    t('kpi_ca_mois_detail').replace('{nombre}', kpi.nbVentesMois);
}

/** RÔLE : Remplit le select des périodes (jour, semaine, mois, année). */
function remplirSelectPeriodes() {
  const select = document.getElementById('filtre-periode');
  const periodes = ['jour', 'semaine', 'mois', 'annee'];

  select.innerHTML = periodes.map(function (periode) {
    return '<option value="' + periode + '">' + t('periode_' + periode) + '</option>';
  }).join('');
  select.value = periodeActive;
}

/** RÔLE : Remplit le select des catégories à partir des données réelles. */
function remplirSelectCategories() {
  const select = document.getElementById('filtre-categorie');
  const existeEncore = categories.some(function (categorie) {
    return categorie.id === categorieActive;
  });
  if (!existeEncore) categorieActive = '';

  select.innerHTML = '<option value="">' + t('toutes_categories') + '</option>'
    + categories.map(function (categorie) {
      return '<option value="' + echapperHtml(categorie.id) + '">' + echapperHtml(categorie.nom) + '</option>';
    }).join('');
  select.value = categorieActive;
}

/** RÔLE : Recalcule et réaffiche les KPI puis les 5 graphiques. */
function rafraichirDashboard() {
  afficherKpis();
  afficherGraphiques();
}

/** RÔLE : Branche les filtres et le changement de langue. */
function brancherEvenementsDashboard() {
  document.getElementById('filtre-periode').addEventListener('change', function (evenement) {
    periodeActive = evenement.target.value;
    rafraichirDashboard();
  });

  document.getElementById('filtre-categorie').addEventListener('change', function (evenement) {
    categorieActive = evenement.target.value;
    rafraichirDashboard();
  });

  // La langue change : on régénère les selects, les KPI et les graphiques.
  document.addEventListener('langue-changee', function () {
    remplirSelectPeriodes();
    remplirSelectCategories();
    rafraichirDashboard();
  });
}

/** RÔLE : Charge les données puis affiche le tableau de bord. */
async function initialiserPageDashboard() {
  await chargerDonnees();
  remplirSelectPeriodes();
  remplirSelectCategories();
  rafraichirDashboard();
  brancherEvenementsDashboard();
}

document.addEventListener('DOMContentLoaded', initialiserPageDashboard);
