/**
 * auth.js — Authentification et session utilisateur
 * CONCEPTS : regex, addEventListener, localStorage, JSON, location.href
 */

// Regex simple : un email contient un @ et un point après le @.
const REGEX_EMAIL_CONNEXION = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * RÔLE : Affiche une erreur sous un champ, ou la cache si le message est vide.
 * @param {HTMLInputElement} champ - Champ concerné.
 * @param {HTMLElement} zoneErreur - Div du message.
 * @param {string} message - Texte à afficher ('' pour cacher).
 * CONCEPT UTILISÉ : textContent + classList.toggle()
 */
function afficherErreurChamp(champ, zoneErreur, message) {
  zoneErreur.textContent = message;
  zoneErreur.classList.toggle('visible', message !== '');
  champ.classList.toggle('est-invalide', message !== '');
}
/**
 * RÔLE : Valide le champ email en temps réel.
 * @returns {boolean} true si l'email est valide.
 * CONCEPT UTILISÉ : getElementById() + value + trim() + regex
 */
function verifierChampEmail() {
  const champ = document.getElementById('email');
  const zone = document.getElementById('erreur-email');
  const email = champ.value.trim();
  if (email === '') {
    afficherErreurChamp(champ, zone, t('connexion_email_obligatoire'));
    return false;
  }
  if (!REGEX_EMAIL_CONNEXION.test(email)) {
    afficherErreurChamp(champ, zone, t('connexion_email_invalide'));
    return false;
  }
  afficherErreurChamp(champ, zone, '');
  return true;
}
/**
 * RÔLE : Valide le champ mot de passe en temps réel (6 caractères minimum).
 * @returns {boolean} true si le mot de passe est valide.
 * CONCEPT UTILISÉ : getElementById() + value + length
 */
function verifierChampMotDePasse() {
  const champ = document.getElementById('mot-de-passe');
  const zone = document.getElementById('erreur-mot-de-passe');
  const motDePasse = champ.value;
  if (motDePasse === '') {
    afficherErreurChamp(champ, zone, t('connexion_mdp_obligatoire'));
    return false;
  }
  if (motDePasse.length < 6) {
    afficherErreurChamp(champ, zone, t('connexion_mdp_court'));
    return false;
  }
  afficherErreurChamp(champ, zone, '');
  return true;
}
/**
 * RÔLE : Affiche ou cache le message d'erreur global du formulaire.
 * @param {string} message - Texte à afficher ('' pour cacher).
 * CONCEPT UTILISÉ : classList.toggle('d-none')
 */
function afficherErreurConnexion(message) {
  const zone = document.getElementById('erreur-connexion');
  if (zone !== null) {
    zone.textContent = message;
    zone.classList.toggle('d-none', message === '');
  }
}
/**
 * RÔLE : Vérifie les identifiants et enregistre la session.
 * @param {string} email - Email saisi.
 * @param {string} motDePasse - Mot de passe saisi.
 * @returns {Promise<boolean>} true si la connexion réussit.
 * CONCEPT UTILISÉ : find() + localStorage.setItem() + JSON.stringify()
 */
async function connecterUtilisateur(email, motDePasse) {
  await initialiserSiVide();
  const utilisateurs = toutRecuperer('users');
  // find() renvoie le premier utilisateur correspondant, sinon undefined.
  const utilisateurTrouve = utilisateurs.find(function (utilisateur) {
    return utilisateur.email.toLowerCase() === email.toLowerCase()
      && utilisateur.motDePasse === motDePasse;
  });
  if (utilisateurTrouve === undefined) {
    return false;
  }
  // On ne stocke pas le mot de passe dans la session : inutile et risqué.
  const session = {
    id: utilisateurTrouve.id,
    nom: utilisateurTrouve.nom,
    email: utilisateurTrouve.email,
    role: utilisateurTrouve.role
  };
  localStorage.setItem('currentUser', JSON.stringify(session));
  return true;
}
/**
 * RÔLE : Vérifie qu'une session existe. Sinon, redirige vers la connexion.
 * @returns {Object|null} L'utilisateur connecté, ou null.
 * CONCEPT UTILISÉ : localStorage.getItem() + JSON.parse() + location.href
 */
