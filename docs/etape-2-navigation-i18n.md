# 📘 Étape 2 — Layout, navigation et internationalisation (i18n)

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : ✅ terminée et testée
> **Date** : 15/12/2026
> **Fichiers créés/modifiés** : `dashboard.html`, `js/translations.js`, `js/i18n.js`, `css/style.css`
> **Documentation** : ce fichier

---

## 1. 🎯 Objectifs de l'étape

1. Créer le **layout commun** de l'application : navbar fixe + sidebar + zone de contenu.
2. Afficher le **nom** et le **rôle** de l'utilisateur connecté dans la navbar.
3. Ajouter un **sélecteur de langue** FR / AR / EN.
4. Traduire toute l'interface avec la fonction `traduire()`.
5. Passer la page en **RTL** quand la langue est l'arabe.
6. Sauvegarder la langue dans le `localStorage` (clé `langue`).
7. Rendre la sidebar **responsive** : menu hamburger sur mobile (< 768 px).
8. Mettre en surbrillance le **lien de la page actuelle**.

---

## 2. 📁 Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `dashboard.html` | Squelette du layout : navbar, sidebar, contenu | — |
| `js/translations.js` | Dictionnaires des 3 langues (`TRADUCTIONS`) | 85 lignes |
| `js/i18n.js` | Traduction, RTL, menu mobile, lien actif | 222 lignes |
| `css/style.css` | Styles navbar, sidebar, responsive et RTL | section 11 |

Les 5 pages des entités (`medicaments.html`, `categories.html`, `clients.html`, `fournisseurs.html`, `ventes.html`) sont encore vides : elles seront construites aux étapes 3 à 7.

---

## 3. 🔄 Fonctionnement général

```text
1. L'utilisateur se connecte sur index.html.
2. auth.js enregistre la session puis redirige vers dashboard.html.
3. dashboard.html charge les scripts dans cet ordre :
   storage.js → translations.js → i18n.js → auth.js
4. i18n.js attend DOMContentLoaded puis lance initialiserInterface().
5. La langue est lue dans localStorage (ou "fr" par défaut).
6. appliquerLangue() :
   - sauvegarde la langue ;
   - règle <html lang=".."> et <html dir=".."> ;
   - traduit les éléments data-i18n ;
   - met à jour le sigle du bouton (FR / AR / EN).
7. auth.js lance ensuite initialiserAuthentification() :
   - vérifie la session (redirection si absente) ;
   - affiche le nom et le rôle ;
   - branche le bouton de déconnexion.
8. Au clic sur une langue, le menu déroulant appelle appliquerLangue().
9. Au clic sur le hamburger, la sidebar coulisse depuis le bord de l'écran.
```

L'ordre des scripts est important : `i18n.js` doit être chargé avant `auth.js` pour que les traductions soient prêtes quand la session s'affiche.

---

## 4. 🖥️ Le layout (`dashboard.html`)

### 4.1 Structure HTML

```html
<header class="navbar-app"> ... </header>   <!-- fixe en haut -->
<aside class="sidebar-app" id="sidebar"> ... </aside>  <!-- fixe sur le côté -->
<div class="voile-sidebar" id="voile-sidebar"></div>   <!-- fond sombre mobile -->
<main class="contenu-principal"> ... </main>           <!-- contenu de la page -->
```

- La navbar fait **64 px** de haut (`--hauteur-navbar`).
- La sidebar fait **250 px** de large (`--largeur-sidebar`).
- Le contenu reçoit `margin-inline-start: 250px` : il commence après la sidebar.
- `margin-inline-start` est une propriété **logique** : elle vaut `margin-left` en LTR et `margin-right` en RTL.

### 4.2 Navbar

| Élément | Détail |
|---------|--------|
| Bouton hamburger | `#bouton-menu`, visible uniquement sur mobile (`d-md-none`) |
| Logo | Icône `fa-capsules` + **PharmaCare**, lien vers le dashboard |
| Nom utilisateur | `#nom-utilisateur`, rempli par `auth.js` |
| Badge rôle | `#role-utilisateur`, rempli par `auth.js` |
| Langue | Bouton `#bouton-langue` + menu `#menu-langues` (Bootstrap dropdown) |
| Déconnexion | `#bouton-deconnexion`, branché par `auth.js` |

Le menu déroulant utilise `data-bs-toggle="dropdown"` : c'est **Bootstrap JS** qui l'ouvre. Le fichier `bootstrap.bundle.min.js` est donc chargé sur le dashboard.

### 4.3 Sidebar

Six liens avec une icône Font Awesome :

