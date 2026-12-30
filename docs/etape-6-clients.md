# Étape 6 — CRUD complet des Clients

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : terminée et testée
> **Date** : 16/12/2026
> **Fichiers créés/modifiés** : `clients.html`, `js/clients.js`, `js/clients-historique.js`, `js/clients-formulaire.js`, `js/translations-commun.js`, `js/translations-clients.js`, `js/translations-fournisseurs.js`, `fournisseurs.html`, `css/style.css`, `docs/structure.md`
> **Documentation** : ce fichier

---

## 1. Objectifs de l'étape

1. Construire la page **Clients** avec le layout commun.
2. **Créer** un client : nom, CIN, téléphone, email, ville, adresse.
3. **Valider** le **CIN marocain** (2 lettres + 5 chiffres), le téléphone et l'email.
4. **Lire** le tableau : ID, Nom, CIN, Téléphone, Email, Inscription, Actions.
5. **Rechercher** par nom ou par CIN.
6. **Filtrer** par ville (select dynamique) et par initiale de nom.
7. **Trier** par nom et par date d'inscription (et ID).
8. **Paginer** 10 / 25 / 50.
9. **Consulter** les détails avec l'**historique des ventes** du client (`filter()` sur `ventes` par `clientId`).
10. Afficher **« Aucune vente »** pour un client sans vente.
11. **Modifier** avec un formulaire pré-rempli.
12. **Supprimer** avec confirmation SweetAlert2 (bloqué si le client a des ventes).
13. **Exporter** la liste filtrée en CSV.
14. Rester fonctionnel en **français**, **arabe (RTL)** et **anglais**.

---

## 2. Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `clients.html` | Page : filtres, tableau 7 colonnes, 2 modales (formulaire + détails/historique) | 469 lignes |
| `js/clients.js` | Liste, recherche, filtres, tri, pagination, CSV | 227 lignes de code |
| `js/clients-historique.js` | Historique des ventes dans la modale de détails | 103 lignes de code |
| `js/clients-formulaire.js` | Formulaire, validation CIN/téléphone/email, détails, suppression | 232 lignes de code |
| `js/translations-commun.js` | **Nouveau** : clés partagées entre entités (25 à l'origine, 30 après l'étape 7) | 109 lignes |
| `js/translations-clients.js` | 27 clés propres aux clients à l'origine (22 après l'étape 7) | 89 lignes |
| `js/translations-fournisseurs.js` | Allégé : 21 clés propres aux fournisseurs | 86 lignes |
| `css/style.css` | Section 15 : tableau clients, CIN, tableau de l'historique | section 15 |

> **Pourquoi trois fichiers JavaScript ?**
> La règle du projet limite chaque fichier à 250 lignes de code et à un rôle.
> `clients.js` gère la liste, `clients-formulaire.js` la saisie et les détails,
> `clients-historique.js` uniquement l'historique des ventes.

### 2.1 Refactoring des traductions

Les clients et les fournisseurs partagent de nombreux textes (téléphone, email,
ville, adresse, filtres ville/initiale, erreurs de validation associées).
Plutôt que de les recopier, un fichier **`translations-commun.js`** a été créé :

```text
translations.js → translations-commun.js → translations-fournisseurs.js  (page Fournisseurs)
                                         → translations-clients.js       (page Clients)
```

- `translations-commun.js` : 25 clés × 3 langues à l'étape 6 ;
- `translations-fournisseurs.js` : 21 clés propres (raison sociale, contact...) ;
- `translations-clients.js` : 27 clés propres (CIN, inscription, historique...).

> **Note (étape 7)** : les 5 clés d'historique de ventes (`col_vente`, `col_date`,
> `col_articles`, `col_paiement`, `col_total`) étant aussi utiles à la page Ventes,
> elles ont été déplacées dans `translations-commun.js` (30 clés). `translations-clients.js`
> conserve 22 clés propres aux clients.

`fournisseurs.html` a été mis à jour pour charger `translations-commun.js` avant
`translations-fournisseurs.js` ; la page a été retestée en FR / AR / EN.

---

## 3. Fonctionnement général

