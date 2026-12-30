/**
 * ============================================================
 * medicaments.js — Liste, filtres et tri des médicaments
 * ============================================================
 * RÔLE : afficher le catalogue, rechercher, filtrer, trier, paginer
 * et exporter en CSV. Le formulaire, les détails et la suppression
 * sont dans medicaments-formulaire.js ; la fiche PDF dans medicaments-pdf.js.
 *
 * CONCEPTS : filter, map, reduce, sort, find, slice, délégation.
 */

// État de la page (partagé avec medicaments-formulaire.js).
let medicaments = [];
let categories = [];
let fournisseurs = [];
let pageCourante = 1;
let elementsParPage = 10;
let colonneTri = 'id';
let ordreTri = 'asc';
let texteRecherche = '';
let categorieFiltree = '';
let stockFiltre = '';

/** RÔLE : Charge les trois listes utilisées par la page. */
async function chargerDonnees() {
  await initialiserSiVide();
  medicaments = toutRecuperer('medicaments');
  categories = toutRecuperer('categories');
  fournisseurs = toutRecuperer('fournisseurs');
}

/**
 * RÔLE : Détermine l'état du stock d'un médicament.
 * @param {Object} medicament - Le médicament à tester.
 * @returns {string} 'rupture', 'faible' ou 'ok'.
 * CONCEPT UTILISÉ : conditions imbriquées (if / else if)
 */
function statutStock(medicament) {
  if (medicament.stock === 0) {
    return 'rupture';
  }
  if (medicament.stock <= medicament.seuilAlerte) {
    return 'faible';
  }
  return 'ok';
}

/** RÔLE : Retrouve la catégorie d'un médicament (relation par id). */
function trouverCategorie(idCategorie) {
  return categories.find(function (categorie) {
    return categorie.id === idCategorie;
  });
}

/** RÔLE : Retrouve le fournisseur d'un médicament (relation par id). */
function trouverFournisseur(idFournisseur) {
  return fournisseurs.find(function (fournisseur) {
    return fournisseur.id === idFournisseur;
  });
}

/**
 * RÔLE : Applique la recherche et les deux filtres.
 * @returns {Array} Médicaments qui correspondent à tous les critères.
 * CONCEPT UTILISÉ : filter() + includes() + toLowerCase()
 */
function filtrerMedicaments() {
  const recherche = texteRecherche.toLowerCase();

  return medicaments.filter(function (medicament) {
    const correspondRecherche = medicament.nom.toLowerCase().includes(recherche)
      || medicament.dci.toLowerCase().includes(recherche);
    const correspondCategorie = categorieFiltree === ''
      || medicament.categorieId === categorieFiltree;
    const correspondStock = stockFiltre === ''
      || statutStock(medicament) === stockFiltre;

    return correspondRecherche && correspondCategorie && correspondStock;
  });
}

/**
 * RÔLE : Crée le badge coloré d'état du stock.
 * @param {Object} medicament - Le médicament concerné.
 * @returns {string} Le HTML du badge Bootstrap.
 * CONCEPT UTILISÉ : conditions + classes text-bg-*
 */
function creerBadgeStock(medicament) {
  const statut = statutStock(medicament);

  if (statut === 'rupture') {
    return '<span class="badge text-bg-danger">' + t('stock_rupture') + '</span>';
  }
  if (statut === 'faible') {
    return '<span class="badge text-bg-warning">' + t('stock_faible') + '</span>';
  }
  return '<span class="badge text-bg-success">' + t('stock_en_stock') + '</span>';
}

/**
 * RÔLE : Construit le HTML d'une ligne du tableau.
 * @param {Object} medicament - Un médicament.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : concaténation + echapperHtml() + formaterPrix()
 */
function creerLigneMedicament(medicament) {
  const categorie = trouverCategorie(medicament.categorieId);
  const couleur = categorie ? categorie.couleur : '#94a3b8';
  const nomCategorie = categorie ? categorie.nom : medicament.categorieId;
  const statut = statutStock(medicament);
  const classeLigne = statut === 'rupture' ? 'table-danger'
    : (statut === 'faible' ? 'table-warning' : '');
  const estExpire = medicament.datePeremption < dateAuFormatIso(0);

  return '<tr class="' + classeLigne + '">'
    + '<td class="cellule-id">' + echapperHtml(medicament.id) + '</td>'
    + '<td class="fw-semibold">' + echapperHtml(medicament.nom) + '</td>'
    + '<td class="texte-secondaire">' + echapperHtml(medicament.dci) + '</td>'
    + '<td><span class="pastille-couleur" style="background-color:' + echapperHtml(couleur)
    + '"></span> ' + echapperHtml(nomCategorie) + '</td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">' + formaterPrix(medicament.prix)
    + '</span></td>'
    + '<td class="cellule-stock"><strong>' + medicament.stock + '</strong> '
    + creerBadgeStock(medicament) + '</td>'
    + '<td class="cellule-date"><span class="valeur-ltr">'
    + formaterDate(medicament.datePeremption) + '</span> '
    + (estExpire ? '<span class="badge text-bg-danger">' + t('expire') + '</span>' : '')
    + '</td>'
    + '<td><div class="d-flex justify-content-end gap-1">'
    + creerBoutonAction('voir', medicament.id, 'btn-outline-secondary', 'fa-eye', t('voir'))
    + creerBoutonAction('modifier', medicament.id, 'btn-outline-primary', 'fa-edit', t('modifier'))
    + creerBoutonAction('supprimer', medicament.id, 'btn-outline-danger', 'fa-trash', t('supprimer'))
    + '</div></td></tr>';
}

