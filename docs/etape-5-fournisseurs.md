# Étape 5 — CRUD complet des Fournisseurs

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : terminée et testée
> **Date** : 16/12/2026
> **Fichiers créés/modifiés** : `fournisseurs.html`, `js/fournisseurs.js`, `js/fournisseurs-formulaire.js`, `js/translations-fournisseurs.js`, `js/validation.js`, `css/style.css`, `docs/structure.md`
> **Documentation** : ce fichier

---

## 1. Objectifs de l'étape

1. Construire la page **Fournisseurs** avec le layout commun.
2. **Créer** un fournisseur : raison sociale, contact, ville, téléphone, email, adresse.
3. **Valider par regex** : téléphone marocain (`06`/`07` + 8 chiffres) et email.
4. **Lire** le tableau : ID, Raison sociale, Contact, Téléphone, Email, Ville, Actions.
5. **Rechercher** par raison sociale ou par contact.
6. **Filtrer** par ville (select dynamique) et par initiale de raison sociale.
7. **Trier** par ID, raison sociale et ville.
8. **Paginer** 10 / 25 / 50.
9. **Consulter** les détails dans une modale.
10. **Modifier** avec un formulaire pré-rempli.
11. **Supprimer** avec confirmation SweetAlert2 (bloqué si le fournisseur est utilisé).
12. **Exporter** la liste filtrée en CSV.
13. Rester fonctionnel en **français**, **arabe (RTL)** et **anglais**.

---

## 2. Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `fournisseurs.html` | Page : filtres, tableau 7 colonnes, 2 modales | 427 lignes |
| `js/fournisseurs.js` | Liste, recherche, filtres, tri, pagination, CSV | 224 lignes de code |
| `js/fournisseurs-formulaire.js` | Formulaire, validation regex, détails, suppression | 223 lignes de code |
| `js/translations-fournisseurs.js` | 46 clés FR / AR / EN ajoutées par `Object.assign` | 160 lignes |
| `js/validation.js` | `verifierFormatChamp()` et `verifierTelephoneMarocain()` ajoutés | 175 lignes de code |
| `css/style.css` | Section 14 : tableau, téléphone et email sur une ligne | section 14 |

> **Pourquoi deux fichiers JavaScript ?**
> La règle du projet limite chaque fichier à 250 lignes de code et à un rôle.
> `fournisseurs.js` gère la liste et les filtres, `fournisseurs-formulaire.js`
> gère la saisie, les détails et la suppression (même découpage qu'à l'étape 4).

---

## 3. Fonctionnement général

```text
1. L'utilisateur ouvre fournisseurs.html (session obligatoire).
2. Ordre des scripts :
   storage → translations → translations-fournisseurs → validation → utils
   → i18n → auth → fournisseurs → fournisseurs-formulaire
3. initialiserPageFournisseurs() (fin de fournisseurs.js) :
   - chargerDonnees() : fournisseurs + médicaments (pour le contrôle de suppression) ;
   - remplirFiltreVilles() : villes uniques + datalist du formulaire ;
   - remplirFiltreInitiales() : initiales uniques (A, N, P, S, T...) ;
   - afficherTableau() : lignes, compteur, pagination ;
   - brancherEvenementsListe() et brancherEvenementsFormulaire().
4. Un changement de filtre, de tri ou de page rappelle afficherTableau().
5. Après création / modification / suppression :
   sauvegarder() puis régénération des filtres et du tableau : l'écran
   reflète toujours le localStorage.
```

### 3.1 Modèle de données

```json
{
  "id": "FOU-001",
  "raisonSociale": "Pharma Atlas Distribution",
  "contact": "Yassine El Fassi",
  "ville": "Casablanca",
  "telephone": "0661234567",
  "email": "contact@pharma-atlas.ma",
  "adresse": "45, boulevard Zerktouni, Casablanca"
}
```

| Champ | Type | Rôle |
|-------|------|------|
| `id` | texte | Identifiant `FOU-001`, généré par `genererId('FOU', ...)` |
| `raisonSociale` | texte | Nom légal de l'entreprise |
| `contact` | texte | Personne à contacter |
| `ville` | texte | Ville (sert au filtre dynamique) |
| `telephone` | texte | Numéro marocain nettoyé : 10 chiffres commençant par `06` ou `07` |
| `email` | texte | Adresse email validée par regex |
| `adresse` | texte | Adresse postale complète |

### 3.2 Relation avec les médicaments

