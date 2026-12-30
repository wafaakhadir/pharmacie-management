/**
 * ============================================================
 * fournisseurs.js — Liste, filtres et tri des fournisseurs
 * ============================================================
 * RÔLE : afficher les fournisseurs, rechercher, filtrer par ville
 * et par initiale, trier, paginer et exporter en CSV.
 *
 * Le formulaire, les détails et la suppression se trouvent dans
 * fournisseurs-formulaire.js (même page, autre rôle).
 *
 * CONCEPTS : filter, map, Set, sort, find, slice, délégation.
 */

// État de la page (partagé avec fournisseurs-formulaire.js).
let fournisseurs = [];
let medicaments = [];
let pageCourante = 1;
let elementsParPage = 10;
let colonneTri = 'id';
let ordreTri = 'asc';
let texteRecherche = '';
let villeFiltree = '';
let initialeFiltree = '';

/** RÔLE : Charge les fournisseurs et les médicaments (pour la suppression). */
async function chargerDonnees() {
  await initialiserSiVide();
  fournisseurs = toutRecuperer('fournisseurs');
  medicaments = toutRecuperer('medicaments');
}

/**
 * RÔLE : Applique la recherche et les deux filtres.
 * @returns {Array} Fournisseurs qui correspondent à tous les critères.
 * CONCEPT UTILISÉ : filter() + includes() + toLowerCase()
 */
function filtrerFournisseurs() {
  const recherche = texteRecherche.toLowerCase();

  return fournisseurs.filter(function (fournisseur) {
    const correspondRecherche = fournisseur.raisonSociale.toLowerCase().includes(recherche)
      || fournisseur.contact.toLowerCase().includes(recherche);
    const correspondVille = villeFiltree === '' || fournisseur.ville === villeFiltree;
    const initiale = fournisseur.raisonSociale.charAt(0).toUpperCase();
    const correspondInitiale = initialeFiltree === '' || initiale === initialeFiltree;

    return correspondRecherche && correspondVille && correspondInitiale;
  });
}

/**
 * RÔLE : Construit le HTML d'une ligne du tableau.
 * @param {Object} fournisseur - Un fournisseur.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : concaténation + echapperHtml()
 */
function creerLigneFournisseur(fournisseur) {
  return '<tr>'
    + '<td class="cellule-id">' + echapperHtml(fournisseur.id) + '</td>'
    + '<td class="fw-semibold">' + echapperHtml(fournisseur.raisonSociale) + '</td>'
    + '<td>' + echapperHtml(fournisseur.contact) + '</td>'
    + '<td class="cellule-telephone"><span class="valeur-ltr">'
    + echapperHtml(fournisseur.telephone) + '</span></td>'
    + '<td class="cellule-email"><span class="valeur-ltr">'
    + echapperHtml(fournisseur.email) + '</span></td>'
    + '<td>' + echapperHtml(fournisseur.ville) + '</td>'
    + '<td><div class="d-flex justify-content-end gap-1">'
    + creerBoutonAction('voir', fournisseur.id, 'btn-outline-secondary', 'fa-eye', t('voir'))
    + creerBoutonAction('modifier', fournisseur.id, 'btn-outline-primary', 'fa-edit', t('modifier'))
    + creerBoutonAction('supprimer', fournisseur.id, 'btn-outline-danger', 'fa-trash', t('supprimer'))
    + '</div></td></tr>';
}

/** RÔLE : Affiche le tableau, le compteur et la pagination. */
function afficherTableau() {
  const filtres = trierListe(filtrerFournisseurs(), colonneTri, ordreTri);
  const nombrePages = Math.max(1, Math.ceil(filtres.length / elementsParPage));
  if (pageCourante > nombrePages) pageCourante = nombrePages;

  const debut = (pageCourante - 1) * elementsParPage;
  const affiches = filtres.slice(debut, debut + elementsParPage);
  const corps = document.getElementById('corps-tableau');

  corps.innerHTML = affiches.map(creerLigneFournisseur).join('')
    || '<tr><td colspan="7" class="text-center texte-secondaire py-4">'
      + t('aucun_fournisseur') + '</td></tr>';

  afficherCompteur('compteur-fournisseurs', t('total'), filtres.length);
  afficherPagination('pagination', pageCourante, nombrePages,
    t('page_precedente'), t('page_suivante'));
  mettreAJourFlechesTri(colonneTri, ordreTri);
}

/**
 * RÔLE : Remplit un select de filtre avec une liste de valeurs.
 * @param {string} idSelect - Id du select.
 * @param {Array} valeurs - Valeurs triées à proposer.
 * @param {string} texteTous - Libellé de l'option « tous ».
 * CONCEPT UTILISÉ : map() + innerHTML
 */
function remplirSelectFiltre(idSelect, valeurs, texteTous) {
  document.getElementById(idSelect).innerHTML = '<option value="">' + texteTous + '</option>'
    + valeurs.map(function (valeur) {
      return '<option value="' + echapperHtml(valeur) + '">' + echapperHtml(valeur) + '</option>';
    }).join('');
}

