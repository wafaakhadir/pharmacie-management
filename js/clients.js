/**
 * ============================================================
 * clients.js — Liste, filtres et tri des clients
 * ============================================================
 * RÔLE : afficher les clients, rechercher, filtrer par ville
 * et par initiale, trier, paginer et exporter en CSV.
 *
 * Le formulaire, les détails et la suppression se trouvent dans
 * clients-formulaire.js ; l'historique des ventes dans
 * clients-historique.js (même page, autres rôles).
 *
 * CONCEPTS : filter, map, Set, sort, find, slice, délégation.
 */

// État de la page (partagé avec les autres scripts clients).
let clients = [];
let ventes = [];
let medicaments = [];
let pageCourante = 1;
let elementsParPage = 10;
let colonneTri = 'id';
let ordreTri = 'asc';
let texteRecherche = '';
let villeFiltree = '';
let initialeFiltree = '';

/** RÔLE : Charge clients, ventes (historique) et médicaments (noms des articles). */
async function chargerDonnees() {
  await initialiserSiVide();
  clients = toutRecuperer('clients');
  ventes = toutRecuperer('ventes');
  medicaments = toutRecuperer('medicaments');
}

/**
 * RÔLE : Applique la recherche (nom ou CIN) et les deux filtres.
 * @returns {Array} Clients qui correspondent à tous les critères.
 * CONCEPT UTILISÉ : filter() + includes() + toLowerCase()
 */
function filtrerClients() {
  const recherche = texteRecherche.toLowerCase();

  return clients.filter(function (client) {
    const correspondRecherche = client.nom.toLowerCase().includes(recherche)
      || client.cin.toLowerCase().includes(recherche);
    const correspondVille = villeFiltree === '' || client.ville === villeFiltree;
    const initiale = client.nom.charAt(0).toUpperCase();
    const correspondInitiale = initialeFiltree === '' || initiale === initialeFiltree;

    return correspondRecherche && correspondVille && correspondInitiale;
  });
}

/**
 * RÔLE : Construit le HTML d'une ligne du tableau.
 * @param {Object} client - Un client.
 * @returns {string} La ligne <tr> complète.
 * CONCEPT UTILISÉ : concaténation + echapperHtml() + formaterDate()
 */
function creerLigneClient(client) {
  return '<tr>'
    + '<td class="cellule-id">' + echapperHtml(client.id) + '</td>'
    + '<td class="fw-semibold">' + echapperHtml(client.nom) + '</td>'
    + '<td class="cellule-cin"><span class="valeur-ltr">' + echapperHtml(client.cin) + '</span></td>'
    + '<td class="cellule-telephone"><span class="valeur-ltr">'
    + echapperHtml(client.telephone) + '</span></td>'
    + '<td class="cellule-email"><span class="valeur-ltr">' + echapperHtml(client.email) + '</span></td>'
    + '<td class="cellule-date"><span class="valeur-ltr">'
    + formaterDate(client.dateInscription) + '</span></td>'
    + '<td><div class="d-flex justify-content-end gap-1">'
    + creerBoutonAction('voir', client.id, 'btn-outline-secondary', 'fa-eye', t('voir'))
    + creerBoutonAction('modifier', client.id, 'btn-outline-primary', 'fa-edit', t('modifier'))
    + creerBoutonAction('supprimer', client.id, 'btn-outline-danger', 'fa-trash', t('supprimer'))
    + '</div></td></tr>';
}

/** RÔLE : Affiche le tableau, le compteur et la pagination. */
function afficherTableau() {
  const filtres = trierListe(filtrerClients(), colonneTri, ordreTri);
  const nombrePages = Math.max(1, Math.ceil(filtres.length / elementsParPage));
  if (pageCourante > nombrePages) pageCourante = nombrePages;

  const debut = (pageCourante - 1) * elementsParPage;
  const affiches = filtres.slice(debut, debut + elementsParPage);
  const corps = document.getElementById('corps-tableau');

  corps.innerHTML = affiches.map(creerLigneClient).join('')
    || '<tr><td colspan="7" class="text-center texte-secondaire py-4">'
      + t('aucun_client') + '</td></tr>';

  afficherCompteur('compteur-clients', t('total'), filtres.length);
  afficherPagination('pagination', pageCourante, nombrePages,
    t('page_precedente'), t('page_suivante'));
  mettreAJourFlechesTri(colonneTri, ordreTri);
}

/**
 * RÔLE : Remplit un select de filtre avec une liste de valeurs.
 * @param {string} idSelect - Id du select.
 * @param {Array} valeurs - Valeurs triées à proposer.
 * @param {string} texteTous - Libellé de l'option « tous ».
 * CONCEPT UTILISÉ : map() + innerHTML
 */
function remplirSelectFiltre(idSelect, valeurs, texteTous) {
  document.getElementById(idSelect).innerHTML = '<option value="">' + texteTous + '</option>'
    + valeurs.map(function (valeur) {
      return '<option value="' + echapperHtml(valeur) + '">' + echapperHtml(valeur) + '</option>';
    }).join('');
}

