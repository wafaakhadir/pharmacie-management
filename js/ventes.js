/**
 * ============================================================
 * ventes.js — Liste, filtres et tri des ventes
 * ============================================================
 * RÔLE : afficher les ventes, rechercher (client ou ID), filtrer par
 * période et par mode de paiement, trier, paginer et exporter en CSV.
 *
 * Le panier et le formulaire sont dans ventes-panier.js et
 * ventes-formulaire.js ; les détails et la suppression dans
 * ventes-details.js ; la facture PDF dans ventes-pdf.js.
 *
 * CONCEPTS : filter, map, reduce, find, sort, slice, délégation.
 */

// Modes de paiement enregistrés dans une vente (libellé traduit à l'affichage).
const MODES_PAIEMENT = [
  { valeur: 'Espèces', cle: 'paiement_especes' },
  { valeur: 'Carte', cle: 'paiement_carte' },
  { valeur: 'Chèque', cle: 'paiement_cheque' }
];

// État de la page (partagé avec les autres scripts ventes).
let ventes = [];
let clients = [];
let medicaments = [];
let pageCourante = 1;
let elementsParPage = 10;
let colonneTri = 'id';
let ordreTri = 'asc';
let texteRecherche = '';
let dateDebut = '';
let dateFin = '';
let paiementFiltre = '';

/** RÔLE : Charge ventes, clients (noms) et médicaments (articles et stock). */
async function chargerDonnees() {
  await initialiserSiVide();
  ventes = toutRecuperer('ventes');
  clients = toutRecuperer('clients');
  medicaments = toutRecuperer('medicaments');
}

/** RÔLE : Retrouve un client à partir de son id (relation par clé étrangère). */
function trouverClient(idClient) {
  return clients.find(function (client) { return client.id === idClient; });
}

/** RÔLE : Retrouve un médicament à partir de son id (relation par clé étrangère). */
function trouverMedicament(idMedicament) {
  return medicaments.find(function (medicament) { return medicament.id === idMedicament; });
}

/** RÔLE : Renvoie le nom du client d'une vente (ou son id s'il est introuvable). */
function nomClientVente(vente) {
  const client = trouverClient(vente.clientId);
  return client ? client.nom : vente.clientId;
}

/**
 * RÔLE : Traduit un mode de paiement enregistré (« Espèces »...).
 * @param {string} mode - Valeur stockée dans la vente.
 * @returns {string} Libellé traduit dans la langue active.
 * CONCEPT UTILISÉ : find() + t()
 */
function libellePaiement(mode) {
  const trouve = MODES_PAIEMENT.find(function (element) { return element.valeur === mode; });
  return trouve ? t(trouve.cle) : mode;
}

/**
 * RÔLE : Nombre total d'articles d'une vente (somme des quantités).
 * CONCEPT UTILISÉ : reduce()
 */
function nombreArticles(vente) {
  return vente.articles.reduce(function (total, article) {
    return total + article.quantite;
  }, 0);
}

/**
 * RÔLE : Décrit les articles d'une vente : « Doliprane 1000 mg ×2, ... ».
 * CONCEPT UTILISÉ : map() + join() (données liées)
 */
function decrireArticles(vente) {
  return vente.articles.map(function (article) {
    const medicament = trouverMedicament(article.medicamentId);
    return (medicament ? medicament.nom : article.medicamentId) + ' ×' + article.quantite;
  }).join(', ');
}

/**
 * RÔLE : Applique la recherche, la période et le mode de paiement.
 * @returns {Array} Ventes qui correspondent à tous les critères.
 * CONCEPT UTILISÉ : filter() + includes() + comparaison de dates ISO
 */
function filtrerVentes() {
  const recherche = texteRecherche.toLowerCase();

  return ventes.filter(function (vente) {
    const correspondRecherche = vente.id.toLowerCase().includes(recherche)
      || nomClientVente(vente).toLowerCase().includes(recherche);
    // Les dates AAAA-MM-JJ se comparent comme du texte (ordre chronologique).
    const correspondDebut = dateDebut === '' || vente.date >= dateDebut;
    const correspondFin = dateFin === '' || vente.date <= dateFin;
    const correspondPaiement = paiementFiltre === '' || vente.modePaiement === paiementFiltre;

    return correspondRecherche && correspondDebut && correspondFin && correspondPaiement;
  });
}

/**
 * RÔLE : Construit le HTML d'une ligne du tableau.
 * @param {Object} vente - Une vente.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : concaténation + echapperHtml() + formaterDate() + formaterPrix()
 */
function creerLigneVente(vente) {
  return '<tr>'
    + '<td class="cellule-id">' + echapperHtml(vente.id) + '</td>'
    + '<td class="cellule-date"><span class="valeur-ltr">' + formaterDate(vente.date) + '</span></td>'
    + '<td class="fw-semibold">' + echapperHtml(nomClientVente(vente)) + '</td>'
    + '<td>' + nombreArticles(vente) + '</td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">' + formaterPrix(vente.total) + '</span></td>'
    + '<td>' + echapperHtml(libellePaiement(vente.modePaiement)) + '</td>'
    + '<td><div class="d-flex justify-content-end gap-1">'
    + creerBoutonAction('voir', vente.id, 'btn-outline-secondary', 'fa-eye', t('voir'))
    + creerBoutonAction('modifier', vente.id, 'btn-outline-primary', 'fa-edit', t('modifier'))
    + creerBoutonAction('supprimer', vente.id, 'btn-outline-danger', 'fa-trash', t('supprimer'))
    + '</div></td></tr>';
}