/**
 * RÔLE : Remplit le filtre des villes avec les villes uniques des données.
 * CONCEPT UTILISÉ : Set() pour supprimer les doublons + spread [...] + sort()
 */
function remplirFiltreVilles() {
  // Set() ne garde qu'une seule fois chaque ville ; [...] le transforme en tableau.
  const villes = [...new Set(fournisseurs.map(function (fournisseur) {
    return fournisseur.ville;
  }))].sort(function (a, b) { return a.localeCompare(b, 'fr'); });

  // Si la ville filtrée n'existe plus (après suppression), on oublie le filtre.
  if (!villes.includes(villeFiltree)) villeFiltree = '';

  remplirSelectFiltre('filtre-ville', villes, t('toutes_villes'));
  document.getElementById('filtre-ville').value = villeFiltree;

  // La même liste alimente la datalist du formulaire (aide à la saisie).
  document.getElementById('liste-villes').innerHTML = villes.map(function (ville) {
    return '<option value="' + echapperHtml(ville) + '"></option>';
  }).join('');
}

/**
 * RÔLE : Remplit le filtre des initiales (A, C, M...) présentes dans les données.
 * CONCEPT UTILISÉ : charAt(0) + toUpperCase() + Set()
 */
function remplirFiltreInitiales() {
  const initiales = [...new Set(fournisseurs.map(function (fournisseur) {
    return fournisseur.raisonSociale.charAt(0).toUpperCase();
  }))].sort();

  if (!initiales.includes(initialeFiltree)) initialeFiltree = '';

  remplirSelectFiltre('filtre-initiale', initiales, t('toutes_initiales'));
  document.getElementById('filtre-initiale').value = initialeFiltree;
}

/**
 * RÔLE : Compte les médicaments qui utilisent un fournisseur.
 * @param {string} id - Identifiant du fournisseur.
 * @returns {number} Nombre de médicaments liés.
 * CONCEPT UTILISÉ : filter() + length (relation par clé étrangère)
 */
function compterMedicamentsFournisseur(id) {
  return medicaments.filter(function (medicament) {
    return medicament.fournisseurId === id;
  }).length;
}

/**
 * RÔLE : Exporte la liste filtrée et triée en CSV.
 * CONCEPT UTILISÉ : map() + exporterCSV()
 */
function exporterFournisseurs() {
  const liste = trierListe(filtrerFournisseurs(), colonneTri, ordreTri);
  const entetes = ['ID', t('col_raison_sociale'), t('col_contact'), t('col_telephone'),
    t('col_email'), t('col_ville'), t('col_adresse')];

  const lignes = liste.map(function (fournisseur) {
    return [
      fournisseur.id,
      fournisseur.raisonSociale,
      fournisseur.contact,
      fournisseur.telephone,
      fournisseur.email,
      fournisseur.ville,
      fournisseur.adresse
    ];
  });

  exporterCSV('fournisseurs.csv', entetes, lignes);
  afficherToast('success', t('csv_exporte'));
}

/** RÔLE : Branche les événements de la liste (recherche, filtres, tri...). */
function brancherEvenementsListe() {
  document.getElementById('recherche').addEventListener('input', function (evenement) {
    texteRecherche = evenement.target.value.trim();
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-ville').addEventListener('change', function (evenement) {
    villeFiltree = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-initiale').addEventListener('change', function (evenement) {
    initialeFiltree = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('elements-par-page').addEventListener('change', function (evenement) {
    elementsParPage = parseInt(evenement.target.value, 10);
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('bouton-export').addEventListener('click', exporterFournisseurs);

  // Délégation : un seul écouteur pour les boutons des lignes.
  document.getElementById('corps-tableau').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-action]');
    if (bouton === null) return;

    if (bouton.dataset.action === 'voir') ouvrirDetails(bouton.dataset.id);
    if (bouton.dataset.action === 'modifier') ouvrirFormulaire(bouton.dataset.id);
    if (bouton.dataset.action === 'supprimer') demanderSuppression(bouton.dataset.id);
  });

  document.getElementById('pagination').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-page]');
    if (bouton === null || bouton.closest('.disabled') !== null) return;

    pageCourante = parseInt(bouton.dataset.page, 10);
    afficherTableau();
  });

  // Tri : le clic sur un en-tête change la colonne ou inverse l'ordre.
  document.querySelector('thead').addEventListener('click', function (evenement) {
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
    remplirFiltreVilles();
    remplirFiltreInitiales();
    afficherTableau();
  });
}

/** RÔLE : Charge les données puis affiche la page. */
async function initialiserPageFournisseurs() {
  await chargerDonnees();
  remplirFiltreVilles();
  remplirFiltreInitiales();
  afficherTableau();
  brancherEvenementsListe();
  brancherEvenementsFormulaire();
}

document.addEventListener('DOMContentLoaded', initialiserPageFournisseurs);
