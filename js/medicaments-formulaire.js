/**
 * ============================================================
 * medicaments-formulaire.js — Formulaire, détails, PDF, suppression
 * ============================================================
 * RÔLE : créer et modifier un médicament, valider les champs,
 * afficher ses détails, exporter sa fiche PDF et le supprimer.
 *
 * Ce fichier complète medicaments.js (liste et filtres) : les deux
 * partagent les variables globales medicaments / categories / fournisseurs.
 *
 * CONCEPTS : relations entre entités, validation, jsPDF, SweetAlert2.
 */

let idEnEdition = null;
let idDetails = null;

/** RÔLE : Remplit les listes déroulantes catégorie et fournisseur. */
function remplirSelectsFormulaire() {
  const selectCategorie = document.getElementById('categorie-medicament');
  const categorieChoisie = selectCategorie.value;

  selectCategorie.innerHTML = '<option value="">' + t('choisir') + '</option>'
    + categories.map(function (categorie) {
      return '<option value="' + categorie.id + '">' + echapperHtml(categorie.nom) + '</option>';
    }).join('');
  selectCategorie.value = categorieChoisie;

  const selectFournisseur = document.getElementById('fournisseur-medicament');
  const fournisseurChoisi = selectFournisseur.value;

  selectFournisseur.innerHTML = '<option value="">' + t('choisir') + '</option>'
    + fournisseurs.map(function (fournisseur) {
      return '<option value="' + fournisseur.id + '">'
        + echapperHtml(fournisseur.raisonSociale) + '</option>';
    }).join('');
  selectFournisseur.value = fournisseurChoisi;
}

/**
 * RÔLE : Valide le nom du médicament (obligatoire, 3 caractères).
 * @returns {boolean} true si le nom est valide.
 */
function verifierNomMedicament() {
  return validerChampObligatoire(document.getElementById('nom-medicament'),
    document.getElementById('erreur-nom-medicament'), 3,
    t('erreur_nom_obligatoire'), t('erreur_nom_court'));
}

/**
 * RÔLE : Valide la DCI (obligatoire, 3 caractères).
 * @returns {boolean} true si la DCI est valide.
 */
function verifierDci() {
  return validerChampObligatoire(document.getElementById('dci-medicament'),
    document.getElementById('erreur-dci-medicament'), 3,
    t('erreur_dci_obligatoire'), t('erreur_dci_court'));
}

/** RÔLE : Valide le prix (nombre strictement positif). */
function verifierPrix() {
  return verifierChampNombre('prix-medicament', 'erreur-prix-medicament',
    function (valeur) { return valeur > 0; }, t('erreur_prix_positif'));
}

/** RÔLE : Valide le stock (entier positif ou nul). */
function verifierStock() {
  return verifierChampNombre('stock-medicament', 'erreur-stock-medicament',
    function (valeur) { return Number.isInteger(valeur) && valeur >= 0; },
    t('erreur_stock_negatif'));
}

/** RÔLE : Valide le seuil d'alerte (entier positif ou nul). */
function verifierSeuil() {
  return verifierChampNombre('seuil-medicament', 'erreur-seuil-medicament',
    function (valeur) { return Number.isInteger(valeur) && valeur >= 0; },
    t('erreur_seuil_negatif'));
}

/** RÔLE : Valide la catégorie choisie. */
function verifierCategorie() {
  return verifierSelectObligatoire('categorie-medicament',
    'erreur-categorie-medicament', t('erreur_categorie_obligatoire'));
}

/** RÔLE : Valide le fournisseur choisi. */
function verifierFournisseur() {
  return verifierSelectObligatoire('fournisseur-medicament',
    'erreur-fournisseur-medicament', t('erreur_fournisseur_obligatoire'));
}

/** RÔLE : Valide la date de péremption (dans le futur). */
function verifierDate() {
  return verifierDateFuture('date-medicament', 'erreur-date-medicament',
    t('erreur_date_future'));
}

/**
 * RÔLE : Efface tous les messages d'erreur du formulaire.
 * CONCEPT UTILISÉ : afficherErreurValidation() avec un message vide
 */