```text
1. L'utilisateur ouvre clients.html (session obligatoire).
2. Ordre des scripts :
   storage → translations → translations-commun → translations-clients → validation
   → utils → i18n → auth → clients → clients-historique → clients-formulaire
3. initialiserPageClients() (fin de clients.js) :
   - chargerDonnees() : clients + ventes + médicaments (noms des articles) ;
   - remplirFiltreVilles() : villes uniques + datalist du formulaire ;
   - remplirFiltreInitiales() : initiales uniques (A, F, H, K, M, S, Y) ;
   - afficherTableau() : lignes, compteur, pagination ;
   - brancherEvenementsListe() et brancherEvenementsFormulaire().
4. Après création / modification / suppression :
   sauvegarder() puis régénération des filtres et du tableau.
5. « Voir » sur un client : ouvrirDetails() remplit la modale puis appelle
   afficherHistoriqueVentes(id) (clients-historique.js).
```

### 3.1 Modèle de données

```json
{
  "id": "CLI-001",
  "nom": "Youssef El Amrani",
  "cin": "BE12345",
  "telephone": "0661122334",
  "email": "youssef.elamrani@gmail.com",
  "adresse": "22, rue Ibn Batouta",
  "ville": "Casablanca",
  "dateInscription": "2025-11-03"
}
```

| Champ | Type | Rôle |
|-------|------|------|
| `id` | texte | Identifiant `CLI-001`, généré par `genererId('CLI', ...)` |
| `nom` | texte | Nom complet du client |
| `cin` | texte | CIN marocain normalisé en majuscules (`AB12345`) |
| `telephone` | texte | Numéro marocain nettoyé (`06`/`07` + 8 chiffres) |
| `email` | texte | Adresse email validée par regex |
| `adresse` | texte | Adresse postale |
| `ville` | texte | Ville (filtre dynamique + datalist) |
| `dateInscription` | texte | Date ISO `AAAA-MM-JJ`, **ajoutée automatiquement** à la création |

