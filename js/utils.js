/**
 * ============================================================
 * utils.js — Fonctions utilitaires réutilisables
 * ============================================================
 * RÔLE : éviter de recopier le même code dans chaque entité.
 * Génération d'IDs, sécurité HTML, messages, boutons d'action,
 * tri, pagination, confirmation et export CSV.
 *
 * Ces fonctions sont chargées sur les pages protégées, après
 * Bootstrap et SweetAlert2 (voir les balises <script>).
 */

/**
 * RÔLE : Génère le prochain identifiant d'une liste.
 * @param {string} prefixe - Ex : 'CAT' ou 'MED'.
 * @param {Array} liste - Éléments possédant déjà un id.
 * @returns {string} Le prochain id, ex : 'CAT-006'.
 * CONCEPT UTILISÉ : forEach() + parseInt() + padStart()
 */
function genererId(prefixe, liste) {
  let numeroMax = 0;

  liste.forEach(function (element) {
    // "CAT-005".split('-')[1] vaut "005", puis parseInt donne 5.
    const numero = parseInt(String(element.id).split('-')[1], 10);

    if (!isNaN(numero) && numero > numeroMax) {
      numeroMax = numero;
    }
  });

  // padStart(3, '0') complète avec des zéros : 6 devient "006".
  return prefixe + '-' + String(numeroMax + 1).padStart(3, '0');
}

/**
 * RÔLE : Protège un texte avant de l'insérer dans du HTML.
 * @param {string} texte - Valeur saisie par l'utilisateur.
 * @returns {string} Texte sans caractères HTML dangereux.
 * CONCEPT UTILISÉ : replace() + regex + objet de remplacement
 */
function echapperHtml(texte) {
  const remplacements = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return String(texte).replace(/[&<>"']/g, function (caractere) {
    return remplacements[caractere];
  });
}

/**
 * RÔLE : Ouvre une modale Bootstrap à partir de son id.
 * @param {string} idModal - Id de la div .modal.
 * CONCEPT UTILISÉ : bootstrap.Modal.getOrCreateInstance()
 */
function ouvrirModal(idModal) { 
  bootstrap.Modal.getOrCreateInstance(document.getElementById(idModal)).show();
}

/**
 * RÔLE : Ferme une modale Bootstrap.
 * @param {string} idModal - Id de la div .modal.
 * CONCEPT UTILISÉ : bootstrap.Modal.hide()
 */
function fermerModal(idModal) {
  bootstrap.Modal.getOrCreateInstance(document.getElementById(idModal)).hide();
}

/**
 * RÔLE : Affiche une petite notification en haut de l'écran.
 * @param {string} icone - 'success', 'error', 'warning' ou 'info'.
 * @param {string} titre - Message à afficher.
 * CONCEPT UTILISÉ : SweetAlert2 en mode toast
 */
function afficherToast(icone, titre) {
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: icone,
    title: titre,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true
  });
}

/**
 * RÔLE : Crée le bouton d'une action dans une ligne de tableau.
 * @param {string} action - 'voir', 'modifier' ou 'supprimer'.
 * @param {string} id - Identifiant de la ligne.
 * @param {string} classe - Classes Bootstrap du bouton.
 * @param {string} icone - Classe Font Awesome de l'icône.
 * @param {string} libelle - Texte de l'infobulle et de l'aria-label.
 * @returns {string} Le HTML du bouton.
 * CONCEPT UTILISÉ : attributs data-* pour la délégation d'événements
 */
function creerBoutonAction(action, id, classe, icone, libelle) {
  return '<button type="button" class="btn btn-sm ' + classe + '"'
    + ' data-action="' + action + '" data-id="' + id + '"'
    + ' title="' + libelle + '" aria-label="' + libelle + '">'
    + '<i class="fa-solid ' + icone + '"></i></button>';
}

/**
 * RÔLE : Trie une copie d'une liste sans modifier l'originale.
 * @param {Array} liste - Données à trier.
 * @param {string} propriete - Nom du champ de tri (ex: 'nom').
 * @param {string} ordre - 'asc' ou 'desc'.
 * @returns {Array} Une nouvelle liste triée.
 * CONCEPT UTILISÉ : slice() + sort() + localeCompare()
 */
function trierListe(liste, propriete, ordre) {
  return liste.slice().sort(function (a, b) {
    let valeurA = a[propriete];
    let valeurB = b[propriete];

    if (typeof valeurA === 'string') {
      valeurA = valeurA.toLowerCase();
      valeurB = valeurB.toLowerCase();
      return ordre === 'asc'
        ? valeurA.localeCompare(valeurB)
        : valeurB.localeCompare(valeurA);
    }

    return ordre === 'asc' ? valeurA - valeurB : valeurB - valeurA;
  });
}

/**
 * RÔLE : Affiche le compteur "Total : X" d'un tableau.
 * @param {string} idZone - Id de l'élément à remplir.
 * @param {string} libelle - Mot traduit ("Total").
 * @param {number} total - Nombre d'éléments filtrés.
 * CONCEPT UTILISÉ : innerHTML
 */