Un médicament référence son fournisseur par `fournisseurId` (clé étrangère).
Avant toute suppression, `compterMedicamentsFournisseur(id)` compte les
médicaments liés :

```js
function compterMedicamentsFournisseur(id) {
  return medicaments.filter(function (medicament) {
    return medicament.fournisseurId === id;
  }).length;
}
```

- **0 médicament lié** → confirmation SweetAlert2 puis suppression ;
- **au moins 1 médicament lié** → alerte « Suppression impossible » qui indique
  le nombre de médicaments à modifier d'abord (ex. FOU-001 est utilisé par 4 médicaments).

Cela évite qu'un médicament pointe vers un fournisseur qui n'existe plus.

---

## 4. La page `fournisseurs.html`

### 4.1 Barre de filtres

| Contrôle | Id | Rôle |
|----------|----|------|
| Recherche | `recherche` | Raison sociale **ou** contact, en temps réel |
| Ville | `filtre-ville` | Options générées depuis les villes uniques des données |
| Initiale | `filtre-initiale` | Première lettre de la raison sociale (A, N, P, S, T...) |
| Par page | `elements-par-page` | 10 / 25 / 50 |
| Export CSV | `bouton-export` | `fournisseurs.csv` |

### 4.2 Tableau

7 colonnes :

| Colonne | Triable | Contenu |
|---------|---------|---------|
| ID | oui | `FOU-001` |
| Raison sociale | oui | Nom en gras |
| Contact | non | Personne de contact |
| Téléphone | non | `0661234567` (toujours lisible de gauche à droite) |
| Email | non | `contact@pharma-atlas.ma` (toujours lisible de gauche à droite) |
| Ville | oui | `Casablanca` |
| Actions | — | Voir, Modifier, Supprimer |

Le tableau a une largeur minimale de **960 px** (`.table-fournisseurs`) :
sur mobile, il défile horizontalement dans `.table-responsive` sans déborder
de la page.

### 4.3 Modale de formulaire

6 champs sur une grille Bootstrap :

- Raison sociale (pleine largeur) ;
- Contact et Ville (la ville propose une `datalist` alimentée avec les villes existantes) ;
- Téléphone et Email ;
- Adresse (zone de texte).

Chaque champ possède un `message-erreur` associé (`aria-live="polite"`) et
un `aria-describedby`.

### 4.4 Modale de détails

7 informations : ID, Raison sociale, Contact, Téléphone, Email, Ville, Adresse.
Deux boutons : **Fermer** et **Modifier**.

### 4.5 Scripts

```html
<script src="js/storage.js"></script>
<script src="js/translations.js"></script>
<script src="js/translations-fournisseurs.js"></script>
<script src="js/validation.js"></script>
<script src="js/utils.js"></script>
<script src="js/i18n.js"></script>
<script src="js/auth.js"></script>
<script src="js/fournisseurs.js"></script>
<script src="js/fournisseurs-formulaire.js"></script>
```

`translations-fournisseurs.js` doit venir **après** `translations.js`
(il utilise `TRADUCTIONS`) et **avant** `i18n.js` (qui applique les traductions).

---

## 5. `js/fournisseurs.js` — la liste

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `chargerDonnees()` | Charge fournisseurs + médicaments | `async/await`, `toutRecuperer` |
| `filtrerFournisseurs()` | Recherche + ville + initiale | `filter`, `includes`, `charAt` |
| `creerLigneFournisseur(f)` | HTML d'une ligne | concaténation, `echapperHtml` |
| `afficherTableau()` | Lignes + compteur + pagination | `slice`, `map`, `sort` |
| `remplirSelectFiltre(id, valeurs, texteTous)` | Remplit un select de filtre | `map`, `innerHTML` |
| `remplirFiltreVilles()` | Villes uniques + datalist | **`Set`**, spread, `localeCompare` |
| `remplirFiltreInitiales()` | Initiales uniques | `charAt(0)`, `toUpperCase`, `Set` |
| `compterMedicamentsFournisseur(id)` | Médicaments liés | `filter`, `length` |
| `exporterFournisseurs()` | CSV de la liste filtrée | `map`, `exporterCSV` |
| `brancherEvenementsListe()` | Écouteurs de la liste | délégation |
| `initialiserPageFournisseurs()` | Point d'entrée | `DOMContentLoaded` |

### 5.1 Filtres combinés

