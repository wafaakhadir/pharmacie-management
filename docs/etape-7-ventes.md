# Étape 7 — CRUD complet des Ventes

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : terminée et testée
> **Date** : 16/12/2026
> **Fichiers créés/modifiés** : `ventes.html`, `js/ventes.js`, `js/ventes-panier.js`, `js/ventes-formulaire.js`, `js/ventes-details.js`, `js/ventes-pdf.js`, `js/translations-ventes.js`, `js/translations-commun.js`, `js/translations-clients.js`, `css/style.css`, `docs/structure.md`
> **Documentation** : ce fichier

---

## 1. Objectifs de l'étape

1. Construire la page **Ventes** avec le layout commun.
2. **Créer** une vente multi-lignes : client, panier, mode de paiement, total automatique.
3. **Valider** : au moins un article, stock suffisant pour chaque médicament.
4. **Logique métier** : décrémenter le stock à la création, le remettre à la suppression,
   ne pas le décrémenter deux fois lors d'une modification.
5. **Lire** le tableau : ID, Date, Client, Nb articles, Total, Paiement, Actions.
6. **Rechercher** par nom de client ou par ID de vente.
7. **Filtrer** par période (date début / date fin) et par mode de paiement.
8. **Trier** par date et par total (et ID).
9. **Paginer** 10 / 25 / 50.
10. **Consulter** les détails : client, articles, total, **facture PDF** (jsPDF).
11. **Modifier** une vente avec un formulaire pré-rempli (sans double décrément).
12. **Supprimer** avec confirmation SweetAlert2 **et remise en stock**.
13. **Exporter** la liste filtrée en CSV.
14. Rester fonctionnel en **français**, **arabe (RTL)** et **anglais**.

---

## 2. Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `ventes.html` | Page : filtres, tableau 7 colonnes, 2 modales (vente + détails) | 437 lignes |
| `js/ventes.js` | Liste, recherche, filtres période/paiement, tri, pagination, CSV | 249 lignes de code |
| `js/ventes-panier.js` | Panier temporaire : ajout, retrait, total, stock | 211 lignes de code |
| `js/ventes-formulaire.js` | Modale de vente : ouverture, selects, enregistrement + stock | 165 lignes de code |
| `js/ventes-details.js` | Détails d'une vente + suppression avec remise en stock | 75 lignes de code |
| `js/ventes-pdf.js` | Facture PDF d'une vente (jsPDF) | 73 lignes de code |
| `js/translations-ventes.js` | 47 clés FR / AR / EN ajoutées par `Object.assign` | 161 lignes |
| `js/translations-commun.js` | +5 clés déplacées depuis `translations-clients.js` | 109 lignes |
| `css/style.css` | Section 16 : tableau ventes, panier, zone d'ajout | section 16 |

> **Pourquoi cinq fichiers JavaScript ?**
> La règle du projet limite chaque fichier à 250 lignes de code et à un rôle.
> La page Ventes est la plus riche du projet : liste, panier temporaire,
> formulaire, détails/suppression et facture PDF ont chacun leur fichier.

### 2.1 Refactoring des traductions

Les colonnes de l'historique des ventes (`col_vente`, `col_date`, `col_articles`,
`col_paiement`, `col_total`) servent désormais aussi à la page Ventes : elles ont
été déplacées de `translations-clients.js` vers `translations-commun.js`.

| Fichier | Clés / langue | Contenu |
|---------|---------------|---------|
| `translations-commun.js` | 30 | Champs et colonnes partagés entre entités |
| `translations-fournisseurs.js` | 21 | Spécifique fournisseurs |
| `translations-clients.js` | 22 | Spécifique clients |
| `translations-ventes.js` | 47 | Spécifique ventes (panier, paiements, facture) |

La page Clients charge toujours `translations-commun.js` avant `translations-clients.js` :
elle n'a pas eu besoin d'être modifiée.

---

## 3. Fonctionnement général

```text
1. L'utilisateur ouvre ventes.html (session obligatoire).
2. Ordre des scripts :
   storage → translations → translations-commun → translations-ventes → validation
   → utils → i18n → auth → ventes → ventes-panier → ventes-details
   → ventes-pdf → ventes-formulaire
3. initialiserPageVentes() (fin de ventes.js) :
   - chargerDonnees() : ventes + clients + médicaments ;
   - remplirFiltrePaiements() : filtre des modes de paiement (traduits) ;
   - afficherTableau() : lignes, compteur, pagination ;
   - brancherEvenementsListe() et brancherEvenementsVente().
4. « Nouvelle vente » : ouvreFormulaireVente(null) remplit les selects,
   vide le panier, affiche le panier et la modale.
5. Ajout d'un article : ajouterAuPanier() valide puis pousse dans le tableau
   panier ; afficherPanier() régénère les lignes et le total (reduce).
6. « Enregistrer » : soumettreVente() valide, crée/modifie la vente,
   décrémente le stock, sauvegarde ventes + medicaments, rafraîchit le tableau.
7. « Voir » : ouvrirDetailsVente() remplit la modale de détails ; la facture
   PDF est générée par exporterFacturePDF() (ventes-pdf.js).
8. « Supprimer » : confirmation, remise en stock, sauvegarde ventes + medicaments.
```

