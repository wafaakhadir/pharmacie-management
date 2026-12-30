# Étape 4 — CRUD complet des Médicaments

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : terminée et testée
> **Date** : 16/12/2026
> **Fichiers créés/modifiés** : `medicaments.html`, `js/medicaments.js`, `js/medicaments-formulaire.js`, `js/medicaments-pdf.js`, `js/translations-medicaments.js`, `js/validation.js`, `js/utils.js`, `css/style.css`, `docs/structure.md`
> **Documentation** : ce fichier

---

## 1. Objectifs de l'étape

1. Construire la page **Médicaments** avec le layout commun.
2. **Créer** un médicament avec tous ses champs et une validation complète
   (prix > 0, stock ≥ 0, date de péremption future).
3. **Lire** le catalogue : ID, Nom, DCI, Catégorie, Prix, Stock, Péremption, Actions.
4. Afficher des **badges de stock** : En stock, Stock faible, Rupture.
5. Alimenter les **listes déroulantes** avec les catégories et les fournisseurs
   (relations entre entités).
6. **Rechercher** par nom ou par DCI.
7. **Filtrer** par catégorie et par statut de stock.
8. **Trier** par ID, nom, DCI, prix, stock et péremption.
9. **Paginer** 10 / 25 / 50.
10. **Consulter** une fiche complète et l'**exporter en PDF**.
11. **Modifier** un médicament avec un formulaire pré-rempli.
12. **Supprimer** avec confirmation SweetAlert2.
13. **Exporter** la liste filtrée en CSV.
14. Calculer la **valeur totale du stock** avec `reduce()`.
15. Rester functional en **français**, **arabe (RTL)** et **anglais**.

---

## 2. Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `medicaments.html` | Page : filtres, tableau 8 colonnes, 2 modales | 474 lignes |
| `js/medicaments.js` | Liste, recherche, filtres, tri, pagination, CSV | 248 lignes de code |
| `js/medicaments-formulaire.js` | Formulaire, validation, détails, suppression | 244 lignes de code |
| `js/medicaments-pdf.js` | Fiche PDF du médicament (jsPDF) | 62 lignes de code |
| `js/translations-medicaments.js` | 42 clés FR / AR / EN ajoutées par `Object.assign` | 145 lignes |
| `js/validation.js` | Helpers : nombre, select, date future | 129 lignes de code |
| `js/utils.js` | `formaterPrix()` et `formaterDate()` ajoutés | 248 lignes de code |
| `css/style.css` | Section 13 : tableau, badges, montants LTR | section 13 |

> **Pourquoi trois fichiers JavaScript ?**
> La règle du projet limite chaque fichier à 250 lignes de code et à un rôle.
> `medicaments.js` gère l'affichage, `medicaments-formulaire.js` gère la saisie
> et les détails, `medicaments-pdf.js` gère uniquement la fiche PDF.

---

## 3. Fonctionnement général

```text
1. L'utilisateur ouvre medicaments.html (session obligatoire).
2. Ordre des scripts :
   storage → translations → translations-medicaments → validation → utils
   → i18n → auth → medicaments → medicaments-pdf → medicaments-formulaire
3. initialiserPageMedicaments() (fin de medicaments.js) :
   - chargerDonnees() : médicaments + catégories + fournisseurs ;
   - remplirSelectsFormulaire() : options des 2 selects ;
   - remplirFiltreCategories() : options du filtre ;
   - afficherTableau() : lignes, compteur, valeur du stock, pagination ;
   - brancherEvenementsListe() et brancherEvenementsFormulaire().
4. Un changement de filtre, de tri ou de page rappelle afficherTableau().
5. Après création / modification / suppression :
   sauvegarder() puis afficherTableau() : l'écran reflète toujours le localStorage.
```

### 3.1 Modèle de données

```json
{
  "id": "MED-001",
  "nom": "Doliprane 1000 mg",
  "dci": "Paracétamol",
  "categorieId": "CAT-001",
  "fournisseurId": "FOU-001",
  "prix": 24.5,
  "stock": 120,
  "seuilAlerte": 30,
  "datePeremption": "2028-03-31"
}
```

