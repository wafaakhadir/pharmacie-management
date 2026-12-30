# 📘 Étape 1 — Authentification

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : ✅ terminée et testée
> **Date** : 15/12/2026
> **Fichiers modifiés** : `index.html`, `js/auth.js`, `dashboard.html`, `css/style.css`
> **Documentation** : ce fichier

---

## 1. 🎯 Objectifs de l'étape

1. Créer une page de connexion complète et centrée.
2. Valider l'email et le mot de passe **en temps réel**.
3. Vérifier les identifiants contre la clé `users` du `localStorage`.
4. Enregistrer la session dans `localStorage` sous la clé `currentUser`.
5. Rediriger vers `dashboard.html` après une connexion réussie.
6. Protéger les pages : sans session, retour à `index.html`.
7. Permettre la déconnexion.

---

## 2. 📁 Fichiers de l'étape

| Fichier | Rôle |
|---------|------|
| `index.html` | Page de connexion (formulaire, erreurs, comptes de démonstration) |
| `js/auth.js` | Validation, vérification des identifiants, session, déconnexion |
| `dashboard.html` | Page protégée minimale (sera complétée à l'étape 2) |
| `css/style.css` | Ajout des styles `.page-connexion`, `.carte-connexion`, etc. |
| `data/initial-data.json` | Contient déjà les 2 utilisateurs depuis l'étape 0 |

---

## 3. 🔄 Fonctionnement général

```text
1. L'utilisateur ouvre index.html.
2. storage.js et auth.js sont chargés.
3. initialiserAuthentification() détecte le formulaire de connexion.
4. await initialiserSiVide() charge les utilisateurs dans localStorage.
5. Les événements "input" et "submit" sont branchés.
6. L'utilisateur saisit son email et son mot de passe.
7. Chaque frappe déclenche la validation en temps réel.
8. À la soumission :
   - preventDefault() empêche le rechargement de la page ;
   - les deux champs sont validés ;
   - connecterUtilisateur() cherche l'utilisateur dans "users".
9. Si les identifiants sont corrects :
   - la session est enregistrée dans "currentUser" ;
   - redirection vers dashboard.html.
10. Sinon : message "Email ou mot de passe incorrect."
11. Sur dashboard.html, auth.js vérifie la session :
   - session absente → redirection vers index.html ;
   - session présente → nom et rôle affichés.
12. Le bouton "Se déconnecter" supprime "currentUser" et revient à index.html.
```

---

## 4. 🖥️ Page de connexion (`index.html`)

### 4.1 Structure

- `main.carte-connexion` : carte blanche centrée.
- Logo 💊 **PharmaCare** avec Font Awesome (`fa-capsules`).
- Titre **Connexion** et sous-titre **Gestion de pharmacie**.
- Formulaire `#formulaire-connexion` avec `novalidate` :
  - champ email `#email` ;
  - champ mot de passe `#mot-de-passe` ;
  - zones d'erreur `#erreur-email` et `#erreur-mot-de-passe` ;
  - alerte globale `#erreur-connexion` ;
  - bouton `#bouton-connexion`.
- Bloc **Comptes de démonstration** pour les tests et la soutenance.

`novalidate` désactive les bulles du navigateur : ce sont nos messages personnalisés qui s'affichent.

### 4.2 Accessibilité

- Chaque champ a un `<label for="...">`.
- `autocomplete="username"` et `autocomplete="current-password"`.
- `aria-describedby` relie le champ à sa zone d'erreur.
- `aria-live="polite"` fait lire les erreurs par les lecteurs d'écran.
- L'alerte globale possède `role="alert"`.

### 4.3 Comptes de démonstration

| Email | Mot de passe | Rôle |
|-------|--------------|------|
| `admin@app.com` | `admin123` | Admin |
| `user@app.com` | `user123` | User |

---

## 5. 🔐 Session utilisateur

Après une connexion réussie, le `localStorage` contient :

```json
{
  "id": "USR-001",
  "nom": "Administrateur",
  "email": "admin@app.com",
  "role": "Admin"
}
```

- Clé utilisée : **`currentUser`**.
- Le **mot de passe n'est jamais stocké** dans la session.
- La session est lue avec `localStorage.getItem('currentUser')` et `JSON.parse()`.

---

## 6. 🧩 Documentation des fonctions (`js/auth.js`)

Le fichier fait **221 lignes**, avec un commentaire sur chaque fonction.

### 6.1 Constante `REGEX_EMAIL_CONNEXION`

```js
const REGEX_EMAIL_CONNEXION = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

| Élément | Description |
|---------|-------------|
| **Rôle** | Vérifier qu'un email a un format simple : texte + `@` + texte + `.` + texte. |
| **Concept JS** | Expression régulière (regex). |

### 6.2 `afficherErreurChamp(champ, zoneErreur, message)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Affiche un message sous un champ et colore le champ en rouge. Si `message` est vide, l'erreur est cachée. |
| **Paramètres** | `champ` : input concerné ; `zoneErreur` : div du message ; `message` : texte à afficher. |
| **Retour** | Aucun. |
| **Concepts JS** | `textContent`, `classList.toggle(classe, condition)`. |

`classList.toggle('visible', condition)` ajoute la classe si la condition est vraie, sinon il la retire. Cela évite un `if/else`.

### 6.3 `verifierChampEmail()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Valide le champ email en temps réel. |
| **Paramètres** | Aucun (lit directement le DOM). |
| **Retour** | `boolean` : `true` si l'email est valide. |
| **Concepts JS** | `getElementById()`, `value`, `trim()`, regex `test()`. |

Messages affichés :

- champ vide → « L'email est obligatoire. »
- format incorrect → « Format d'email invalide (ex: admin@app.com). »

### 6.4 `verifierChampMotDePasse()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Valide le mot de passe en temps réel. |
| **Paramètres** | Aucun. |
| **Retour** | `boolean` : `true` si le mot de passe est valide. |
| **Concepts JS** | `getElementById()`, `value`, `length`. |

Messages affichés :

- champ vide → « Le mot de passe est obligatoire. »
- moins de 6 caractères → « Le mot de passe doit contenir au moins 6 caractères. »

### 6.5 `afficherErreurConnexion(message)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Affiche ou cache l'alerte globale du formulaire. |
| **Paramètre** | `message` : texte à afficher (`''` pour cacher). |
| **Retour** | Aucun. |
| **Concepts JS** | `classList.toggle('d-none')` (classe Bootstrap). |

### 6.6 `connecterUtilisateur(email, motDePasse)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Cherche l'utilisateur dans `users` et enregistre la session si les identifiants sont corrects. |
| **Paramètres** | `email` et `motDePasse` saisis. |
| **Retour** | `Promise<boolean>` : `true` si la connexion réussit. |
| **Concepts JS** | `async/await`, `find()`, `toLowerCase()`, `localStorage.setItem()`, `JSON.stringify()`. |

Points importants :

- `await initialiserSiVide()` garantit que les utilisateurs existent.
- `find()` renvoie le premier utilisateur correspondant, sinon `undefined`.
- L'email est comparé en minuscules pour ignorer la casse.
- Seuls `id`, `nom`, `email` et `role` sont enregistrés dans la session.

### 6.7 `verifierSession()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Vérifie qu'une session existe. Sinon, redirige vers `index.html`. |
| **Paramètres** | Aucun. |
| **Retour** | `Object|null` : l'utilisateur connecté, ou `null`. |
| **Concepts JS** | `localStorage.getItem()`, `JSON.parse()`, `window.location.href`, `try/catch`. |

Si le JSON de session est corrompu, la fonction supprime la clé et redirige vers la connexion.

### 6.8 `deconnecter()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Supprime la session et revient à la page de connexion. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `localStorage.removeItem()`, `window.location.href`. |

### 6.9 `afficherInfosSession(utilisateur)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Affiche le nom et le rôle dans `dashboard.html`. |
| **Paramètre** | `utilisateur` : objet de session. |
| **Retour** | Aucun. |
| **Concepts JS** | `getElementById()`, `textContent`. |

La fonction vérifie que les éléments existent avant d'écrire, pour pouvoir être réutilisée sur d'autres pages.

### 6.10 `soumettreConnexion(evenement)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Gère la soumission du formulaire. |
| **Paramètre** | `evenement` : événement `submit`. |
| **Retour** | Aucun (fonction asynchrone). |
| **Concepts JS** | `preventDefault()`, `async/await`, `disabled`, `try/catch`. |

Déroulement :

1. `preventDefault()` empêche le rechargement de la page.
2. Les deux champs sont validés.
3. Le bouton est désactivé et affiche « Connexion... ».
4. `connecterUtilisateur()` est appelé.
5. Succès → redirection vers `dashboard.html`.
6. Échec → message global, bouton réactivé.
7. Erreur inattendue → message générique, bouton réactivé.

### 6.11 `initialiserPageConnexion(formulaire)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Branche les événements du formulaire. |
| **Paramètre** | `formulaire` : élément `#formulaire-connexion`. |
| **Retour** | Aucun. |
| **Concepts JS** | `addEventListener('input')`, `addEventListener('submit')`. |

- `input` sur l'email → `verifierChampEmail`.
- `input` sur le mot de passe → `verifierChampMotDePasse`.
- `submit` → `soumettreConnexion`.

### 6.12 `initialiserAuthentification()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Lance le bon comportement selon la page chargée. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun (fonction asynchrone). |
| **Concepts JS** | `DOMContentLoaded`, `async/await`. |

- Si `#formulaire-connexion` existe → page de connexion : charge les données et branche le formulaire.
- Sinon → page protégée : vérifie la session, affiche l'utilisateur et branche le bouton de déconnexion.

---

## 7. 🛡️ Protection des pages

Toute page qui charge **`storage.js` puis `auth.js`** est protégée automatiquement :

```html
<script src="js/storage.js"></script>
<script src="js/auth.js"></script>
```

- `index.html` est reconnu grâce à son formulaire `#formulaire-connexion`.
- Les autres pages sont considérées comme protégées : `verifierSession()` redirige si `currentUser` est absent.
- `dashboard.html` est la première page protégée. Elle sera complétée à l'étape 2.
- Les futures pages (`medicaments.html`, `clients.html`...) devront inclure ces deux scripts.

**Test effectué** : ouvrir directement `dashboard.html` sans session redirige bien vers `index.html`.

---

## 8. 🎨 Styles de la page de connexion

Ajoutés à la fin de `css/style.css` :

| Classe | Rôle |
|--------|------|
| `.page-connexion` | Fond dégradé vert/bleu et centrage vertical |
| `.carte-connexion` | Carte blanche, coins arrondis, ombre |
| `.logo-pharmacie` | Logo vert centré (réutilisable ailleurs) |
| `.sous-titre-connexion` | Sous-titre gris centré |
| `.comptes-demo` | Bloc d'aide avec les identifiants de test |

Le reste utilise Bootstrap 5 et les composants déjà créés à l'étape 0.

---

## 9. 🧠 Concepts JavaScript utilisés

| Concept | Explication simple | Où |
|---------|--------------------|----|
| Regex | Motif qui vérifie un format de texte | `REGEX_EMAIL_CONNEXION` |
| `test()` | Teste si un texte respecte une regex | `verifierChampEmail()` |
| `addEventListener('input')` | Réagit à chaque frappe | `initialiserPageConnexion()` |
| `addEventListener('submit')` | Réagit à l'envoi du formulaire | `initialiserPageConnexion()` |
| `preventDefault()` | Empêche le rechargement de la page | `soumettreConnexion()` |
| `trim()` | Supprime les espaces autour d'un texte | `verifierChampEmail()` |
| `toLowerCase()` | Met un texte en minuscules | `connecterUtilisateur()` |
| `find()` | Cherche le premier élément qui correspond | `connecterUtilisateur()` |
| `localStorage.getItem()` | Lit la session | `verifierSession()` |
| `localStorage.setItem()` | Enregistre la session | `connecterUtilisateur()` |
| `localStorage.removeItem()` | Supprime la session | `deconnecter()` |
| `JSON.parse()` | Texte JSON → objet | `verifierSession()` |
| `JSON.stringify()` | Objet → texte JSON | `connecterUtilisateur()` |
| `window.location.href` | Change de page | Connexion, déconnexion, protection |
| `classList.toggle()` | Ajoute ou retire une classe | Erreurs, alerte |
| `disabled` | Désactive un bouton | `soumettreConnexion()` |
| `async/await` | Attend une opération asynchrone | `connecterUtilisateur()` |
| `try/catch` | Gère les erreurs | Session et soumission |

---

## 10. ✅ Tests effectués

| Test | Résultat |
|------|----------|
| Email `abc` saisi | Message « Format d'email invalide » + champ rouge |
| Mot de passe `123` saisi | Message « au moins 6 caractères » + champ rouge |
| `admin@app.com` + mauvais mot de passe | Alerte « Email ou mot de passe incorrect. », session vide |
| `admin@app.com` / `admin123` | Redirection vers `dashboard.html`, rôle **Admin** |
| Rechargement du dashboard | Session conservée, nom et rôle toujours affichés |
| Bouton « Se déconnecter » | Retour à `index.html`, session supprimée |
| Accès direct à `dashboard.html` sans session | Redirection vers `index.html` |
| `user@app.com` / `user123` | Redirection vers `dashboard.html`, rôle **User** |
| Console du navigateur | **0 erreur** |

La session enregistrée ne contient pas de mot de passe :

```json
{"id":"USR-001","nom":"Administrateur","email":"admin@app.com","role":"Admin"}
```

---

## 11. 📋 Checklist de validation

- [x] Formulaire de connexion avec email et mot de passe.
- [x] Validation en temps réel de l'email.
- [x] Validation en temps réel du mot de passe (6 caractères minimum).
- [x] Messages d'erreur rouges sous les champs.
- [x] Vérification des identifiants contre `users`.
- [x] Utilisateurs `admin@app.com / admin123` et `user@app.com / user123`.
- [x] Session enregistrée dans `localStorage` sous `currentUser`.
- [x] Redirection vers `dashboard.html` après succès.
- [x] `verifierSession()` protège les pages.
- [x] Bouton de déconnexion fonctionnel.
- [x] Aucune erreur dans la console.
- [x] `auth.js` fait moins de 250 lignes (221 lignes).

---

## 12. ⚠️ Sécurité et limites

- Les mots de passe sont en clair dans `initial-data.json` : c'est **uniquement** pour un projet académique sans serveur.
- Le `localStorage` est modifiable par l'utilisateur : une vraie application utiliserait un serveur, une base de données et des mots de passe hachés.
- Le mot de passe n'est pas stocké dans la session.
- La protection des pages est côté navigateur : elle empêche la navigation normale, pas un utilisateur qui modifierait le `localStorage` manuellement.

---

## 13. 🧪 Tester soi-même

1. Lancer un serveur HTTP :
   - Live Server dans VS Code, ou
   - `python -m http.server 5500` dans le dossier du projet.
2. Ouvrir `http://localhost:5500/index.html`.
3. Tester les erreurs :
   - saisir `abc` dans l'email ;
   - saisir `123` dans le mot de passe.
4. Se connecter avec `admin@app.com / admin123`.
5. Vérifier la redirection vers `dashboard.html`.
6. Ouvrir **F12 → Application → Local Storage** et vérifier la clé `currentUser`.
7. Recharger la page : la session doit rester active.
8. Cliquer sur **Se déconnecter** : retour à la connexion et clé supprimée.
9. Ouvrir directement `http://localhost:5500/dashboard.html` : redirection vers la connexion.

---

## 14. ➡️ Prochaine étape

**Étape 2 — Layout + Navigation + Internationalisation** :

- navbar (logo, utilisateur, rôle, langue, déconnexion) ;
- sidebar avec les 5 entités ;
- menu hamburger responsive ;
- dictionnaires **FR / AR / EN** dans `translations.js` ;
- fonction `traduire()` dans `i18n.js` ;
- support **RTL** pour l'arabe ;
- sauvegarde de la langue dans `localStorage`.

`dashboard.html` sera remplacé par le vrai layout à cette étape.
