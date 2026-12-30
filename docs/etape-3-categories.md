# Étape 3 — CRUD complet des Catégories

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : terminée et testée
> **Date** : 16/12/2026
> **Fichiers créés/modifiés** : `categories.html`, `js/categories.js`, `js/utils.js`, `js/validation.js`, `js/translations.js`, `js/i18n.js`, `css/style.css`
> **Documentation** : ce fichier

---

## 1. Objectifs de l'étape

1. Construire la page **Catégories** avec le layout commun (navbar + sidebar).
2. **Créer** une catégorie dans une modale, avec validation en temps réel.
3. **Lire** les catégories dans un tableau : ID, Nom, Description, Couleur, Actions.
4. **Rechercher** en temps réel (nom + description).
5. **Filtrer** par couleur.
6. **Trier** en cliquant sur les en-têtes de colonnes (croissant / décroissant).
7. **Paginer** avec 10, 25 ou 50 lignes par page.
8. **Consulter** une catégorie dans une modale de détails.
9. **Modifier** une catégorie avec un formulaire pré-rempli.
10. **Supprimer** avec une confirmation SweetAlert2.
11. **Exporter** la liste filtrée en CSV (Blob + `URL.createObjectURL`).
12. Garder l'interface fonctionnelle en **français**, **arabe (RTL)** et **anglais**.

---

## 2. Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `categories.html` | Page complète : filtres, tableau, pagination, 2 modales | 355 lignes |
| `js/categories.js` | Logique CRUD de l'entité Catégories | 244 lignes de code |
| `js/utils.js` | Helpers : IDs, échappement HTML, tri, pagination, CSV, toasts | 221 lignes de code |
| `js/validation.js` | Règles de validation réutilisables | 71 lignes de code |
| `js/translations.js` | Nouvelles clés FR / AR / EN | 53 clés par langue |
| `js/i18n.js` | Traduction des placeholders + événement `langue-changee` | 229 lignes de code |
| `css/style.css` | Section 12 : styles du tableau et des pastilles | section 12 |

> **Règle du projet** : chaque fichier JavaScript reste sous 250 lignes de code, avec un commentaire au-dessus de chaque fonction.

---

## 3. Fonctionnement général

```text
1. L'utilisateur ouvre categories.html (session obligatoire).
2. Les scripts se chargent dans cet ordre :
   storage.js → translations.js → validation.js → utils.js → i18n.js → auth.js → categories.js
3. i18n.js applique la langue sauvegardée (FR par défaut) et la direction (LTR / RTL).
4. auth.js vérifie la session et affiche le nom + le rôle de l'utilisateur.
5. categories.js attend DOMContentLoaded puis lance initialiserPageCategories() :
   - initialiserSiVide() charge data/initial-data.json si le localStorage est vide ;
   - toutRecuperer('categories') lit la liste ;
   - remplirFiltreCouleurs() construit les options du filtre ;
   - afficherTableau() dessine les lignes, le compteur et la pagination ;
   - brancherEvenements() attache tous les écouteurs.
6. Chaque action (recherche, tri, page, formulaire) met à jour l'état
   puis rappelle afficherTableau() : l'affichage est toujours régénéré
   à partir du tableau `categories`.
```

L'état de la page est mémorisé dans des variables globales :

| Variable | Rôle | Valeur initiale |
|----------|------|-----------------|
| `categories` | Liste complète chargée depuis le localStorage | `[]` |
| `pageCourante` | Page affichée | `1` |
| `elementsParPage` | Taille de page (10, 25 ou 50) | `10` |
| `colonneTri` | Colonne utilisée par `sort()` | `'id'` |
| `ordreTri` | Sens du tri | `'asc'` |
| `texteRecherche` | Texte saisi dans la recherche | `''` |
| `couleurFiltree` | Couleur choisie dans le filtre | `''` |
| `idEnEdition` | Catégorie en cours de modification (`null` = création) | `null` |
| `idDetails` | Catégorie affichée dans la modale de détails | `null` |

---

## 4. La page `categories.html`

### 4.1 Layout

La page reprend exactement le layout de `dashboard.html` :