function verifierSession() {
  const texteSession = localStorage.getItem('currentUser');
  if (texteSession === null) {
    window.location.href = 'index.html';
    return null;
  }
  try {
    return JSON.parse(texteSession);
  } catch (erreur) {
    console.error('Session illisible :', erreur);
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
    return null;
  }
}
/**
 * RÔLE : Supprime la session et revient à la page de connexion.
 * CONCEPT UTILISÉ : localStorage.removeItem() + location.href
 */
function deconnecter() {
  localStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}
/**
 * RÔLE : Affiche le nom et le rôle de l'utilisateur connecté.
 * @param {Object} utilisateur - Session enregistrée.
 * CONCEPT UTILISÉ : getElementById() + textContent
 */
function afficherInfosSession(utilisateur) {
  const zoneNom = document.getElementById('nom-utilisateur');
  const zoneRole = document.getElementById('role-utilisateur');
  if (zoneNom !== null) {
    zoneNom.textContent = utilisateur.nom;
  }
  if (zoneRole !== null) {
    zoneRole.textContent = utilisateur.role;
  }
}
/**
 * RÔLE : Traite la soumission du formulaire de connexion.
 * @param {Event} evenement - Événement submit du formulaire.
 * CONCEPT UTILISÉ : preventDefault() + async/await + disabled
 */
async function soumettreConnexion(evenement) {
  evenement.preventDefault();
  afficherErreurConnexion('');
  const champEmail = document.getElementById('email');
  const champMotDePasse = document.getElementById('mot-de-passe');
  const boutonConnexion = document.getElementById('bouton-connexion');
  const emailValide = verifierChampEmail();
  const motDePasseValide = verifierChampMotDePasse();
  if (!emailValide || !motDePasseValide) {
    if (!emailValide) {
      champEmail.focus();
    } else {
      champMotDePasse.focus();
    }
    return;
  }
  // On désactive le bouton pendant la vérification asynchrone.
  boutonConnexion.disabled = true;
  boutonConnexion.textContent = t('connexion_en_cours');
  try {
    const connexionReussie = await connecterUtilisateur(
      champEmail.value.trim(),
      champMotDePasse.value
    );
    if (connexionReussie) {
      window.location.href = 'dashboard.html';
      return;
    }
    afficherErreurConnexion(t('connexion_identifiants_invalides'));
  } catch (erreur) {
    console.error('Erreur pendant la connexion :', erreur);
    afficherErreurConnexion(t('connexion_erreur_generale'));
  }
  boutonConnexion.disabled = false;
  boutonConnexion.textContent = t('se_connecter');
}
/**
 * RÔLE : Branche les événements du formulaire de connexion.
 * @param {HTMLFormElement} formulaire - Formulaire de index.html.
 * CONCEPT UTILISÉ : addEventListener('input') + addEventListener('submit')
 */
function initialiserPageConnexion(formulaire) {
  const champEmail = document.getElementById('email');
  const champMotDePasse = document.getElementById('mot-de-passe');
  champEmail.addEventListener('input', verifierChampEmail);
  champMotDePasse.addEventListener('input', verifierChampMotDePasse);
  formulaire.addEventListener('submit', soumettreConnexion);
}
/**
 * RÔLE : Lance le comportement adapté à la page chargée.
 * - index.html : charge les données et prépare le formulaire.
 * - autre page : vérifie la session et affiche l'utilisateur.
 * CONCEPT UTILISÉ : DOMContentLoaded + async/await
 */
async function initialiserAuthentification() {
  const formulaire = document.getElementById('formulaire-connexion');
  if (formulaire !== null) {
    await initialiserSiVide();
    initialiserPageConnexion(formulaire);
    return;
  }
  const utilisateur = verifierSession();
  if (utilisateur === null) {
    return;
  }
  afficherInfosSession(utilisateur);
  const boutonDeconnexion = document.getElementById('bouton-deconnexion');
  if (boutonDeconnexion !== null) {
    boutonDeconnexion.addEventListener('click', deconnecter);
  }
}
// On attend que le HTML soit chargé avant de manipuler le DOM.
document.addEventListener('DOMContentLoaded', initialiserAuthentification);