| Lien | Icône | Page |
|------|-------|------|
| Tableau de bord | `fa-tachometer-alt` | `dashboard.html` |
| Médicaments | `fa-pills` | `medicaments.html` |
| Catégories | `fa-folder` | `categories.html` |
| Clients | `fa-users` | `clients.html` |
| Fournisseurs | `fa-truck` | `fournisseurs.html` |
| Ventes | `fa-shopping-cart` | `ventes.html` |

Chaque lien porte la classe `.lien-sidebar`. La page actuelle reçoit en plus la classe `.actif` (fond blanc, texte vert).

### 4.4 Contenu

Le dashboard contient pour l'instant :

- un titre et un sous-titre ;
- une carte de bienvenue ;
- une carte « Accès rapide » avec 5 boutons.

Les cartes KPI et les graphiques seront ajoutés à l'**étape 8**.

---

## 5. 🌍 Internationalisation (`js/translations.js`)

### 5.1 Principe

Tous les textes sont stockés dans un objet `TRADUCTIONS` :

```js
const TRADUCTIONS = {
  fr: { medicaments: 'Médicaments', ... },
  ar: { medicaments: 'الأدوية', ... },
  en: { medicaments: 'Medicines', ... }
};
```

La **même clé** existe dans les 3 langues. Pour ajouter un texte traduit :

1. ajouter la clé dans les 3 objets ;
2. mettre l'attribut sur l'élément HTML :

```html
<span data-i18n="medicaments">Médicaments</span>
```

Le texte écrit dans le HTML sert de valeur par défaut (si JavaScript est désactivé).

### 5.2 Clés disponibles

| Clé | Français | Arabe | Anglais |
|-----|----------|-------|---------|
| `menu_principal` | Menu principal | القائمة الرئيسية | Main menu |
| `tableau_de_bord` | Tableau de bord | لوحة التحكم | Dashboard |
| `medicaments` | Médicaments | الأدوية | Medicines |
| `categories` | Catégories | الفئات | Categories |
| `clients` | Clients | العملاء | Customers |
| `fournisseurs` | Fournisseurs | الموردون | Suppliers |
| `ventes` | Ventes | المبيعات | Sales |
| `deconnexion` | Déconnexion | تسجيل الخروج | Log out |
| `langue` | Langue | اللغة | Language |
| `ouvrir_menu` | Ouvrir le menu | فتح القائمة | Open menu |
| `fermer_menu` | Fermer le menu | إغلاق القائمة | Close menu |
| `sous_titre_dashboard` | Vue d'ensemble… | نظرة عامة… | Overview… |
| `carte_bienvenue_titre` | Bienvenue dans PharmaCare | مرحباً بك… | Welcome to PharmaCare |
| `carte_bienvenue_texte` | Utilisez le menu… | استخدم القائمة… | Use the menu… |
| `carte_etape_texte` | Les cartes KPI… | ستُضاف… | KPI cards… |
| `acces_rapide` | Accès rapide | وصول سريع | Quick access |

### 5.3 Attributs traduits

| Attribut HTML | Effet |
|---------------|-------|
| `data-i18n="cle"` | Remplace le **texte** de l'élément |
| `data-i18n-aria-label="cle"` | Remplace l'attribut **aria-label** |

Exemple : le bouton hamburger a `data-i18n-aria-label="ouvrir_menu"` pour que les lecteurs d'écran annoncent le bon texte dans chaque langue.

---

## 6. 🧩 Documentation des fonctions (`js/i18n.js`)

Le fichier fait **222 lignes**, avec un commentaire au-dessus de chaque fonction.

### 6.1 Constantes

| Constante | Valeur | Rôle |
|-----------|--------|------|
| `LANGUE_PAR_DEFAUT` | `'fr'` | Langue utilisée à la première visite |
| `CLE_LANGUE` | `'langue'` | Clé de sauvegarde dans le localStorage |
| `LANGUES_DISPONIBLES` | `['fr', 'ar', 'en']` | Langues autorisées |
| `langueActive` | `'fr'` | Langue utilisée par `t()` |

### 6.2 `recupererLangue()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Lit la langue sauvegardée et vérifie qu'elle est autorisée. |
| **Paramètres** | Aucun. |
| **Retour** | `string` : `'fr'`, `'ar'` ou `'en'`. |
| **Concepts JS** | `localStorage.getItem()`, `includes()`. |

Si la valeur est absente ou inconnue (par exemple `"es"`), la fonction renvoie `'fr'`.

