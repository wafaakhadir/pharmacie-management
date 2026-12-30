/**
 * ============================================================
 * fournisseurs-formulaire.js — Formulaire, détails et suppression
 * ============================================================
 * RÔLE : créer et modifier un fournisseur, valider les champs
 * (téléphone marocain et email par regex), afficher ses détails
 * et le supprimer (sauf s'il est utilisé par un médicament).
 *
 * Ce fichier complète fournisseurs.js (liste et filtres) : les deux
 * partagent les variables globales fournisseurs / medicaments.
 *
 * CONCEPTS : regex (test, match), validation, SweetAlert2.
 */

let idEnEdition = null;
let idDetails = null;

/**
 * RÔLE : Valide la raison sociale (obligatoire, 3 caractères minimum).
 * @returns {boolean} true si la raison sociale est valide.
 */
function verifierRaisonSociale() {
  return validerChampObligatoire(document.getElementById('raison-sociale-fournisseur'),
    document.getElementById('erreur-raison-sociale-fournisseur'), 3,
    t('erreur_raison_sociale_obligatoire'), t('erreur_raison_sociale_courte'));
}

/**
 * RÔLE : Valide le contact (obligatoire, 3 caractères minimum).
 * @returns {boolean} true si le contact est valide.
 */
function verifierContact() {
  return validerChampObligatoire(document.getElementById('contact-fournisseur'),
    document.getElementById('erreur-contact-fournisseur'), 3,
    t('erreur_contact_obligatoire'), t('erreur_contact_court'));
}

/**
 * RÔLE : Valide la ville (obligatoire, 2 caractères minimum).
 * @returns {boolean} true si la ville est valide.
 */
function verifierVille() {
  return validerChampObligatoire(document.getElementById('ville-fournisseur'),
    document.getElementById('erreur-ville-fournisseur'), 2,
    t('erreur_ville_obligatoire'), t('erreur_ville_courte'));
}

/**
 * RÔLE : Valide le téléphone marocain (06/07 + 8 chiffres).
 * @returns {boolean} true si le numéro est valide.
 * CONCEPT UTILISÉ : verifierTelephoneMarocain() (validation.js)
 */
function verifierTelephone() {
  return verifierTelephoneMarocain('telephone-fournisseur', 'erreur-telephone-fournisseur',
    t('erreur_telephone_obligatoire'), t('erreur_telephone_format'));
}

/**
 * RÔLE : Valide l'email avec une expression régulière.
 * @returns {boolean} true si l'email est valide.
 * CONCEPT UTILISÉ : verifierFormatChamp() + REGEX_EMAIL (défini dans validation.js)
 */
function verifierEmail() {
  return verifierFormatChamp('email-fournisseur', 'erreur-email-fournisseur', REGEX_EMAIL,
    t('erreur_email_obligatoire'), t('erreur_email_format'));
}

/**
 * RÔLE : Valide l'adresse (obligatoire, 5 caractères minimum).
 * @returns {boolean} true si l'adresse est valide.
 */
function verifierAdresse() {
  return validerChampObligatoire(document.getElementById('adresse-fournisseur'),
    document.getElementById('erreur-adresse-fournisseur'), 5,
    t('erreur_adresse_obligatoire'), t('erreur_adresse_courte'));
}

/**
 * RÔLE : Efface tous les messages d'erreur du formulaire.
 * CONCEPT UTILISÉ : afficherErreurValidation() avec un message vide
 */
