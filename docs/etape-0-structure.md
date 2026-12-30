# 📘 Étape 0 — Structure, données initiales et storage

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : ✅ terminée et testée
> **Date** : 15/12/2026
> **Fichiers livrés** : arborescence complète, `data/initial-data.json`, `js/storage.js`, `css/style.css`

---

## 1. 🎯 Objectifs de l'étape

Cette étape prépare les fondations de l'application :

1. Créer tous les dossiers et fichiers prévus dans `docs/structure.md`.
2. Fournir des données de départ réalistes dans `data/initial-data.json`.
3. Créer `js/storage.js` pour charger ces données et les stocker dans le navigateur.
4. Poser la charte graphique de base dans `css/style.css`.
5. Vérifier le tout dans un vrai navigateur, sans erreur dans la console.

À la fin de cette étape, **aucune page HTML n'est encore remplie**. Les données et le stockage sont prêts pour l'étape 1 (authentification).

---

## 2. 📁 Arborescence créée

```text
projet_pharmacie/
├── index.html                  # vide (login à l'étape 1)
├── dashboard.html              # vide (étape 2 puis 8)
├── medicaments.html            # vide (étape 4)
├── categories.html             # vide (étape 3)
├── clients.html                # vide (étape 6)
├── fournisseurs.html           # vide (étape 5)
├── ventes.html                 # vide (étape 7)
│
├── css/
│   └── style.css               # charte graphique de base
│
├── js/
│   ├── auth.js                 # vide (étape 1)
│   ├── i18n.js                 # vide (étape 2)
│   ├── translations.js         # vide (étape 2)
│   ├── storage.js              # ✅ créé à cette étape
│   ├── validation.js           # vide (étape 3)
│   ├── utils.js                # vide (étape 3)
│   ├── dashboard.js            # vide (étape 8)
│   ├── categories.js           # vide (étape 3)
│   ├── medicaments.js          # vide (étape 4)
│   ├── clients.js              # vide (étape 6)
│   ├── fournisseurs.js         # vide (étape 5)
│   └── ventes.js               # vide (étape 7)
│
├── data/
│   └── initial-data.json       # ✅ données de départ
│
├── docs/
│   ├── design.md
│   ├── etapes.md
│   ├── mission.md
│   ├── structure.md
│   └── etape-0-structure.md    # ✅ ce fichier
│
└── README.md                   # vide (étape 9)
```

---

## 3. 🗃️ Données initiales (`data/initial-data.json`)

Le fichier contient un seul objet JSON avec **6 clés**, chacune contenant un tableau :

| Clé | Nombre | Contenu |
|-----|--------|---------|
| `categories` | 5 | Catégories de médicaments |
| `fournisseurs` | 5 | Grossistes répartis au Maroc |
| `medicaments` | 15 | Médicaments courants avec prix et stock |
| `clients` | 8 | Clients avec CIN et coordonnées |
| `ventes` | 10 | Ventes avec leurs articles |
| `users` | 2 | Comptes de connexion |

### 3.1 Catégories

| Champ | Type | Exemple | Rôle |
|-------|------|---------|------|
| `id` | texte | `"CAT-001"` | Identifiant unique |
| `nom` | texte | `"Antalgiques & Antipyrétiques"` | Nom affiché |
| `description` | texte | `"Médicaments contre la douleur..."` | Explication courte |
| `couleur` | texte | `"#dc2626"` | Couleur du badge / filtre |

Les 5 catégories : Antalgiques, Antibiotiques, Anti-inflammatoires, Cardiovasculaire, Digestif & Vitamines.

### 3.2 Fournisseurs

| Champ | Type | Exemple |
|-------|------|---------|
| `id` | texte | `"FOU-001"` |
| `raisonSociale` | texte | `"Pharma Atlas Distribution"` |
| `contact` | texte | `"Yassine El Fassi"` |
| `ville` | texte | `"Casablanca"` |
| `telephone` | texte | `"0661234567"` |
| `email` | texte | `"contact@pharma-atlas.ma"` |
| `adresse` | texte | `"45, boulevard Zerktouni, Casablanca"` |

Les téléphones respectent déjà le futur regex marocain : `0` + `6` ou `7` + 8 chiffres, sans espaces.

### 3.3 Médicaments