/** RÔLE : Affiche le tableau, les compteurs et la pagination. */
function afficherTableau() {
  const filtres = trierListe(filtrerMedicaments(), colonneTri, ordreTri);
  const nombrePages = Math.max(1, Math.ceil(filtres.length / elementsParPage));
  if (pageCourante > nombrePages) pageCourante = nombrePages;

  const debut = (pageCourante - 1) * elementsParPage;
  const affiches = filtres.slice(debut, debut + elementsParPage);
  const corps = document.getElementById('corps-tableau');

  corps.innerHTML = affiches.map(creerLigneMedicament).join('')
    || '<tr><td colspan="8" class="text-center texte-secondaire py-4">'
      + t('aucun_medicament') + '</td></tr>';

  afficherCompteur('compteur-medicaments', t('total'), filtres.length);

  // reduce() additionne prix × stock pour connaître la valeur du stock affiché.
  const valeurStock = filtres.reduce(function (total, medicament) {
    return total + medicament.prix * medicament.stock;
  }, 0);
  document.getElementById('valeur-stock').innerHTML =
    t('valeur_stock') + ' : <strong>' + formaterPrix(valeurStock) + '</strong>';

  afficherPagination('pagination', pageCourante, nombrePages,
    t('page_precedente'), t('page_suivante'));
  mettreAJourFlechesTri(colonneTri, ordreTri);
}

/** RÔLE : Remplit le filtre des catégories avec les données réelles. */
function remplirFiltreCategories() {
  const select = document.getElementById('filtre-categorie');
  const existeEncore = categories.some(function (categorie) {
    return categorie.id === categorieFiltree;
  });
  if (!existeEncore) categorieFiltree = '';

  select.innerHTML = '<option value="">' + t('toutes_categories') + '</option>'
    + categories.map(function (categorie) {
      return '<option value="' + categorie.id + '">' + echapperHtml(categorie.nom) + '</option>';
    }).join('');
  select.value = categorieFiltree;
}

/**
 * RÔLE : Exporte la liste filtrée et triée en CSV.
 * CONCEPT UTILISÉ : map() + exporterCSV()
 */
function exporterMedicaments() {
  const liste = trierListe(filtrerMedicaments(), colonneTri, ordreTri);
  const entetes = ['ID', t('col_nom'), t('col_dci'), t('col_categorie'),
    t('champ_fournisseur'), t('col_prix'), t('col_stock'), t('champ_seuil'), t('col_peremption')];

  const lignes = liste.map(function (medicament) {
    const categorie = trouverCategorie(medicament.categorieId);
    const fournisseur = trouverFournisseur(medicament.fournisseurId);

    return [
      medicament.id,
      medicament.nom,
      medicament.dci,
      categorie ? categorie.nom : medicament.categorieId,
      fournisseur ? fournisseur.raisonSociale : medicament.fournisseurId,
      medicament.prix,
      medicament.stock,
      medicament.seuilAlerte,
      medicament.datePeremption
    ];
  });

  exporterCSV('medicaments.csv', entetes, lignes);
  afficherToast('success', t('csv_exporte'));
}

/** RÔLE : Branche les événements de la liste (recherche, filtres, tri...). */
function brancherEvenementsListe() {
  document.getElementById('recherche').addEventListener('input', function (evenement) {
    texteRecherche = evenement.target.value.trim();
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-categorie').addEventListener('change', function (evenement) {
    categorieFiltree = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-stock').addEventListener('change', function (evenement) {
    stockFiltre = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('elements-par-page').addEventListener('change', function (evenement) {
    elementsParPage = parseInt(evenement.target.value, 10);
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('bouton-export').addEventListener('click', exporterMedicaments);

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
    remplirFiltreCategories();
    afficherTableau();
  });
}

/** RÔLE : Charge les données puis affiche la page. */
async function initialiserPageMedicaments() {
  await chargerDonnees();
  remplirSelectsFormulaire();
  remplirFiltreCategories();
  afficherTableau();
  brancherEvenementsListe();
  brancherEvenementsFormulaire();
}

document.addEventListener('DOMContentLoaded', initialiserPageMedicaments);