function viderErreursFormulaire() {
  const champs = [
    ['nom-medicament', 'erreur-nom-medicament'],
    ['dci-medicament', 'erreur-dci-medicament'],
    ['categorie-medicament', 'erreur-categorie-medicament'],
    ['fournisseur-medicament', 'erreur-fournisseur-medicament'],
    ['prix-medicament', 'erreur-prix-medicament'],
    ['stock-medicament', 'erreur-stock-medicament'],
    ['seuil-medicament', 'erreur-seuil-medicament'],
    ['date-medicament', 'erreur-date-medicament']
  ];

  champs.forEach(function (paire) {
    afficherErreurValidation(document.getElementById(paire[0]),
      document.getElementById(paire[1]), '');
  });
}

/**
 * RÔLE : Ouvre la modale de formulaire (création ou modification).
 * @param {string|null} id - null pour créer, sinon l'id à modifier.
 * CONCEPT UTILISÉ : find() + reset() + value + ouvrirModal()
 */
function ouvrirFormulaire(id) {
  const medicament = id === null
    ? null
    : medicaments.find(function (element) { return element.id === id; });
  if (medicament === undefined) return;

  idEnEdition = id;
  document.getElementById('formulaire-medicament').reset();
  remplirSelectsFormulaire();

  document.getElementById('nom-medicament').value = medicament ? medicament.nom : '';
  document.getElementById('dci-medicament').value = medicament ? medicament.dci : '';
  document.getElementById('categorie-medicament').value = medicament ? medicament.categorieId : '';
  document.getElementById('fournisseur-medicament').value = medicament ? medicament.fournisseurId : '';
  document.getElementById('prix-medicament').value = medicament ? medicament.prix : '';
  document.getElementById('stock-medicament').value = medicament ? medicament.stock : '';
  document.getElementById('seuil-medicament').value = medicament ? medicament.seuilAlerte : 10;
  document.getElementById('date-medicament').value = medicament ? medicament.datePeremption : '';

  // Le navigateur refuse les dates passées avant même la validation JS.
  document.getElementById('date-medicament').min = dateAuFormatIso(1);
  document.getElementById('titre-modal-medicament').textContent =
    t(medicament ? 'titre_modifier_medicament' : 'titre_ajouter_medicament');

  viderErreursFormulaire();
  ouvrirModal('modal-medicament');
}

/**
 * RÔLE : Enregistre le médicament (création ou modification).
 * @param {Event} evenement - Événement submit du formulaire.
 * CONCEPT UTILISÉ : preventDefault + push + Object.assign
 */
function soumettreFormulaire(evenement) {
  evenement.preventDefault();

  // Les 8 validations sont appelées séparément (pas de court-circuit).
  const nomValide = verifierNomMedicament();
  const dciValide = verifierDci();
  const categorieValide = verifierCategorie();
  const fournisseurValide = verifierFournisseur();
  const prixValide = verifierPrix();
  const stockValide = verifierStock();
  const seuilValide = verifierSeuil();
  const dateValide = verifierDate();

  if (!nomValide || !dciValide || !categorieValide || !fournisseurValide
    || !prixValide || !stockValide || !seuilValide || !dateValide) {
    return;
  }

  const valeurs = {
    nom: document.getElementById('nom-medicament').value.trim(),
    dci: document.getElementById('dci-medicament').value.trim(),
    categorieId: document.getElementById('categorie-medicament').value,
    fournisseurId: document.getElementById('fournisseur-medicament').value,
    prix: Number(document.getElementById('prix-medicament').value),
    stock: parseInt(document.getElementById('stock-medicament').value, 10),
    seuilAlerte: parseInt(document.getElementById('seuil-medicament').value, 10),
    datePeremption: document.getElementById('date-medicament').value
  };

  if (idEnEdition === null) {
    medicaments.push(Object.assign({ id: genererId('MED', medicaments) }, valeurs));
    afficherToast('success', t('medicament_ajoute'));
  } else {
    const medicament = medicaments.find(function (element) {
      return element.id === idEnEdition;
    });
    if (medicament !== undefined) {
      Object.assign(medicament, valeurs);
      afficherToast('success', t('medicament_modifie'));
    }
  }

  sauvegarder('medicaments', medicaments);
  remplirFiltreCategories();
  afficherTableau();
  fermerModal('modal-medicament');
}