| Champ | Type | Exemple | Rôle |
|-------|------|---------|------|
| `id` | texte | `"MED-001"` | Identifiant unique |
| `nom` | texte | `"Doliprane 1000 mg"` | Nom commercial |
| `dci` | texte | `"Paracétamol"` | Dénomination commune internationale |
| `categorieId` | texte | `"CAT-001"` | Lien vers une catégorie |
| `fournisseurId` | texte | `"FOU-001"` | Lien vers un fournisseur |
| `prix` | nombre | `24.50` | Prix en dirhams (MAD) |
| `stock` | nombre | `120` | Quantité disponible |
| `seuilAlerte` | nombre | `30` | Seuil de stock faible |
| `datePeremption` | texte | `"2028-03-31"` | Date au format AAAA-MM-JJ |

Les données permettent de tester les futurs badges :

- **Rupture** : `MED-005` (Amoxil) a un stock de `0`.
- **Stock faible** : `MED-002`, `MED-007` et `MED-012` ont un stock inférieur ou égal à leur seuil.
- **Stock normal** : tous les autres médicaments.

### 3.4 Clients

| Champ | Type | Exemple |
|-------|------|---------|
| `id` | texte | `"CLI-001"` |
| `nom` | texte | `"Youssef El Amrani"` |
| `cin` | texte | `"BE12345"` |
| `telephone` | texte | `"0661122334"` |
| `email` | texte | `"youssef.elamrani@gmail.com"` |
| `adresse` | texte | `"22, rue Ibn Batouta"` |
| `ville` | texte | `"Casablanca"` |
| `dateInscription` | texte | `"2025-11-03"` |

Le champ `ville` a été ajouté pour faciliter le futur filtre par ville de l'étape 6.

Le client `CLI-008` (Khadija Ouazzani) n'a **aucune vente** : il servira à tester le message « Aucune vente » sur sa page détails.

### 3.5 Ventes

| Champ | Type | Exemple |
|-------|------|---------|
| `id` | texte | `"VEN-001"` |
| `date` | texte | `"2026-07-08"` |
| `clientId` | texte | `"CLI-001"` |
| `articles` | tableau | voir ci-dessous |
| `total` | nombre | `68.50` |
| `modePaiement` | texte | `"Espèces"`, `"Carte"` ou `"Chèque"` |

Chaque article contient :

| Champ | Type | Exemple |
|-------|------|---------|
| `medicamentId` | texte | `"MED-001"` |
| `quantite` | nombre | `2` |
| `prixUnitaire` | nombre | `24.50` |
| `sousTotal` | nombre | `49.00` |

Règles respectées dans les données :

- Chaque `clientId` et chaque `medicamentId` existent.
- `sousTotal = quantite × prixUnitaire`.
- `total = somme des sousTotaux`.
- Les 3 modes de paiement sont représentés.
- Les ventes s'étalent de juillet à décembre 2026.
- La vente `VEN-010` est datée du **15/12/2026** pour tester le KPI « Ventes du jour ».
- Total général des ventes : **1 291,50 MAD**.

### 3.6 Utilisateurs

| Champ | Type | Exemple |
|-------|------|---------|
| `id` | texte | `"USR-001"` |
| `nom` | texte | `"Administrateur"` |
| `email` | texte | `"admin@app.com"` |
| `motDePasse` | texte | `"admin123"` |
| `role` | texte | `"Admin"` ou `"User"` |

Comptes fournis :

- `admin@app.com` / `admin123` → rôle **Admin**
- `user@app.com` / `user123` → rôle **User**

> ⚠️ **Remarque pédagogique** : les mots de passe sont stockés en clair. C'est acceptable pour un projet académique sans serveur, mais **jamais** pour une vraie application. En production, on utiliserait un serveur et un mot de passe haché.

---

## 4. 💾 `js/storage.js` — documentation des fonctions

Le fichier est chargé comme un **script classique** :

```html
<script src="js/storage.js"></script>
```

Les fonctions sont donc globales et utilisables par les autres scripts (`auth.js`, `categories.js`, etc.).

### 4.1 Constante `NOMS_ENTITES`

```js
const NOMS_ENTITES = ['categories', 'fournisseurs', 'medicaments', 'clients', 'ventes', 'users'];
```

- **Rôle** : centraliser les noms des clés du `localStorage`.
- **Pourquoi** : éviter les fautes de frappe et faciliter la boucle d'initialisation.
- **Concept JS** : tableau (`Array`) et constante (`const`).

### 4.2 `chargerDonneesInitiales()`

```js
async function chargerDonneesInitiales()
```

| Élément | Description |
|---------|-------------|
| **Rôle** | Télécharge `data/initial-data.json` et le transforme en objet JavaScript. |
| **Paramètres** | Aucun. |
| **Retour** | `Promise<Object|null>` : les données, ou `null` si une erreur survient. |
| **Concepts JS** | `fetch()`, `Promise`, `async/await`, `response.ok`, `response.json()`, `try/catch`. |

