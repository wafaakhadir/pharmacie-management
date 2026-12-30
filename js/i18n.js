/**
 * ============================================================
 * i18n.js — Internationalisation et direction de l'interface
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Lire et sauvegarder la langue choisie (clé "langue").
 * - Traduire tous les éléments qui portent un attribut data-i18n.
 * - Passer la page en RTL quand la langue est l'arabe.
 * - Gérer le menu hamburger et le lien actif de la sidebar.
 *
 * CONCEPTS : objets, querySelectorAll, dataset, classList,
 *            délégation d'événements, document.documentElement.
 */

const LANGUE_PAR_DEFAUT = 'fr';
const CLE_LANGUE = 'langue';
const LANGUES_DISPONIBLES = ['fr', 'ar', 'en'];

// Langue actuellement utilisée par l'interface.
let langueActive = LANGUE_PAR_DEFAUT;

/**
 * RÔLE : Lit la langue sauvegardée dans le localStorage.
 * @returns {string} 'fr', 'ar' ou 'en'.
 * CONCEPT UTILISÉ : localStorage.getItem() + includes()
 */
function recupererLangue() {
  const langueEnregistree = localStorage.getItem(CLE_LANGUE);

  // includes() vérifie que la valeur fait partie du tableau.
  if (LANGUES_DISPONIBLES.includes(langueEnregistree)) {
    return langueEnregistree;
  }

  // Première visite ou valeur inconnue : on revient au français.
  return LANGUE_PAR_DEFAUT;
}

/**
 * RÔLE : Renvoie la traduction d'une clé dans la langue active.
 * @param {string} cle - Clé du dictionnaire (ex: 'medicaments').
 * @returns {string} Texte traduit, ou la clé si elle est absente.
 * CONCEPT UTILISÉ : objet + accès par crochets
 */
function t(cle) {
  const dictionnaire = TRADUCTIONS[langueActive] || TRADUCTIONS[LANGUE_PAR_DEFAUT];
  return dictionnaire[cle] || TRADUCTIONS[LANGUE_PAR_DEFAUT][cle] || cle;
}

/**
 * RÔLE : Remplace le texte de tous les éléments marqués data-i18n.
 * CONCEPT UTILISÉ : querySelectorAll() + forEach() + dataset
 */
function traduire() {
  // Exemple : <h1 data-i18n="tableau_de_bord">Tableau de bord</h1>
  document.querySelectorAll('[data-i18n]').forEach(function (element) {
    element.textContent = t(element.dataset.i18n);
  });

  // Certains éléments ont besoin d'un attribut traduit (ex: aria-label).
  document.querySelectorAll('[data-i18n-aria-label]').forEach(function (element) {
    element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
  });

  // Placeholders des champs de formulaire.
  document.querySelectorAll('[data-i18n-placeholder]').forEach(function (element) {
    element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
  });

  // Titre de l'onglet du navigateur : <title data-i18n="titre_onglet_...">.
  const titre = document.querySelector('title[data-i18n]');

  if (titre !== null) {
    document.title = t(titre.dataset.i18n);
  }
}

/**
 * RÔLE : Règle la langue et la direction (LTR ou RTL) du document.
 * @param {string} langue - 'fr', 'ar' ou 'en'.
 * CONCEPT UTILISÉ : document.documentElement.lang / .dir
 */
function appliquerDirection(langue) {
  document.documentElement.lang = langue;
  // L'arabe se lit de droite à gauche : tout le CSS logique s'inverse.
  document.documentElement.dir = langue === 'ar' ? 'rtl' : 'ltr';
}

/**
 * RÔLE : Met à jour le sigle du bouton de langue et coche le bon choix.
 * @param {string} langue - Langue active.
 * CONCEPT UTILISÉ : textContent + classList.toggle()
 */
function mettreAJourBoutonLangue(langue) {
  const sigle = document.getElementById('langue-active');

  if (sigle !== null) {
    sigle.textContent = langue.toUpperCase();
  }

  document.querySelectorAll('[data-langue]').forEach(function (bouton) {
    // toggle(classe, condition) : ajoute "actif" si c'est la langue choisie.
    bouton.classList.toggle('actif', bouton.dataset.langue === langue);
  });
}

/**
 * RÔLE : Applique une langue : sauvegarde, direction, traduction, bouton.
 * @param {string} langue - 'fr', 'ar' ou 'en'.
 * CONCEPT UTILISÉ : localStorage.setItem() + appels de fonctions
 */