/**
 * RÔLE : Affiche toutes les informations d'un médicament.
 * @param {string} id - Identifiant du médicament.
 * CONCEPT UTILISÉ : find() + textContent + innerHTML
 */
function ouvrirDetails(id) {
  const medicament = medicaments.find(function (element) { return element.id === id; });
  if (medicament === undefined) return;

  idDetails = id;
  const categorie = trouverCategorie(medicament.categorieId);
  const fournisseur = trouverFournisseur(medicament.fournisseurId);
  const estExpire = medicament.datePeremption < dateAuFormatIso(0);

  document.getElementById('details-id-medicament').textContent = medicament.id;
  document.getElementById('details-nom-medicament').textContent = medicament.nom;
  document.getElementById('details-dci-medicament').textContent = medicament.dci;
  document.getElementById('details-categorie-medicament').innerHTML =
    '<span class="pastille-couleur" style="background-color:'
    + echapperHtml(categorie ? categorie.couleur : '#94a3b8') + '"></span> '
    + echapperHtml(categorie ? categorie.nom : medicament.categorieId);
  document.getElementById('details-fournisseur-medicament').textContent =
    fournisseur ? fournisseur.raisonSociale : medicament.fournisseurId;
  document.getElementById('details-prix-medicament').textContent = formaterPrix(medicament.prix);
  document.getElementById('details-stock-medicament').innerHTML =
    '<strong>' + medicament.stock + '</strong> ' + creerBadgeStock(medicament);
  document.getElementById('details-seuil-medicament').textContent = medicament.seuilAlerte;
  document.getElementById('details-peremption-medicament').innerHTML =
    '<span class="valeur-ltr">' + formaterDate(medicament.datePeremption) + '</span>'
    + (estExpire ? ' <span class="badge text-bg-danger">' + t('expire') + '</span>' : '');

  ouvrirModal('modal-details-medicament');
}

/**
 * RÔLE : Demande confirmation puis supprime un médicament.
 * @param {string} id - Identifiant du médicament.
 * CONCEPT UTILISÉ : SweetAlert2 + filter() + sauvegarder()
 */
function demanderSuppression(id) {
  const medicament = medicaments.find(function (element) { return element.id === id; });
  if (medicament === undefined) return;

  confirmerSuppression(t('confirmer_suppression_medicament'),
    t('confirmer_suppression_texte'), medicament.nom, function () {
      medicaments = medicaments.filter(function (element) { return element.id !== id; });
      sauvegarder('medicaments', medicaments);
      remplirFiltreCategories();
      afficherTableau();
      afficherToast('success', t('medicament_supprime'));
    });
}

/** RÔLE : Branche les événements du formulaire et des détails. */
function brancherEvenementsFormulaire() {
  document.getElementById('bouton-ajouter').addEventListener('click', function () {
    ouvrirFormulaire(null);
  });

  document.getElementById('formulaire-medicament').addEventListener('submit', soumettreFormulaire);
  document.getElementById('nom-medicament').addEventListener('input', verifierNomMedicament);
  document.getElementById('dci-medicament').addEventListener('input', verifierDci);
  document.getElementById('prix-medicament').addEventListener('input', verifierPrix);
  document.getElementById('stock-medicament').addEventListener('input', verifierStock);
  document.getElementById('seuil-medicament').addEventListener('input', verifierSeuil);
  document.getElementById('date-medicament').addEventListener('input', verifierDate);
  document.getElementById('categorie-medicament').addEventListener('change', verifierCategorie);
  document.getElementById('fournisseur-medicament').addEventListener('change', verifierFournisseur);

  document.getElementById('bouton-modifier-details').addEventListener('click', function () {
    fermerModal('modal-details-medicament');
    ouvrirFormulaire(idDetails);
  });

  document.getElementById('bouton-pdf').addEventListener('click', exporterFichePDF);
}