**Explication simple :**

1. `fetch('data/initial-data.json')` demande le fichier au serveur.
2. `await` attend la réponse : le navigateur ne bloque pas la page.
3. `reponse.ok` vérifie que le serveur n'a pas renvoyé une erreur (404, 500...).
4. `await reponse.json()` transforme le texte JSON en objet.
5. Si quelque chose échoue, le `catch` affiche l'erreur et renvoie `null` au lieu de planter.

**Exemple :**

```js
const donnees = await chargerDonneesInitiales();
if (donnees !== null) {
  console.log(donnees.medicaments.length); // 15
}
```

### 4.3 `toutRecuperer(nomEntite)`

```js
function toutRecuperer(nomEntite)
```

| Élément | Description |
|---------|-------------|
| **Rôle** | Lit une liste depuis le `localStorage`. |
| **Paramètre** | `nomEntite` (texte) : `'medicaments'`, `'clients'`, etc. |
| **Retour** | `Array` : la liste trouvée, ou `[]` si la clé est absente ou illisible. |
| **Concepts JS** | `localStorage.getItem()`, `JSON.parse()`, `Array.isArray()`, `try/catch`. |

**Explication simple :**

1. `getItem()` renvoie `null` si la clé n'existe pas encore.
2. `JSON.parse()` reconvertit le texte stocké en tableau.
3. Si le texte est corrompu, le `catch` renvoie `[]` pour ne pas casser la page.
4. `Array.isArray()` vérifie qu'on a bien un tableau.

**Exemple :**

```js
const medicaments = toutRecuperer('medicaments');
console.log(medicaments[0].nom); // "Doliprane 1000 mg"
```

### 4.4 `sauvegarder(nomEntite, donnees)`

```js
function sauvegarder(nomEntite, donnees)
```

| Élément | Description |
|---------|-------------|
| **Rôle** | Enregistre une liste complète dans le `localStorage`. |
| **Paramètres** | `nomEntite` (texte), `donnees` (tableau). |
| **Retour** | `boolean` : `true` si l'enregistrement a réussi, sinon `false`. |
| **Concepts JS** | `JSON.stringify()`, `localStorage.setItem()`, `try/catch`. |

**Explication simple :**

1. Le `localStorage` ne stocke que du **texte**.
2. `JSON.stringify()` transforme le tableau en texte JSON.
3. `setItem()` enregistre ce texte sous la clé demandée.
4. Le `catch` gère les erreurs (quota dépassé, navigation privée...).

**Exemple :**

```js
const clients = toutRecuperer('clients');
clients.push({ id: 'CLI-009', nom: 'Nouveau Client' });
sauvegarder('clients', clients);
```

### 4.5 `initialiserSiVide()`

```js
async function initialiserSiVide()
```

| Élément | Description |
|---------|-------------|
| **Rôle** | Charge le JSON si au moins une entité manque dans le `localStorage`. |
| **Paramètres** | Aucun. |
| **Retour** | `Promise<boolean>` : `true` si des données ont été chargées, sinon `false`. |
| **Concepts JS** | `some()`, fonction fléchée, `async/await`, `forEach()`, `Array.isArray()`. |

**Explication simple :**

1. `some()` vérifie si une clé est absente. Il s'arrête dès qu'il en trouve une.
2. Si tout existe déjà, la fonction renvoie `false` sans refaire de `fetch`.
3. Sinon, elle charge le JSON puis remplit **uniquement les clés absentes**.
4. Cela évite d'écraser les données modifiées par l'utilisateur.

**Exemple :**

```js
// À appeler au chargement d'une page, avant d'afficher les données.
await initialiserSiVide();
```

### 4.6 `reinitialiserDonnees()`

```js
async function reinitialiserDonnees()
```

| Élément | Description |
|---------|-------------|
| **Rôle** | Supprime les données métier et recharge le JSON d'origine. |
| **Paramètres** | Aucun. |
| **Retour** | `Promise<boolean>` : `true` si la réinitialisation a réussi, sinon `false`. |
| **Concepts JS** | `localStorage.removeItem()`, `forEach()`, `async/await`. |

**Explication simple :**

1. La fonction charge **d'abord** le JSON.
2. Si le chargement échoue, elle ne supprime rien : les anciennes données restent intactes.
3. Sinon, elle supprime chaque clé puis réécrit les données d'origine.