- navbar fixe (logo, nom + rôle, sélecteur de langue, déconnexion) ;
- sidebar avec les 6 liens (le lien actif est mis en surbrillance par `i18n.js`) ;
- voile sombre et bouton hamburger pour le mobile ;
- zone de contenu `<main class="contenu-principal">`.

Seul le contenu central change.

### 4.2 En-tête de page

```html
<div class="titre-page">
  <div>
    <h1 data-i18n="categories">Catégories</h1>
    <p data-i18n="sous_titre_categories">Gérer les catégories de médicaments</p>
  </div>
  <button id="bouton-ajouter" class="btn btn-primary">...</button>
</div>
```

### 4.3 Barre de filtres

Une carte Bootstrap contient 4 contrôles sur une ligne (empilés sur mobile) :

| Contrôle | Id | Rôle |
|----------|----|------|
| Recherche | `recherche` | Filtre en temps réel sur le nom et la description |
| Couleur | `filtre-couleur` | Liste les couleurs réellement présentes |
| Par page | `elements-par-page` | 10 / 25 / 50 |
| Export | `bouton-export` | Télécharge un CSV |

### 4.4 Tableau

```html
<table class="table table-hover align-middle mb-0">
  <thead>
    <tr>
      <th><button class="bouton-tri" data-tri="id">ID <i class="fa-solid fa-sort"></i></button></th>
      <th><button class="bouton-tri" data-tri="nom">Nom ...</button></th>
      <th><button class="bouton-tri" data-tri="description">Description ...</button></th>
      <th><button class="bouton-tri" data-tri="couleur">Couleur ...</button></th>
      <th class="colonne-actions">Actions</th>
    </tr>
  </thead>
  <tbody id="corps-tableau"></tbody>
</table>
```

- Le `<tbody>` est **vide** dans le HTML : il est rempli par `afficherTableau()`.
- Chaque en-tête triable contient un bouton `data-tri` (accessible au clavier).
- La colonne Couleur affiche une **pastille** + le code hexadécimal.
- La colonne Actions contient 3 boutons avec `data-action` et `data-id`
  (`voir`, `modifier`, `supprimer`), lus par délégation d'événements.

### 4.5 Pagination

Le pied de carte contient le compteur `#compteur-categories` et la liste
`#pagination`, remplie par `afficherPagination()`.

### 4.6 Les deux modales

| Modale | Id | Contenu |
|--------|----|---------|
| Formulaire | `modal-categorie` | Nom, Description, Couleur + messages d'erreur |
| Détails | `modal-details` | ID, Nom, Description, Couleur + bouton Modifier |

La modale de formulaire sert **à la création et à la modification** :
seul le titre et les valeurs changent.

### 4.7 Ordre des scripts

```html
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script src="js/storage.js"></script>
<script src="js/translations.js"></script>
<script src="js/validation.js"></script>
<script src="js/utils.js"></script>
<script src="js/i18n.js"></script>
<script src="js/auth.js"></script>
<script src="js/categories.js"></script>
```

Cet ordre est obligatoire : `utils.js` utilise `t()` (défini dans `i18n.js`)
au moment de l'exécution, mais les fonctions doivent exister avant l'appel.
`categories.js` est chargé en dernier car il dépend de tous les autres.

---

## 5. `js/utils.js` — les helpers

Toutes les fonctions sont réutilisables par les étapes suivantes
(médicaments, clients, fournisseurs, ventes).

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `genererId(prefixe, liste)` | Calcule le prochain ID (`CAT-006`) | `forEach`, `parseInt`, `padStart` |
| `echapperHtml(texte)` | Empêche l'injection de HTML | `replace`, regex, objet |
| `ouvrirModal(id)` / `fermerModal(id)` | Ouvre / ferme une modale Bootstrap | `bootstrap.Modal` |
| `afficherToast(icone, titre)` | Notification en haut de l'écran | SweetAlert2 (mode toast) |
| `creerBoutonAction(...)` | Génère un bouton d'action de ligne | `data-*` |
| `trierListe(liste, propriete, ordre)` | Trie **une copie** de la liste | `slice`, `sort`, `localeCompare` |
| `afficherCompteur(...)` | Écrit « Total : X » | `innerHTML` |
| `afficherPagination(...)` | Construit ‹ 1 2 3 › | boucle `for`, `data-page` |
| `mettreAJourFlechesTri(...)` | Affiche la bonne flèche de tri | `querySelectorAll`, `dataset` |
| `confirmerSuppression(...)` | Confirmation SweetAlert2 + action | Promise, `then` |
| `exporterCSV(...)` | Télécharge un CSV | `Blob`, `URL.createObjectURL` |

