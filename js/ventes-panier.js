/**
 * ============================================================
 * ventes-panier.js — Panier temporaire de la vente
 * ============================================================
 * RÔLE : gérer le panier pendant la saisie d'une vente : ajout d'un
 * médicament, retrait, affichage, calcul du total et contrôle du stock.
 * Le panier est un tableau d'articles gardé en mémoire tant que la
 * modale est ouverte (état temporaire).
 *
 * CONCEPTS : map() pour les sous-totaux, reduce() pour le total,
 * gestion d'état, logique métier de stock, délégation d'événements.
 */

let panier = [];
let idVenteEnEdition = null;
let articlesOrigine = [];

/** RÔLE : Arrondit un montant à 2 décimales (évite les erreurs de virgule flottante). */
function arrondir2(valeur) {
  return Math.round(valeur * 100) / 100;
}

/** RÔLE : Remet le panier à vide (utilisé à l'ouverture en création). */
function viderPanier() {
  panier = [];
  articlesOrigine = [];
  idVenteEnEdition = null;
  afficherErreurPanier('');
}

/**
 * RÔLE : Affiche ou efface le message d'erreur de la zone panier.
 * @param {string} message - Texte à afficher, ou '' pour effacer.
 */
function afficherErreurPanier(message) {
  const zone = document.getElementById('erreur-panier');
  zone.textContent = message;
  zone.classList.toggle('visible', message !== '');
}

/**
 * RÔLE : Stock réellement disponible pour un médicament.
 * En modification, les quantités de la vente d'origine seront remises
 * en stock à l'enregistrement : elles sont donc disponibles elles aussi.
 * @param {string} idMedicament - Ex : 'MED-001'.
 * @returns {number} Unités disponibles.
 * CONCEPT UTILISÉ : find() + conditions
 */
function stockDisponible(idMedicament) {
  const medicament = trouverMedicament(idMedicament);
  if (medicament === undefined) return 0;

  let stock = medicament.stock;
  if (idVenteEnEdition !== null) {
    const ancien = articlesOrigine.find(function (article) {
      return article.medicamentId === idMedicament;
    });
    if (ancien !== undefined) stock += ancien.quantite;
  }
  return stock;
}

/**
 * RÔLE : Ajoute le médicament choisi au panier après validation.
 * CONCEPT UTILISÉ : validations successives + some() + push()
 */
function ajouterAuPanier() {
  const idMedicament = document.getElementById('medicament-panier').value;
  const saisie = document.getElementById('quantite-panier').value.trim();
  const quantite = Number(saisie);

  if (idMedicament === '') {
    afficherErreurPanier(t('erreur_medicament_obligatoire'));
    return;
  }
  if (saisie === '' || !Number.isInteger(quantite) || quantite < 1) {
    afficherErreurPanier(t('erreur_quantite_invalide'));
    return;
  }

  const dejaPresent = panier.some(function (article) {
    return article.medicamentId === idMedicament;
  });
  if (dejaPresent) {
    afficherErreurPanier(t('erreur_medicament_deja_panier'));
    return;
  }

  const stock = stockDisponible(idMedicament);
  if (quantite > stock) {
    afficherErreurPanier(t('erreur_stock_insuffisant').replace('{nombre}', stock));
    return;
  }

  const medicament = trouverMedicament(idMedicament);
  // Le prix unitaire est copié au moment de l'ajout (prix de la vente).
  panier.push({
    medicamentId: idMedicament,
    quantite: quantite,
    prixUnitaire: medicament.prix,
    sousTotal: arrondir2(medicament.prix * quantite)
  });

  afficherErreurPanier('');
  document.getElementById('medicament-panier').value = '';
  document.getElementById('quantite-panier').value = '1';
  afficherPanier();
}

/**
 * RÔLE : Retire un article du panier.
 * @param {string} idMedicament - Médicament à retirer.
 * CONCEPT UTILISÉ : filter() (crée un nouveau tableau sans l'article)
 */
function retirerDuPanier(idMedicament) {
  panier = panier.filter(function (article) {
    return article.medicamentId !== idMedicament;
  });
  afficherErreurPanier('');
  afficherPanier();
}