| Champ | Type | Rôle |
|-------|------|------|
| `id` | texte | Identifiant `MED-001`, généré par `genererId('MED', ...)` |
| `nom` | texte | Nom commercial |
| `dci` | texte | Dénomination commune internationale (molécule) |
| `categorieId` | texte | **Clé étrangère** vers `categories` |
| `fournisseurId` | texte | **Clé étrangère** vers `fournisseurs` |
| `prix` | nombre | Prix unitaire en MAD |
| `stock` | nombre | Quantité disponible |
| `seuilAlerte` | nombre | En dessous de ce seuil, le stock est « faible » |
| `datePeremption` | texte | Date ISO `AAAA-MM-JJ` |

### 3.2 Relations entre entités

Le médicament ne stocke pas le nom de sa catégorie : il stocke son identifiant.
L'affichage fait la correspondance avec `find()` :

```js
function trouverCategorie(idCategorie) {
  return categories.find(function (categorie) {
    return categorie.id === idCategorie;
  });
}
```

C'est exactement le principe d'une **clé étrangère** en base de données.
Le fournisseur fonctionne de la même façon avec `trouverFournisseur()`.

### 3.3 Règles des badges de stock

| Condition | Statut | Badge | Ligne du tableau |
|-----------|--------|-------|------------------|
| `stock === 0` | Rupture | `text-bg-danger` (rouge) | `table-danger` |
| `0 < stock <= seuilAlerte` | Stock faible | `text-bg-warning` (orange) | `table-warning` |
| `stock > seuilAlerte` | En stock | `text-bg-success` (vert) | aucune |

Les lignes en rupture ou en stock faible sont colorées : l'alerte est visible
sans lire les chiffres.

---

## 4. La page `medicaments.html`

### 4.1 Barre de filtres

| Contrôle | Id | Rôle |
|----------|----|------|
| Recherche | `recherche` | Nom **ou** DCI, en temps réel |
| Catégorie | `filtre-categorie` | Options générées depuis `categories` |
| Statut de stock | `filtre-stock` | `ok`, `faible`, `rupture` |
| Par page | `elements-par-page` | 10 / 25 / 50 |
| Export CSV | `bouton-export` | `medicaments.csv` |

### 4.2 Tableau

8 colonnes :

| Colonne | Triable | Contenu |
|---------|---------|---------|
| ID | oui | `MED-001` |
| Nom | oui | Nom commercial en gras |
| DCI | oui | Molécule |
| Catégorie | non | Pastille colorée + nom de la catégorie |
| Prix | oui | `24,50 MAD` |
| Stock | oui | Quantité + badge d'état |
| Péremption | oui | `31/03/2028` (+ badge « Expiré » si dépassée) |
| Actions | — | Voir, Modifier, Supprimer |

Le tableau a une largeur minimale de **900 px** (`.table-medicaments`) :
sur mobile, il défile horizontalement dans `.table-responsive`.

### 4.3 Modale de formulaire

8 champs sur une grille Bootstrap :

- Nom (pleine largeur) ;
- DCI et Catégorie ;
- Fournisseur et Prix ;
- Stock, Seuil d'alerte et Date de péremption.

Chaque champ possède un `message-erreur` associé (`aria-live="polite"`) et
un `aria-describedby`.

### 4.4 Modale de détails

9 informations : ID, Nom, DCI, Catégorie, Fournisseur, Prix, Stock (badge),
Seuil d'alerte, Péremption. Trois boutons : **Fermer**, **Fiche PDF**, **Modifier**.

### 4.5 Scripts

```html
<script src="js/storage.js"></script>
<script src="js/translations.js"></script>
<script src="js/translations-medicaments.js"></script>
<script src="js/validation.js"></script>
<script src="js/utils.js"></script>
<script src="js/i18n.js"></script>
<script src="js/auth.js"></script>
<script src="js/medicaments.js"></script>
<script src="js/medicaments-pdf.js"></script>
<script src="js/medicaments-formulaire.js"></script>
```

`translations-medicaments.js` doit venir **après** `translations.js`
(il utilise `TRADUCTIONS`) et **avant** `i18n.js` (qui applique les traductions).

---

