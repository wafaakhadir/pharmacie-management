/**
 * ============================================================
 * validation.js — Règles de validation réutilisables
 * ============================================================
 * RÔLE : petites fonctions de vérification utilisées par toutes
 * les entités. Elles renvoient true ou false, ou affichent un
 * message sous un champ.
 */

/**
 * RÔLE : Vérifie qu'un texte est vide (les espaces ne comptent pas).
 * @param {string} valeur - Texte à tester.
 * @returns {boolean} true si le texte est vide.
 * CONCEPT UTILISÉ : trim() + comparaison
 */
function estVide(valeur) {
  return valeur.trim() === '';
}

/**
 * RÔLE : Vérifie qu'un texte atteint une longueur minimale.
 * @param {string} valeur - Texte à tester.
 * @param {number} minimum - Nombre de caractères exigé.
 * @returns {boolean} true si la longueur est suffisante.
 * CONCEPT UTILISÉ : trim() + length + comparaison
 */
function longueurMinimale(valeur, minimum) {
  return valeur.trim().length >= minimum;
}

// Regex simple : un email contient un @ et un point après le @.
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * RÔLE : Vérifie le format d'un email.
 * @param {string} email - Email à tester.
 * @returns {boolean} true si le format est valide.
 * CONCEPT UTILISÉ : regex + test()
 */
function estEmailValide(email) {
  return REGEX_EMAIL.test(email.trim());
}

/**
 * RÔLE : Affiche ou cache un message d'erreur sous un champ.
 * @param {HTMLElement} champ - Champ de formulaire concerné.
 * @param {HTMLElement} zoneErreur - Div qui contient le message.
 * @param {string} message - Texte à afficher ('' pour cacher).
 * CONCEPT UTILISÉ : textContent + classList.toggle()
 */
function afficherErreurValidation(champ, zoneErreur, message) {
  zoneErreur.textContent = message;
  zoneErreur.classList.toggle('visible', message !== '');
  champ.classList.toggle('est-invalide', message !== '');
}

/**
 * RÔLE : Valide un champ texte obligatoire et affiche son erreur.
 * @param {HTMLElement} champ - Champ à contrôler.
 * @param {HTMLElement} zoneErreur - Zone du message.
 * @param {number} minimum - Longueur minimale exigée.
 * @param {string} messageVide - Message si le champ est vide.
 * @param {string} messageCourt - Message si le texte est trop court.
 * @returns {boolean} true si le champ est valide.
 * CONCEPT UTILISÉ : composition de fonctions de validation
 */
function validerChampObligatoire(champ, zoneErreur, minimum, messageVide, messageCourt) {
  const valeur = champ.value.trim();
  let message = '';

  if (valeur === '') {
    message = messageVide;
  } else if (valeur.length < minimum) {
    message = messageCourt;
  }

  afficherErreurValidation(champ, zoneErreur, message);
  return message === '';
}

/**
 * RÔLE : Valide un champ numérique avec une condition personnalisée.
 * @param {string} idChamp - Id de l'input number.
 * @param {string} idErreur - Id de la zone de message.
 * @param {Function} condition - Ex : function (v) { return v > 0; }.
 * @param {string} message - Message affiché si la condition échoue.
 * @returns {boolean} true si la valeur est un nombre qui respecte la condition.
 * CONCEPT UTILISÉ : Number() + isNaN() + fonction callback
 */
function verifierChampNombre(idChamp, idErreur, condition, message) {
  const champ = document.getElementById(idChamp);
  const valeur = Number(champ.value);
  // Number('') vaut 0 : on teste donc aussi que le champ n'est pas vide.
  const estValide = champ.value.trim() !== '' && !isNaN(valeur) && condition(valeur);

  afficherErreurValidation(champ, document.getElementById(idErreur), estValide ? '' : message);
  return estValide;
}

