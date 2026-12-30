/**
 * ============================================================
 * clients-formulaire.js — Formulaire, détails et suppression
 * ============================================================
 * RÔLE : créer et modifier un client, valider les champs (CIN
 * marocain, téléphone, email), afficher ses détails avec son
 * historique de ventes et le supprimer (sauf s'il a des ventes).
 *
 * Ce fichier complète clients.js (liste et filtres) et s'appuie sur
 * clients-historique.js (afficherHistoriqueVentes).
 *
 * CONCEPTS : regex (test, match), validation, relations client → ventes, SweetAlert2.
 */

let idEnEdition = null;
let idDetails = null;

// CIN marocain : 2 lettres (majuscules ou minuscules) puis 5 chiffres.
const REGEX_CIN = /^[A-Za-z]{2}[0-9]{5}$/;

/**
 * RÔLE : Valide le nom complet (obligatoire, 3 caractères minimum).
 * @returns {boolean} true si le nom est valide.
 */
function verifierNomClient() {
  return validerChampObligatoire(document.getElementById('nom-client'),
    document.getElementById('erreur-nom-client'), 3,
    t('erreur_nom_obligatoire'), t('erreur_nom_court'));
}

/**
 * RÔLE : Valide le CIN avec une expression régulière (AB12345).
 * @returns {boolean} true si le CIN est valide.
 * CONCEPT UTILISÉ : verifierFormatChamp() + regex.test()
 */
function verifierCin() {
  return verifierFormatChamp('cin-client', 'erreur-cin-client', REGEX_CIN,
    t('erreur_cin_obligatoire'), t('erreur_cin_format'));
}

/**
 * RÔLE : Valide le téléphone marocain (06/07 + 8 chiffres).
 * @returns {boolean} true si le numéro est valide.
 * CONCEPT UTILISÉ : verifierTelephoneMarocain() (validation.js)
 */
function verifierTelephoneClient() {
  return verifierTelephoneMarocain('telephone-client', 'erreur-telephone-client',
    t('erreur_telephone_obligatoire'), t('erreur_telephone_format'));
}

/**
 * RÔLE : Valide l'email avec l'expression régulière REGEX_EMAIL.
 * @returns {boolean} true si l'email est valide.
 * CONCEPT UTILISÉ : verifierFormatChamp() + REGEX_EMAIL (validation.js)
 */
function verifierEmailClient() {
  return verifierFormatChamp('email-client', 'erreur-email-client', REGEX_EMAIL,
    t('erreur_email_obligatoire'), t('erreur_email_format'));
}

/**
 * RÔLE : Valide la ville (obligatoire, 2 caractères minimum).
 * @returns {boolean} true si la ville est valide.
 */
function verifierVilleClient() {
  return validerChampObligatoire(document.getElementById('ville-client'),
    document.getElementById('erreur-ville-client'), 2,
    t('erreur_ville_obligatoire'), t('erreur_ville_courte'));
}

/**
 * RÔLE : Valide l'adresse (obligatoire, 5 caractères minimum).
 * @returns {boolean} true si l'adresse est valide.
 */
function verifierAdresseClient() {
  return validerChampObligatoire(document.getElementById('adresse-client'),
    document.getElementById('erreur-adresse-client'), 5,
    t('erreur_adresse_obligatoire'), t('erreur_adresse_courte'));
}

/**
 * RÔLE : Efface tous les messages d'erreur du formulaire.
 * CONCEPT UTILISÉ : afficherErreurValidation() avec un message vide
 */