### 6.3 `t(cle)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Renvoie la traduction d'une clé dans la langue active. |
| **Paramètre** | `cle` : nom du texte (ex. `'medicaments'`). |
| **Retour** | `string` : texte traduit, ou la clé si elle n'existe pas. |
| **Concepts JS** | Objet, accès par crochets, opérateur `\|\|`. |

Cette fonction sera réutilisée plus tard pour les messages d'erreur des formulaires.

### 6.4 `traduire()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Parcourt le DOM et remplace tous les textes traduisibles. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `querySelectorAll()`, `forEach()`, `dataset`, `textContent`. |

Deux sélecteurs sont traités :

- `[data-i18n]` → `element.textContent = t(element.dataset.i18n)` ;
- `[data-i18n-aria-label]` → `setAttribute('aria-label', ...)`.

### 6.5 `appliquerDirection(langue)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Règle la langue et le sens de lecture du document. |
| **Paramètre** | `langue` : `'fr'`, `'ar'` ou `'en'`. |
| **Retour** | Aucun. |
| **Concepts JS** | `document.documentElement.lang`, `.dir`, opérateur ternaire. |

```js
document.documentElement.dir = langue === 'ar' ? 'rtl' : 'ltr';
```

### 6.6 `mettreAJourBoutonLangue(langue)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Affiche le sigle de la langue et coche le bon choix dans le menu. |
| **Paramètre** | `langue` : langue active. |
| **Retour** | Aucun. |
| **Concepts JS** | `textContent`, `classList.toggle(classe, condition)`, `dataset`. |

Le bouton affiche `FR`, `AR` ou `EN` en majuscules (`langue.toUpperCase()`), et l'élément du menu correspondant reçoit la classe `.actif`.

### 6.7 `appliquerLangue(langue)`

| Élément | Description |
|---------|-------------|
| **Rôle** | Applique complètement une langue. |
| **Paramètre** | `langue` : `'fr'`, `'ar'` ou `'en'`. |
| **Retour** | Aucun. |
| **Concepts JS** | `localStorage.setItem()`, appels de fonctions. |

Étapes internes :

1. refuser une langue inconnue ;
2. mettre à jour `langueActive` ;
3. sauvegarder dans le localStorage ;
4. appliquer la direction (LTR / RTL) ;
5. traduire la page ;
6. mettre à jour le bouton.

### 6.8 `initialiserSelecteurLangue()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Branche le clic sur les 3 choix de langue. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `addEventListener()`, **délégation d'événements**, `closest()`. |

Un **seul** écouteur est posé sur `#menu-langues` (le parent) au lieu d'un écouteur par bouton. C'est la délégation d'événements : l'événement remonte du bouton cliqué vers le parent.

### 6.9 `ouvrirMenuMobile()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Ajoute les classes qui font apparaître la sidebar et le voile. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `classList.add()`, `setAttribute('aria-expanded', 'true')`. |

Classes ajoutées :

- `.ouverte` sur la sidebar ;
- `.visible` sur le voile ;
- `.menu-ouvert` sur `<body>` (bloque le défilement derrière le menu).

### 6.10 `fermerMenuMobile()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Retire les classes ajoutées par l'ouverture. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `classList.remove()`, `setAttribute('aria-expanded', 'false')`. |

### 6.11 `basculerMenuMobile()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Ouvre le menu s'il est fermé, le ferme s'il est ouvert. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `classList.contains()`, `if/else`. |

### 6.12 `initialiserMenuMobile()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Branche le hamburger, le voile et les liens de la sidebar. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `addEventListener()`, délégation d'événements. |

- clic sur le hamburger → `basculerMenuMobile` ;
- clic sur le voile → `fermerMenuMobile` ;
- clic sur un lien de la sidebar → fermeture du menu (utile sur mobile).

La fonction vérifie que les éléments existent (`if (bouton === null ...)`) : elle peut donc être chargée sur une page sans sidebar sans provoquer d'erreur.

### 6.13 `mettreAJourLienActif()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Met en surbrillance le lien de la page actuelle. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `location.pathname`, `split()`, `getAttribute()`, `classList.toggle()`. |

```js
const pageActuelle = window.location.pathname.split('/').pop() || 'dashboard.html';
```

Le lien dont le `href` correspond à la page reçoit `.actif` et `aria-current="page"`.

### 6.14 `initialiserInterface()`

| Élément | Description |
|---------|-------------|
| **Rôle** | Point d'entrée du fichier. |
| **Paramètres** | Aucun. |
| **Retour** | Aucun. |
| **Concepts JS** | `DOMContentLoaded`. |

