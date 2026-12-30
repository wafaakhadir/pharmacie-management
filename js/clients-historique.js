/**
 * ============================================================
 * clients-historique.js — Historique des ventes d'un client
 * ============================================================
 * RÔLE : afficher, dans la modale de détails d'un client, la liste
 * de ses ventes et le total de ses achats.
 *
 * CONCEPTS : filter() pour retrouver les ventes du client (relation
 * client → ventes), find() pour les noms de médicaments, reduce()
 * pour le total des achats, sort() pour l'ordre chronologique.
 *
 * Ce fichier doit être chargé APRÈS clients.js (variables clients,
 * ventes, medicaments) et AVANT clients-formulaire.js (qui appelle
 * afficherHistoriqueVentes()).
 */

/**
 * RÔLE : Retrouve le nom d'un médicament à partir de son id.
 * @param {string} idMedicament - Ex : 'MED-001'.
 * @returns {string} Le nom du médicament, ou l'id s'il est introuvable.
 * CONCEPT UTILISÉ : find() (relation article → médicament)
 */
function trouverNomMedicament(idMedicament) {
  const medicament = medicaments.find(function (element) {
    return element.id === idMedicament;
  });

  return medicament ? medicament.nom : idMedicament;
}

/**
 * RÔLE : Renvoie les ventes d'un client, de la plus récente à la plus ancienne.
 * @param {string} idClient - Ex : 'CLI-001'.
 * @returns {Array} Les ventes dont clientId correspond au client.
 * CONCEPT UTILISÉ : filter() + sort() sur la copie filtrée
 */
function ventesDuClient(idClient) {
  return ventes.filter(function (vente) {
    return vente.clientId === idClient;
  }).sort(function (a, b) {
    // localeCompare inverse l'ordre : la date la plus récente passe devant.
    return b.date.localeCompare(a.date);
  });
}

/**
 * RÔLE : Décrit les articles d'une vente : « Doliprane 1000 mg ×2, ... ».
 * @param {Object} vente - Une vente de la liste ventes.
 * @returns {string} Le texte des articles de la vente.
 * CONCEPT UTILISÉ : map() + join() + données liées
 */
function decrireArticles(vente) {
  return vente.articles.map(function (article) {
    return trouverNomMedicament(article.medicamentId) + ' ×' + article.quantite;
  }).join(', ');
}

/**
 * RÔLE : Construit la ligne HTML d'une vente dans l'historique.
 * @param {Object} vente - Une vente du client.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : concaténation + echapperHtml() + formaterDate() + formaterPrix()
 */
function creerLigneHistorique(vente) {
  return '<tr>'
    + '<td class="cellule-id">' + echapperHtml(vente.id) + '</td>'
    + '<td class="cellule-date"><span class="valeur-ltr">'
    + formaterDate(vente.date) + '</span></td>'
    + '<td>' + echapperHtml(decrireArticles(vente)) + '</td>'
    + '<td>' + echapperHtml(vente.modePaiement) + '</td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">'
    + formaterPrix(vente.total) + '</span></td>'
    + '</tr>';
}

/**
 * RÔLE : Affiche l'historique des ventes d'un client dans la modale de détails.
 * @param {string} idClient - Identifiant du client.
 * CONCEPT UTILISÉ : filter() + reduce() + classList.toggle()
 */
function afficherHistoriqueVentes(idClient) {
  const liste = ventesDuClient(idClient);
  const tableau = document.getElementById('tableau-historique-ventes');
  const corps = document.getElementById('corps-historique-ventes');

  // Sans vente : le tableau est masqué et le message « Aucune vente » s'affiche.
  if (liste.length === 0) {
    tableau.classList.add('d-none');
    corps.innerHTML = '';
  } else {
    tableau.classList.remove('d-none');
    corps.innerHTML = liste.map(creerLigneHistorique).join('');
  }
  document.getElementById('aucune-vente-client').classList.toggle('d-none', liste.length > 0);

  // Le badge affiche simplement le nombre de ventes.
  document.getElementById('compteur-ventes-client').textContent = liste.length;

  // reduce() additionne les totaux des ventes du client.
  const total = liste.reduce(function (somme, vente) {
    return somme + vente.total;
  }, 0);

  document.getElementById('total-ventes-client').innerHTML = liste.length === 0
    ? ''
    : t('total_achats') + ' : <strong>' + formaterPrix(total) + '</strong>';
}

// Quand la langue change, on régénère le total traduit si les détails sont ouverts.
document.addEventListener('langue-changee', function () {
  if (idDetails !== null) {
    afficherHistoriqueVentes(idDetails);
  }
});