### 3.1 Modèle de données

```json
{
  "id": "VEN-001",
  "date": "2026-07-08",
  "clientId": "CLI-001",
  "articles": [
    { "medicamentId": "MED-001", "quantite": 2, "prixUnitaire": 24.5, "sousTotal": 49 },
    { "medicamentId": "MED-014", "quantite": 1, "prixUnitaire": 19.5, "sousTotal": 19.5 }
  ],
  "total": 68.5,
  "modePaiement": "Espèces"
}
```

| Champ | Type | Rôle |
|-------|------|------|
| `id` | texte | Identifiant `VEN-001`, généré par `genererId('VEN', ventes)` |
| `date` | texte | Date ISO `AAAA-MM-JJ` : date du jour à la création, conservée en modification |
| `clientId` | texte | **Clé étrangère** vers `clients` |
| `articles` | tableau | Lignes de la vente : `medicamentId`, `quantite`, `prixUnitaire`, `sousTotal` |
| `total` | nombre | Somme des sous-totaux (`reduce`) |
| `modePaiement` | texte | `Espèces`, `Carte` ou `Chèque` (valeur enregistrée, libellé traduit à l'affichage) |

### 3.2 Relations entre entités

```text
vente.clientId ──────► clients.id        (nom du client)
vente.articles[].medicamentId ─► medicaments.id  (nom, prix, stock)
```

- `trouverClient(id)` et `trouverMedicament(id)` (ventes.js) font le lien avec `find()` ;
- `nomClientVente(vente)` et `decrireArticles(vente)` s'en servent pour l'affichage ;
- la facture PDF retrouve elle aussi le nom du client et des médicaments.

### 3.3 Logique métier du stock

Trois règles :

1. **Création** : le stock de chaque médicament vendu diminue de la quantité vendue.
2. **Modification** : on remet d'abord en stock les quantités de l'ancienne vente,
   puis on décrémente celles de la nouvelle. Le stock n'est donc jamais décrémenté
   deux fois.
3. **Suppression** : les quantités vendues sont remises en stock.

Tout passe par une seule fonction (ventes-panier.js) :

```js
function appliquerStock(articles, sens) {
  articles.forEach(function (article) {
    const medicament = trouverMedicament(article.medicamentId);
    if (medicament !== undefined) {
      medicament.stock += sens * article.quantite;
    }
  });
}
```

- `sens = -1` : vente (décrémentation) ;
- `sens = +1` : remise en stock (suppression ou annulation de l'ancienne vente).

Pendant la saisie, le stock disponible tient compte d'une éventuelle modification :

```js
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
```

Exemple concret (testé) : Doliprane passe de 120 à 118 après une vente de 2.
En modification de cette même vente, l'option du select affiche « Stock : 120 »
(118 + 2 restitués) ; après enregistrement, le stock revient à 118 (pas 116).

En modification, le panier de travail est une **copie** des articles d'origine
(`Object.assign({}, article)`) : si l'utilisateur ferme la modale sans enregistrer,
la vente et le stock n'ont pas été modifiés.

---

## 4. La page `ventes.html`

### 4.1 Barre de filtres

| Contrôle | Id | Rôle |
|----------|----|------|
| Recherche | `recherche` | Nom du client **ou** ID de vente (`VEN-010`) |
| Date début | `date-debut` | Ventes à partir de cette date (`vente.date >= dateDebut`) |
| Date fin | `date-fin` | Ventes jusqu'à cette date (`vente.date <= dateFin`) |
| Mode de paiement | `filtre-paiement` | `Espèces`, `Carte`, `Chèque` (libellés traduits) |
| Par page | `elements-par-page` | 10 / 25 / 50 |
| Réinitialiser | `bouton-reinitialiser` | Vide tous les filtres et revient en page 1 |
| Export CSV | `bouton-export` | `ventes.csv` |

Les dates ISO `AAAA-MM-JJ` se comparent directement comme du texte :
`'2026-12-02' >= '2026-12-01'` est vrai, sans passer par `new Date()`.

### 4.2 Tableau

7 colonnes :

| Colonne | Triable | Contenu |
|---------|---------|---------|
| ID | oui | `VEN-001` |
| Date | oui | `08/07/2026` |
| Client | non | Nom du client (relation `clientId`) |
| Nb articles | non | Somme des quantités (`reduce`) |
| Total | oui | `68,50 MAD` |
| Paiement | non | Libellé traduit (`Espèces` / `نقداً` / `Cash`) |
| Actions | — | Voir, Modifier, Supprimer |

Largeur minimale de **900 px** (`.table-ventes`) avec défilement horizontal
dans `.table-responsive` sur les écrans étroits.

### 4.3 Modale de vente (formulaire + panier)

- **Client** : select alimenté par les clients (`— Choisir un client —`).
- **Mode de paiement** : select `Espèces`, `Carte`, `Chèque`.
- **Panier** :
  - select **Médicament** dont chaque option affiche
    `Doliprane 1000 mg — Stock : 120 — 24,50 MAD` ;
  - champ **Quantité** (entier ≥ 1, valeur 1 par défaut) ;
  - bouton **Ajouter** ;
  - message d'erreur inline (`#erreur-panier`) ;
  - tableau du panier : Médicament, Quantité, Prix unitaire, Sous-total, bouton retirer ;
  - ligne **Total : 164,50 MAD** calculée automatiquement.
- Boutons **Annuler** / **Enregistrer**.

La zone d'ajout utilise un conteneur flex (`.zone-ajout-panier`) : le select
s'étire, la quantité garde une largeur fixe (100 px) et le bouton « Ajouter »
ne passe jamais à la ligne.

### 4.4 Modale de détails

- ID, Date, Client, Paiement ;
- tableau des articles : Médicament, Quantité, Prix unitaire, Sous-total ;
- ligne **Total : 164,50 MAD** ;
- boutons **Fermer**, **Facture PDF**, **Modifier**.

### 4.5 Scripts

```html
<script src="js/storage.js"></script>
<script src="js/translations.js"></script>
<script src="js/translations-commun.js"></script>
<script src="js/translations-ventes.js"></script>
<script src="js/validation.js"></script>
<script src="js/utils.js"></script>
<script src="js/i18n.js"></script>
<script src="js/auth.js"></script>
<script src="js/ventes.js"></script>
<script src="js/ventes-panier.js"></script>
<script src="js/ventes-details.js"></script>
<script src="js/ventes-pdf.js"></script>
<script src="js/ventes-formulaire.js"></script>
```

L'ordre compte : `ventes-panier.js` utilise `trouverMedicament()` de `ventes.js` ;
`ventes-formulaire.js` branche les événements de toutes les modales et appelle
les fonctions des fichiers précédents.

---

## 5. `js/ventes.js` — la liste

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `MODES_PAIEMENT` | Table des 3 modes : valeur enregistrée + clé de traduction | tableau d'objets |
| `chargerDonnees()` | Charge ventes, clients, médicaments | `async/await` |
| `trouverClient(id)` / `trouverMedicament(id)` | Relations par clé étrangère | `find` |
| `nomClientVente(vente)` | Nom du client (ou son id) | `find`, condition |
| `libellePaiement(mode)` | Mode traduit dans la langue active | `find`, `t()` |
| `nombreArticles(vente)` | Somme des quantités | `reduce` |
| `decrireArticles(vente)` | « Doliprane 1000 mg ×2, ... » | `map`, `join` |
| `filtrerVentes()` | Recherche + période + paiement | `filter`, comparaisons |
| `creerLigneVente(vente)` | HTML d'une ligne | `echapperHtml`, `formaterDate`, `formaterPrix` |
| `afficherTableau()` | Lignes + compteur + pagination | `slice`, `map`, `sort` |
| `remplirFiltrePaiements()` | Options du filtre paiement | `map`, `innerHTML` |
| `reinitialiserFiltres()` | Vide recherche, dates et paiement | réinitialisation d'état |
| `exporterVentes()` | CSV de la liste filtrée | `map`, `exporterCSV` |
| `brancherEvenementsListe()` | Écouteurs de la liste et des lignes | délégation |
| `initialiserPageVentes()` | Point d'entrée | `DOMContentLoaded` |

### 5.1 Filtres combinés

```js
return ventes.filter(function (vente) {
  const correspondRecherche = vente.id.toLowerCase().includes(recherche)
    || nomClientVente(vente).toLowerCase().includes(recherche);
  const correspondDebut = dateDebut === '' || vente.date >= dateDebut;
  const correspondFin = dateFin === '' || vente.date <= dateFin;
  const correspondPaiement = paiementFiltre === '' || vente.modePaiement === paiementFiltre;

  return correspondRecherche && correspondDebut && correspondFin && correspondPaiement;
});
```

### 5.2 Export CSV

`ventes.csv` contient 7 colonnes : ID, Date, Client, Articles (détail des lignes),
Nb articles, Total, Paiement. BOM UTF-8, séparateur `;`, valeurs entre guillemets.

Exemple de ligne :

```text
"VEN-011";"2026-12-16";"Karim Tazi";"Doliprane 1000 mg ×2, Spasfon 80 mg ×3, Augmentin 1 g ×1";"6";"223";"Chèque"
```

---

## 6. `js/ventes-panier.js` — le panier temporaire

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `arrondir2(valeur)` | Arrondit un montant à 2 décimales | `Math.round` |
| `viderPanier()` | Panier vide, remet l'état d'édition à zéro | réinitialisation d'état |
| `afficherErreurPanier(message)` | Affiche / efface le message d'erreur | `textContent`, `classList.toggle` |
| `stockDisponible(id)` | Stock utilisable (tient compte de la vente en édition) | `find`, conditions |
| `ajouterAuPanier()` | Valide et ajoute le médicament au panier | validations, `some`, `push` |
| `retirerDuPanier(id)` | Retire une ligne | `filter` |
| `calculerTotalArticles(articles)` | Somme des sous-totaux d'une liste d'articles | **`reduce`** |
| `calculerTotalPanier()` | Total du panier affiché (appelle `calculerTotalArticles`) | `reduce` |
| `construireArticlesVente()` | Transforme le panier en articles de vente avec sous-total | **`map`** |
| `creerLignePanier(article)` | HTML d'une ligne du panier | concaténation, `formaterPrix` |
| `afficherPanier()` | Tableau du panier + total | `map`, `join` |
| `verifierPanier()` | Panier non vide + stock suffisant | boucle `for`, conditions |
| `appliquerStock(articles, sens)` | Décrémente (`-1`) ou remet (`+1`) en stock | `forEach`, logique métier |

### 6.1 Sous-totaux avec `map()` et total avec `reduce()`

À l'ajout d'un article, le sous-total est calculé pour l'affichage du panier :

```js
panier.push({
  medicamentId: idMedicament,
  quantite: quantite,
  prixUnitaire: medicament.prix,
  sousTotal: arrondir2(medicament.prix * quantite)
});
```

À l'enregistrement, `map()` reconstruit chaque article avec son sous-total
(`prixUnitaire × quantite`) pour créer les articles définitifs de la vente :

```js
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
```

Le total général additionne les sous-totaux avec `reduce()` (même fonction pour
le total affiché dans le panier et pour le total enregistré) :

```js
function calculerTotalArticles(articles) {
  const total = articles.reduce(function (somme, article) {
    return somme + article.sousTotal;
  }, 0);
  return arrondir2(total);
}

function calculerTotalPanier() {
  return calculerTotalArticles(panier);
}
```

`arrondir2()` évite les artefacts de virgule flottante (ex. `0.1 + 0.2`).

### 6.2 Règles d'ajout au panier

| Situation | Message affiché |
|-----------|-----------------|
| Aucun médicament choisi | « Choisissez un médicament. » |
| Quantité vide, 0, négative ou décimale (`1.5`) | « La quantité doit être un entier supérieur ou égal à 1. » |
| Médicament déjà présent dans le panier | « Ce médicament est déjà dans le panier. Retirez-le pour modifier sa quantité. » |
| Quantité > stock disponible | « Stock insuffisant : il reste X unité(s) disponible(s) pour ce médicament. » |

Un médicament ne peut apparaître qu'une seule fois dans le panier : pour changer
sa quantité, on le retire puis on l'ajoute à nouveau. Comme il n'y a jamais deux
lignes pour un même médicament, le contrôle du stock à l'ajout est immédiat.

### 6.3 Vérification avant enregistrement

```js
function verifierPanier() {
  if (panier.length === 0) {
    afficherErreurPanier(t('erreur_panier_vide'));
    return false;
  }
  for (let i = 0; i < panier.length; i += 1) {
    const article = panier[i];
    const stock = stockDisponible(article.medicamentId);
    if (article.quantite > stock) {
      ...
      return false;
    }
  }
  afficherErreurPanier('');
  return true;
}
```

---

## 7. `js/ventes-formulaire.js` — la modale de vente et le stock

| Fonction | Rôle |
|----------|------|
| `remplirSelectsVente()` | Remplit les selects client, mode de paiement et médicament (avec stock et prix) |
| `viderErreursVente()` | Efface les erreurs du client et du paiement |
| `ouvrirFormulaireVente(id)` | Création (`null`) ou modification (panier pré-rempli) |
| `soumettreVente(e)` | Valide, crée ou modifie la vente, met à jour le stock, sauvegarde |
| `brancherEvenementsVente()` | Branche formulaire, panier, boutons des détails et PDF |

### 7.1 Ouverture en modification

```js
idVenteEnEdition = vente.id;
articlesOrigine = vente.articles.map(function (article) {
  return Object.assign({}, article);
});
panier = vente.articles.map(function (article) {
  return Object.assign({}, article);
});
```

`articlesOrigine` garde une copie des articles d'origine pour calculer le stock
disponible ; `panier` est la copie modifiable affichée dans la modale.

### 7.2 Enregistrement et stock

```js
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
  ...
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
```

Points importants :

- **deux sauvegardes** : `ventes` et `medicaments` (le stock a changé) ;
- la **date** d'une vente existante n'est jamais modifiée ;
- les validations (`verifierSelectObligatoire` pour le client et le paiement,
  `verifierPanier` pour le panier) sont appelées séparément pour tout afficher
  en même temps.

---

## 8. `js/ventes-details.js` et `js/ventes-pdf.js`

### 8.1 Détails et suppression

`ouvrirDetailsVente(id)` remplit la modale : ID, date (formatée), nom du client,
libellé du paiement traduit, lignes d'articles (`creerLigneArticleVente`), total.

`demanderSuppressionVente(id)` :

```js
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
```

Le texte de confirmation précise que le stock sera remis :
« Le stock des médicaments vendus sera remis en stock. (VEN-011 — Karim Tazi) ».

Si la langue change alors que la modale de détails est ouverte, le contenu
est régénéré (liste `langue-changee` dans `ventes-details.js`).

### 8.2 Facture PDF (jsPDF)

`exporterFacturePDF()` (ventes-pdf.js) :

- en-tête « PharmaCare » (vert) + « Facture » ;
- N° de vente, date, client, mode de paiement ;
- tableau des articles : Médicament, Qté, Prix unitaire, Sous-total
  (colonnes numériques alignées à droite avec `{ align: 'right' }`) ;
- ligne de total en gras : `Total : 223,00 MAD` ;
- pied de page « Merci de votre confiance — PharmaCare » ;
- fichier téléchargé : `facture-VEN-011.pdf` ;
- si le CDN jsPDF n'a pas répondu : toast `pdf_indisponible`.

> **Limite** : comme la fiche médicament, la facture est toujours en français.
> Les polices standard de jsPDF ne contiennent pas les caractères arabes ;
> il faudrait embarquer une police personnalisée.

---

## 9. Internationalisation

### 9.1 Nouvelles clés ventes (47)

- **page** : `sous_titre_ventes`, `nouvelle_vente`, `reinitialiser_filtres` ;
- **filtres** : `date_debut`, `date_fin`, `filtrer_paiement`, `tous_paiements` ;
- **tableau** : `col_client`, `col_nb_articles`, `aucun_vente` ;
- **panier** : `panier_titre`, `panier_vide`, `champ_medicament`, `choisir_medicament`,
  `champ_quantite`, `bouton_ajouter_panier`, `col_prix_unitaire`, `col_sous_total`,
  `col_medicament`, `total_vente`, `stock_disponible` ;
- **formulaire** : `titre_ajouter_vente`, `titre_modifier_vente`, `champ_client`,
  `choisir_client`, `champ_paiement`, `choisir_paiement` ;
- **paiements** : `paiement_especes`, `paiement_carte`, `paiement_cheque` ;
- **détails / PDF** : `details_vente`, `facture_pdf`, `facture_exportee`, `pdf_indisponible` ;
- **erreurs** : `erreur_client_obligatoire`, `erreur_paiement_obligatoire`,
  `erreur_medicament_obligatoire`, `erreur_quantite_invalide`,
  `erreur_stock_insuffisant`, `erreur_medicament_deja_panier`, `erreur_panier_vide`,
  `erreur_stock_vente` ;
- **succès / confirmation** : `vente_ajoutee`, `vente_modifiee`, `vente_supprimee`,
  `confirmer_suppression_vente`, `confirmer_suppression_vente_texte`.

### 9.2 Modes de paiement traduits à l'affichage

La valeur enregistrée dans les ventes reste `'Espèces'`, `'Carte'` ou `'Chèque'`
(les données historiques ne changent pas). Seul l'affichage est traduit :

```js
const MODES_PAIEMENT = [
  { valeur: 'Espèces', cle: 'paiement_especes' },
  { valeur: 'Carte', cle: 'paiement_carte' },
  { valeur: 'Chèque', cle: 'paiement_cheque' }
];

function libellePaiement(mode) {
  const trouve = MODES_PAIEMENT.find(function (element) { return element.valeur === mode; });
  return trouve ? t(trouve.cle) : mode;
}
```

| Enregistré | Français | Arabe | Anglais |
|------------|----------|-------|---------|
| `Espèces` | Espèces | نقداً | Cash |
| `Carte` | Carte | بطاقة | Card |
| `Chèque` | Chèque | شيك | Cheque |

### 9.3 RTL

- dates et montants portent `.valeur-ltr` (tableau, panier, détails) ;
- en-têtes, filtres, modes de paiement, panier, titres, toasts et confirmation
  sont traduits ;
- changer de langue régénère le tableau, le filtre paiement, les selects de la
  modale de vente, le panier et la modale de détails si elle est ouverte.

---

## 10. Styles ajoutés (`css/style.css`, section 16)

| Sélecteur | Rôle |
|-----------|------|
| `.table-ventes` | Largeur minimale 900 px, défilement horizontal |
| `.table-panier` | Tableau du panier / des articles : largeur minimale 440 px |
| `.table-panier td` | Alignement vertical centré |
| `#total-panier`, `#details-total-vente` | Taille de la ligne de total |
| `#erreur-panier` | Marge du message d'erreur du panier |
| `.zone-ajout-panier` | Conteneur flex : médicament extensible, quantité fixe, bouton |
| `.zone-ajout-panier .bloc-medicament` | `flex: 1 1 220px; min-width: 0` |
| `.zone-ajout-panier .bloc-quantite` | `flex: 0 0 100px` |
| `#bouton-ajouter-panier` | `white-space: nowrap` (le bouton ne se coupe pas) |

---

## 11. Concepts JavaScript utilisés

| Concept | Où | Explication |
|---------|----|-------------|
| Gestion d'état (panier temporaire) | `panier`, `articlesOrigine`, `idVenteEnEdition` | Tableau en mémoire tant que la modale est ouverte |
| `map()` pour les sous-totaux | `construireArticlesVente` | `prixUnitaire × quantite` calculé pour chaque article |
| `reduce()` pour le total général | `calculerTotalPanier`, `nombreArticles` | Additionne sous-totaux ou quantités |
| Logique métier (stock) | `appliquerStock`, `stockDisponible` | Décrémente à la vente, remet en stock à la suppression |
| Éviter le double décrément | `soumettreVente` (modification) | Remet l'ancien stock puis applique le nouveau |
| Copie défensive | `Object.assign({}, article)`, `construireArticlesVente()` | Le brouillon ne modifie pas la vente enregistrée |
| Relations entre entités | `trouverClient`, `trouverMedicament` | clientId et medicamentId |
| `filter()` | `filtrerVentes`, `ventesDuClient` | Recherche, période, paiement |
| `find()` | `trouverClient`, `libellePaiement` | Retrouve un élément par clé |
| `some()` | `ajouterAuPanier` | Détecte un doublon dans le panier |
| `for` + validation | `verifierPanier` | Vérifie le stock de chaque ligne |
| Comparaison de dates ISO | `filtrerVentes` | `AAAA-MM-JJ` comparé comme du texte |
| Délégation | tableau, pagination, en-têtes, panier | Un écouteur pour plusieurs boutons |
| `localeCompare` | tri par date | Ordre chronologique |
| jsPDF | `exporterFacturePDF` | Facture mise en page et téléchargée |
| SweetAlert2 | toasts, confirmation, suppression | Notifications et confirmation |

---

## 12. Tests effectués

Tests dans le navigateur sur `http://localhost:5501/ventes.html`,
connecté avec `admin@app.com`.

| # | Test | Résultat |
|---|------|----------|
| 1 | Chargement | 10 ventes, 10 lignes, 1 page, 0 erreur console |
| 2 | Filtre paiement (options) | Tous les modes, Espèces, Carte, Chèque |
| 3 | Première ligne | VEN-001, 08/07/2026, Youssef El Amrani, 3 articles, 68,50 MAD, Espèces |
| 4 | Formulaire vide | 3 messages : client, paiement, panier vide ; total 0,00 MAD |
| 5 | Selects de la modale | 8 clients, 15 médicaments, 3 modes ; option « Doliprane 1000 mg — Stock : 120 — 24,50 MAD » |
| 6 | Ajout sans médicament | « Choisissez un médicament. » |
| 7 | Quantité `0` puis `1.5` | « La quantité doit être un entier supérieur ou égal à 1. » |
| 8 | Stock insuffisant : CoAprovel ×9 (stock 8) | « Stock insuffisant : il reste 8 unité(s) disponible(s)... » |
| 9 | Stock insuffisant : Amoxil ×1 (stock 0) | « Stock insuffisant : il reste 0 unité(s) disponible(s)... » |
| 10 | Ajout Doliprane ×2 | Ligne 49,00 MAD, total 49,00 MAD, select et quantité réinitialisés |
| 11 | Doublon Doliprane | « Ce médicament est déjà dans le panier... » |
| 12 | Ajout Vitascorbol ×1 et Spasfon ×3 | 3 lignes, total 164,50 MAD |
| 13 | Retrait Vitascorbol | 2 lignes, total 145,00 MAD |
| 14 | Ré-ajout Vitascorbol + client Fatima + Carte | Total 164,50 MAD |
| 15 | Enregistrement | `VEN-011`, date 2026-12-16, Carte, total 164,5, 3 articles |
| 16 | Stock après création | MED-001 120→118, MED-003 60→57, MED-014 110→109, MED-004 inchangé (45) |
| 17 | Tableau | Total : 11, page 2 : VEN-011, 16/12/2026, Fatima, 6 articles, 164,50 MAD, Carte |
| 18 | Détails VEN-011 | 3 lignes (Doliprane, Vitascorbol, Spasfon), total 164,50 MAD |
| 19 | Facture PDF | `facture-VEN-011.pdf` (6 164 octets), `%PDF-1.3`, 1 page, textes présents |
| 20 | Modifier depuis les détails | Titre « Modifier la vente », client/date/paiement/panier pré-remplis |
| 21 | Stock affiché en modification | Doliprane « Stock : 120 » (118+2), Spasfon « Stock : 60 » (57+3), Vitascorbol 110, Augmentin 45 |
| 22 | Augmentin ×46 en modification | Refusé : « il reste 45 unité(s) disponible(s) » |
| 23 | Modification enregistrée | Retrait Vitascorbol, ajout Augmentin ×1, client Karim Tazi, Chèque, total 223,00 MAD |
| 24 | Stock après modification | MED-001 118, MED-003 57, MED-004 44, MED-014 110 (remis), MED-002 inchangé (18) |
| 25 | Date conservée | VEN-011 toujours au 16/12/2026 |
| 26 | Recherche client `fatima` | VEN-003, VEN-009 |
| 27 | Recherche ID `VEN-010` / `ven-011` | 1 résultat chacun (insensible à la casse) |
| 28 | Recherche client `alaoui` | VEN-002, VEN-010 |
| 29 | Période 01/11/2026 → 31/12/2026 | 4 ventes : VEN-008, VEN-009, VEN-010, VEN-011 |
| 30 | Date début seule 01/12/2026 | VEN-009, VEN-010, VEN-011 |
| 31 | Date fin seule 31/07/2026 | VEN-001, VEN-002 |
| 32 | Paiement Chèque / Carte | Chèque : VEN-003, VEN-007, VEN-011 ; Carte : VEN-002, VEN-005, VEN-009 |
| 33 | Combinaison `karim` + Carte + début 01/12/2026 | 0 résultat : « Aucune vente trouvée. » |
| 34 | Réinitialiser | Compteur Total : 11, champs vidés, retour à VEN-001 en premier |
| 35 | Tri date | 08/07/2026 → 15/12/2026 puis ordre inverse (16/12/2026 en premier) |
| 36 | Tri total | Croissant 68,50 → 82,00 → 84,00 → 89,00 ; décroissant 278,00 ; 223,00 ; 219,50 ; 137,00 |
| 37 | Pagination 25 | 11 lignes affichées, retour à 10 |
| 38 | Export CSV | `ventes.csv`, BOM `EF BB BF`, 12 lignes × 7 colonnes, VEN-011 avec détail des articles et Chèque |
| 39 | Suppression VEN-011 | Confirmation avec mention de remise en stock ; 10 ventes ; retour page 1 |
| 40 | Stock après suppression | MED-001 120, MED-003 60, MED-004 45, MED-014 110 (valeurs initiales) |
| 41 | Langue arabe | `dir="rtl"`, en-têtes, filtres et options traduits, première ligne paiement « نقداً » |
| 42 | Détails en arabe (modale ouverte) | Titre « تفاصيل البيع », paiement « نقداً », total « المجموع : 68,50 MAD », date LTR |
| 43 | Langue anglaise | « Sales », « Customer », « Items », options Cash / Card / Cheque, « Sale details » |
| 44 | Retour au français | Titre, tableau et détails en français, langue `fr` |
| 45 | Données finales | Identiques à `data/initial-data.json` : 5 catégories, 15 médicaments (stock total 753), 5 fournisseurs, 8 clients, 10 ventes (1 291,50 MAD) |
| 46 | Console et réseau | 0 erreur, 0 requête en échec |

---

## 13. Checklist de validation

- [x] `ventes.html` reprend le layout commun.
- [x] Sélection du client (select dynamique).
- [x] Ajout de médicaments au panier (select + quantité + bouton « Ajouter »).
- [x] Tableau du panier : médicament, quantité, prix unitaire, sous-total, retirer.
- [x] Mode de paiement : Espèces, Carte, Chèque.
- [x] Total calculé automatiquement avec `reduce()`.
- [x] Au moins 1 article exigé, stock suffisant contrôlé (message d'erreur si insuffisant).
- [x] Stock décrémenté après validation.
- [x] Tableau : ID, Date, Client, Nb articles, Total, Paiement, Actions.
- [x] Recherche par nom de client ou ID de vente.
- [x] Filtres par période (date début / date fin) et par mode de paiement.
- [x] Tri par date et par total (et ID).
- [x] Pagination 10 / 25 / 50.
- [x] Détails avec liste des articles + export PDF (facture lisible).
- [x] Modification : formulaire pré-rempli, stock jamais décrémenté deux fois.
- [x] Suppression : SweetAlert2 + remise en stock.
- [x] Export CSV avec toutes les colonnes (détail des articles inclus).
- [x] Traduction FR / AR / EN et RTL.
- [x] Aucun fichier JavaScript au-delà de 250 lignes de code.
- [x] Aucune erreur console.

---

## 14. Limites actuelles

1. **Facture PDF en français uniquement** (polices jsPDF sans arabe).
2. **Date non modifiable** : une vente créée est datée du jour ; la date d'une
   vente existante est conservée. Pas de champ « date de vente » dans le formulaire.
3. **Doublon interdit dans le panier** : pour changer une quantité, il faut retirer
   la ligne puis la réajouter.
4. **Prix unitaire figé à l'ajout** : si le prix d'un médicament change ensuite,
   les ventes passées gardent leur prix d'origine (choix volontaire).
5. **Ventes créées avec le stock actuel** : si un médicament est supprimé de
   l'étape 4 alors qu'il apparaît dans une vente, la vente affichera son
   identifiant `MED-xxx` à la place du nom (pas de blocage de suppression côté
   Médicaments). De même, la page Catégories ne contrôle pas encore les
   médicaments liés.
6. **Pas de contrôle du stock au moment de l'affichage** : le stock est vérifié
   à l'ajout au panier et à l'enregistrement.
7. **Données locales** : tout est stocké dans le `localStorage`.

---

## 15. Tester soi-même

1. Démarrer le serveur : `python -m http.server 5501`.
2. Se connecter avec `admin@app.com` / `admin123`.
3. Ouvrir **Ventes** dans la barre latérale.
4. Cliquer sur **Nouvelle vente**, puis **Enregistrer** sans rien saisir :
   3 messages d'erreur apparaissent (client, mode de paiement, panier vide).
5. Choisir **Amoxil 500 mg** (stock 0) avec quantité 1 → message de stock insuffisant.
6. Choisir **CoAprovel** avec quantité 9 (stock 8) → message de stock insuffisant.
7. Ajouter **Doliprane 1000 mg ×2**, puis **Vitascorbol ×1** : total 68,50 MAD.
   Réessayer d'ajouter Doliprane → message de doublon.
8. Choisir un client et **Carte**, cliquer sur **Enregistrer** :
   la vente `VEN-011` apparaît (page 2), datée d'aujourd'hui.
9. Ouvrir **Médicaments** : Doliprane est passé de 120 à 118, Vitascorbol de 110 à 109.
10. Revenir sur **Ventes**, ouvrir les détails de `VEN-011`, cliquer sur **Facture PDF**.
11. Cliquer sur **Modifier** : le panier est pré-rempli ; retirer Vitascorbol,
    ajouter **Augmentin ×1**, enregistrer. Vérifier le stock d'Augmentin (45 → 44)
    et que Doliprane est toujours à 118 (pas 116).
12. Tester la recherche (`fatima`, `VEN-010`), les dates début/fin, le mode de
    paiement, puis **Réinitialiser**.
13. Trier par **Date** et par **Total**.
14. Supprimer `VEN-011` et confirmer : le stock revient aux valeurs initiales.
15. Exporter le CSV et l'ouvrir dans Excel.
16. Passer en **العربية** puis en **English**, revenir en **Français**.

---

## 16. Prochaine étape

**Étape 8 — Dashboard complet** :

- **6 cartes KPI** : total médicaments, valeur totale du stock (`reduce`),
  médicaments en stock faible (`filter`), total clients, ventes du jour
  (`filter` : date = aujourd'hui), CA du mois (`filter` + `reduce`) ;
- **5 graphiques Chart.js** : répartition des médicaments par catégorie (Pie),
  modes de paiement (Donut), ventes par jour de la semaine (Bar, 7 derniers jours),
  évolution du CA sur 6 mois (Line), alertes stock (Doughnut) ;
- **filtres dynamiques** : période (jour, semaine, mois, année) et catégorie,
  mise à jour automatique des graphiques ;
- design en grille responsive (3 colonnes desktop pour les KPI, 2 pour les graphiques).

> ⏸️ **En attente de validation de l'étape 7 avant de commencer l'étape 8.**
