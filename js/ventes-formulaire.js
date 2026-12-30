/**
 * ============================================================
 * ventes-formulaire.js — Modale de saisie d'une vente
 * ============================================================
 * RÔLE : ouvrir la modale (création ou modification), remplir les
 * listes déroulantes (clients, médicaments, modes de paiement),
 * enregistrer la vente et mettre à jour le stock des médicaments.
 *
 * Le panier (ajout, retrait, total) est géré dans ventes-panier.js.
 * CONCEPTS : relations client/médicament, gestion du stock, Object.assign.
 */

/**
 * RÔLE : Remplit les selects de la modale (client, mode de paiement, médicament).
 * Les options médicament affichent le stock disponible et le prix.
 * CONCEPT UTILISÉ : map() + innerHTML (selects dynamiques)
 */
function remplirSelectsVente() {
  const selectClient = document.getElementById('client-vente');
  const clientChoisi = selectClient.value;
  selectClient.innerHTML = '<option value="">' + t('choisir_client') + '</option>'
    + clients.map(function (client) {
      return '<option value="' + echapperHtml(client.id) + '">' + echapperHtml(client.nom) + '</option>';
    }).join('');
  selectClient.value = clientChoisi;

  const selectPaiement = document.getElementById('paiement-vente');
  const paiementChoisi = selectPaiement.value;
  selectPaiement.innerHTML = '<option value="">' + t('choisir_paiement') + '</option>'
    + MODES_PAIEMENT.map(function (mode) {
      return '<option value="' + echapperHtml(mode.valeur) + '">' + t(mode.cle) + '</option>';
    }).join('');
  selectPaiement.value = paiementChoisi;

  const selectMedicament = document.getElementById('medicament-panier');
  const medicamentChoisi = selectMedicament.value;
  selectMedicament.innerHTML = '<option value="">' + t('choisir_medicament') + '</option>'
    + medicaments.map(function (medicament) {
      const stock = stockDisponible(medicament.id);
      const texte = medicament.nom + ' — ' + t('stock_disponible').replace('{nombre}', stock)
        + ' — ' + formaterPrix(medicament.prix);
      return '<option value="' + echapperHtml(medicament.id) + '">' + echapperHtml(texte) + '</option>';
    }).join('');
  selectMedicament.value = medicamentChoisi;
}

/** RÔLE : Efface les messages d'erreur du client et du mode de paiement. */
function viderErreursVente() {
  afficherErreurValidation(document.getElementById('client-vente'),
    document.getElementById('erreur-client-vente'), '');
  afficherErreurValidation(document.getElementById('paiement-vente'),
    document.getElementById('erreur-paiement-vente'), '');
}

/**
 * RÔLE : Ouvre la modale de vente en création (id = null) ou en modification.
 * @param {string|null} id - Id de la vente à modifier, ou null pour créer.
 * CONCEPT UTILISÉ : find() + copie des articles + Object.assign
 */
function ouvrirFormulaireVente(id) {
  const vente = id === null
    ? null
    : ventes.find(function (element) { return element.id === id; });
  if (vente === undefined) return;

  document.getElementById('formulaire-vente').reset();
  viderErreursVente();

  if (vente === null) {
    viderPanier();
  } else {
    // On travaille sur des copies : le brouillon du panier ne modifie pas
    // la vente tant que l'utilisateur n'a pas cliqué sur « Enregistrer ».
    idVenteEnEdition = vente.id;
    articlesOrigine = vente.articles.map(function (article) {
      return Object.assign({}, article);
    });
    panier = vente.articles.map(function (article) {
      return Object.assign({}, article);
    });
    afficherErreurPanier('');
  }

  // Les selects sont remplis après le choix du mode (création / modification)
  // pour que le stock affiché tienne compte des articles d'origine.
  remplirSelectsVente();
  document.getElementById('client-vente').value = vente ? vente.clientId : '';
  document.getElementById('paiement-vente').value = vente ? vente.modePaiement : '';
  document.getElementById('quantite-panier').value = '1';

  document.getElementById('titre-modal-vente').textContent =
    t(vente ? 'titre_modifier_vente' : 'titre_ajouter_vente');

  afficherPanier();
  ouvrirModal('modal-vente');
}

/**
 * RÔLE : Enregistre la vente (création ou modification) et met à jour le stock.
 * @param {Event} evenement - Événement submit du formulaire.
 * CONCEPT UTILISÉ : preventDefault + logique métier de stock + push()
 */
function soumettreVente(evenement) {
  evenement.preventDefault();

  // Les validations sont appelées séparément pour tout afficher en même temps.
  const clientValide = verifierSelectObligatoire('client-vente', 'erreur-client-vente',
    t('erreur_client_obligatoire'));
  const paiementValide = verifierSelectObligatoire('paiement-vente', 'erreur-paiement-vente',
    t('erreur_paiement_obligatoire'));
  const panierValide = verifierPanier();
  if (!clientValide || !paiementValide || !panierValide) return;

  const clientId = document.getElementById('client-vente').value;
  const modePaiement = document.getElementById('paiement-vente').value;
  // map() : chaque ligne du panier devient un article de vente avec son sous-total.
  const articles = construireArticlesVente();
  // reduce() : le total général est la somme des sous-totaux.
  const total = calculerTotalArticles(articles);

  if (idVenteEnEdition === null) {
    // 1) On crée la vente avec ses articles, son total et la date du jour.
    const vente = {
      id: genererId('VEN', ventes),
      date: dateAuFormatIso(0),
      clientId: clientId,
      articles: articles,
      total: total,
      modePaiement: modePaiement
    };
    ventes.push(vente);
    // 2) Logique métier : on décrémente le stock des médicaments vendus.
    appliquerStock(vente.articles, -1);
    afficherToast('success', t('vente_ajoutee'));
  } else {
    const vente = ventes.find(function (element) { return element.id === idVenteEnEdition; });
    if (vente !== undefined) {
      // On remet d'abord l'ancien stock, puis on décrémente le nouveau :
      // le stock n'est ainsi jamais décrémenté deux fois.
      appliquerStock(vente.articles, 1);
      appliquerStock(articles, -1);
      vente.clientId = clientId;
      vente.modePaiement = modePaiement;
      vente.articles = articles;
      vente.total = total;
      // La date d'origine de la vente est conservée.
      afficherToast('success', t('vente_modifiee'));
    }
  }

  sauvegarder('ventes', ventes);
  sauvegarder('medicaments', medicaments);
  afficherTableau();
  fermerModal('modal-vente');
}

/** RÔLE : Branche les événements de la modale de vente et des détails. */
function brancherEvenementsVente() {
  document.getElementById('bouton-ajouter').addEventListener('click', function () {
    ouvrirFormulaireVente(null);
  });

  document.getElementById('formulaire-vente').addEventListener('submit', soumettreVente);
  document.getElementById('bouton-ajouter-panier').addEventListener('click', ajouterAuPanier);

  // Délégation : bouton « retirer » de chaque ligne du panier.
  document.getElementById('corps-panier').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-retirer]');
    if (bouton === null) return;
    retirerDuPanier(bouton.dataset.retirer);
  });

  // Depuis la modale de détails : Modifier ouvre le formulaire pré-rempli.
  document.getElementById('bouton-modifier-details-vente').addEventListener('click', function () {
    fermerModal('modal-details-vente');
    ouvrirFormulaireVente(idDetails);
  });

  document.getElementById('bouton-pdf-vente').addEventListener('click', exporterFacturePDF);

  // Quand la langue change, on régénère les listes et le panier.
  document.addEventListener('langue-changee', function () {
    remplirSelectsVente();
    afficherPanier();
  });
}