Elle appelle : `appliquerLangue(recupererLangue())`, `initialiserSelecteurLangue()`, `initialiserMenuMobile()` et `mettreAJourLienActif()`.

---

## 7. 🔁 RTL et propriétés logiques

Le passage en arabe se fait **sans dupliquer le CSS** grâce aux propriétés logiques :

| Propriété physique | Équivalent logique | Comportement |
|--------------------|--------------------|--------------|
| `margin-left` | `margin-inline-start` | gauche en LTR, droite en RTL |
| `padding-left/right` | `padding-inline` | s'inverse |
| `left` | `inset-inline-start` | s'inverse |
| `text-align: left` | `text-align: start` | s'inverse |

La sidebar utilise `inset-inline-start: 0` : elle est donc à gauche en français et à droite en arabe.

Cas particuliers corrigés à la main :

```css
[dir="rtl"] .table thead th { text-align: right; }

[dir="rtl"] .dropdown-menu-end { right: auto; left: 0; }
```

Le second corrige le menu Bootstrap, qui est fourni en version LTR.

Sur mobile, la sidebar est cachée avec `translateX(-100%)` en LTR et `translateX(100%)` en RTL, puis revient avec `.ouverte`.

---

## 8. 📱 Menu hamburger responsive

| Règle | LTR | RTL |
|-------|-----|-----|
| Sidebar cachée | `translateX(-100%)` (à gauche) | `translateX(100%)` (à droite) |
| Sidebar ouverte | `translateX(0)` | `translateX(0)` |
| Contenu | marge à gauche | marge à droite |

- Point de rupture : **767.98 px** (`< 768 px`).
- Le bouton hamburger porte `d-md-none` : caché à partir de 768 px.
- Le nom et le rôle de l'utilisateur sont masqués sur mobile pour gagner de la place.
- Un voile sombre couvre le contenu ; un clic dessus ferme le menu.

---

## 9. 🎨 Styles ajoutés (`css/style.css`, section 11)

| Classe | Rôle |
|--------|------|
| `.navbar-app` | Barre fixe en haut, fond blanc, ombre |
| `.logo-navbar` | Logo vert + nom de l'application |
| `.bouton-navbar` | Bouton générique (hamburger, langue) |
| `.infos-utilisateur` | Nom + badge rôle empilés |
| `.sidebar-app` | Barre latérale verte fixe |
| `.titre-sidebar` | Petit titre « Menu principal » |
| `.lien-sidebar` | Lien de navigation |
| `.lien-sidebar.actif` | Page actuelle (fond blanc) |
| `.contenu-principal` | Zone de contenu avec marges |
| `.voile-sidebar` | Fond sombre mobile |
| `.dropdown-item.actif` | Langue sélectionnée dans le menu |

Deux variables ont été ajoutées dans `:root` :

```css
--hauteur-navbar: 64px;
--largeur-sidebar: 250px;
```

---

## 10. 🧠 Concepts JavaScript utilisés

| Concept | Explication simple | Où |
|---------|--------------------|----|
| Objet | Regroupe des paires clé → valeur | `TRADUCTIONS` |
| Accès par crochets | `objet[cle]` lit une valeur dynamique | `t()` |
| `querySelectorAll()` | Sélectionne tous les éléments qui correspondent | `traduire()` |
| `forEach()` | Exécute une fonction pour chaque élément | Traductions, lien actif |
| `dataset` | Lit les attributs `data-*` | `element.dataset.i18n` |
| `document.documentElement` | La balise `<html>` | Direction RTL |
| `.dir` | Sens de lecture (`ltr` / `rtl`) | `appliquerDirection()` |
| `classList.add/remove/toggle` | Modifie les classes CSS | Menu, langue |
| `classList.contains()` | Teste la présence d'une classe | `basculerMenuMobile()` |
| Délégation d'événements | Un écouteur sur le parent gère les enfants | Menu des langues, sidebar |
| `closest()` | Remonte vers l'ancêtre qui correspond | Délégation |
| `localStorage.setItem()` | Sauvegarde la langue | `appliquerLangue()` |
| `location.pathname` | Chemin de la page actuelle | `mettreAJourLienActif()` |
| `split()` | Découpe un texte en tableau | `mettreAJourLienActif()` |
| `getAttribute()` | Lit un attribut HTML | `href` des liens |
| `setAttribute()` | Modifie un attribut | `aria-label`, `aria-expanded` |

---

## 11. ✅ Tests effectués