**Important** : `reinitialiserDonnees()` ne supprime **que** les 6 entités métier. La future session (`currentUser`) et la future langue choisie ne sont pas effacées.

**Exemple :**

```js
await reinitialiserDonnees();
console.log(toutRecuperer('medicaments').length); // 15
```

---

## 5. 🎨 `css/style.css` — charte graphique de base

La section 10 de `design.md` n'étant pas disponible, le fichier a été rédigé à partir des sections 1 et 2 (principes, palette, typographie). Le layout complet (navbar, sidebar, responsive, RTL) sera ajouté à l'étape 2.

### 5.1 Variables globales

```css
:root {
  --couleur-primaire: #16a34a;
  --couleur-primaire-fonce: #059669;
  --couleur-danger: #dc2626;
  /* ... */
}
```

Ces variables évitent de répéter les codes couleur partout.

### 5.2 Composants disponibles

| Classe | Usage |
|--------|-------|
| `.btn.btn-primary` | Bouton principal vert (surcharge Bootstrap) |
| `.card` | Carte blanche avec ombre et coins arrondis |
| `.carte-kpi` | Carte de statistique du dashboard |
| `.table` | Tableau avec en-tête vert |
| `.badge-stock-ok` | Badge vert « en stock » |
| `.badge-stock-faible` | Badge orange « stock faible » |
| `.badge-stock-rupture` | Badge rouge « rupture » |
| `.form-control`, `.form-select` | Champs de formulaire arrondis |
| `.message-erreur` | Message rouge caché, affiché avec `.visible` |
| `.titre-page` | En-tête de page avec titre et bouton |
| `.montant` | Montant en gras et vert |

### 5.3 Préparation RTL

Le fichier utilise des propriétés logiques (`text-align: start`) et contient un bloc `[dir="rtl"]`. Quand `i18n.js` activera l'arabe à l'étape 2, l'interface pourra passer d'un sens de lecture à l'autre sans réécrire tout le CSS.

---

## 6. 🧠 Concepts JavaScript utilisés

| Concept | Explication simple | Où dans le code |
|---------|--------------------|-----------------|
| `fetch()` | Demande un fichier ou une API au serveur | `chargerDonneesInitiales()` |
| `Promise` | Résultat futur d'une opération asynchrone | Retour de `fetch()` |
| `async/await` | Écrit du code asynchrone comme du code normal | `chargerDonneesInitiales()`, `initialiserSiVide()` |
| `try/catch` | Capture les erreurs pour éviter un plantage | Chargement, lecture, sauvegarde |
| `localStorage.getItem()` | Lit une valeur stockée dans le navigateur | `toutRecuperer()` |
| `localStorage.setItem()` | Écrit une valeur dans le navigateur | `sauvegarder()` |
| `localStorage.removeItem()` | Supprime une clé | `reinitialiserDonnees()` |
| `JSON.parse()` | Texte JSON → objet JavaScript | `toutRecuperer()` |
| `JSON.stringify()` | Objet JavaScript → texte JSON | `sauvegarder()` |
| `some()` | Vérifie qu'au moins un élément respecte une condition | `initialiserSiVide()` |
| `forEach()` | Parcourt un tableau | `initialiserSiVide()` |
| `Array.isArray()` | Vérifie qu'une valeur est un tableau | Lecture et initialisation |
| Fonction fléchée | `(nom) => { ... }` : écriture courte d'une fonction | `some()` |
| Paramètre | Valeur reçue par une fonction | `nomEntite`, `donnees` |
| Valeur de retour | Résultat renvoyé par une fonction | `return donnees;` |

---

## 7. ✅ Tests effectués

### 7.1 Validation du JSON

Un script Python a vérifié :

- Les 6 clés et les nombres attendus (5, 5, 15, 8, 10, 2).
- L'unicité des identifiants.
- Les relations `categorieId`, `fournisseurId`, `clientId`, `medicamentId`.
- Les formats de téléphone, CIN, email et dates.
- La cohérence des `sousTotal` et des `total`.
- La présence d'une rupture, de stocks faibles, d'un client sans vente et des 3 modes de paiement.

Résultat : **succès, aucune erreur**.

### 7.2 Test navigateur

Une page temporaire a chargé `js/storage.js` via un serveur HTTP local, puis a exécuté :

```text
initialiserSiVide() : true
categories : 5 élément(s)
fournisseurs : 5 élément(s)
medicaments : 15 élément(s)
clients : 8 élément(s)
ventes : 10 élément(s)
users : 2 élément(s)
sauvegarder/toutRecuperer : 1 élément(s)
reinitialiserDonnees() : true
medicaments après réinitialisation : 15
premier médicament : Doliprane 1000 mg
RESULTAT : OK
```