function viderErreursFormulaire() {
  const champs = [
    ['raison-sociale-fournisseur', 'erreur-raison-sociale-fournisseur'],
    ['contact-fournisseur', 'erreur-contact-fournisseur'],
    ['ville-fournisseur', 'erreur-ville-fournisseur'],
    ['telephone-fournisseur', 'erreur-telephone-fournisseur'],
    ['email-fournisseur', 'erreur-email-fournisseur'],
    ['adresse-fournisseur', 'erreur-adresse-fournisseur']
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
  const fournisseur = id === null
    ? null
    : fournisseurs.find(function (element) { return element.id === id; });
  if (fournisseur === undefined) return;

  idEnEdition = id;
  document.getElementById('formulaire-fournisseur').reset();

  document.getElementById('raison-sociale-fournisseur').value =
    fournisseur ? fournisseur.raisonSociale : '';
  document.getElementById('contact-fournisseur').value = fournisseur ? fournisseur.contact : '';
  document.getElementById('ville-fournisseur').value = fournisseur ? fournisseur.ville : '';
  document.getElementById('telephone-fournisseur').value = fournisseur ? fournisseur.telephone : '';
  document.getElementById('email-fournisseur').value = fournisseur ? fournisseur.email : '';
  document.getElementById('adresse-fournisseur').value = fournisseur ? fournisseur.adresse : '';

  document.getElementById('titre-modal-fournisseur').textContent =
    t(fournisseur ? 'titre_modifier_fournisseur' : 'titre_ajouter_fournisseur');

  viderErreursFormulaire();
  ouvrirModal('modal-fournisseur');
}

/**
 * RÔLE : Enregistre le fournisseur (création ou modification).
 * @param {Event} evenement - Événement submit du formulaire.
 * CONCEPT UTILISÉ : preventDefault + push + Object.assign
 */
function soumettreFormulaire(evenement) {
  evenement.preventDefault();

  // Les 6 validations sont appelées séparément (pas de court-circuit).
  const raisonValide = verifierRaisonSociale();
  const contactValide = verifierContact();
  const villeValide = verifierVille();
  const telephoneValide = verifierTelephone();
  const emailValide = verifierEmail();
  const adresseValide = verifierAdresse();

  if (!raisonValide || !contactValide || !villeValide
    || !telephoneValide || !emailValide || !adresseValide) {
    return;
  }

  const valeurs = {
    raisonSociale: document.getElementById('raison-sociale-fournisseur').value.trim(),
    contact: document.getElementById('contact-fournisseur').value.trim(),
    ville: document.getElementById('ville-fournisseur').value.trim(),
    // Le numéro est sauvegardé sans espaces : « 06 12 34 56 78 » devient « 0612345678 ».
    telephone: document.getElementById('telephone-fournisseur').value.replace(/[\s.-]/g, ''),
    email: document.getElementById('email-fournisseur').value.trim(),
    adresse: document.getElementById('adresse-fournisseur').value.trim()
  };

  if (idEnEdition === null) {
    fournisseurs.push(Object.assign({ id: genererId('FOU', fournisseurs) }, valeurs));
    afficherToast('success', t('fournisseur_ajoute'));
  } else {
    const fournisseur = fournisseurs.find(function (element) {
      return element.id === idEnEdition;
    });
    if (fournisseur !== undefined) {
      Object.assign(fournisseur, valeurs);
      afficherToast('success', t('fournisseur_modifie'));
    }
  }

  sauvegarder('fournisseurs', fournisseurs);
  remplirFiltreVilles();
  remplirFiltreInitiales();
  afficherTableau();
  fermerModal('modal-fournisseur');
}

/**
 * RÔLE : Affiche toutes les informations d'un fournisseur.
 * @param {string} id - Identifiant du fournisseur.
 * CONCEPT UTILISÉ : find() + textContent + innerHTML
 */
function ouvrirDetails(id) {
  const fournisseur = fournisseurs.find(function (element) { return element.id === id; });
  if (fournisseur === undefined) return;

  idDetails = id;
  document.getElementById('details-id-fournisseur').textContent = fournisseur.id;
  document.getElementById('details-raison-sociale-fournisseur').textContent = fournisseur.raisonSociale;
  document.getElementById('details-contact-fournisseur').textContent = fournisseur.contact;
  document.getElementById('details-telephone-fournisseur').innerHTML =
    '<span class="valeur-ltr">' + echapperHtml(fournisseur.telephone) + '</span>';
  document.getElementById('details-email-fournisseur').innerHTML =
    '<span class="valeur-ltr">' + echapperHtml(fournisseur.email) + '</span>';
  document.getElementById('details-ville-fournisseur').textContent = fournisseur.ville;
  document.getElementById('details-adresse-fournisseur').textContent = fournisseur.adresse;

  ouvrirModal('modal-details-fournisseur');
}

/**
 * RÔLE : Demande confirmation puis supprime un fournisseur.
 * @param {string} id - Identifiant du fournisseur.
 * CONCEPT UTILISÉ : SweetAlert2 + filter() + contrôle des médicaments liés
 */
function demanderSuppression(id) {
  const fournisseur = fournisseurs.find(function (element) { return element.id === id; });
  if (fournisseur === undefined) return;

  // Un fournisseur utilisé par un médicament ne peut pas être supprimé :
  // sinon le médicament pointerait vers un identifiant inexistant.
  const nombreMedicaments = compterMedicamentsFournisseur(id);
  if (nombreMedicaments > 0) {
    Swal.fire({
      title: t('suppression_impossible'),
      text: t('fournisseur_utilise').replace('{nombre}', nombreMedicaments),
      icon: 'warning',
      confirmButtonText: t('fermer')
    });
    return;
  }

  confirmerSuppression(t('confirmer_suppression_fournisseur'), t('confirmer_suppression_texte'),
    fournisseur.raisonSociale, function () {
      fournisseurs = fournisseurs.filter(function (element) { return element.id !== id; });
      sauvegarder('fournisseurs', fournisseurs);
      remplirFiltreVilles();
      remplirFiltreInitiales();
      afficherTableau();
      afficherToast('success', t('fournisseur_supprime'));
    });
}

/** RÔLE : Branche les événements du formulaire et des détails. */
function brancherEvenementsFormulaire() {
  document.getElementById('bouton-ajouter').addEventListener('click', function () {
    ouvrirFormulaire(null);
  });

  document.getElementById('formulaire-fournisseur').addEventListener('submit', soumettreFormulaire);
  document.getElementById('raison-sociale-fournisseur').addEventListener('input', verifierRaisonSociale);
  document.getElementById('contact-fournisseur').addEventListener('input', verifierContact);
  document.getElementById('ville-fournisseur').addEventListener('input', verifierVille);
  document.getElementById('telephone-fournisseur').addEventListener('input', verifierTelephone);
  document.getElementById('email-fournisseur').addEventListener('input', verifierEmail);
  document.getElementById('adresse-fournisseur').addEventListener('input', verifierAdresse);

  document.getElementById('bouton-modifier-details').addEventListener('click', function () {
    fermerModal('modal-details-fournisseur');
    ouvrirFormulaire(idDetails);
  });
}