/**
 * RÔLE : Calcule la somme des sous-totaux d'une liste d'articles.
 * @param {Array} articles - Articles possédant un champ sousTotal.
 * @returns {number} Total arrondi à 2 décimales.
 * CONCEPT UTILISÉ : reduce()
 */
function calculerTotalArticles(articles) {
  const total = articles.reduce(function (somme, article) {
    return somme + article.sousTotal;
  }, 0);
  return arrondir2(total);
}

/** RÔLE : Calcule le total du panier affiché (reduce sur les sous-totaux). */
function calculerTotalPanier() {
  return calculerTotalArticles(panier);
}

/**
 * RÔLE : Transforme le panier en articles de vente avec leur sous-total.
 * @returns {Array} Nouveaux objets { medicamentId, quantite, prixUnitaire, sousTotal }.
 * CONCEPT UTILISÉ : map() pour calculer chaque sous-total (prix × quantité)
 */
function construireArticlesVente() {
  return panier.map(function (article) {
    return {
      medicamentId: article.medicamentId,
      quantite: article.quantite,
      prixUnitaire: article.prixUnitaire,
      sousTotal: arrondir2(article.prixUnitaire * article.quantite)
    };
  });
}

/**
 * RÔLE : Construit la ligne HTML d'un article du panier.
 * @param {Object} article - { medicamentId, quantite, prixUnitaire, sousTotal }.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : concaténation + echapperHtml() + formaterPrix()
 */
function creerLignePanier(article) {
  const medicament = trouverMedicament(article.medicamentId);
  const nom = medicament ? medicament.nom : article.medicamentId;

  return '<tr>'
    + '<td class="fw-semibold">' + echapperHtml(nom) + '</td>'
    + '<td>' + article.quantite + '</td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">'
    + formaterPrix(article.prixUnitaire) + '</span></td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">'
    + formaterPrix(article.sousTotal) + '</span></td>'
    + '<td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger"'
    + ' data-retirer="' + echapperHtml(article.medicamentId) + '"'
    + ' title="' + t('supprimer') + '" aria-label="' + t('supprimer') + '">'
    + '<i class="fa-solid fa-xmark"></i></button></td>'
    + '</tr>';
}

/**
 * RÔLE : Affiche le tableau du panier et son total.
 * CONCEPT UTILISÉ : map() + join() + innerHTML
 */
function afficherPanier() {
  const corps = document.getElementById('corps-panier');
  corps.innerHTML = panier.map(creerLignePanier).join('')
    || '<tr><td colspan="5" class="text-center texte-secondaire py-3">'
      + t('panier_vide') + '</td></tr>';

  document.getElementById('total-panier').innerHTML =
    t('total_vente') + ' : <strong>' + formaterPrix(calculerTotalPanier()) + '</strong>';
}

/**
 * RÔLE : Vérifie le panier avant l'enregistrement (non vide, stock suffisant).
 * @returns {boolean} true si la vente peut être enregistrée.
 * CONCEPT UTILISÉ : boucle for + conditions + remplacement {nom} / {nombre}
 */
function verifierPanier() {
  if (panier.length === 0) {
    afficherErreurPanier(t('erreur_panier_vide'));
    return false;
  }

  for (let i = 0; i < panier.length; i += 1) {
    const article = panier[i];
    const stock = stockDisponible(article.medicamentId);

    if (article.quantite > stock) {
      const medicament = trouverMedicament(article.medicamentId);
      const nom = medicament ? medicament.nom : article.medicamentId;
      afficherErreurPanier(t('erreur_stock_vente')
        .replace('{nom}', nom).replace('{nombre}', stock));
      return false;
    }
  }

  afficherErreurPanier('');
  return true;
}

/**
 * RÔLE : Modifie le stock des médicaments d'une vente.
 * @param {Array} articles - Articles vendus.
 * @param {number} sens - -1 pour décrémenter (vente), +1 pour remettre en stock.
 * CONCEPT UTILISÉ : forEach() + logique métier (gestion de stock)
 */
function appliquerStock(articles, sens) {
  articles.forEach(function (article) {
    const medicament = trouverMedicament(article.medicamentId);
    if (medicament !== undefined) {
      medicament.stock += sens * article.quantite;
    }
  });
}