function afficherCompteur(idZone, libelle, total) {
  document.getElementById(idZone).innerHTML = libelle + ' : <strong>' + total + '</strong>';
}

/**
 * RÔLE : Construit les boutons ‹ 1 2 3 › de la pagination.
 * @param {string} idPagination - Id du <ul> de pagination.
 * @param {number} page - Page courante.
 * @param {number} nombrePages - Nombre total de pages.
 * @param {string} libellePrecedent - aria-label du bouton précédent.
 * @param {string} libelleSuivant - aria-label du bouton suivant.
 * CONCEPT UTILISÉ : boucle for + data-page + délégation
 */
function afficherPagination(idPagination, page, nombrePages, libellePrecedent, libelleSuivant) {
  let html = '<li class="page-item ' + (page === 1 ? 'disabled' : '') + '">'
    + '<button type="button" class="page-link" data-page="' + (page - 1)
    + '" aria-label="' + libellePrecedent + '">'
    + '<i class="fa-solid fa-chevron-left"></i></button></li>';

  for (let numero = 1; numero <= nombrePages; numero += 1) {
    html += '<li class="page-item ' + (numero === page ? 'active' : '') + '">'
      + '<button type="button" class="page-link" data-page="' + numero + '">'
      + numero + '</button></li>';
  }

  html += '<li class="page-item ' + (page === nombrePages ? 'disabled' : '') + '">'
    + '<button type="button" class="page-link" data-page="' + (page + 1)
    + '" aria-label="' + libelleSuivant + '">'
    + '<i class="fa-solid fa-chevron-right"></i></button></li>';

  document.getElementById(idPagination).innerHTML = html;
}

/**
 * RÔLE : Met à jour les flèches de tri des en-têtes du tableau.
 * @param {string} colonneActive - Colonne actuellement triée.
 * @param {string} ordre - 'asc' ou 'desc'.
 * CONCEPT UTILISÉ : querySelectorAll() + dataset + className
 */
function mettreAJourFlechesTri(colonneActive, ordre) {
  document.querySelectorAll('[data-tri]').forEach(function (bouton) {
    const icone = bouton.querySelector('i');

    if (bouton.dataset.tri !== colonneActive) {
      icone.className = 'fa-solid fa-sort';
    } else {
      icone.className = 'fa-solid fa-sort-' + (ordre === 'asc' ? 'up' : 'down');
    }
  });
}

/**
 * RÔLE : Demande confirmation (SweetAlert2) puis exécute une action.
 * @param {string} titre - Titre de l'alerte.
 * @param {string} texte - Texte d'avertissement.
 * @param {string} nom - Nom de l'élément concerné.
 * @param {Function} action - Fonction à exécuter si l'utilisateur confirme.
 * CONCEPT UTILISÉ : Promise .then() + callback
 */
function confirmerSuppression(titre, texte, nom, action) {
  Swal.fire({
    title: titre,
    text: texte + ' (' + nom + ')',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: t('oui_supprimer'),
    cancelButtonText: t('annuler'),
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#64748b'
  }).then(function (resultat) {
    if (resultat.isConfirmed) {
      action();
    }
  });
}

/**
 * RÔLE : Télécharge un tableau de données au format CSV.
 * @param {string} nomFichier - Ex : 'categories.csv'.
 * @param {Array<string>} entetes - Titres des colonnes.
 * @param {Array<Array>} lignes - Valeurs de chaque ligne.
 * CONCEPT UTILISÉ : Blob + URL.createObjectURL() + createElement()
 */
function exporterCSV(nomFichier, entetes, lignes) {
  const toutesLesLignes = [entetes].concat(lignes);

  const contenu = toutesLesLignes.map(function (ligne) {
    return ligne.map(function (valeur) {
      // Les guillemets doublés sont la norme CSV pour échapper un guillemet.
      return '"' + String(valeur).replace(/"/g, '""') + '"';
    }).join(';');
  }).join('\r\n');

  // Le BOM \uFEFF aide Excel à reconnaître les accents en UTF-8.
  const blob = new Blob(['\uFEFF' + contenu], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  // Un lien invisible est ajouté, cliqué, puis supprimé.
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nomFichier;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}

/**
 * RÔLE : Formate un prix avec 2 décimales et la devise du projet.
 * @param {number} valeur - Ex : 24.5.
 * @returns {string} Ex : '24,50 MAD'.
 * CONCEPT UTILISÉ : toLocaleString('fr-FR') + options
 */
function formaterPrix(valeur) {
  const nombre = Number(valeur).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return nombre + ' MAD';
} 
/**
 * RÔLE : Convertit une date AAAA-MM-JJ en JJ/MM/AAAA.
 * @param {string} dateIso - Ex : '2028-03-31'.
 * @returns {string} Ex : '31/03/2028'.
 * CONCEPT UTILISÉ : split() + concaténation
 */
function formaterDate(dateIso) {
  const morceaux = String(dateIso).split('-');

  // Une date mal formée est renvoyée telle quelle au lieu de planter.
  if (morceaux.length !== 3) {
    return String(dateIso);
  }

  return morceaux[2] + '/' + morceaux[1] + '/' + morceaux[0];
}