```js
return fournisseurs.filter(function (fournisseur) {
  const correspondRecherche = fournisseur.raisonSociale.toLowerCase().includes(recherche)
    || fournisseur.contact.toLowerCase().includes(recherche);
  const correspondVille = villeFiltree === '' || fournisseur.ville === villeFiltree;
  const initiale = fournisseur.raisonSociale.charAt(0).toUpperCase();
  const correspondInitiale = initialeFiltree === '' || initiale === initialeFiltree;

  return correspondRecherche && correspondVille && correspondInitiale;
});
```

Les trois conditions sont reliées par `&&` : un fournisseur doit respecter
**tous** les critères actifs. `charAt(0)` renvoie la première lettre
(« Pharma Atlas » → `P`).

### 5.2 Select dynamique des villes avec `Set`

```js
const villes = [...new Set(fournisseurs.map(function (fournisseur) {
  return fournisseur.ville;
}))].sort(function (a, b) { return a.localeCompare(b, 'fr'); });
```

- `map()` extrait toutes les villes (avec doublons) ;
- `new Set(...)` supprime les doublons : chaque ville n'apparaît qu'une fois ;
- `[...]` (spread) transforme le `Set` en tableau pour pouvoir trier ;
- `sort()` + `localeCompare('fr')` classe alphabétiquement (Fès avant Kénitra...).

La même liste remplit le filtre **et** la `datalist` du formulaire. Après
création, modification ou suppression, `remplirFiltreVilles()` est rappelée :
si une ville n'existe plus, le filtre correspondant est réinitialisé.

### 5.3 Export CSV

`fournisseurs.csv` contient 7 colonnes : ID, Raison sociale, Contact,
Téléphone, Email, Ville, Adresse. Comme pour les autres exports : BOM UTF-8
(pour Excel), séparateur `;`, valeurs entre guillemets.

---

## 6. `js/fournisseurs-formulaire.js`

| Fonction | Rôle |
|----------|------|
| `verifierRaisonSociale()` | Obligatoire, 3 caractères minimum |
| `verifierContact()` | Obligatoire, 3 caractères minimum |
| `verifierVille()` | Obligatoire, 2 caractères minimum |
| `verifierTelephone()` | **Regex** téléphone marocain |
| `verifierEmail()` | **Regex** email standard |
| `verifierAdresse()` | Obligatoire, 5 caractères minimum |
| `viderErreursFormulaire()` | Efface les 6 messages |
| `ouvrirFormulaire(id)` | Création (`null`) ou modification |
| `soumettreFormulaire(e)` | Valide puis enregistre |
| `ouvrirDetails(id)` | Remplit la modale de détails |
| `demanderSuppression(id)` | Contrôle les médicaments liés, puis confirmation |
| `brancherEvenementsFormulaire()` | Écouteurs du formulaire et des détails |

### 6.1 Validation du téléphone marocain

Le helper `verifierTelephoneMarocain()` (dans `validation.js`) nettoie puis
teste le numéro :

```js
// On retire espaces, points et tirets : « 06 12-34.56 78 » devient « 0612345678 ».
const numero = champ.value.replace(/[\s.-]/g, '');
// match() renvoie un tableau si le motif est trouvé, sinon null.
const correspond = numero.match(/^0[67][0-9]{8}$/);
```

Décomposition de la regex `/^0[67][0-9]{8}$/` :

| Élément | Signification |
|---------|---------------|
| `^` | début du texte |
| `0` | le numéro commence par 0 |
| `[67]` | puis 6 ou 7 obligatoirement |
| `[0-9]{8}` | exactement 8 chiffres |
| `$` | fin du texte (rien après) |

| Saisie | Résultat |
|--------|----------|
| `0612345678` | valide |
| `0712345678` | valide (07 accepté) |
| `06 12 34 56 78` | valide (espaces ignorés) |
| `06-12.34.56.78` | valide (tirets et points ignorés) |
| `123` | invalide (trop court, ne commence pas par 06/07) |
| `0812345678` | invalide (ne commence pas par 06/07) |
| `06123456789` | invalide (11 chiffres) |

À l'enregistrement, le numéro est sauvegardé nettoyé
(`.replace(/[\s.-]/g, '')`) pour garder un format unique `0612345678`.

### 6.2 Validation de l'email