function appliquerLangue(langue) {
  // On refuse une langue qui ne fait pas partie des 3 langues prévues.
  if (!LANGUES_DISPONIBLES.includes(langue)) {
    return;
  }

  langueActive = langue;
  localStorage.setItem(CLE_LANGUE, langue);
  appliquerDirection(langue);
  traduire();
  mettreAJourBoutonLangue(langue);

  // Prévient les pages (ex: catégories) qu'elles doivent régénérer
  // les textes construits dynamiquement en JavaScript.
  document.dispatchEvent(new CustomEvent('langue-changee'));
}

/**
 * RÔLE : Branche le clic sur les choix de langue du menu déroulant.
 * CONCEPT UTILISÉ : délégation d'événements + closest()
 */
function initialiserSelecteurLangue() {
  const menu = document.getElementById('menu-langues');

  if (menu === null) {
    return;
  }

  // Un seul écouteur pour les 3 boutons : c'est la délégation d'événements.
  menu.addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-langue]');

    if (bouton === null) {
      return;
    }

    appliquerLangue(bouton.dataset.langue);
  });
}

/**
 * RÔLE : Ouvre la sidebar sur mobile.
 * CONCEPT UTILISÉ : classList.add() + setAttribute()
 */
function ouvrirMenuMobile() {
  const sidebar = document.getElementById('sidebar');
  const voile = document.getElementById('voile-sidebar');
  const bouton = document.getElementById('bouton-menu');

  if (sidebar === null) {
    return;
  }

  sidebar.classList.add('ouverte');
  document.body.classList.add('menu-ouvert');

  if (voile !== null) {
    voile.classList.add('visible');
  }

  if (bouton !== null) {
    bouton.setAttribute('aria-expanded', 'true');
  }
}

/**
 * RÔLE : Ferme la sidebar sur mobile.
 * CONCEPT UTILISÉ : classList.remove() + setAttribute()
 */
function fermerMenuMobile() {
  const sidebar = document.getElementById('sidebar');
  const voile = document.getElementById('voile-sidebar');
  const bouton = document.getElementById('bouton-menu');

  if (sidebar === null) {
    return;
  }

  sidebar.classList.remove('ouverte');
  document.body.classList.remove('menu-ouvert');

  if (voile !== null) {
    voile.classList.remove('visible');
  }

  if (bouton !== null) {
    bouton.setAttribute('aria-expanded', 'false');
  }
}

/**
 * RÔLE : Ouvre le menu s'il est fermé, le ferme s'il est ouvert.
 * CONCEPT UTILISÉ : classList.contains()
 */
function basculerMenuMobile() {
  const sidebar = document.getElementById('sidebar');

  if (sidebar === null) {
    return;
  }

  if (sidebar.classList.contains('ouverte')) {
    fermerMenuMobile();
  } else {
    ouvrirMenuMobile();
  }
}

/**
 * RÔLE : Branche le bouton hamburger, le voile et les liens de la sidebar.
 * CONCEPT UTILISÉ : addEventListener() + délégation d'événements
 */
function initialiserMenuMobile() {
  const bouton = document.getElementById('bouton-menu');
  const voile = document.getElementById('voile-sidebar');
  const sidebar = document.getElementById('sidebar');

  if (bouton === null || sidebar === null) {
    return;
  }

  bouton.addEventListener('click', basculerMenuMobile);

  if (voile !== null) {
    voile.addEventListener('click', fermerMenuMobile);
  }

  // Un clic sur un lien de la sidebar ferme le menu (utile sur mobile).
  sidebar.addEventListener('click', function (evenement) {
    if (evenement.target.closest('a') !== null) {
      fermerMenuMobile();
    }
  });
}

/**
 * RÔLE : Met en surbrillance le lien correspondant à la page actuelle.
 * CONCEPT UTILISÉ : location.pathname + classList.toggle()
 */
function mettreAJourLienActif() {
  // On garde seulement le nom du fichier : "/dashboard.html" → "dashboard.html".
  const pageActuelle = window.location.pathname.split('/').pop() || 'dashboard.html';

  document.querySelectorAll('.lien-sidebar').forEach(function (lien) {
    const estActif = lien.getAttribute('href') === pageActuelle;
    lien.classList.toggle('actif', estActif);

    if (estActif) {
      lien.setAttribute('aria-current', 'page');
    } else {
      lien.removeAttribute('aria-current');
    }
  });
}

/**
 * RÔLE : Prépare la langue, la sidebar et le lien actif au chargement.
 * CONCEPT UTILISÉ : DOMContentLoaded
 */
function initialiserInterface() {
  appliquerLangue(recupererLangue());
  initialiserSelecteurLangue();
  initialiserMenuMobile();
  mettreAJourLienActif();
}

// On attend que le HTML soit chargé avant de manipuler le DOM.
document.addEventListener('DOMContentLoaded', initialiserInterface);