/** RÔLE : Affiche le tableau, le compteur et la pagination. */
function afficherTableau() {
  const filtres = trierListe(filtrerVentes(), colonneTri, ordreTri);
  const nombrePages = Math.max(1, Math.ceil(filtres.length / elementsParPage));
  if (pageCourante > nombrePages) pageCourante = nombrePages;

  const debut = (pageCourante - 1) * elementsParPage;
  const affiches = filtres.slice(debut, debut + elementsParPage);
  const corps = document.getElementById('corps-tableau');

  corps.innerHTML = affiches.map(creerLigneVente).join('')
    || '<tr><td colspan="7" class="text-center texte-secondaire py-4">'
      + t('aucun_vente') + '</td></tr>';

  afficherCompteur('compteur-ventes', t('total'), filtres.length);
  afficherPagination('pagination', pageCourante, nombrePages,
    t('page_precedente'), t('page_suivante'));
  mettreAJourFlechesTri(colonneTri, ordreTri);
}

/** RÔLE : Remplit le select des modes de paiement (libellés traduits). */
function remplirFiltrePaiements() {
  const select = document.getElementById('filtre-paiement');
  const valeurs = MODES_PAIEMENT.map(function (mode) { return mode.valeur; });
  if (!valeurs.includes(paiementFiltre)) paiementFiltre = '';

  select.innerHTML = '<option value="">' + t('tous_paiements') + '</option>'
    + MODES_PAIEMENT.map(function (mode) {
      return '<option value="' + echapperHtml(mode.valeur) + '">' + t(mode.cle) + '</option>';
    }).join('');
  select.value = paiementFiltre;
}

/** RÔLE : Vide tous les filtres et revient à la première page. */
function reinitialiserFiltres() {
  texteRecherche = '';
  dateDebut = '';
  dateFin = '';
  paiementFiltre = '';
  pageCourante = 1;

  document.getElementById('recherche').value = '';
  document.getElementById('date-debut').value = '';
  document.getElementById('date-fin').value = '';
  remplirFiltrePaiements();
  afficherTableau();
}

/**
 * RÔLE : Exporte la liste filtrée et triée en CSV.
 * CONCEPT UTILISÉ : map() + exporterCSV()
 */
function exporterVentes() {
  const liste = trierListe(filtrerVentes(), colonneTri, ordreTri);
  const entetes = ['ID', t('col_date'), t('col_client'), t('col_articles'),
    t('col_nb_articles'), t('col_total'), t('col_paiement')];

  const lignes = liste.map(function (vente) {
    return [
      vente.id,
      vente.date,
      nomClientVente(vente),
      decrireArticles(vente),
      nombreArticles(vente),
      vente.total,
      vente.modePaiement
    ];
  });

  exporterCSV('ventes.csv', entetes, lignes);
  afficherToast('success', t('csv_exporte'));
}

/** RÔLE : Branche les événements de la liste (recherche, filtres, tri...). */
function brancherEvenementsListe() {
  document.getElementById('recherche').addEventListener('input', function (evenement) {
    texteRecherche = evenement.target.value.trim();
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('date-debut').addEventListener('change', function (evenement) {
    dateDebut = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('date-fin').addEventListener('change', function (evenement) {
    dateFin = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-paiement').addEventListener('change', function (evenement) {
    paiementFiltre = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('elements-par-page').addEventListener('change', function (evenement) {
    elementsParPage = parseInt(evenement.target.value, 10);
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('bouton-reinitialiser').addEventListener('click', reinitialiserFiltres);
  document.getElementById('bouton-export').addEventListener('click', exporterVentes);

  // Délégation : un seul écouteur pour les boutons des lignes.
  document.getElementById('corps-tableau').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-action]');
    if (bouton === null) return;

    if (bouton.dataset.action === 'voir') ouvrirDetailsVente(bouton.dataset.id);
    if (bouton.dataset.action === 'modifier') ouvrirFormulaireVente(bouton.dataset.id);
    if (bouton.dataset.action === 'supprimer') demanderSuppressionVente(bouton.dataset.id);
  });

  document.getElementById('pagination').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-page]');
    if (bouton === null || bouton.closest('.disabled') !== null) return;

    pageCourante = parseInt(bouton.dataset.page, 10);
    afficherTableau();
  });

  // Tri : le clic sur un en-tête change la colonne ou inverse l'ordre.
  document.querySelector('#tableau-ventes thead').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-tri]');
    if (bouton === null) return;

    if (colonneTri === bouton.dataset.tri) {
      ordreTri = ordreTri === 'asc' ? 'desc' : 'asc';
    } else {
      colonneTri = bouton.dataset.tri;
      ordreTri = 'asc';
    }

    pageCourante = 1;
    afficherTableau();
  });

  document.addEventListener('langue-changee', function () {
    remplirFiltrePaiements();
    afficherTableau();
  });
}

/** RÔLE : Charge les données puis affiche la page. */
async function initialiserPageVentes() {
  await chargerDonnees();
  remplirFiltrePaiements();
  afficherTableau();
  brancherEvenementsListe();
  brancherEvenementsVente();
}

document.addEventListener('DOMContentLoaded', initialiserPageVentes);