### 5.1 `genererId()`

```js
function genererId(prefixe, liste) {
  let numeroMax = 0;
  liste.forEach(function (element) {
    const numero = parseInt(String(element.id).split('-')[1], 10);
    if (!isNaN(numero) && numero > numeroMax) {
      numeroMax = numero;
    }
  });
  return prefixe + '-' + String(numeroMax + 1).padStart(3, '0');
}
```

`"CAT-005".split('-')` donne `["CAT", "005"]` : on ne garde que la partie
numérique. `padStart(3, '0')` transforme `6` en `"006"`.

### 5.2 `echapperHtml()`

Les valeurs saisies par l'utilisateur sont insérées dans du HTML via
`innerHTML`. Sans échappement, un nom comme `<img onerror=...>` deviendrait
du code exécuté : `&`, `<`, `>`, `"` et `'` sont donc remplacés.

### 5.3 `trierListe()`

```js
return liste.slice().sort(function (a, b) { ... });
```

- `slice()` crée une copie : le tableau `categories` d'origine n'est pas modifié.
- `sort()` compare deux éléments et renvoie un nombre négatif, nul ou positif.
- `localeCompare()` compare les textes en respectant les accents.

### 5.4 `exporterCSV()`

```js
const contenu = toutesLesLignes.map(function (ligne) {
  return ligne.map(function (valeur) {
    return '"' + String(valeur).replace(/"/g, '""') + '"';
  }).join(';');
}).join('\r\n');
```

- séparateur `;` (le plus fiable avec Excel en français) ;
- guillemets autour de chaque valeur ;
- BOM `\uFEFF` en tête pour qu'Excel reconnaisse l'UTF-8 ;
- lien `<a download>` créé, cliqué, puis supprimé ;
- `URL.revokeObjectURL(url)` libère la mémoire.

---

## 6. `js/validation.js` — les règles