/**
 * RÔLE : Vérifie qu'une liste déroulante a une valeur choisie.
 * @param {string} idSelect - Id du select.
 * @param {string} idErreur - Id de la zone de message.
 * @param {string} message - Message affiché si rien n'est choisi.
 * @returns {boolean} true si une option est sélectionnée.
 * CONCEPT UTILISÉ : value + afficherErreurValidation()
 */
function verifierSelectObligatoire(idSelect, idErreur, message) {
  const select = document.getElementById(idSelect);
  const estValide = select.value !== '';

  afficherErreurValidation(select, document.getElementById(idErreur), estValide ? '' : message);
  return estValide;
}

/**
 * RÔLE : Renvoie une date locale au format AAAA-MM-JJ.
 * @param {number} decalageJours - 0 = aujourd'hui, 1 = demain.
 * @returns {string} Ex : '2026-12-16'.
 * CONCEPT UTILISÉ : Date + getFullYear / getMonth / getDate + padStart
 */
function dateAuFormatIso(decalageJours) {
  const date = new Date();
  date.setDate(date.getDate() + decalageJours);

  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + mois + '-' + jour;
}

/**
 * RÔLE : Vérifie que la date saisie est postérieure à aujourd'hui.
 * @param {string} idChamp - Id de l'input date.
 * @param {string} idErreur - Id de la zone de message.
 * @param {string} message - Message affiché si la date est absente ou passée.
 * @returns {boolean} true si la date est dans le futur.
 * CONCEPT UTILISÉ : comparaison de textes AAAA-MM-JJ (ordre chronologique)
 */
function verifierDateFuture(idChamp, idErreur, message) {
  const champ = document.getElementById(idChamp);
  const estValide = champ.value !== '' && champ.value > dateAuFormatIso(0);

  afficherErreurValidation(champ, document.getElementById(idErreur), estValide ? '' : message);
  return estValide;
}

/**
 * RÔLE : Vérifie qu'un champ texte non vide respecte une expression régulière.
 * @param {string} idChamp - Id de l'input.
 * @param {string} idErreur - Id de la zone de message.
 * @param {RegExp} regex - Ex : /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.
 * @param {string} messageVide - Message si le champ est vide.
 * @param {string} messageFormat - Message si le format ne correspond pas.
 * @returns {boolean} true si le champ est valide.
 * CONCEPT UTILISÉ : regex.test() + afficherErreurValidation()
 */
function verifierFormatChamp(idChamp, idErreur, regex, messageVide, messageFormat) {
  const champ = document.getElementById(idChamp);
  const valeur = champ.value.trim();
  let message = '';

  if (valeur === '') {
    message = messageVide;
  } else if (!regex.test(valeur)) {
    message = messageFormat;
  }

  afficherErreurValidation(champ, document.getElementById(idErreur), message);
  return message === '';
}

/**
 * RÔLE : Valide un numéro de téléphone marocain (06 ou 07 + 8 chiffres).
 * @param {string} idChamp - Id de l'input téléphone.
 * @param {string} idErreur - Id de la zone de message.
 * @param {string} messageVide - Message si le champ est vide.
 * @param {string} messageFormat - Message si le format est incorrect.
 * @returns {boolean} true si le numéro est valide.
 * CONCEPT UTILISÉ : replace() pour nettoyer + regex.match()
 */
function verifierTelephoneMarocain(idChamp, idErreur, messageVide, messageFormat) {
  const champ = document.getElementById(idChamp);
  // On retire espaces, points et tirets : « 06 12-34.56 78 » devient « 0612345678 ».
  const numero = champ.value.replace(/[\s.-]/g, '');
  // match() renvoie un tableau si le motif est trouvé, sinon null.
  const correspond = numero.match(/^0[67][0-9]{8}$/);
  let message = '';

  if (champ.value.trim() === '') {
    message = messageVide;
  } else if (correspond === null) {
    message = messageFormat;
  }

  afficherErreurValidation(champ, document.getElementById(idErreur), message);
  return message === '';
}
