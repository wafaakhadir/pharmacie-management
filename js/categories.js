/**
 * ============================================================
 * categories.js — CRUD complet de l'entité Catégories
 * ============================================================
 * RÔLE : afficher, filtrer, trier, paginer, créer, consulter,
 * modifier, supprimer et exporter les catégories.
 * CONCEPTS : map, filter, sort, find, slice, délégation,
 * Blob et SweetAlert2.
 */

// État de la page (mémorisé entre les actions de l'utilisateur).
let categories = [];
let pageCourante = 1;
let elementsParPage = 10;
let colonneTri = 'id';
let ordreTri = 'asc';
let texteRecherche = '';
let couleurFiltree = '';
let idEnEdition = null;
let idDetails = null;

/** RÔLE : Applique la recherche et le filtre de couleur. */
function filtrerCategories() {
  const recherche = texteRecherche.toLowerCase();

  return categories.filter(function (categorie) {
    const correspondRecherche = categorie.nom.toLowerCase().includes(recherche)
      || categorie.description.toLowerCase().includes(recherche);
    const correspondCouleur = couleurFiltree === '' || categorie.couleur === couleurFiltree;
    return correspondRecherche && correspondCouleur;
  });
}

/** RÔLE : Affiche le tableau, le compteur et la pagination. */
function afficherTableau() {
  const filtrees = trierListe(filtrerCategories(), colonneTri, ordreTri);
  const nombrePages = Math.max(1, Math.ceil(filtrees.length / elementsParPage));
  if (pageCourante > nombrePages) pageCourante = nombrePages;

  const debut = (pageCourante - 1) * elementsParPage;
  const affichees = filtrees.slice(debut, debut + elementsParPage);
  const corps = document.getElementById('corps-tableau');

  corps.innerHTML = affichees.map(creerLigneCategorie).join('')
    || '<tr><td colspan="5" class="text-center texte-secondaire py-4">'
      + t('aucune_categorie') + '</td></tr>';

  afficherCompteur('compteur-categories', t('total'), filtrees.length);
  afficherPagination('pagination', pageCourante, nombrePages,
    t('page_precedente'), t('page_suivante'));
  mettreAJourFlechesTri(colonneTri, ordreTri);
}

/** RÔLE : Construit le HTML d'une ligne du tableau. */
function creerLigneCategorie(categorie) {
  const couleur = echapperHtml(categorie.couleur);

  return '<tr>'
    + '<td>' + echapperHtml(categorie.id) + '</td>'
    + '<td class="fw-semibold">' + echapperHtml(categorie.nom) + '</td>'
    + '<td class="texte-secondaire">' + echapperHtml(categorie.description) + '</td>'
    + '<td><span class="pastille-couleur" style="background-color:' + couleur + '"></span> '
    + '<span class="valeur-couleur">' + couleur + '</span></td>'
    + '<td><div class="d-flex justify-content-end gap-1">'
    + creerBoutonAction('voir', categorie.id, 'btn-outline-secondary', 'fa-eye', t('voir'))
    + creerBoutonAction('modifier', categorie.id, 'btn-outline-primary', 'fa-edit', t('modifier'))
    + creerBoutonAction('supprimer', categorie.id, 'btn-outline-danger', 'fa-trash', t('supprimer'))
    + '</div></td></tr>';
}

/** RÔLE : Remplit la liste déroulante des couleurs présentes. */
function remplirFiltreCouleurs() {
  const select = document.getElementById('filtre-couleur');
  const couleurs = [];

  categories.forEach(function (categorie) {
    if (!couleurs.includes(categorie.couleur)) couleurs.push(categorie.couleur);
  });

  // Si la couleur filtrée a disparu (après suppression), on l'oublie.
  if (!couleurs.includes(couleurFiltree)) couleurFiltree = '';

  select.innerHTML = '<option value="">' + t('toutes_couleurs') + '</option>'
    + couleurs.map(function (couleur) {
      return '<option value="' + couleur + '">' + couleur + '</option>';
    }).join('');
  select.value = couleurFiltree;
}

/** RÔLE : Valide le nom (obligatoire, 3 caractères minimum). */
function verifierNom() {
  return validerChampObligatoire(document.getElementById('nom-categorie'),
    document.getElementById('erreur-nom-categorie'), 3,
    t('erreur_nom_obligatoire'), t('erreur_nom_court'));
}

/** RÔLE : Valide la description (obligatoire). */
function verifierDescription() {
  return validerChampObligatoire(document.getElementById('description-categorie'),
    document.getElementById('erreur-description-categorie'), 1,
    t('erreur_description_obligatoire'), t('erreur_description_obligatoire'));
}

/** RÔLE : Ouvre la modale de formulaire (création ou modification). */
function ouvrirFormulaire(id) {
  const categorie = id === null
    ? null
    : categories.find(function (element) { return element.id === id; });
  if (categorie === undefined) return;

  idEnEdition = id;
  document.getElementById('formulaire-categorie').reset();
  document.getElementById('nom-categorie').value = categorie ? categorie.nom : '';
  document.getElementById('description-categorie').value = categorie ? categorie.description : '';
  document.getElementById('couleur-categorie').value = categorie ? categorie.couleur : '#16a34a';
  document.getElementById('titre-modal-categorie').textContent =
    t(categorie ? 'titre_modifier_categorie' : 'titre_ajouter_categorie');

  // On efface les anciennes erreurs en repassant un message vide.
  afficherErreurValidation(document.getElementById('nom-categorie'),
    document.getElementById('erreur-nom-categorie'), '');
  afficherErreurValidation(document.getElementById('description-categorie'),
    document.getElementById('erreur-description-categorie'), '');

  ouvrirModal('modal-categorie');
}