function viderErreursFormulaire() {
  const champs = [
    ['nom-client', 'erreur-nom-client'],
    ['cin-client', 'erreur-cin-client'],
    ['telephone-client', 'erreur-telephone-client'],
    ['email-client', 'erreur-email-client'],
    ['ville-client', 'erreur-ville-client'],
    ['adresse-client', 'erreur-adresse-client']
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
  const client = id === null
    ? null
    : clients.find(function (element) { return element.id === id; });
  if (client === undefined) return;

  idEnEdition = id;
  document.getElementById('formulaire-client').reset();

  document.getElementById('nom-client').value = client ? client.nom : '';
  document.getElementById('cin-client').value = client ? client.cin : '';
  document.getElementById('telephone-client').value = client ? client.telephone : '';
  document.getElementById('email-client').value = client ? client.email : '';
  document.getElementById('ville-client').value = client ? client.ville : '';
  document.getElementById('adresse-client').value = client ? client.adresse : '';

  document.getElementById('titre-modal-client').textContent =
    t(client ? 'titre_modifier_client' : 'titre_ajouter_client');

  viderErreursFormulaire();
  ouvrirModal('modal-client');
}

/**
 * RÔLE : Enregistre le client (création ou modification).
 * @param {Event} evenement - Événement submit du formulaire.
 * CONCEPT UTILISÉ : preventDefault + push + Object.assign
 */
function soumettreFormulaire(evenement) {
  evenement.preventDefault();

  // Les 6 validations sont appelées séparément (pas de court-circuit).
  const nomValide = verifierNomClient();
  const cinValide = verifierCin();
  const telephoneValide = verifierTelephoneClient();
  const emailValide = verifierEmailClient();
  const villeValide = verifierVilleClient();
  const adresseValide = verifierAdresseClient();

  if (!nomValide || !cinValide || !telephoneValide
    || !emailValide || !villeValide || !adresseValide) {
    return;
  }

  const valeurs = {
    nom: document.getElementById('nom-client').value.trim(),
    // Le CIN est toujours enregistré en majuscules (ab12345 devient AB12345).
    cin: document.getElementById('cin-client').value.trim().toUpperCase(),
    telephone: document.getElementById('telephone-client').value.replace(/[\s.-]/g, ''),
    email: document.getElementById('email-client').value.trim(),
    ville: document.getElementById('ville-client').value.trim(),
    adresse: document.getElementById('adresse-client').value.trim()
  };

  if (idEnEdition === null) {
    // La date d'inscription est fixée automatiquement au jour de la création.
    clients.push(Object.assign(
      { id: genererId('CLI', clients), dateInscription: dateAuFormatIso(0) },
      valeurs
    ));
    afficherToast('success', t('client_ajoute'));
  } else {
    const client = clients.find(function (element) { return element.id === idEnEdition; });
    if (client !== undefined) {
      // Object.assign ne touche pas à dateInscription : elle est conservée.
      Object.assign(client, valeurs);
      afficherToast('success', t('client_modifie'));
    }
  }

  sauvegarder('clients', clients);
  remplirFiltreVilles();
  remplirFiltreInitiales();
  afficherTableau();
  fermerModal('modal-client');
}

/**
 * RÔLE : Affiche les informations d'un client et son historique de ventes.
 * @param {string} id - Identifiant du client.
 * CONCEPT UTILISÉ : find() + afficherHistoriqueVentes() + innerHTML
 */
function ouvrirDetails(id) {
  const client = clients.find(function (element) { return element.id === id; });
  if (client === undefined) return;

  idDetails = id;
  document.getElementById('details-id-client').textContent = client.id;
  document.getElementById('details-nom-client').textContent = client.nom;
  document.getElementById('details-cin-client').innerHTML =
    '<span class="valeur-ltr">' + echapperHtml(client.cin) + '</span>';
  document.getElementById('details-telephone-client').innerHTML =
    '<span class="valeur-ltr">' + echapperHtml(client.telephone) + '</span>';
  document.getElementById('details-email-client').innerHTML =
    '<span class="valeur-ltr">' + echapperHtml(client.email) + '</span>';
  document.getElementById('details-ville-client').textContent = client.ville;
  document.getElementById('details-adresse-client').textContent = client.adresse;
  document.getElementById('details-inscription-client').innerHTML =
    '<span class="valeur-ltr">' + formaterDate(client.dateInscription) + '</span>';

  // Historique filtré sur clientId (défini dans clients-historique.js).
  afficherHistoriqueVentes(id);

  ouvrirModal('modal-details-client');
}

/**
 * RÔLE : Demande confirmation puis supprime un client.
 * @param {string} id - Identifiant du client.
 * CONCEPT UTILISÉ : SweetAlert2 + filter() + contrôle des ventes liées
 */
function demanderSuppression(id) {
  const client = clients.find(function (element) { return element.id === id; });
  if (client === undefined) return;

  // Un client qui a des ventes ne peut pas être supprimé :
  // sinon les ventes pointeraient vers un identifiant inexistant.
  const nombreVentes = compterVentesClient(id);
  if (nombreVentes > 0) {
    Swal.fire({
      title: t('suppression_impossible'),
      text: t('client_utilise').replace('{nombre}', nombreVentes),
      icon: 'warning',
      confirmButtonText: t('fermer')
    });
    return;
  }

  confirmerSuppression(t('confirmer_suppression_client'), t('confirmer_suppression_texte'),
    client.nom, function () {
      clients = clients.filter(function (element) { return element.id !== id; });
      sauvegarder('clients', clients);
      remplirFiltreVilles();
      remplirFiltreInitiales();
      afficherTableau();
      afficherToast('success', t('client_supprime'));
    });
}

/** RÔLE : Branche les événements du formulaire et des détails. */
function brancherEvenementsFormulaire() {
  document.getElementById('bouton-ajouter').addEventListener('click', function () {
    ouvrirFormulaire(null);
  });

  document.getElementById('formulaire-client').addEventListener('submit', soumettreFormulaire);
  document.getElementById('nom-client').addEventListener('input', verifierNomClient);
  document.getElementById('cin-client').addEventListener('input', verifierCin);
  document.getElementById('telephone-client').addEventListener('input', verifierTelephoneClient);
  document.getElementById('email-client').addEventListener('input', verifierEmailClient);
  document.getElementById('ville-client').addEventListener('input', verifierVilleClient);
  document.getElementById('adresse-client').addEventListener('input', verifierAdresseClient);

  document.getElementById('bouton-modifier-details').addEventListener('click', function () {
    fermerModal('modal-details-client');
    ouvrirFormulaire(idDetails);
  });
}