- **Console** : aucune erreur.
- **localStorage** : les 6 clés contiennent les bons nombres d'éléments.
- La page de test temporaire a été supprimée après validation.

---

## 8. 🧪 Tester soi-même

### 8.1 Lancer un serveur

`fetch()` ne fonctionne pas avec `file://`. Il faut un serveur HTTP :

- **Option A** : VS Code + extension **Live Server** → clic droit sur un fichier HTML → *Open with Live Server*.
- **Option B** : terminal dans le dossier du projet :

```bash
python -m http.server 5500
```

Puis ouvrir `http://localhost:5500` dans le navigateur.

### 8.2 Créer une page de test temporaire

Comme les pages HTML sont encore vides, créer temporairement `test-storage.html` à la racine :

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Test storage</title>
</head>
<body>
  <pre id="resultat">Test en cours...</pre>
  <script src="js/storage.js"></script>
  <script>
    async function tester() {
      await initialiserSiVide();
      document.getElementById('resultat').textContent =
        'Médicaments : ' + toutRecuperer('medicaments').length + '\n' +
        'Clients : ' + toutRecuperer('clients').length + '\n' +
        'Ventes : ' + toutRecuperer('ventes').length;
    }
    tester();
  </script>
</body>
</html>
```

Ouvrir `http://localhost:5500/test-storage.html`, puis **supprimer le fichier** après le test.

### 8.3 Vérifier le localStorage

1. Ouvrir les outils de développement (**F12**).
2. Onglet **Application** (Chrome/Edge) ou **Stockage** (Firefox).
3. Rubrique **Local Storage** → `http://localhost:5500`.
4. Vérifier les clés : `categories`, `fournisseurs`, `medicaments`, `clients`, `ventes`, `users`.

### 8.4 Tester la réinitialisation

Dans la console (sur une page qui charge `storage.js`) :

```js
await reinitialiserDonnees();
toutRecuperer('medicaments').length; // 15
```

---

## 9. 📋 Checklist de validation

- [x] L'arborescence respecte `docs/structure.md`.
- [x] `data/initial-data.json` contient 5 catégories, 15 médicaments, 8 clients, 5 fournisseurs, 10 ventes et 2 utilisateurs.
- [x] Les données sont réalistes (pharmacie marocaine, prix en MAD, villes, CIN, téléphones).
- [x] `chargerDonneesInitiales()` utilise `fetch()`, `async/await` et `try/catch`.
- [x] `toutRecuperer(nomEntite)` lit le `localStorage`.
- [x] `sauvegarder(nomEntite, donnees)` écrit dans le `localStorage`.
- [x] `initialiserSiVide()` charge le JSON si les données manquent.
- [x] `reinitialiserDonnees()` restaure les données d'origine.
- [x] `css/style.css` reprend la palette et la typographie de `design.md`.
- [x] Le chargement a été testé dans un navigateur.
- [x] Aucune erreur dans la console.
- [x] Les fichiers JavaScript restent courts et commentés en français.

---

## 10. ⚠️ Pièges à éviter

1. **Ouvrir les fichiers avec `file://`** : `fetch()` est bloqué. Utiliser Live Server ou `python -m http.server`.
2. **Oublier `await`** devant `initialiserSiVide()` ou `chargerDonneesInitiales()` : on lit les données avant qu'elles soient chargées.
3. **Appeler `JSON.parse()` sur `null`** : toujours vérifier que `getItem()` ne renvoie pas `null`.
4. **Écraser les données** : `initialiserSiVide()` ne remplit que les clés absentes.
5. **Confondre `localStorage` et JSON** : le stockage garde du texte, d'où `JSON.stringify()` et `JSON.parse()`.
6. **Croire que `reinitialiserDonnees()` déconnecte l'utilisateur** : elle ne touche pas à `currentUser` ni à la langue.
7. **Modifier les noms des clés** : `NOMS_ENTITES` doit rester identique aux clés de `initial-data.json`.

---

## 11. ➡️ Prochaine étape

**Étape 1 — Authentification** :

- Remplir `index.html` avec le formulaire de connexion.
- Créer `js/auth.js`.
- Appeler `await initialiserSiVide()` pour charger les utilisateurs.
- Vérifier les identifiants, créer la session `currentUser` et protéger les pages.

Les 3 langues (français, arabe RTL, anglais) seront mises en place à l'**étape 2**, comme prévu dans `docs/etapes.md`.