/** RÔLE : Affiche toutes les informations d'une catégorie. */
function ouvrirDetails(id) {
  const categorie = categories.find(function (element) { return element.id === id; });
  if (categorie === undefined) return;

  idDetails = id;
  document.getElementById('details-id').textContent = categorie.id;
  document.getElementById('details-nom').textContent = categorie.nom;
  document.getElementById('details-description').textContent = categorie.description;
  document.getElementById('details-couleur').innerHTML =
    '<span class="pastille-couleur" style="background-color:'
    + echapperHtml(categorie.couleur) + '"></span> <span class="valeur-couleur">'
    + echapperHtml(categorie.couleur) + '</span>';

  ouvrirModal('modal-details');
}

/** RÔLE : Enregistre la catégorie saisie (création ou modification). */
function soumettreFormulaire(evenement) {
  evenement.preventDefault();

  // On appelle les deux fonctions séparément : avec un ||, la deuxième
  // ne s'exécuterait pas si la première échoue (court-circuit).
  const nomValide = verifierNom();
  const descriptionValide = verifierDescription();
  if (!nomValide || !descriptionValide) return;

  const nom = document.getElementById('nom-categorie').value.trim();
  const description = document.getElementById('description-categorie').value.trim();
  const couleur = document.getElementById('couleur-categorie').value;

  if (idEnEdition === null) {
    // Raccourci ES6 : { nom, description } équivaut à { nom: nom, ... }.
    categories.push({ id: genererId('CAT', categories), nom, description, couleur });
    afficherToast('success', t('categorie_ajoutee'));
  } else {
    const categorie = categories.find(function (element) {
      return element.id === idEnEdition;
    });

    if (categorie !== undefined) {
      categorie.nom = nom;
      categorie.description = description;
      categorie.couleur = couleur;
      afficherToast('success', t('categorie_modifiee'));
    }
  }

  sauvegarder('categories', categories);
  remplirFiltreCouleurs();
  afficherTableau();
  fermerModal('modal-categorie');
}

/** RÔLE : Demande confirmation puis supprime une catégorie. */
function demanderSuppression(id) {
  const categorie = categories.find(function (element) { return element.id === id; });
  if (categorie === undefined) return;

  confirmerSuppression(t('confirmer_suppression_titre'), t('confirmer_suppression_texte'),
    categorie.nom, function () {
      categories = categories.filter(function (element) { return element.id !== id; });
      sauvegarder('categories', categories);
      remplirFiltreCouleurs();
      afficherTableau();
      afficherToast('success', t('categorie_supprimee'));
    });
}

/** RÔLE : Exporte les catégories filtrées en CSV. */
function exporterLesCategories() {
  const liste = trierListe(filtrerCategories(), colonneTri, ordreTri);
  const entetes = ['ID', t('col_nom'), t('col_description'), t('col_couleur')];
  const lignes = liste.map(function (categorie) {
    return [categorie.id, categorie.nom, categorie.description, categorie.couleur];
  });

  exporterCSV('categories.csv', entetes, lignes);
  afficherToast('success', t('csv_exporte'));
}

/** RÔLE : Branche tous les événements de la page. */
function brancherEvenements() {
  document.getElementById('recherche').addEventListener('input', function (evenement) {
    texteRecherche = evenement.target.value.trim();
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-couleur').addEventListener('change', function (evenement) {
    couleurFiltree = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('elements-par-page').addEventListener('change', function (evenement) {
    elementsParPage = parseInt(evenement.target.value, 10);
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('bouton-export').addEventListener('click', exporterLesCategories);
  document.getElementById('bouton-ajouter').addEventListener('click', function () {
    ouvrirFormulaire(null);
  });
  document.getElementById('formulaire-categorie').addEventListener('submit', soumettreFormulaire);
  document.getElementById('nom-categorie').addEventListener('input', verifierNom);
  document.getElementById('description-categorie').addEventListener('input', verifierDescription);

  // Délégation : un seul écouteur pour les boutons de chaque ligne.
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

  document.getElementById('bouton-modifier-details').addEventListener('click', function () {
    fermerModal('modal-details');
    ouvrirFormulaire(idDetails);
  });

  // Quand la langue change, on régénère les textes créés en JavaScript.
  document.addEventListener('langue-changee', function () {
    remplirFiltreCouleurs();
    afficherTableau();
  });
}

/** RÔLE : Charge les données puis affiche la page. */
async function initialiserPageCategories() {
  await initialiserSiVide();
  categories = toutRecuperer('categories');
  remplirFiltreCouleurs();
  afficherTableau();
  brancherEvenements();
}

document.addEventListener('DOMContentLoaded', initialiserPageCategories);