/**
 * RÔLE : Remplit le filtre des villes avec les villes uniques des clients.
 * CONCEPT UTILISÉ : Set() pour supprimer les doublons + spread [...] + sort()
 */
function remplirFiltreVilles() {
  const villes = [...new Set(clients.map(function (client) {
    return client.ville;
  }))].sort(function (a, b) { return a.localeCompare(b, 'fr'); });

  if (!villes.includes(villeFiltree)) villeFiltree = '';

  remplirSelectFiltre('filtre-ville', villes, t('toutes_villes'));
  document.getElementById('filtre-ville').value = villeFiltree;

  // La même liste alimente la datalist du formulaire (aide à la saisie).
  document.getElementById('liste-villes').innerHTML = villes.map(function (ville) {
    return '<option value="' + echapperHtml(ville) + '"></option>';
  }).join('');
}

/**
 * RÔLE : Remplit le filtre des initiales (A, F, H, K...) présentes dans les noms.
 * CONCEPT UTILISÉ : charAt(0) + toUpperCase() + Set()
 */
function remplirFiltreInitiales() {
  const initiales = [...new Set(clients.map(function (client) {
    return client.nom.charAt(0).toUpperCase();
  }))].sort();

  if (!initiales.includes(initialeFiltree)) initialeFiltree = '';

  remplirSelectFiltre('filtre-initiale', initiales, t('toutes_initiales'));
  document.getElementById('filtre-initiale').value = initialeFiltree;
}

/**
 * RÔLE : Compte les ventes enregistrées pour un client.
 * @param {string} id - Identifiant du client.
 * @returns {number} Nombre de ventes liées.
 * CONCEPT UTILISÉ : filter() + length (relation par clé étrangère)
 */
function compterVentesClient(id) {
  return ventes.filter(function (vente) {
    return vente.clientId === id;
  }).length;
}

/**
 * RÔLE : Exporte la liste filtrée et triée en CSV.
 * CONCEPT UTILISÉ : map() + exporterCSV()
 */
function exporterClients() {
  const liste = trierListe(filtrerClients(), colonneTri, ordreTri);
  const entetes = ['ID', t('col_nom'), t('col_cin'), t('col_telephone'), t('col_email'),
    t('col_ville'), t('col_adresse'), t('col_inscription')];

  const lignes = liste.map(function (client) {
    return [
      client.id,
      client.nom,
      client.cin,
      client.telephone,
      client.email,
      client.ville,
      client.adresse,
      client.dateInscription
    ];
  });

  exporterCSV('clients.csv', entetes, lignes);
  afficherToast('success', t('csv_exporte'));
}

/** RÔLE : Branche les événements de la liste (recherche, filtres, tri...). */
function brancherEvenementsListe() {
  document.getElementById('recherche').addEventListener('input', function (evenement) {
    texteRecherche = evenement.target.value.trim();
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-ville').addEventListener('change', function (evenement) {
    villeFiltree = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('filtre-initiale').addEventListener('change', function (evenement) {
    initialeFiltree = evenement.target.value;
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('elements-par-page').addEventListener('change', function (evenement) {
    elementsParPage = parseInt(evenement.target.value, 10);
    pageCourante = 1;
    afficherTableau();
  });

  document.getElementById('bouton-export').addEventListener('click', exporterClients);

  // Délégation : un seul écouteur pour les boutons des lignes.
  document.getElementById('corps-tableau').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-action]');
    if (bouton === null) return;

    if (bouton.dataset.action === 'voir') ouvrirDetails(bouton.dataset.id);
    if (bouton.dataset.action === 'modifier') ouvrirFormulaire(bouton.dataset.id);
    if (bouton.dataset.action === 'supprimer') demanderSuppression(bouton.dataset.id);
  });

  document.getElementById('pagination').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-page]');
    if (bouton === null || bouton.closest('.disabled') !== null) return;

    pageCourante = parseInt(bouton.dataset.page, 10);
    afficherTableau();
  });

  // Tri : le clic sur un en-tête change la colonne ou inverse l'ordre.
  // On cible le thead du tableau des clients (la modale a aussi un thead).
  document.querySelector('#tableau-clients thead').addEventListener('click', function (evenement) {
    const bouton = evenement.target.closest('[data-tri]');
    if (bouton === null) return;

    if (colonneTri === bouton.dataset.tri) {
      ordreTri = ordreTri === 'asc' ? 'desc' : 'asc';
    } else {
      colonneTri = bouton.dataset.tri;
      ordreTri = 'asc';
    }

    pageCourante = 1;
    afficherTableau();
  });

  document.addEventListener('langue-changee', function () {
    remplirFiltreVilles();
    remplirFiltreInitiales();
    afficherTableau();
  });
}

/** RÔLE : Charge les données puis affiche la page. */
async function initialiserPageClients() {
  await chargerDonnees();
  remplirFiltreVilles();
  remplirFiltreInitiales();
  afficherTableau();
  brancherEvenementsListe();
  brancherEvenementsFormulaire();
}

document.addEventListener('DOMContentLoaded', initialiserPageClients);