`verifierEmail()` réutilise `REGEX_EMAIL` défini dans `validation.js`
(`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) via le helper générique :

```js
function verifierFormatChamp(idChamp, idErreur, regex, messageVide, messageFormat) {
  const valeur = champ.value.trim();
  let message = '';
  if (valeur === '') message = messageVide;
  else if (!regex.test(valeur)) message = messageFormat;
  ...
}
```

- `abc` → invalide (pas de `@`) ;
- `abc@def` → invalide (pas de point dans le domaine) ;
- `contact@pharma.ma` → valide.

### 6.3 Validation complète à l'envoi

```js
const raisonValide = verifierRaisonSociale();
const contactValide = verifierContact();
...
const adresseValide = verifierAdresse();
if (!raisonValide || !contactValide || ... ) return;
```

Comme aux étapes 3 et 4, les 6 validations sont appelées **séparément** avant
le `if` : sinon le court-circuit de `||` empêcherait d'afficher toutes les
erreurs à la fois.

### 6.4 Suppression contrôlée

```js
const nombreMedicaments = compterMedicamentsFournisseur(id);
if (nombreMedicaments > 0) {
  Swal.fire({
    title: t('suppression_impossible'),
    text: t('fournisseur_utilise').replace('{nombre}', nombreMedicaments),
    icon: 'warning',
    confirmButtonText: t('fermer')
  });
  return;
}
```

Le message traduit contient le marqueur `{nombre}`, remplacé par `replace()`
avec le nombre réel de médicaments liés.

---

## 7. Helpers ajoutés dans `js/validation.js`

| Fonction | Rôle | Concept |
|----------|------|---------|
| `verifierFormatChamp(idChamp, idErreur, regex, msgVide, msgFormat)` | Champ non vide + format regex | `regex.test()` |
| `verifierTelephoneMarocain(idChamp, idErreur, msgVide, msgFormat)` | Téléphone 06/07 + 8 chiffres | `replace()` + `match()` |

---

## 8. Internationalisation

### 8.1 Nouveau fichier de traductions

`translations-fournisseurs.js` ajoute **46 clés** aux trois dictionnaires
existants avec `Object.assign()` :

```js
Object.assign(TRADUCTIONS.fr, {
  nouveau_fournisseur: 'Nouveau fournisseur',
  col_raison_sociale: 'Raison sociale',
  ...
});
```

> **Note (étape 6)** : les 25 clés communes avec les clients (téléphone, email,
> ville, adresse, filtres `filtrer_ville` / `filtrer_initiale`, messages
> d'erreur associés et `suppression_impossible`) ont été déplacées dans
> `js/translations-commun.js`, chargé avant `translations-fournisseurs.js`.
> Ce fichier conserve **21 clés** propres aux fournisseurs.

### 8.2 Nouvelles clés (46 à l'origine)

- **page** : `sous_titre_fournisseurs`, `nouveau_fournisseur` ;
- **colonnes** : `col_raison_sociale`, `col_contact`, `col_telephone`,
  `col_email`, `col_ville`, `col_adresse` (+ `col_id`, `col_actions` existants) ;
- **filtres** : `filtrer_ville`, `toutes_villes`, `filtrer_initiale`,
  `toutes_initiales` ;
- **tableau** : `aucun_fournisseur` ;
- **formulaire** : `titre_ajouter_fournisseur`, `titre_modifier_fournisseur`,
  `details_fournisseur`, `champ_raison_sociale`, `champ_contact`, `champ_ville`,
  `champ_telephone`, `champ_email`, `champ_adresse`, `placeholder_raison_sociale`,
  `placeholder_contact`, `placeholder_ville`, `placeholder_telephone`,
  `placeholder_email`, `placeholder_adresse` ;
- **erreurs** : `erreur_raison_sociale_obligatoire`, `erreur_raison_sociale_courte`,
  `erreur_contact_obligatoire`, `erreur_contact_court`, `erreur_ville_obligatoire`,
  `erreur_ville_courte`, `erreur_telephone_obligatoire`, `erreur_telephone_format`,
  `erreur_email_obligatoire`, `erreur_email_format`, `erreur_adresse_obligatoire`,
  `erreur_adresse_courte` ;
- **succès / confirmation** : `fournisseur_ajoute`, `fournisseur_modifie`,
  `fournisseur_supprime`, `confirmer_suppression_fournisseur`,
  `suppression_impossible`, `fournisseur_utilise`.

### 8.3 RTL

- téléphone et email portent la classe `.valeur-ltr`
  (`direction: ltr; unicode-bidi: isolate`) dans le tableau et les détails ;
- les filtres, en-têtes, messages et boutons sont traduits ;
- le changement de langue régénère les deux filtres et le tableau
  (événement `langue-changee`).

---

## 9. Styles ajoutés (`css/style.css`, section 14)

| Sélecteur | Rôle |
|-----------|------|
| `.table-fournisseurs` | Largeur minimale de 960 px, défilement horizontal |
| `.cellule-telephone`, `.cellule-email` | Téléphone et email sur une seule ligne |

Les cellules d'ID réutilisent `.cellule-id` (déjà défini à la section 13).

---

## 10. Concepts JavaScript utilisés

| Concept | Où | Explication |
|---------|----|-------------|
| Regex + `test()` | `verifierFormatChamp` | Vérifie le format d'un email |
| Regex + `match()` | `verifierTelephoneMarocain` | Vérifie `06`/`07` + 8 chiffres |
| `replace()` + regex | Nettoyage du téléphone | Supprime espaces, points et tirets |
| Select dynamique | `remplirFiltreVilles` | Options construites depuis les données |
| `Set()` + spread | Villes et initiales uniques | Supprime les doublons |
| `sort()` + `localeCompare` | Tri des villes | Ordre alphabétique français |
| `charAt(0)` + `toUpperCase()` | Filtre par initiale | Première lettre de la raison sociale |
| Relation par clé étrangère | `compterMedicamentsFournisseur` | Bloque la suppression d'un fournisseur utilisé |
| `filter()` | recherche + filtres | Trois critères simultanés |
| `map()` | lignes, options, CSV | Transforme une liste en HTML ou valeurs |
| `find()` | formulaire, détails | Retrouve un fournisseur par son id |
| `slice()` | pagination | Extrait la page courante |
| Délégation | tableau, pagination, en-têtes | Un écouteur pour plusieurs boutons |
| SweetAlert2 | toasts, confirmation, alerte | Notifications et blocage de suppression |

---

## 11. Tests effectués

Tests dans le navigateur sur `http://localhost:5501/fournisseurs.html`,
connecté avec `admin@app.com`.

| # | Test | Résultat |
|---|------|----------|
| 1 | Chargement | 5 fournisseurs, 5 lignes, 0 erreur console |
| 2 | Villes dynamiques | Agadir, Casablanca, Fès, Marrakech, Tanger + datalist (5) |
| 3 | Initiales dynamiques | N, P, S, T |
| 4 | Envoi du formulaire vide | 6 messages d'erreur |
| 5 | Téléphone `123`, `0812345678`, `06123456789` | Format refusé |
| 6 | Téléphone `0612345678`, `0712345678`, `06 12 34 56 78`, `06-12.34.56.78` | Accepté |
| 7 | Email `abc`, `abc@def` | Format refusé |
| 8 | Email `contact@pharma.ma`, `a@b.co` | Accepté |
| 9 | Création « Atlas Test Pharma » | `FOU-006`, téléphone stocké `0661998877`, total 6 |
| 10 | Filtres mis à jour | Ville « Rabat » et initiale « A » ajoutées, datalist 6 |
| 11 | Détails | 7 champs corrects, téléphone en direction `ltr` |
| 12 | Modifier depuis les détails | Formulaire pré-rempli, titre « Modifier le fournisseur » |
| 13 | Enregistrement de la modification | Ville « Kénitra », téléphone `0700112233` |
| 14 | Filtre ville Kénitra | 1 résultat : Atlas Test Pharma |
| 15 | Filtre initiale A / P | A → 1 (Atlas Test), P → 1 (Pharma Atlas) |
| 16 | Recherche `karim` (contact) | 1 résultat : Atlas Test Pharma |
| 17 | Recherche `pharma` (raison sociale) | 5 résultats |
| 18 | Combinaison Casablanca + P | 1 résultat : Pharma Atlas Distribution |
| 19 | Tri raison sociale | Croissant puis décroissant corrects (ordre français) |
| 20 | Tri ville | Agadir → Tanger puis Tanger → Agadir |
| 21 | Pagination 25 | 6 lignes affichées, retour à 10 |
| 22 | Suppression de FOU-001 (lié) | Bloquée : « utilisé par 4 médicament(s) », 6 fournisseurs conservés |
| 23 | Suppression de FOU-006 (libre) | Confirmation, total 5, filtres A et Kénitra retirés |
| 24 | Export CSV | `fournisseurs.csv`, BOM `EF BB BF`, 6 lignes × 7 colonnes |
| 25 | Langue arabe | `dir="rtl"`, en-têtes, filtres et boutons traduits |
| 26 | Téléphone en arabe | Direction `ltr` conservée |
| 27 | Langue anglaise | « Suppliers », « Company name », « All cities » |
| 28 | Tableau sur fenêtre étroite | Défilement horizontal interne (960 px / 475 px), page sans débordement |
| 29 | Console et réseau | 0 erreur, 0 requête en échec |

Les données ont été remises dans leur état initial après les tests :
5 fournisseurs `FOU-001` à `FOU-005`, langue `fr`, session admin.

---

## 12. Checklist de validation

- [x] `fournisseurs.html` reprend le layout commun.
- [x] Création avec raison sociale, contact, ville, téléphone, email, adresse.
- [x] Validation regex du téléphone : `0612345678` valide, `123` invalide.
- [x] Validation regex de l'email.
- [x] Téléphone saisi avec espaces/tirets/points accepté et nettoyé.
- [x] Tableau 7 colonnes : ID, Raison sociale, Contact, Téléphone, Email, Ville, Actions.
- [x] Recherche par raison sociale **ou** contact.
- [x] Filtre par ville (select dynamique) fonctionnel.
- [x] Filtre par initiale de raison sociale fonctionnel.
- [x] Tri par raison sociale et par ville (et ID).
- [x] Pagination 10 / 25 / 50.
- [x] Modale de détails.
- [x] Formulaire de modification pré-rempli.
- [x] Suppression avec SweetAlert2, bloquée si des médicaments sont liés.
- [x] Export CSV avec toutes les colonnes (adresse incluse).
- [x] Traduction FR / AR / EN et RTL (téléphone et email en LTR).
- [x] Aucun fichier JavaScript au-delà de 250 lignes de code.
- [x] Aucune erreur console.

---

## 13. Limites actuelles

1. **Doublons non contrôlés** : deux fournisseurs peuvent avoir la même raison
   sociale ou le même email.
2. **Pas de fiche PDF** pour les fournisseurs (non demandée à cette étape).
3. **Ville en texte libre** : la `datalist` aide la saisie mais n'impose pas
   une ville existante (« Casablanca » et « casablanca » créeraient deux entrées).
4. **Suppression des catégories** : le même contrôle des médicaments liés n'a
   pas encore été ajouté sur la page Catégories.
5. **Données locales** : tout est stocké dans le `localStorage`.

---

## 14. Tester soi-même

1. Démarrer le serveur : `python -m http.server 5501`.
2. Se connecter avec `admin@app.com` / `admin123`.
3. Ouvrir **Fournisseurs** dans la barre latérale.
4. Vérifier les 5 fournisseurs et les filtres Ville / Initiale.
5. Cliquer sur **Nouveau fournisseur**, puis **Enregistrer** sans rien saisir :
   6 messages d'erreur apparaissent.
6. Saisir le téléphone `123` puis `0612345678` : l'erreur de format apparaît
   puis disparaît. Tester aussi `06 12 34 56 78`.
7. Saisir l'email `abc` puis `contact@pharma.ma`.
8. Remplir un fournisseur complet avec une nouvelle ville et enregistrer.
9. Vérifier que la nouvelle ville apparaît dans le filtre Ville, et la nouvelle
   initiale dans le filtre Initiale.
10. Ouvrir les détails, cliquer sur **Modifier**, changer la ville, enregistrer.
11. Tester la recherche (raison sociale et contact), les filtres Ville et
    Initiale, puis le tri Raison sociale et Ville.
12. Cliquer sur **Supprimer** pour FOU-001 : alerte « Suppression impossible »
    (4 médicaments liés).
13. Supprimer le fournisseur créé à l'étape 8 et confirmer.
14. Exporter le CSV et l'ouvrir dans Excel.
15. Passer en **العربية** puis revenir en **Français**.

---

## 15. Prochaine étape

**Étape 6 — CRUD des Clients** :

- champs : nom, CIN, téléphone, email, adresse (+ date d'inscription) ;
- validation du **CIN marocain** (2 lettres + 5 chiffres), du téléphone et de l'email ;
- tableau : ID, Nom, CIN, Téléphone, Email, Actions ;
- recherche par nom ou CIN ; filtres par initiale et par ville ; tri par nom et date d'inscription ;
- **page détails avec historique des ventes** du client (`filter()` sur `ventes` par `clientId`),
  et message « Aucune vente » si le client n'a rien acheté.

> ⏸️ **En attente de validation de l'étape 5 avant de commencer l'étape 6.**