## 5. `js/medicaments.js` — la liste

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `chargerDonnees()` | Charge médicaments, catégories, fournisseurs | `async/await`, `toutRecuperer` |
| `statutStock(medicament)` | Renvoie `rupture`, `faible` ou `ok` | conditions |
| `trouverCategorie(id)` | Relation médicament → catégorie | `find` |
| `trouverFournisseur(id)` | Relation médicament → fournisseur | `find` |
| `filtrerMedicaments()` | Recherche + catégorie + statut | `filter`, `includes` |
| `creerBadgeStock(medicament)` | Badge coloré | classes Bootstrap |
| `creerLigneMedicament(medicament)` | HTML d'une ligne | concaténation, `map` |
| `afficherTableau()` | Lignes + compteur + valeur + pagination | `slice`, `reduce`, `map` |
| `remplirFiltreCategories()` | Options du filtre catégorie | `map`, `some` |
| `exporterMedicaments()` | CSV de la liste filtrée | `map`, `exporterCSV` |
| `brancherEvenementsListe()` | Tous les écouteurs de la liste | délégation |
| `initialiserPageMedicaments()` | Point d'entrée | `DOMContentLoaded` |

### 5.1 Filtres combinés

```js
return medicaments.filter(function (medicament) {
  const correspondRecherche = medicament.nom.toLowerCase().includes(recherche)
    || medicament.dci.toLowerCase().includes(recherche);
  const correspondCategorie = categorieFiltree === ''
    || medicament.categorieId === categorieFiltree;
  const correspondStock = stockFiltre === ''
    || statutStock(medicament) === stockFiltre;

  return correspondRecherche && correspondCategorie && correspondStock;
});
```

Les trois conditions sont reliées par `&&` : un médicament doit respecter
**tous** les critères actifs.

### 5.2 Valeur du stock avec `reduce()`

```js
const valeurStock = filtres.reduce(function (total, medicament) {
  return total + medicament.prix * medicament.stock;
}, 0);
```

`reduce()` parcourt la liste et accumule un seul résultat.
Ici : `prix × stock` pour chaque médicament, additionné au total.
La valeur affichée suit les filtres (elle correspond aux lignes visibles).

### 5.3 Pagination et tri

Identiques à l'étape 3 : `slice()` pour la page, `trierListe()` (dans
`utils.js`) pour une copie triée, `mettreAJourFlechesTri()` pour les flèches.
Les colonnes triables sont `id`, `nom`, `dci`, `prix`, `stock`, `datePeremption`.

### 5.4 Formatage

`formaterPrix(24.5)` → `"24,50 MAD"` (via `toLocaleString('fr-FR')`).
`formaterDate('2028-03-31')` → `"31/03/2028"` sans passer par `new Date()`,
ce qui évite les décalages de fuseau horaire.

---

## 6. `js/medicaments-formulaire.js`

| Fonction | Rôle |
|----------|------|
| `remplirSelectsFormulaire()` | Remplit catégories + fournisseurs |
| `verifierNomMedicament()` | Nom obligatoire, 3 caractères |
| `verifierDci()` | DCI obligatoire, 3 caractères |
| `verifierPrix()` | Nombre > 0 |
| `verifierStock()` | Entier ≥ 0 |
| `verifierSeuil()` | Entier ≥ 0 |
| `verifierCategorie()` | Select non vide |
| `verifierFournisseur()` | Select non vide |
| `verifierDate()` | Date postérieure à aujourd'hui |
| `viderErreursFormulaire()` | Efface les 8 messages |
| `ouvrirFormulaire(id)` | Création (`null`) ou modification |
| `soumettreFormulaire(e)` | Valide puis enregistre |
| `ouvrirDetails(id)` | Remplit la modale de détails |
| `demanderSuppression(id)` | Confirmation + suppression |
| `brancherEvenementsFormulaire()` | Écouteurs du formulaire |

### 6.1 Ouverture du formulaire

```js
document.getElementById('seuil-medicament').value =
  medicament ? medicament.seuilAlerte : 10;

// Le navigateur refuse les dates passées avant même la validation JS.
document.getElementById('date-medicament').min = dateAuFormatIso(1);
```

`dateAuFormatIso(1)` (validation.js) renvoie la date de **demain** :
l'utilisateur ne peut pas choisir une date déjà passée dans le calendrier.

### 6.2 Validation complète

```js
const nomValide = verifierNomMedicament();
const dciValide = verifierDci();
...
const dateValide = verifierDate();
```

Les 8 validations sont appelées **séparément** : avec des `||` enchaînés,
les suivantes seraient ignorées dès le premier échec (court-circuit), et
l'utilisateur ne verrait qu'une seule erreur à la fois.

### 6.3 Enregistrement

```js
medicaments.push(Object.assign({ id: genererId('MED', medicaments) }, valeurs));
```