`dateInscription` vaut `dateAuFormatIso(0)` (aujourd'hui) lors de la création,
puis n'est jamais modifiée : `Object.assign(client, valeurs)` ne contient pas
cette clé.

### 3.2 Relation client → ventes

Chaque vente possède un `clientId`. L'historique d'un client s'obtient avec
`filter()` :

```js
function ventesDuClient(idClient) {
  return ventes.filter(function (vente) {
    return vente.clientId === idClient;
  }).sort(function (a, b) {
    // localeCompare inverse l'ordre : la date la plus récente passe devant.
    return b.date.localeCompare(a.date);
  });
}
```

Chaque vente contient des `articles` (`medicamentId`, `quantite`,
`prixUnitaire`, `sousTotal`). Pour afficher des noms lisibles, `decrireArticles()`
fait le lien article → médicament avec `find()` :

```text
VEN-005 | 19/09/2026 | Voltarène 75 mg ×1, Magné B6 ×1 | Carte   | 82,00 MAD
VEN-001 | 08/07/2026 | Doliprane 1000 mg ×2, Vitascorbol 500 mg ×1 | Espèces | 68,50 MAD
```

Le total des achats est calculé avec `reduce()` :

```js
const total = liste.reduce(function (somme, vente) {
  return somme + vente.total;
}, 0);
```

### 3.3 Suppression contrôlée

`compterVentesClient(id)` (dans `clients.js`) filtre les ventes par `clientId` :

- **0 vente** (ex. CLI-008, Khadija Ouazzani) → confirmation SweetAlert2 puis suppression ;
- **au moins 1 vente** (ex. CLI-004) → alerte « Suppression impossible » :
  « Ce client a 1 vente(s) enregistrée(s). Supprimez d'abord ces ventes avant de le supprimer. »

Cela évite qu'une vente pointe vers un client supprimé.

---

## 4. La page `clients.html`

### 4.1 Barre de filtres

| Contrôle | Id | Rôle |
|----------|----|------|
| Recherche | `recherche` | Nom **ou** CIN, en temps réel |
| Ville | `filtre-ville` | Options générées depuis les villes uniques |
| Initiale | `filtre-initiale` | Première lettre du nom (A, F, H, K, M, S, Y) |
| Par page | `elements-par-page` | 10 / 25 / 50 |
| Export CSV | `bouton-export` | `clients.csv` |

### 4.2 Tableau

7 colonnes :

| Colonne | Triable | Contenu |
|---------|---------|---------|
| ID | oui | `CLI-001` |
| Nom | oui | Nom complet en gras |
| CIN | non | `BE12345` (toujours lisible de gauche à droite) |
| Téléphone | non | `0661122334` |
| Email | non | `youssef.elamrani@gmail.com` |
| Date d'inscription | oui | `03/11/2025` |
| Actions | — | Voir, Modifier, Supprimer |

> La colonne **Date d'inscription** a été ajoutée aux 6 colonnes du plan pour
> rendre visible le tri par date d'inscription demandé.

Le tableau a une largeur minimale de **940 px** (`.table-clients`) et défile
horizontalement dans `.table-responsive` sur les écrans étroits.
Le script cible `#tableau-clients thead` pour le tri, car la modale de détails
contient elle aussi un `thead` (celui de l'historique).

### 4.3 Modale de formulaire

6 champs sur une grille Bootstrap :

- Nom complet (pleine largeur) ;
- CIN et Téléphone ;
- Email et Ville (la ville propose une `datalist` alimentée dynamiquement) ;
- Adresse (zone de texte) ;
- un texte d'aide rappelle que la date d'inscription est automatique.

### 4.4 Modale de détails + historique

- 8 informations : ID, Nom, CIN, Téléphone, Email, Ville, Adresse, Date d'inscription ;
- un séparateur `<hr>` ;
- titre **Historique des ventes** avec un badge du nombre de ventes ;
- à droite : **Total des achats** calculé avec `reduce()` ;
- tableau de l'historique : N° vente, Date, Articles, Paiement, Total ;
- si le client n'a aucune vente : le tableau est masqué (`d-none`) et le message
  **« Aucune vente »** s'affiche ;
- boutons **Fermer** et **Modifier** (ouvre le formulaire pré-rempli).

### 4.5 Scripts

```html
<script src="js/storage.js"></script>
<script src="js/translations.js"></script>
<script src="js/translations-commun.js"></script>
<script src="js/translations-clients.js"></script>
<script src="js/validation.js"></script>
<script src="js/utils.js"></script>
<script src="js/i18n.js"></script>
<script src="js/auth.js"></script>
<script src="js/clients.js"></script>
<script src="js/clients-historique.js"></script>
<script src="js/clients-formulaire.js"></script>
```

---

## 5. `js/clients.js` — la liste

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `chargerDonnees()` | Charge clients, ventes et médicaments | `async/await`, `toutRecuperer` |
| `filtrerClients()` | Recherche nom/CIN + ville + initiale | `filter`, `includes` |
| `creerLigneClient(client)` | HTML d'une ligne | concaténation, `echapperHtml`, `formaterDate` |
| `afficherTableau()` | Lignes + compteur + pagination | `slice`, `map`, `sort` |
| `remplirSelectFiltre(...)` | Remplit un select de filtre | `map`, `innerHTML` |
| `remplirFiltreVilles()` | Villes uniques + datalist | `Set`, spread, `localeCompare` |
| `remplirFiltreInitiales()` | Initiales uniques | `charAt(0)`, `toUpperCase`, `Set` |
| `compterVentesClient(id)` | Nombre de ventes liées | `filter`, `length` |
| `exporterClients()` | CSV de la liste filtrée | `map`, `exporterCSV` |
| `brancherEvenementsListe()` | Écouteurs de la liste | délégation |
| `initialiserPageClients()` | Point d'entrée | `DOMContentLoaded` |

### 5.1 Recherche nom ou CIN

```js
const correspondRecherche = client.nom.toLowerCase().includes(recherche)
  || client.cin.toLowerCase().includes(recherche);
```

Les deux côtés sont passés en minuscules : `ab12345` retrouve donc le client
dont le CIN est `AB12345`.

### 5.2 Export CSV

`clients.csv` contient 8 colonnes : ID, Nom, CIN, Téléphone, Email, Ville,
Adresse, Date d'inscription (format ISO `AAAA-MM-JJ`). BOM UTF-8, séparateur
`;`, valeurs entre guillemets.

---

## 6. `js/clients-historique.js`

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `trouverNomMedicament(idMedicament)` | Id d'article → nom du médicament | `find` (données liées) |
| `ventesDuClient(idClient)` | Ventes du client, plus récente d'abord | `filter`, `sort` |
| `decrireArticles(vente)` | « Doliprane 1000 mg ×2, ... » | `map`, `join` |
| `creerLigneHistorique(vente)` | HTML d'une ligne de vente | `echapperHtml`, `formaterDate`, `formaterPrix` |
| `afficherHistoriqueVentes(idClient)` | Remplit la modale (tableau, badge, total, message vide) | `filter`, `reduce`, `classList.toggle` |

```js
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
  ...
}
```

Quand la langue change (`langue-changee`), si `idDetails` est renseigné, le
total et le nombre de ventes sont régénérés dans la nouvelle langue.

---

## 7. `js/clients-formulaire.js`

| Fonction | Rôle |
|----------|------|
| `verifierNomClient()` | Obligatoire, 3 caractères minimum |
| `verifierCin()` | **Regex** CIN marocain |
| `verifierTelephoneClient()` | Téléphone 06/07 + 8 chiffres (helper partagé) |
| `verifierEmailClient()` | Email (helper partagé, `REGEX_EMAIL`) |
| `verifierVilleClient()` | Obligatoire, 2 caractères minimum |
| `verifierAdresseClient()` | Obligatoire, 5 caractères minimum |
| `viderErreursFormulaire()` | Efface les 6 messages |
| `ouvrirFormulaire(id)` | Création (`null`) ou modification |
| `soumettreFormulaire(e)` | Valide puis enregistre |
| `ouvrirDetails(id)` | Remplit la modale + appelle `afficherHistoriqueVentes(id)` |
| `demanderSuppression(id)` | Contrôle les ventes liées, puis confirmation |
| `brancherEvenementsFormulaire()` | Écouteurs du formulaire et des détails |

### 7.1 Validation du CIN marocain

```js
// CIN marocain : 2 lettres (majuscules ou minuscules) puis 5 chiffres.
const REGEX_CIN = /^[A-Za-z]{2}[0-9]{5}$/;

function verifierCin() {
  return verifierFormatChamp('cin-client', 'erreur-cin-client', REGEX_CIN,
    t('erreur_cin_obligatoire'), t('erreur_cin_format'));
}
```

| Saisie | Résultat |
|--------|----------|
| `AB12345` | valide |
| `ab12345` | valide, enregistré `AB12345` |
| `12345` | invalide (pas de lettres) |
| `A12345` | invalide (une seule lettre) |
| `AB1234` | invalide (4 chiffres) |
| `AB123456` | invalide (6 chiffres) |
| `AB1234C` | invalide (lettre à la place d'un chiffre) |
| `12345AB` | invalide (ordre inversé) |

À l'enregistrement : `cin: document.getElementById('cin-client').value.trim().toUpperCase()`.

### 7.2 Validation complète à l'envoi

```js
const nomValide = verifierNomClient();
const cinValide = verifierCin();
const telephoneValide = verifierTelephoneClient();
const emailValide = verifierEmailClient();
const villeValide = verifierVilleClient();
const adresseValide = verifierAdresseClient();
if (!nomValide || !cinValide || ...) return;
```

Les 6 validations sont appelées **séparément** avant le `if` pour afficher
toutes les erreurs en même temps (pas de court-circuit).

### 7.3 Création et modification

```js
if (idEnEdition === null) {
  // La date d'inscription est fixée automatiquement au jour de la création.
  clients.push(Object.assign(
    { id: genererId('CLI', clients), dateInscription: dateAuFormatIso(0) },
    valeurs
  ));
  afficherToast('success', t('client_ajoute'));
} else {
  const client = clients.find(function (element) { return element.id === idEnEdition; });
  if (client !== undefined) {
    // Object.assign ne touche pas à dateInscription : elle est conservée.
    Object.assign(client, valeurs);
    afficherToast('success', t('client_modifie'));
  }
}
```

---

## 8. Internationalisation

### 8.1 Fichiers de traductions

| Fichier | Clés / langue | Contenu |
|---------|---------------|---------|
| `translations.js` | (étape 2-3) | Textes communs de l'application |
| `translations-commun.js` | 30 | Champs partagés : téléphone, email, ville, adresse, filtres ville/initiale, erreurs, `suppression_impossible`, colonnes de l'historique des ventes |
| `translations-clients.js` | 22 | CIN, inscription, historique des ventes, messages clients |
| `translations-fournisseurs.js` | 21 | Spécifique fournisseurs |

### 8.2 Nouvelles clés clients (27 à l'origine, 22 après déplacement à l'étape 7)

- **page** : `sous_titre_clients`, `nouveau_client` ;
- **colonnes** : `col_cin`, `col_inscription`, `col_vente`, `col_date`, `col_articles`, `col_paiement`, `col_total` ;
- **formulaire** : `champ_nom_client`, `placeholder_nom_client`, `champ_cin`, `placeholder_cin`, `aide_inscription`, `titre_ajouter_client`, `titre_modifier_client` ;
- **erreurs** : `erreur_cin_obligatoire`, `erreur_cin_format` ;
- **détails / historique** : `details_client`, `historique_ventes`, `total_achats`, `aucune_vente` ;
- **succès / confirmation** : `client_ajoute`, `client_modifie`, `client_supprime`, `confirmer_suppression_client`, `client_utilise`.

### 8.3 RTL

- CIN, téléphone, email, dates et montants portent `.valeur-ltr` dans le
  tableau, les détails et l'historique ;
- changer de langue pendant que la modale de détails est ouverte régénère le
  total des achats (« مجموع المشتريات : 223,50 MAD » puis « Total purchases : 223,50 MAD ») ;
- les filtres, en-têtes, titres et messages sont traduits.

---

## 9. Styles ajoutés (`css/style.css`, section 15)

| Sélecteur | Rôle |
|-----------|------|
| `.table-clients` | Largeur minimale de 940 px, défilement horizontal |
| `.cellule-cin` | CIN sur une seule ligne |
| `.table-historique` | Tableau de l'historique : largeur minimale 560 px dans la modale |
| `.table-historique td` | Cellules alignées verticalement au centre |

Le tableau réutilise `.cellule-telephone`, `.cellule-email`, `.cellule-date`,
`.cellule-id` (sections 13-14) et `.valeur-ltr`.

---

## 10. Concepts JavaScript utilisés

| Concept | Où | Explication |
|---------|----|-------------|
| `filter()` pour l'historique | `ventesDuClient` | Garde les ventes dont `clientId` correspond au client |
| Relations entre entités | `ventesDuClient`, `trouverNomMedicament`, `compterVentesClient` | client → ventes → médicaments (clés étrangères) |
| Affichage de données liées | `creerLigneHistorique` | Ids remplacés par noms de médicaments et dates formatées |
| `reduce()` | total des achats | Additionne `vente.total` en une valeur |
| Regex + `test()` | `verifierCin` | 2 lettres + 5 chiffres |
| Regex + `match()` | `verifierTelephoneMarocain` | Téléphone 06/07 + 8 chiffres (réutilisé) |
| `toUpperCase()` | enregistrement du CIN | Normalise `ab12345` en `AB12345` |
| `Set()` + spread | villes et initiales uniques | Supprime les doublons des filtres |
| `localeCompare` | tri des ventes et des villes | Ordre alphabétique / chronologique |
| `slice()` | pagination | Extrait la page courante |
| `classList.toggle()` | message « Aucune vente » | Affiche ou masque selon le nombre de ventes |
| `Object.assign()` | création / modification | Fusionne les valeurs sans écraser `dateInscription` |
| Délégation | tableau, pagination, en-têtes | Un seul écouteur pour plusieurs boutons |
| SweetAlert2 | toasts, confirmation, alerte | Notifications et blocage de suppression |

---

## 11. Tests effectués

Tests dans le navigateur sur `http://localhost:5501/clients.html`,
connecté avec `admin@app.com`.

| # | Test | Résultat |
|---|------|----------|
| 1 | Chargement | 8 clients, 8 lignes, 0 erreur console |
| 2 | Villes dynamiques | Agadir, Casablanca, Fès, Marrakech, Rabat, Tanger + datalist (6) |
| 3 | Initiales dynamiques | A, F, H, K, M, S, Y |
| 4 | Envoi du formulaire vide | 6 messages d'erreur |
| 5 | CIN `AB12345`, `ab12345` | Accepté |
| 6 | CIN `12345`, `A12345`, `AB1234`, `AB123456`, `AB1234C`, `12345AB` | Format refusé |
| 7 | Téléphone `123` | Format refusé |
| 8 | Email `abc` | Format refusé |
| 9 | Création « Test Client » | `CLI-009`, CIN `AB12345` (majuscules), tél. `0677889900`, date `2026-12-16` |
| 10 | Filtres mis à jour | Ville « Oujda », initiale « T », datalist 7 |
| 11 | Détails CLI-001 (2 ventes) | VEN-005 et VEN-001 (plus récente d'abord), articles nommés, total 150,50 MAD |
| 12 | Détails CLI-008 (0 vente) | Tableau masqué, message « Aucune vente », badge 0, total vide |
| 13 | Détails CLI-009 (0 vente) | Message « Aucune vente » |
| 14 | Modifier depuis les détails | Formulaire pré-rempli, titre « Modifier le client » |
| 15 | Enregistrement de la modification | Ville « Tétouan », email modifié, date d'inscription conservée |
| 16 | Filtre ville Tétouan | 1 résultat : Test Client |
| 17 | Filtre ville Casablanca | 2 résultats : Youssef El Amrani, Salma Idrissi |
| 18 | Casablanca + initiale Y / S | 1 résultat chacun |
| 19 | Filtre initiale K | 2 résultats : Karim Tazi, Khadija Ouazzani |
| 20 | Recherche nom `fatima` | 1 résultat : Fatima Zahra Bennani |
| 21 | Recherche CIN `CD67` (partiel) | 1 résultat : Mohamed Alaoui |
| 22 | Recherche CIN `BE12345` / `ab12345` | 1 résultat chacun (insensible à la casse) |
| 23 | Tri nom | Croissant puis décroissant corrects (ordre français) |
| 24 | Tri date d'inscription | 03/11/2025 → 16/12/2026 puis ordre inverse |
| 25 | Pagination 25 | 9 lignes affichées, retour à 10 |
| 26 | Suppression CLI-004 (1 vente) | Bloquée : « Ce client a 1 vente(s) enregistrée(s)... », 9 clients conservés |
| 27 | Suppression CLI-009 (0 vente) | Confirmation, total 8, filtres Tétouan et T retirés |
| 28 | Export CSV | `clients.csv`, BOM `EF BB BF`, 9 lignes × 8 colonnes |
| 29 | Langue arabe | `dir="rtl"`, tableau, filtres, modale et historique traduits |
| 30 | Total en arabe (modale ouverte) | « مجموع المشتريات : 223,50 MAD » |
| 31 | Langue anglaise | « Customers », « Registered on », « Sales history », « Total purchases » |
| 32 | Retour au français | Titre, total et historique en français, langue `fr` |
| 33 | CIN en arabe | Direction `ltr` conservée |
| 34 | Page Fournisseurs après refactoring | 5 lignes, en-têtes FR/AR corrects, 0 erreur |
| 35 | Console et réseau | 0 erreur, 0 requête en échec |

Les données ont été remises dans leur état initial après les tests :
8 clients `CLI-001` à `CLI-008`, 10 ventes, langue `fr`, session admin.

---

## 12. Checklist de validation

- [x] `clients.html` reprend le layout commun.
- [x] Création avec nom, CIN, téléphone, email, ville, adresse.
- [x] Validation CIN : `AB12345` valide, `12345` invalide.
- [x] Validation téléphone et email (helpers réutilisés de l'étape 5).
- [x] Date d'inscription ajoutée automatiquement à la création.
- [x] Tableau : ID, Nom, CIN, Téléphone, Email, Inscription, Actions.
- [x] Recherche par nom **ou** CIN.
- [x] Filtre par ville (select dynamique) et par initiale.
- [x] Tri par nom et par date d'inscription (et ID).
- [x] Pagination 10 / 25 / 50.
- [x] Page détails avec **historique des ventes** du client (`filter()` sur `clientId`).
- [x] Message **« Aucune vente »** pour un client sans vente.
- [x] Historique : noms des médicaments (données liées), dates formatées, total des achats (`reduce()`).
- [x] Formulaire de modification pré-rempli.
- [x] Suppression avec SweetAlert2, bloquée si le client a des ventes.
- [x] Export CSV avec toutes les colonnes.
- [x] Traduction FR / AR / EN et RTL (CIN, téléphone, email en LTR).
- [x] Aucun fichier JavaScript au-delà de 250 lignes de code.
- [x] Aucune erreur console.

---

## 13. Limites actuelles

1. **Détails en modale** : le plan parle de « page détails » ; comme aux étapes
   précédentes, les détails s'affichent dans une modale (avec l'historique complet).
2. **Doublons non contrôlés** : deux clients peuvent avoir le même CIN ou le même email.
3. **Ville en texte libre** : la `datalist` aide la saisie mais n'impose pas une ville existante.
4. **Ventes non modifiables ici** : pour supprimer un client ayant des ventes, il
   faudra d'abord supprimer ses ventes à l'étape 7.
5. **Catégories** : le contrôle des médicaments liés à la suppression n'est toujours
   pas ajouté sur la page Catégories.
6. **Données locales** : tout est stocké dans le `localStorage`.

---

## 14. Tester soi-même

1. Démarrer le serveur : `python -m http.server 5501`.
2. Se connecter avec `admin@app.com` / `admin123`.
3. Ouvrir **Clients** dans la barre latérale.
4. Cliquer sur **Nouveau client**, puis **Enregistrer** sans rien saisir :
   6 messages d'erreur apparaissent.
5. Tester le CIN : `12345` (refusé), `AB12345` (accepté), `ab12345` (accepté et
   enregistré en majuscules).
6. Créer un client complet avec une nouvelle ville ; vérifier que la ville et
   l'initiale apparaissent dans les filtres.
7. Cliquer sur **Voir** pour **Youssef El Amrani** (CLI-001) : l'historique
   affiche VEN-005 et VEN-001, le total 150,50 MAD.
8. Cliquer sur **Voir** pour **Khadija Ouazzani** (CLI-008) : message « Aucune vente ».
9. Modifier le client créé depuis les détails, changer sa ville, enregistrer.
10. Tester recherche (nom et CIN), filtres Ville et Initiale, tri Nom et Date d'inscription.
11. Essayer de supprimer **Youssef El Amrani** : alerte « Suppression impossible ».
12. Supprimer le client créé à l'étape 6 et confirmer.
13. Exporter le CSV et l'ouvrir dans Excel.
14. Passer en **العربية** puis revenir en **Français**.

---

## 15. Prochaine étape

**Étape 7 — CRUD des Ventes** :

- formulaire multi-lignes (**panier**) : sélection du client, ajout de médicaments
  (select + quantité + bouton « Ajouter »), tableau du panier, mode de paiement
  (Espèces, Carte, Chèque), total calculé avec `reduce()` ;
- validation : au moins 1 article, **stock suffisant** pour chaque médicament ;
- **logique métier** : décrémenter le stock à la création, le remettre à la
  suppression, ne pas le décrémenter deux fois lors d'une modification ;
- tableau : ID, Date, Client, Nombre d'articles, Total, Mode de paiement, Actions ;
- recherche par nom de client ou ID vente ; filtres par période (date début/fin)
  et par mode de paiement ; tri par date et par total ;
- détails avec liste des articles + **facture PDF** (jsPDF), export CSV.

> ⏸️ **En attente de validation de l'étape 6 avant de commencer l'étape 7.**
