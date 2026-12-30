/**
 * ============================================================
 * ventes-details.js — Détails et suppression d'une vente
 * ============================================================
 * RÔLE : afficher la modale de détails (client, articles, total) et
 * supprimer une vente en remettant le stock des médicaments vendus.
 *
 * Ce fichier s'appuie sur ventes.js (ventes, trouverMedicament...) et
 * sur ventes-panier.js (appliquerStock). La facture PDF est dans
 * ventes-pdf.js et le formulaire dans ventes-formulaire.js.
 */

let idDetails = null;

/**
 * RÔLE : Construit la ligne HTML d'un article dans la modale de détails.
 * @param {Object} article - Un article de la vente.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : find() (article → médicament) + formaterPrix()
 */
function creerLigneArticleVente(article) {
  const medicament = trouverMedicament(article.medicamentId);

  return '<tr>'
    + '<td class="fw-semibold">' + echapperHtml(medicament ? medicament.nom : article.medicamentId) + '</td>'
    + '<td>' + article.quantite + '</td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">'
    + formaterPrix(article.prixUnitaire) + '</span></td>'
    + '<td class="cellule-prix"><span class="valeur-ltr">'
    + formaterPrix(article.sousTotal) + '</span></td>'
    + '</tr>';
}

/**
 * RÔLE : Affiche toutes les informations d'une vente.
 * @param {string} id - Identifiant de la vente (ex : 'VEN-001').
 * CONCEPT UTILISÉ : find() + textContent + innerHTML
 */
function ouvrirDetailsVente(id) {
  const vente = ventes.find(function (element) { return element.id === id; });
  if (vente === undefined) return;

  idDetails = id;
  document.getElementById('details-id-vente').textContent = vente.id;
  document.getElementById('details-date-vente').innerHTML =
    '<span class="valeur-ltr">' + formaterDate(vente.date) + '</span>';
  document.getElementById('details-client-vente').textContent = nomClientVente(vente);
  document.getElementById('details-paiement-vente').textContent = libellePaiement(vente.modePaiement);
  document.getElementById('corps-details-articles').innerHTML =
    vente.articles.map(creerLigneArticleVente).join('');
  document.getElementById('details-total-vente').innerHTML = t('total_vente') + ' : <strong>'
    + formaterPrix(vente.total) + '</strong>';

  ouvrirModal('modal-details-vente');
}

/**
 * RÔLE : Demande confirmation, supprime la vente et remet le stock.
 * @param {string} id - Identifiant de la vente.
 * CONCEPT UTILISÉ : SweetAlert2 + appliquerStock(+1) + filter()
 */
function demanderSuppressionVente(id) {
  const vente = ventes.find(function (element) { return element.id === id; });
  if (vente === undefined) return;

  confirmerSuppression(t('confirmer_suppression_vente'), t('confirmer_suppression_vente_texte'),
    vente.id + ' — ' + nomClientVente(vente), function () {
      // Logique métier : les médicaments vendus retournent en stock.
      appliquerStock(vente.articles, 1);
      ventes = ventes.filter(function (element) { return element.id !== id; });
      sauvegarder('medicaments', medicaments);
      sauvegarder('ventes', ventes);
      afficherTableau();
      afficherToast('success', t('vente_supprimee'));
    });
}

// Si la langue change alors que les détails sont ouverts, on régénère le contenu.
document.addEventListener('langue-changee', function () {
  const modale = document.getElementById('modal-details-vente');
  if (idDetails !== null && modale.classList.contains('show')) {
    ouvrirDetailsVente(idDetails);
  }
});