| Test | Résultat |
|------|----------|
| Connexion admin puis arrivée sur le dashboard | Navbar + sidebar + contenu affichés |
| Nom et rôle dans la navbar | « Administrateur » + badge **Admin** |
| Lien actif | « Tableau de bord » en blanc |
| Clic sur **AR** | `lang="ar"`, `dir="rtl"`, textes arabes |
| Position de la sidebar en arabe | À droite (250 px depuis le bord droit) |
| Rechargement de la page en arabe | Langue et RTL conservés |
| Clic sur **EN** | `lang="en"`, `dir="ltr"`, textes anglais |
| Clic sur **FR** | Retour au français |
| Sauvegarde | `localStorage.getItem('langue')` = `fr`, `ar` ou `en` |
| Comptes de démonstration | Déconnexion → `index.html`, session supprimée |
| Mobile 390 × 844 (LTR) | Sidebar cachée, hamburger visible, ouverture au clic |
| Mobile 390 × 844 (RTL) | Sidebar cachée à droite, ouverture depuis la droite |
| Voile mobile | Affiché à l'ouverture, referme au clic |
| Clic sur un lien de la sidebar mobile | Menu refermé |
| Console du navigateur | **0 erreur** |

Vérifications numériques relevées pendant les tests :

- sidebar desktop : largeur **250 px**, contenu décalé de **250 px** ;
- sidebar mobile LTR fermée : `left = -250px` ;
- sidebar mobile LTR ouverte : `left = 0px` ;
- sidebar mobile RTL fermée : `left = 390px` (hors écran, à droite) ;
- sidebar mobile RTL ouverte : `left = 140px` (390 − 250).

---

## 12. 📋 Checklist de validation

- [x] Navbar fixe avec logo, utilisateur, rôle, langue, déconnexion.
- [x] Sidebar avec Dashboard + 5 entités et icônes Font Awesome.
- [x] Menu hamburger sur mobile (< 768 px).
- [x] Sélecteur de langue FR / AR / EN.
- [x] Fonction `traduire()` qui parcourt les éléments `data-i18n`.
- [x] RTL automatique pour l'arabe.
- [x] Langue sauvegardée et restaurée au rechargement.
- [x] Lien de la page actuelle mis en surbrillance.
- [x] Session et déconnexion toujours fonctionnelles.
- [x] Aucune erreur dans la console.
- [x] `i18n.js` fait moins de 250 lignes (222 lignes).
- [x] `translations.js` fait moins de 250 lignes (85 lignes).

---

## 13. ⚠️ Limites actuelles

- **Page de connexion** : elle restait en français à l'étape 2. **Mise à jour (étape 9)** : c'est désormais fait — la page de connexion est traduite en FR / AR / EN (`js/translations-connexion.js`, `js/auth.js`) et le titre de l'onglet suit la langue choisie.
- **Pages des entités** : les fichiers `medicaments.html`, `categories.html`, etc. sont encore vides. Les liens de la sidebar fonctionnent, mais les pages seront remplies aux étapes 3 à 7.
- **Tableau de bord** : les KPI et graphiques arrivent à l'étape 8.
- **Langue de l'arabe** : les textes sont traduits, mais la police utilisée reste celle du système. Une police arabe dédiée pourra être ajoutée en finition si nécessaire.

---

## 14. 🧪 Tester soi-même

1. Lancer un serveur HTTP dans le dossier du projet :

   ```bash
   python -m http.server 5500
   ```

2. Ouvrir `http://localhost:5500/index.html` et se connecter avec :

   - `admin@app.com` / `admin123`, ou
   - `user@app.com` / `user123`.

3. Sur le dashboard :

   - cliquer sur le bouton **FR** puis choisir **العربية** : la page passe en RTL ;
   - recharger : l'arabe doit rester actif ;
   - choisir **English** : la page repasse en LTR avec les textes anglais.

4. Réduire la fenêtre sous **768 px** (ou utiliser le mode mobile des outils de développement) :

   - la sidebar disparaît ;
   - le bouton hamburger apparaît ;
   - un clic ouvre la sidebar et affiche le voile ;
   - un clic sur le voile ou sur un lien referme le menu.

5. Vérifier la clé `langue` dans **F12 → Application → Local Storage**.

6. Se déconnecter : retour à `index.html`, session supprimée.

---

## 15. ➡️ Prochaine étape

**Étape 3 — Entité CATÉGORIES** : premier CRUD complet.

- tableau des catégories ;
- formulaire d'ajout avec validation en temps réel ;
- modification dans une modale ;
- suppression avec confirmation SweetAlert2 ;
- recherche, tri, pagination et export CSV ;
- traduction des textes de la page via `data-i18n` et `t()`.