`Object.assign()` fusionne l'id et les champs saisis en un seul objet.
En modification, `Object.assign(medicament, valeurs)` met à jour l'objet
existant, conservé dans le tableau et donc dans le localStorage.

---

## 7. `js/medicaments-pdf.js` — la fiche PDF

```js
const doc = new window.jspdf.jsPDF();

doc.setFontSize(20);
doc.setTextColor(22, 163, 74);
doc.text('PharmaCare', 14, 20);
...
doc.save('fiche-' + medicament.id + '.pdf');
```

- jsPDF est chargé par CDN (`jspdf.umd.min.js`) ;
- la fiche contient les 8 informations du médicament ;
- le fichier s'appelle `fiche-MED-001.pdf` ;
- si le CDN n'a pas répondu, un toast d'erreur s'affiche (`pdf_indisponible`).

> **Limite** : la fiche est en français. Les polices standard de jsPDF ne
> contiennent pas les caractères arabes ; il faudrait embarquer une police
> personnalisée (hors programme de l'étape).

---

## 8. Validation et helpers ajoutés

### 8.1 `js/validation.js`

| Fonction | Rôle |
|----------|------|
| `verifierChampNombre(idChamp, idErreur, condition, message)` | Vérifie un nombre avec une condition |
| `verifierSelectObligatoire(idSelect, idErreur, message)` | Vérifie qu'une option est choisie |
| `dateAuFormatIso(decalageJours)` | Date locale `AAAA-MM-JJ` (0 = aujourd'hui) |
| `verifierDateFuture(idChamp, idErreur, message)` | Date strictement postérieure à aujourd'hui |

`verifierChampNombre()` évite de recopier la même logique pour le prix,
le stock et le seuil :

```js
verifierChampNombre('prix-medicament', 'erreur-prix-medicament',
  function (valeur) { return valeur > 0; }, t('erreur_prix_positif'));
```

### 8.2 `js/utils.js`

| Fonction | Rôle |
|----------|------|
| `formaterPrix(valeur)` | `"24,50 MAD"` |
| `formaterDate(dateIso)` | `"31/03/2028"` |

### 8.3 Messages d'erreur

| Champ | Message |
|-------|---------|
| Nom vide / trop court | « Le nom est obligatoire / doit contenir au moins 3 caractères » |
| DCI vide / trop courte | « La DCI est obligatoire / doit contenir au moins 3 caractères » |
| Catégorie / fournisseur | « Choisissez une catégorie / un fournisseur » |
| Prix | « Le prix doit être supérieur à 0 » |
| Stock | « Le stock doit être un entier positif ou nul » |
| Seuil | « Le seuil doit être un entier positif ou nul » |
| Date | « La date doit être postérieure à aujourd'hui » |

---

## 9. Internationalisation

### 9.1 Nouveau fichier de traductions

`translations-medicaments.js` utilise `Object.assign()` pour ajouter 42 clés
aux trois dictionnaires existants :

```js
Object.assign(TRADUCTIONS.fr, {
  nouveau_medicament: 'Nouveau médicament',
  stock_faible: 'Stock faible',
  ...
});
```

Avantages :

- `translations.js` reste petit ;
- chaque étape ajoute son propre fichier ;
- si une clé manque, `t()` retombe sur le français, puis sur la clé.

### 9.2 Nouvelles clés (42)

- **page** : `sous_titre_medicaments`, `nouveau_medicament`, `rechercher` (existant),
  `par_page` (existant) ;
- **colonnes** : `col_dci`, `col_categorie`, `col_prix`, `col_stock`, `col_peremption` ;
- **filtres** : `filtrer_categorie`, `toutes_categories`, `filtrer_stock`,
  `tous_statuts`, `stock_en_stock`, `stock_faible`, `stock_rupture` ;
- **divers** : `valeur_stock`, `aucun_medicament`, `expire`, `choisir` ;
- **formulaire** : `champ_dci`, `champ_fournisseur`, `champ_seuil`,
  `titre_ajouter_medicament`, `titre_modifier_medicament` ;
- **détails / PDF** : `details_medicament`, `fiche_pdf`, `pdf_exporte`, `pdf_indisponible` ;
- **erreurs** : `erreur_prix_positif`, `erreur_stock_negatif`,
  `erreur_seuil_negatif`, `erreur_date_future`, `erreur_categorie_obligatoire`,
  `erreur_fournisseur_obligatoire`, `erreur_dci_obligatoire`, `erreur_dci_court` ;
- **succès** : `medicament_ajoute`, `medicament_modifie`, `medicament_supprime`,
  `confirmer_suppression_medicament`.

### 9.3 RTL

- les montants et les dates portent la classe `.valeur-ltr`
  (`direction: ltr; unicode-bidi: isolate`) pour rester lisibles en arabe ;
- les badges et les libellés sont traduits ;
- le changement de langue régénère le filtre et le tableau
  (événement `langue-changee` de l'étape 3).

---

## 10. Styles ajoutés (`css/style.css`, section 13)

| Sélecteur | Rôle |
|-----------|------|
| `.table-medicaments` | Largeur minimale de 900 px, défilement horizontal |
| `.cellule-prix`, `.cellule-stock`, `.cellule-date`, `.cellule-id` | Pas de retour à la ligne |
| `.cellule-stock .badge` | Badge plus petit |
| `.valeur-ltr` | Montants et dates toujours de gauche à droite |
| `#valeur-stock` | Taille de la valeur du stock |

Les lignes utilisent les classes Bootstrap natives `table-warning`
(stock faible) et `table-danger` (rupture), cohérentes avec la charte.

---

## 11. Concepts JavaScript utilisés

| Concept | Où | Explication |
|---------|----|-------------|
| Relations entre entités | `trouverCategorie`, `trouverFournisseur` | Un id stocké, un `find()` pour afficher le nom |
| `reduce()` | valeur du stock | Accumule `prix × stock` en un seul total |
| Conditions complexes | `statutStock`, `creerBadgeStock` | Rupture / faible / en stock, couleurs associées |
| Formatage de dates | `formaterDate`, `dateAuFormatIso`, `verifierDateFuture` | Comparaison de dates ISO sans fuseau horaire |
| `Object.assign()` | création, traductions | Fusionne deux objets |
| `filter()` | filtres combinés | Trois critères simultanés |
| `map()` | lignes, options, CSV | Transforme une liste en HTML ou en valeurs |
| `slice()` | pagination | Extrait la page courante |
| `sort()` | tri | Via `trierListe()` sur une copie |
| Délégation | tableau, pagination, en-têtes | Un écouteur pour plusieurs boutons |
| jsPDF | fiche PDF | Génération et téléchargement d'un PDF |
| SweetAlert2 | toasts, confirmation | Notifications et suppression |

---

## 12. Tests effectués

Tests dans le navigateur sur `http://localhost:5501/medicaments.html`,
connecté avec `admin@app.com`.

| # | Test | Résultat |
|---|------|----------|
| 1 | Chargement | 15 médicaments, 10 lignes, 2 pages, 0 erreur console |
| 2 | Valeur du stock | 25 415,00 MAD (calcul `reduce` vérifié à la main) |
| 3 | Badges | 1 rupture (MED-005), 3 stocks faibles, 11 en stock |
| 4 | Envoi du formulaire vide | 7 messages (le seuil vaut 10 par défaut) |
| 5 | Date minimale | `2026-12-17` (demain) dans l'input date |
| 6 | Création « Test Médicament » | `MED-016`, 16 éléments, valeur 25 477,50 MAD |
| 7 | Persistance | `localStorage.medicaments` contient `MED-016` |
| 8 | Page 2 | MED-016 visible, badge « Stock faible », ligne `table-warning` |
| 9 | Détails | Catégorie, fournisseur, prix, stock, seuil et date corrects |
| 10 | Fiche PDF | `fiche-MED-016.pdf` (5 223 octets), en-tête `%PDF-1.3`, toast |
| 11 | Modifier depuis les détails | Formulaire pré-rempli, titre « Modifier le médicament » |
| 12 | Enregistrement de la modification | Prix 15, stock 12, badge passé à « En stock » |
| 13 | Filtre catégorie CAT-001 | 3 médicaments |
| 14 | Filtre catégorie + rupture | 0 résultat, message « Aucun médicament trouvé » |
| 15 | Filtre rupture seul | 1 résultat (Amoxil 500 mg) |
| 16 | Recherche « amox » | 2 résultats : Amoxil (nom) et Augmentin (DCI) |
| 17 | Tri prix | Croissant : Test 15,00 ; décroissant : CoAprovel 92,00 |
| 18 | Tri stock | Croissant : Amoxil 0 ; décroissant : Doliprane 120 |
| 19 | Tri péremption | Premier : Amoxil 30/06/2027 |
| 20 | Suppression | Confirmation, total 15, localStorage 15 |
| 21 | Export CSV | `medicaments.csv`, 16 lignes, 9 colonnes, séparateur `;` |
| 22 | Langue arabe | `dir="rtl"`, en-têtes, filtres et badges traduits |
| 23 | Montants en arabe | `18,00 MAD` reste de gauche à droite |
| 24 | Langue anglaise | « Medicines », « INN », « Low stock » |
| 25 | Console et réseau | 0 erreur, 0 requête en échec |

Les données ont été remises dans leur état initial après les tests :
15 médicaments `MED-001` à `MED-015`.

---

## 13. Checklist de validation

- [x] `medicaments.html` reprend le layout commun.
- [x] Tableau 8 colonnes : ID, Nom, DCI, Catégorie, Prix, Stock, Péremption, Actions.
- [x] Création avec tous les champs et validation complète.
- [x] Prix > 0, stock ≥ 0, seuil ≥ 0, date future.
- [x] Badges de stock avec couleurs et lignes colorées.
- [x] Selects catégorie et fournisseur alimentés dynamiquement.
- [x] Recherche par nom **ou** DCI.
- [x] Filtre par catégorie.
- [x] Filtre par statut de stock.
- [x] Tri par nom, prix, stock (et aussi ID, DCI, péremption).
- [x] Pagination 10 / 25 / 50.
- [x] Modale de détails avec toutes les informations.
- [x] Export PDF de la fiche.
- [x] Formulaire de modification pré-rempli.
- [x] Suppression avec confirmation SweetAlert2.
- [x] Export CSV avec toutes les colonnes (catégorie et fournisseur inclus).
- [x] Calcul de la valeur du stock avec `reduce()`.
- [x] Traduction FR / AR / EN et RTL.
- [x] Aucun fichier JavaScript au-delà de 250 lignes de code.
- [x] Aucune erreur console.

---

## 14. Limites actuelles

1. **Fiche PDF en français uniquement** (polices jsPDF sans arabe).
2. **Stock non décrémenté** : la vente diminuera le stock à l'étape 7.
3. **Suppression sans contrôle d'usage** : un médicament peut être supprimé
   même s'il apparaît dans une vente passée.
4. **Pas de contrôle de doublon** sur le nom + la DCI.
5. **Aucune alerte sur le tableau de bord** : les KPI et graphiques
   (dont les produits en rupture) arrivent à l'étape 8.
6. **Données locales** : tout est stocké dans le `localStorage`.

---

## 15. Tester soi-même

1. Démarrer le serveur : `python -m http.server 5501`.
2. Se connecter avec `admin@app.com` / `admin123`.
3. Ouvrir **Médicaments**.
4. Vérifier les badges : Amoxil 500 mg en rouge (« Rupture »),
   Efferalgan / Profenid / CoAprovel en orange (« Stock faible »).
5. Cliquer sur **Nouveau médicament**, puis **Enregistrer** sans rien saisir :
   7 messages d'erreur apparaissent.
6. Remplir un médicament valide (catégorie et fournisseur compris) et enregistrer.
7. Rechercher `amox` : deux lignes (nom et DCI).
8. Filtrer par catégorie **Antalgiques**, puis par statut **Rupture**.
9. Trier par **Prix**, puis par **Stock**.
10. Ouvrir les détails d'un médicament et cliquer sur **Fiche PDF**.
11. Modifier ce médicament depuis les détails, changer le stock, vérifier le badge.
12. Supprimer le médicament créé et confirmer.
13. Exporter le CSV et l'ouvrir dans Excel.
14. Passer en **العربية** puis revenir en **Français**.

---

## 16. Prochaine étape

**Étape 5 — CRUD des Fournisseurs** :

- raison sociale, contact, ville, téléphone, email, adresse ;
- validation **regex** du téléphone marocain (`06` / `07` + 8 chiffres) et de l'email ;
- filtre par ville (options dynamiques) et par initiale ;
- recherche par raison sociale ou contact ;
- réutilisation directe de `utils.js`, `validation.js` et du modèle de `categories.js`.

> ⏸️ **En attente de validation de l'étape 4 avant de commencer l'étape 5.**