| Fonction | Rôle |
|----------|------|
| `estVide(valeur)` | `true` si le texte ne contient que des espaces |
| `longueurMinimale(valeur, min)` | Vérifie le nombre de caractères |
| `estEmailValide(email)` | Regex simple (réutilisée à l'étape 4) |
| `afficherErreurValidation(champ, zone, message)` | Affiche/cache un message et colore le champ |
| `validerChampObligatoire(...)` | Combine champ vide + longueur minimale |

`validerChampObligatoire()` est utilisée pour le nom (3 caractères minimum)
et la description (obligatoire) :

```js
function verifierNom() {
  return validerChampObligatoire(
    document.getElementById('nom-categorie'),
    document.getElementById('erreur-nom-categorie'),
    3,
    t('erreur_nom_obligatoire'),
    t('erreur_nom_court')
  );
}
```

La validation est branchée sur l'événement `input` : les messages
apparaissent **pendant la saisie** et disparaissent dès que le champ
devient valide.

---

## 7. `js/categories.js` — la logique CRUD

### 7.1 Lecture et filtrage

```js
function filtrerCategories() {
  const recherche = texteRecherche.toLowerCase();

  return categories.filter(function (categorie) {
    const correspondRecherche = categorie.nom.toLowerCase().includes(recherche)
      || categorie.description.toLowerCase().includes(recherche);
    const correspondCouleur = couleurFiltree === ''
      || categorie.couleur === couleurFiltree;
    return correspondRecherche && correspondCouleur;
  });
}
```

- `filter()` renvoie une **nouvelle** liste ;
- `includes('')` vaut toujours `true` : une recherche vide ne filtre rien ;
- la comparaison est faite en minuscules des deux côtés (insensible à la casse).

### 7.2 Affichage du tableau

```js
const filtrees = trierListe(filtrerCategories(), colonneTri, ordreTri);
const nombrePages = Math.max(1, Math.ceil(filtrees.length / elementsParPage));
if (pageCourante > nombrePages) pageCourante = nombrePages;

const debut = (pageCourante - 1) * elementsParPage;
const affichees = filtrees.slice(debut, debut + elementsParPage);
```

- `Math.max(1, ...)` garantit au moins une page, même avec 0 résultat ;
- `Math.ceil()` arrondit au-dessus : 11 éléments → 2 pages ;
- `slice(debut, debut + taille)` extrait la page courante ;
- les lignes sont générées avec `map(creerLigneCategorie).join('')` ;
- si `affichees` est vide, une ligne « Aucune catégorie trouvée »
  occupe les 5 colonnes (`colspan="5"`).

### 7.3 Ligne du tableau

```js
'<td><span class="pastille-couleur" style="background-color:' + couleur + '"></span> '
  + '<span class="valeur-couleur">' + couleur + '</span></td>'
```

La classe `valeur-couleur` force l'affichage `#dc2626` de gauche à droite,
même quand la page est en arabe (sinon le `#` passe à la fin).

### 7.4 Filtre des couleurs

`remplirFiltreCouleurs()` parcourt les catégories et ne garde chaque couleur
qu'une seule fois (`includes` avant `push`). L'option vide correspond à
« Toutes les couleurs ». Si la couleur sélectionnée a disparu après une
suppression, le filtre revient automatiquement à « Toutes les couleurs ».

### 7.5 Création et modification

`ouvrirFormulaire(id)` :

| Appel | `id` | Comportement |
|-------|------|--------------|
| Bouton « Nouvelle catégorie » | `null` | Formulaire vide, titre « Ajouter » |
| Bouton crayon | `'CAT-003'` | Formulaire pré-rempli, titre « Modifier » |

`soumettreFormulaire()` :

```js
const nomValide = verifierNom();
const descriptionValide = verifierDescription();
if (!nomValide || !descriptionValide) return;
```

> **Attention** : les deux validations sont appelées **séparément**.
> Avec `if (!verifierNom() || !verifierDescription())`, la deuxième fonction
> ne s'exécute pas quand la première échoue (court-circuit du `||`), et le
> message de la description ne s'affiche jamais.

En création :

```js
categories.push({ id: genererId('CAT', categories), nom, description, couleur });
```

En modification, `find()` retrouve l'objet et ses propriétés sont mises à jour.
Dans les deux cas : `sauvegarder('categories', categories)` puis réaffichage.

### 7.6 Détails

`ouvrirDetails(id)` utilise `find()`, remplit les 4 champs de la modale
(`textContent` pour le texte, `innerHTML` pour la pastille) puis
`ouvrirModal('modal-details')`. Le bouton « Modifier » de la modale ferme
les détails et ouvre le formulaire pré-rempli.

### 7.7 Suppression

```js
confirmerSuppression(
  t('confirmer_suppression_titre'),
  t('confirmer_suppression_texte'),
  categorie.nom,
  function () {
    categories = categories.filter(function (element) {
      return element.id !== id;
    });
    sauvegarder('categories', categories);
    ...
  }
);
```

SweetAlert2 affiche le nom de la catégorie dans le texte de confirmation.
`filter()` reconstruit la liste **sans** l'élément supprimé.

### 7.8 Tri

```js
if (colonneTri === bouton.dataset.tri) {
  ordreTri = ordreTri === 'asc' ? 'desc' : 'asc';
} else {
  colonneTri = bouton.dataset.tri;
  ordreTri = 'asc';
}
```

- premier clic sur une colonne : tri croissant ;
- clic suivant sur la même colonne : tri décroissant ;
- clic sur une autre colonne : nouveau tri croissant ;
- le tri revient toujours à la page 1.

### 7.9 Pagination

`afficherPagination()` génère :

- un bouton `‹` avec `data-page="page - 1"` ;
- un bouton par page avec `data-page="numero"` ;
- un bouton `›` avec `data-page="page + 1"`.

Les boutons précédent/suivant reçoivent la classe `disabled` sur la première
et la dernière page. Le clic est capté une seule fois sur `#pagination`
(délégation) et ignore les boutons désactivés.

### 7.10 Export CSV

```js
const liste = trierListe(filtrerCategories(), colonneTri, ordreTri);
const entetes = ['ID', t('col_nom'), t('col_description'), t('col_couleur')];
const lignes = liste.map(function (categorie) {
  return [categorie.id, categorie.nom, categorie.description, categorie.couleur];
});
exporterCSV('categories.csv', entetes, lignes);
```

L'export respecte donc **la recherche, le filtre et le tri en cours**, mais
contient toutes les pages (pas seulement les 10 lignes visibles).

### 7.11 Événements

| Élément | Événement | Action |
|---------|-----------|--------|
| `#recherche` | `input` | Mise à jour de `texteRecherche` + affichage |
| `#filtre-couleur` | `change` | Mise à jour de `couleurFiltree` + affichage |
| `#elements-par-page` | `change` | Nouvelle taille de page + retour page 1 |
| `#bouton-export` | `click` | `exporterLesCategories()` |
| `#bouton-ajouter` | `click` | `ouvrirFormulaire(null)` |
| `#formulaire-categorie` | `submit` | `soumettreFormulaire()` |
| `#nom-categorie` | `input` | Validation temps réel |
| `#description-categorie` | `input` | Validation temps réel |
| `#corps-tableau` | `click` (délégation) | voir / modifier / supprimer |
| `#pagination` | `click` (délégation) | changement de page |
| `thead` | `click` (délégation) | tri par colonne |
| `#bouton-modifier-details` | `click` | Détails → formulaire |
| `document` | `langue-changee` | Régénère filtres et lignes traduits |

---

## 8. Internationalisation

### 8.1 Nouvelles clés

Chaque langue reçoit les mêmes clés. Principales familles :

- **page** : `sous_titre_categories`, `nouvelle_categorie`, `rechercher`,
  `filtrer_couleur`, `toutes_couleurs`, `exporter_csv`, `par_page` ;
- **colonnes** : `col_id`, `col_nom`, `col_description`, `col_couleur`, `col_actions` ;
- **formulaire** : `titre_ajouter_categorie`, `titre_modifier_categorie`,
  `placeholder_nom`, `placeholder_description`, `enregistrer`, `annuler`, `fermer` ;
- **détails et actions** : `details_categorie`, `voir`, `modifier`, `supprimer` ;
- **messages** : `erreur_nom_obligatoire`, `erreur_nom_court`,
  `erreur_description_obligatoire`, `categorie_ajoutee`, `categorie_modifiee`,
  `categorie_supprimee`, `csv_exporte`, `confirmer_suppression_titre`,
  `confirmer_suppression_texte`, `oui_supprimer` ;
- **divers** : `total`, `page_precedente`, `page_suivante`, `aucune_categorie`.

### 8.2 Placeholders traduits

`i18n.js` traduit maintenant aussi les attributs :

```html
<input id="recherche" placeholder="Rechercher..."
       data-i18n-placeholder="rechercher">
```

```js
document.querySelectorAll('[data-i18n-placeholder]').forEach(function (element) {
  element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
});
```

### 8.3 Événement `langue-changee`

Le tableau, les infobulles des boutons et les options du filtre sont
construits **en JavaScript** : un simple `traduire()` ne les met pas à jour.
`appliquerLangue()` émet donc un événement personnalisé :

```js
document.dispatchEvent(new CustomEvent('langue-changee'));
```

`categories.js` l'écoute et régénère l'affichage :

```js
document.addEventListener('langue-changee', function () {
  remplirFiltreCouleurs();
  afficherTableau();
});
```

L'interface change de langue **sans recharger la page**.

---

## 9. Styles ajoutés (`css/style.css`, section 12)

| Sélecteur | Rôle |
|-----------|------|
| `.pastille-couleur` | Petit rond coloré devant le code hexadécimal |
| `.valeur-couleur` | Force `#dc2626` en LTR (arabe compris) |
| `.bouton-tri` | En-tête de colonne cliquable, sans style de bouton |
| `.bouton-tri:hover` | Soulignement au survol |
| `.colonne-actions` | Aligne les actions au bord logique (droite en FR, gauche en AR) |
| `.table > :not(caption) > * > *` | Cellules plus compactes : le tableau tient sur un écran moyen |
| `#corps-tableau td:first-child` | Empêche `CAT-001` de passer sur deux lignes |
| `.table td .btn` | Boutons d'action compacts |
| `@media (max-width: 991.98px)` | Cache le code hexadécimal, seule la pastille reste |

Grâce aux propriétés logiques (`margin-inline-end`, `text-align: end`),
la mise en page s'inverse automatiquement en arabe.

---

## 10. Concepts JavaScript utilisés

| Concept | Où | Explication |
|---------|----|-------------|
| `map()` | `afficherTableau()`, `exporterCSV()` | Transforme chaque élément en ligne HTML ou en tableau de valeurs |
| `filter()` | `filtrerCategories()`, suppression | Garde les éléments qui respectent une condition |
| `sort()` | `trierListe()` | Trie la copie de la liste (`slice()` d'abord) |
| `find()` | modification, détails, suppression | Renvoie le **premier** élément dont l'id correspond |
| `slice()` | pagination, copie avant tri | Extrait une portion sans modifier l'original |
| Délégation d'événements | tableau, pagination, en-têtes | Un seul écouteur pour plusieurs boutons via `closest()` |
| `Blob` + `URL.createObjectURL` | export CSV | Crée un fichier en mémoire et un lien de téléchargement |
| SweetAlert2 | toasts et confirmation | Notifications et boîte de dialogue de suppression |
| `async/await` | chargement initial | Attend `initialiserSiVide()` avant de lire les données |

---

## 11. Tests effectués

Tests réalisés dans le navigateur sur `http://localhost:5501/categories.html`,
connecté avec `admin@app.com`.

| # | Test | Résultat |
|---|------|----------|
| 1 | Chargement de la page | 5 catégories, compteur « Total : 5 », 1 page, 0 erreur console |
| 2 | Soumission vide du formulaire | « Le nom est obligatoire » **et** « La description est obligatoire » |
| 3 | Nom de 2 caractères | « Le nom doit contenir au moins 3 caractères » |
| 4 | Correction du nom | Message effacé immédiatement, champ redevenu normal |
| 5 | Création « Vitamines » | ID `CAT-006`, compteur 6, toast de succès, modale fermée |
| 6 | Persistance | `localStorage.categories` contient bien `CAT-006` après rechargement |
| 7 | Tri par nom | Croissant puis décroissant, flèches `fa-sort-up` / `fa-sort-down` |
| 8 | Recherche « anti » | 3 résultats (nom **ou** description), compteur mis à jour |
| 9 | Recherche sans résultat | Ligne « Aucune catégorie trouvée », compteur 0 |
| 10 | Filtre couleur `#8b5cf6` | 1 résultat (Vitamines) |
| 11 | Pagination avec 30 catégories de test | 5 pages de 10, puis 25/page → 2 pages, 50/page → 1 page |
| 12 | Suppression de `CAT-006` | Confirmation SweetAlert2, compteur 5, localStorage nettoyé |
| 13 | Détails `CAT-003` | ID, nom, description et couleur corrects |
| 14 | Modifier depuis les détails | Modale fermée, formulaire pré-rempli, titre « Modifier la catégorie » |
| 15 | Enregistrement d'une modification | Ligne et localStorage mis à jour, toast de succès |
| 16 | Export CSV | `categories.csv` téléchargé (530 octets), BOM UTF-8, séparateur `;` |
| 17 | Langue arabe | `dir="rtl"`, titres, colonnes, aria-label et placeholders traduits |
| 18 | Couleur en arabe | `#dc2626` reste lisible de gauche à droite |
| 19 | Langues FR / EN | Tableau régénéré à chaque changement, sans rechargement |
| 20 | Console et réseau | 0 erreur console, 0 requête en échec |

Après les tests, le `localStorage` a été remis dans son état initial :
5 catégories `CAT-001` à `CAT-005`, identiques à `data/initial-data.json`.

---

## 12. Checklist de validation

- [x] `categories.html` reprend le layout commun (navbar + sidebar + voile).
- [x] Tableau avec les colonnes ID, Nom, Description, Couleur, Actions.
- [x] Bouton « Nouvelle catégorie » qui ouvre une modale.
- [x] Validation du nom (obligatoire, 3 caractères) en temps réel.
- [x] Validation de la description (obligatoire) en temps réel.
- [x] Messages d'erreur affichés sous les champs.
- [x] Création avec un ID généré automatiquement (`CAT-006`).
- [x] Recherche en temps réel sur le nom et la description.
- [x] Filtre par couleur alimenté par les données réelles.
- [x] Tri croissant/décroissant sur les 4 colonnes.
- [x] Pagination 10 / 25 / 50 avec boutons précédent/suivant.
- [x] Modale de détails avec bouton « Modifier ».
- [x] Formulaire de modification pré-rempli.
- [x] Suppression avec confirmation SweetAlert2.
- [x] Export CSV de la liste filtrée et triée.
- [x] Toasts de succès en français, arabe et anglais.
- [x] Traduction complète de la page (FR / AR / EN) et RTL.
- [x] `categories.js` fait moins de 250 lignes de code (244).
- [x] `utils.js` (221) et `validation.js` (71) font moins de 250 lignes.
- [x] Aucune erreur dans la console.

---

## 13. Limites actuelles

1. **Suppression sans contrôle d'usage** : une catégorie peut être supprimée
   même si des médicaments l'utilisent. Le contrôle sera ajouté à l'étape 4
   (ou signalé par un avertissement).
2. **Pas de contrôle de doublon** : deux catégories peuvent porter le même nom.
3. **Modification non annulable** : fermer la modale abandonne les changements,
   il n'y a pas d'historique.
4. **Pagination numérotée complète** : avec beaucoup de données, tous les
   numéros de page s'affichent (pas encore de « … »).
5. **Export CSV uniquement** : l'export PDF est prévu pour les ventes (étape 7).
6. **Données locales** : tout est stocké dans le `localStorage` du navigateur,
   il n'y a pas de serveur ni de base de données.

---

## 14. Tester soi-même

1. Démarrer le serveur local :

   ```powershell
   python -m http.server 5501
   ```

2. Ouvrir `http://localhost:5501`, se connecter avec `admin@app.com` / `admin123`.
3. Aller sur **Catégories** dans la sidebar.
4. Cliquer sur **Nouvelle catégorie**, puis **Enregistrer** sans rien saisir :
   les deux messages d'erreur doivent apparaître.
5. Saisir un nom de 2 lettres, puis un nom valide : le message disparaît.
6. Créer une catégorie et vérifier qu'elle apparaît en fin de tableau.
7. Taper `anti` dans la recherche, puis choisir une couleur dans le filtre.
8. Cliquer sur **Nom**, puis une deuxième fois : l'ordre s'inverse.
9. Changer **Par page** à 25 puis 50.
10. Cliquer sur l'œil d'une ligne, puis **Modifier** dans les détails.
11. Cliquer sur la corbeille et confirmer la suppression.
12. Cliquer sur **Exporter CSV** et ouvrir le fichier dans Excel.
13. Changer la langue en **العربية** : la page passe en RTL.
14. Revenir en **Français**.

---

## 15. Prochaine étape

**Étape 4 — CRUD des Médicaments** :

- champs : nom, catégorie (liste déroulante), fournisseur, prix, quantité, date d'expiration ;
- badge de stock (rupture / faible / correct) ;
- alerte des médicaments expirant bientôt ;
- réutilisation directe de `utils.js`, `validation.js` et du modèle de `categories.js`.

> ⏸️ **En attente de validation de l'étape 3 avant de commencer l'étape 4.**
