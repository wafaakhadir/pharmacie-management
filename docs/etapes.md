# 🪜 PLAN D'EXÉCUTION — Étapes de réalisation du projet

> **Projet** : Application Web JavaScript — Gestion de Pharmacie


## 📋 Comment utiliser ce document

1. **Travaille UNE étape à la fois** (ne saute pas d'étape).
2. **Coche chaque case** ✅ quand c'est fait et testé.
3. **Lis le fichier `docs/etape-N-*.md`** correspondant après chaque étape pour comprendre le code.
4. **Teste dans le navigateur** (Live Server VS Code) avant de passer à la suite.
5. **Ne casse rien** : à chaque étape, les pages précédentes doivent toujours fonctionner.

---

## ÉTAPE 0 — Structure du projet + Données initiales + Storage

**🎯 Objectif** : Créer l'arborescence du projet, les données de départ (JSON réaliste de pharmacie marocaine), et le module `storage.js` qui gère le localStorage.

**📁 Fichiers à créer** :
- [ ] `index.html` (vide pour l'instant)
- [ ] `dashboard.html` (vide)
- [ ] `medicaments.html`, `categories.html`, `clients.html`, `fournisseurs.html`, `ventes.html` (vides)
- [ ] `css/style.css` (charte graphique complète — voir DESIGN.md section 10)
- [ ] `data/initial-data.json` (données réalistes : 15 médicaments, 5 catégories, 8 clients, 5 fournisseurs, 10 ventes)
- [ ] `js/storage.js` (fonctions de lecture/écriture localStorage)
- [ ] `docs/etape-0-structure.md` (documentation de cette étape)

**⚙️ Fonctionnalités à implémenter** :
- [ ] Fonction `chargerDonneesInitiales()` avec `fetch()` + `async/await` + `try/catch`
- [ ] Fonction `toutRecuperer(nomEntite)` → retourne un tableau depuis localStorage
- [ ] Fonction `sauvegarder(nomEntite, donnees)` → sauvegarde dans localStorage
- [ ] Fonction `initialiserSiVide()` → charge le JSON si localStorage est vide
- [ ] Fonction `reinitialiserDonnees()` → supprime tout et recharge le JSON

**🧠 Concepts JS à maîtriser** :
- [ ] `fetch()` et `Promise`
- [ ] `async/await`
- [ ] `try/catch`
- [ ] `localStorage.getItem()` / `setItem()`
- [ ] `JSON.parse()` / `JSON.stringify()`

**✅ Critères de validation** :
- [ ] Le fichier `initial-data.json` est chargé au premier lancement
- [ ] Les données apparaissent dans localStorage (onglet Application du navigateur)
- [ ] La fonction `reinitialiserDonnees()` remet les données à zéro
- [ ] Aucun bug console (F12)

**📄 Documentation** : `docs/etape-0-structure.md`

---

## ÉTAPE 1 — Authentification

**🎯 Objectif** : Créer la page de connexion, valider les identifiants, gérer la session utilisateur dans localStorage, et protéger les pages avec une fonction `verifierSession()`.

**📁 Fichiers à créer/modifier** :
- [ ] `index.html` (page de connexion complète avec formulaire)
- [ ] `js/auth.js` (logique d'authentification)
- [ ] `js/storage.js` (ajouter les utilisateurs par défaut dans `initial-data.json`)

**⚙️ Fonctionnalités à implémenter** :
- [ ] Formulaire de connexion avec champs email + mot de passe
- [ ] Validation temps réel (email valide, mot de passe min 6 caractères)
- [ ] Messages d'erreur sous les champs (rouge, temps réel)
- [ ] Vérification des identifiants contre `users` dans localStorage
- [ ] Utilisateurs par défaut : `admin@app.com / admin123` (Admin) et `user@app.com / user123` (User)
- [ ] Stockage de la session : `localStorage.setItem('currentUser', JSON.stringify(user))`
- [ ] Redirection vers `dashboard.html` après succès
- [ ] Fonction `verifierSession()` qui redirige vers `index.html` si non connecté
- [ ] Bouton de déconnexion qui supprime la session et redirige

**🧠 Concepts JS à maîtriser** :
- [ ] `querySelector()` / `querySelectorAll()`
- [ ] `addEventListener()` (submit, input)
- [ ] Validation regex (email)
- [ ] `localStorage` (session)
- [ ] `location.href` (redirection)
- [ ] `event.preventDefault()`

**✅ Critères de validation** :
- [ ] Login avec `admin@app.com / admin123` → redirection dashboard
- [ ] Login avec mauvais mot de passe → message d'erreur
- [ ] Accès direct à `dashboard.html` sans login → redirection vers login
- [ ] Bouton déconnexion fonctionne et supprime la session
- [ ] Les messages d'erreur apparaissent en temps réel

**📄 Documentation** : `docs/etape-1-authentification.md`

---

## ÉTAPE 2 — Layout + Navigation + Internationalisation (i18n)

**🎯 Objectif** : Créer le layout commun (navbar + sidebar responsive), implémenter le système de traduction en 3 langues (FR/AR/EN) avec support RTL pour l'arabe.

**📁 Fichiers à créer/modifier** :
- [ ] `dashboard.html` (squelette avec navbar + sidebar + zone contenu)
- [ ] `js/i18n.js` (fonction de traduction + gestion RTL)
- [ ] `js/translations.js` (dictionnaires FR/AR/EN)
- [ ] `css/style.css` (ajouter styles navbar, sidebar, responsive, RTL)

**⚙️ Fonctionnalités à implémenter** :
- [ ] Navbar fixe en haut : logo 💊 PharmaCare, nom utilisateur, badge rôle, sélecteur de langue, bouton déconnexion
- [ ] Sidebar fixe à gauche : liens vers Dashboard + 5 entités CRUD (avec icônes Font Awesome)
- [ ] Menu hamburger sur mobile (sidebar masquée par défaut, s'ouvre au clic)
- [ ] Sélecteur de langue dans navbar (dropdown FR/AR/EN)
- [ ] Fonction `traduire()` qui parcourt tous les éléments avec `data-i18n` et remplace le texte
- [ ] Support RTL : `document.documentElement.dir = 'rtl'` quand langue = arabe
- [ ] Sauvegarde de la langue choisie dans localStorage
- [ ] Application de la langue au chargement de la page

**🧠 Concepts JS à maîtriser** :
- [ ] `createElement()` / `appendChild()`
- [ ] Délégation d'événements
- [ ] Manipulation DOM (classList, style)
- [ ] Objets JavaScript (dictionnaires de traduction)
- [ ] `document.documentElement.dir`

**✅ Critères de validation** :
- [ ] Navbar et sidebar visibles sur desktop
- [ ] Menu hamburger fonctionne sur mobile (< 768px)
- [ ] Changer la langue traduit toute l'interface
- [ ] L'arabe passe en RTL (sidebar à droite, texte aligné à droite)
- [ ] La langue choisie est sauvegardée et restaurée au rechargement

**📄 Documentation** : `docs/etape-2-navigation-i18n.md`

---

## ÉTAPE 3 — Entité CATÉGORIES (modèle CRUD complet)

**🎯 Objectif** : Implémenter le CRUD complet pour les catégories. Cette entité sert de **template pédagogique** : code ultra-commenté, réutilisable pour les autres entités.

**📁 Fichiers à créer/modifier** :
- [ ] `categories.html` (page complète : tableau + formulaire modal)
- [ ] `js/categories.js` (logique CRUD complète)
- [ ] `js/validation.js` (fonctions de validation réutilisables)
- [ ] `js/utils.js` (helpers : messages, ids, export CSV)

**⚙️ Fonctionnalités à implémenter** :
- [ ] **Créer** : Formulaire modal avec champs (nom, description, couleur) + validation temps réel + messages d'erreur
- [ ] **Lire** : Tableau listant toutes les catégories avec colonnes (ID, Nom, Description, Couleur, Actions)
- [ ] **Pagination** : 10/25/50 éléments par page (select) + boutons ‹ 1 2 3 ›
- [ ] **Tri** : Clic sur en-tête de colonne pour trier ascendant/descendant
- [ ] **Filtres** : Recherche temps réel + filtre par couleur (2 filtres minimum)
- [ ] **Consulter** : Modal ou page détails avec toutes les informations
- [ ] **Modifier** : Formulaire pré-rempli avec les données existantes
- [ ] **Supprimer** : Modal SweetAlert2 de confirmation + suppression
- [ ] **Export CSV** : Bouton qui télécharge un fichier CSV des catégories

**🧠 Concepts JS à maîtriser** :
- [ ] `map()` pour générer les lignes du tableau
- [ ] `filter()` pour la recherche et les filtres
- [ ] `sort()` pour le tri
- [ ] `find()` pour trouver un élément par ID
- [ ] Pagination (slice, calcul de pages)
- [ ] Export CSV (Blob, URL.createObjectURL)
- [ ] SweetAlert2 (modal de confirmation)

**✅ Critères de validation** :
- [ ] Créer une catégorie → apparaît dans le tableau
- [ ] Validation temps réel (nom obligatoire, min 3 caractères)
- [ ] Pagination fonctionne (10/25/50)
- [ ] Tri par nom (A-Z, Z-A)
- [ ] Recherche temps réel filtre les résultats
- [ ] Modifier une catégorie → données mises à jour
- [ ] Supprimer avec confirmation SweetAlert2
- [ ] Export CSV télécharge un fichier valide

**📄 Documentation** : `docs/etape-3-categories.md`

---

## ÉTAPE 4 — Entité MÉDICAMENTS

**🎯 Objectif** : CRUD complet pour les médicaments avec champs spécifiques (DCI, dosage, prix, stock, seuil d'alerte, catégorie, fournisseur, date péremption) + badges de stock + filtres avancés.

**📁 Fichiers à créer/modifier** :
- [ ] `medicaments.html`
- [ ] `js/medicaments.js`

**⚙️ Fonctionnalités à implémenter** :
- [ ] **Créer** : Formulaire avec tous les champs + validation (prix > 0, stock >= 0, date péremption future)
- [ ] **Lire** : Tableau avec colonnes (ID, Nom, DCI, Catégorie, Prix, Stock, Péremption, Actions)
- [ ] **Badges de stock** : 🟢 En stock (> seuil), 🟠 Stock faible (<= seuil), 🔴 Rupture (0)
- [ ] **Select dynamique** : Catégories chargées depuis `categories.js` (relation entre entités)
- [ ] **Filtres** : Par catégorie (select) + par statut de stock (select : tous/en stock/faible/rupture)
- [ ] **Recherche** : Par nom ou DCI
- [ ] **Tri** : Par nom, prix, stock
- [ ] **Pagination** : 10/25/50
- [ ] **Consulter** : Page détails avec toutes les infos + export PDF
- [ ] **Modifier** : Formulaire pré-rempli
- [ ] **Supprimer** : Modal SweetAlert2
- [ ] **Export CSV** : Télécharger la liste

**🧠 Concepts JS à maîtriser** :
- [ ] Relations entre entités (select alimenté par une autre entité)
- [ ] `reduce()` pour calculer la valeur totale du stock
- [ ] Conditions complexes (badges de stock)
- [ ] Formatage de dates

**✅ Critères de validation** :
- [ ] Créer un médicament avec catégorie sélectionnée
- [ ] Badges de stock s'affichent correctement (couleurs)
- [ ] Filtre par catégorie fonctionne
- [ ] Filtre par statut de stock fonctionne
- [ ] Alerte visuelle si stock faible ou rupture
- [ ] Export CSV inclut toutes les colonnes

**📄 Documentation** : `docs/etape-4-medicaments.md`

---

## ÉTAPE 5 — Entité FOURNISSEURS

**🎯 Objectif** : CRUD complet pour les fournisseurs avec validation regex (téléphone, email).

**📁 Fichiers à créer/modifier** :
- [ ] `fournisseurs.html`
- [ ] `js/fournisseurs.js`

**⚙️ Fonctionnalités à implémenter** :
- [ ] **Créer** : Formulaire (raison sociale, contact, ville, téléphone, email, adresse)
- [ ] **Validation regex** : Téléphone marocain (06/07 + 8 chiffres), email valide
- [ ] **Lire** : Tableau (ID, Raison sociale, Contact, Téléphone, Email, Ville, Actions)
- [ ] **Recherche** : Par raison sociale ou contact
- [ ] **Filtres** : Par ville (select dynamique) + par initiale de raison sociale
- [ ] **Tri** : Par raison sociale, ville
- [ ] **Pagination** : 10/25/50
- [ ] **Consulter** : Page détails
- [ ] **Modifier** : Formulaire pré-rempli
- [ ] **Supprimer** : Modal SweetAlert2
- [ ] **Export CSV**

**🧠 Concepts JS à maîtriser** :
- [ ] Regex (`test()`, `match()`)
- [ ] Validation avancée (téléphone marocain)
- [ ] Select dynamique (villes uniques)

**✅ Critères de validation** :
- [ ] Validation téléphone (0612345678 valide, 123 invalide)
- [ ] Validation email (regex standard)
- [ ] Filtre par ville fonctionne
- [ ] Toutes les opérations CRUD fonctionnent

**📄 Documentation** : `docs/etape-5-fournisseurs.md`

---

## ÉTAPE 6 — Entité CLIENTS

**🎯 Objectif** : CRUD complet pour les clients + page détails avec historique des ventes (utilisation de `filter`).

**📁 Fichiers à créer/modifier** :
- [ ] `clients.html`
- [ ] `js/clients.js`

**⚙️ Fonctionnalités à implémenter** :
- [ ] **Créer** : Formulaire (nom, CIN, téléphone, email, adresse)
- [ ] **Validation** : CIN marocain (2 lettres + 5 chiffres), téléphone, email
- [ ] **Lire** : Tableau (ID, Nom, CIN, Téléphone, Email, Actions)
- [ ] **Recherche** : Par nom ou CIN
- [ ] **Filtres** : Par initiale de nom + par ville (si adresse renseignée)
- [ ] **Tri** : Par nom, date d'inscription
- [ ] **Pagination** : 10/25/50
- [ ] **Consulter** : Page détails avec **historique des ventes** du client (filtrer `ventes` par `clientId`)
- [ ] **Modifier** : Formulaire pré-rempli
- [ ] **Supprimer** : Modal SweetAlert2
- [ ] **Export CSV**

**🧠 Concepts JS à maîtriser** :
- [ ] `filter()` pour l'historique (ventes d'un client)
- [ ] Relations entre entités (client → ventes)
- [ ] Affichage de données liées

**✅ Critères de validation** :
- [ ] Validation CIN (AB12345 valide, 12345 invalide)
- [ ] Page détails affiche l'historique des ventes du client
- [ ] Si client sans ventes → message "Aucune vente"
- [ ] Toutes les opérations CRUD fonctionnent

**📄 Documentation** : `docs/etape-6-clients.md`

---

## ÉTAPE 7 — Entité VENTES

**🎯 Objectif** : CRUD complet pour les ventes avec formulaire multi-lignes (panier), décrémentation du stock, et export PDF de la facture.

**📁 Fichiers à créer/modifier** :
- [ ] `ventes.html`
- [ ] `js/ventes.js`

**⚙️ Fonctionnalités à implémenter** :
- [ ] **Créer** : Formulaire avec :
  - Sélection client (select dynamique)
  - Ajout de médicaments au panier (select + quantité + bouton "Ajouter")
  - Tableau du panier (médicament, quantité, prix unitaire, sous-total, supprimer)
  - Mode de paiement (select : Espèces, Carte, Chèque)
  - Total calculé automatiquement avec `reduce()`
- [ ] **Validation** : Stock suffisant pour chaque médicament, au moins 1 article
- [ ] **Lire** : Tableau (ID, Date, Client, Nombre d'articles, Total, Mode paiement, Actions)
- [ ] **Recherche** : Par nom de client ou ID vente
- [ ] **Filtres** : Par période (date début/fin) + par mode de paiement
- [ ] **Tri** : Par date, total
- [ ] **Pagination** : 10/25/50
- [ ] **Consulter** : Page détails avec liste des articles + export PDF (facture avec jsPDF)
- [ ] **Modifier** : Formulaire pré-rempli (attention : ne pas décrémenter le stock 2 fois)
- [ ] **Supprimer** : Modal SweetAlert2 + **remettre le stock** (incrémenter)
- [ ] **Logique métier** : À la création, décrémenter le stock de chaque médicament vendu
- [ ] **Export CSV**

**🧠 Concepts JS à maîtriser** :
- [ ] `map()` pour calculer les sous-totaux
- [ ] `reduce()` pour le total général
- [ ] Logique métier (gestion de stock)
- [ ] jsPDF (génération de facture PDF)
- [ ] Gestion d'état (panier temporaire)

**✅ Critères de validation** :
- [ ] Ajouter plusieurs médicaments au panier
- [ ] Total calculé correctement
- [ ] Stock décrémenté après validation
- [ ] Si stock insuffisant → erreur
- [ ] Export PDF génère une facture lisible
- [ ] Suppression remet le stock

**📄 Documentation** : `docs/etape-7-ventes.md`

---

## ÉTAPE 8 — Dashboard complet

**🎯 Objectif** : Créer le tableau de bord avec 6 cartes KPI, 5 graphiques Chart.js, et filtres dynamiques.

**📁 Fichiers à créer/modifier** :
- [ ] `dashboard.html` (compléter le contenu)
- [ ] `js/dashboard.js`

**⚙️ Fonctionnalités à implémenter** :
- [ ] **6 cartes KPI** :
  1. Total médicaments (`medicaments.length`)
  2. Valeur totale du stock (`reduce` : prix × stock)
  3. Médicaments en stock faible (`filter` : stock <= seuil)
  4. Total clients (`clients.length`)
  5. Ventes du jour (`filter` : date = aujourd'hui)
  6. CA du mois (`filter` + `reduce` : ventes du mois)
- [ ] **5 graphiques Chart.js** :
  1. **Pie Chart** : Répartition des médicaments par catégorie
  2. **Donut Chart** : Modes de paiement (ventes)
  3. **Bar Chart** : Ventes par jour de la semaine (7 derniers jours)
  4. **Line Chart** : Évolution du CA sur 6 mois
  5. **Doughnut ou Area Chart** : Alertes stock (en stock / faible / rupture)
- [ ] **Filtres dynamiques** :
  - Sélecteur de période (jour, semaine, mois, année)
  - Sélecteur de catégorie
  - Mise à jour automatique des graphiques au changement de filtre
- [ ] **Design** : Cartes KPI en grille (3 colonnes desktop, 2 tablette, 1 mobile), graphiques en grille (2 colonnes)

**🧠 Concepts JS à maîtriser** :
- [ ] Chart.js (initialisation, mise à jour, destruction)
- [ ] `filter()` / `reduce()` pour les statistiques
- [ ] Manipulation de dates (comparaison, formatage)
- [ ] Événements (change sur les filtres)

**✅ Critères de validation** :
- [ ] 6 cartes KPI affichent les bonnes valeurs
- [ ] 5 graphiques s'affichent avec des données réelles
- [ ] Filtre par période met à jour les graphiques
- [ ] Filtre par catégorie met à jour les graphiques
- [ ] Graphiques responsives (redimensionnement fenêtre)

**📄 Documentation** : `docs/etape-8-dashboard.md`

---

## ÉTAPE 9 — Finitions + Livrables

**🎯 Objectif** : Finaliser le projet, traduire tous les textes, vérifier le responsive, créer les livrables (ZIP, rapport PDF, PowerPoint).

**📁 Fichiers à créer/modifier** :
- [ ] `README.md` (instructions d'exécution)
- [ ] Relecture de tous les fichiers `.js` (commentaires, nettoyage)
- [ ] Relecture de tous les fichiers `.html` (validation W3C)
- [ ] `rapport.pdf` (8-12 pages)
- [ ] `presentation.pptx` (10-12 slides)
- [ ] `KHADIR_SAAD_JS_Projet.zip`

**⚙️ Fonctionnalités à implémenter** :
- [ ] **Traduction complète** : Tous les textes d'interface, messages d'erreur, labels de formulaires, placeholders
- [ ] **Bouton "Réinitialiser les données"** : Dans les paramètres ou navbar, supprime tout et recharge `initial-data.json`
- [ ] **Responsive** : Test sur mobile (320px), tablette (768px), desktop (1920px)
- [ ] **Validation W3C** : Passer tous les HTML au validateur (validator.w3.org)
- [ ] **Tests multi-navigateurs** : Chrome, Firefox, Edge
- [ ] **Documentation** : Tous les fichiers `docs/etape-N-*.md` sont complets
- [ ] **README.md** : Instructions pour lancer le projet (Live Server VS Code)

**🧠 Concepts JS à maîtriser** :
- [ ] Riguer et qualité de code
- [ ] Tests manuels
- [ ] Documentation

**✅ Critères de validation** :
- [ ] Tous les textes sont traduits (FR/AR/EN)
- [ ] L'arabe est en RTL
- [ ] Responsive parfait sur mobile/tablette/desktop
- [ ] HTML validé W3C (0 erreur)
- [ ] Fonctionne sur Chrome, Firefox, Edge
- [ ] Bouton "Réinitialiser" fonctionne
- [ ] ZIP contient tous les fichiers (HTML, CSS, JS, assets, data)
- [ ] Rapport PDF complet (8-12 pages)
- [ ] PowerPoint prêt (10-12 slides)

**📄 Documentation** : `docs/etape-9-finitions.md`

---

## 📊 Récapitulatif des étapes

| Étape | Nom | Fichiers principaux | Durée estimée |
|-------|-----|---------------------|---------------|
| 0 | Structure + Données + Storage | `storage.js`, `initial-data.json`, `style.css` | 1 jour |
| 1 | Authentification | `index.html`, `auth.js` | 1 jour |
| 2 | Layout + Navigation + i18n | `dashboard.html`, `i18n.js`, `translations.js` | 1 jour |
| 3 | Catégories (modèle CRUD) | `categories.html`, `categories.js` | 2 jours |
| 4 | Médicaments | `medicaments.html`, `medicaments.js` | 2 jours |
| 5 | Fournisseurs | `fournisseurs.html`, `fournisseurs.js` | 1 jour |
| 6 | Clients | `clients.html`, `clients.js` | 1 jour |
| 7 | Ventes | `ventes.html`, `ventes.js` | 2 jours |
| 8 | Dashboard | `dashboard.js` | 2 jours |
| 9 | Finitions + Livrables | `README.md`, rapport, ZIP | 2 jours |

**Total estimé** : **15 jours** (à adapter selon ton rythme)

---

## ✅ Checklist finale (à cocher avant la soutenance)

- [ ] 5 entités CRUD complètes (Créer/Lire/Consulter/Modifier/Supprimer)
- [ ] Pagination (10/25/50) + tri colonnes + ≥2 filtres/entité + recherche temps réel + export CSV
- [ ] Export PDF (page détails + facture vente)
- [ ] Suppression avec modal de confirmation (SweetAlert2)
- [ ] Authentification (2 utilisateurs) + session localStorage + déconnexion
- [ ] Navbar (logo, utilisateur, déconnexion, langue) + sidebar + menu responsive
- [ ] Dashboard : 6 KPI + 5 graphiques différents + filtres dynamiques
- [ ] i18n FR/AR(RTL)/EN + sauvegarde langue dans localStorage
- [ ] Code démontre : DOM, events, localStorage, async/fetch, tableaux (map/filter/reduce/find/sort), arrow functions, try/catch
- [ ] Bonus : classes ES6 / modules import-export (si implémenté)
- [ ] HTML validé W3C, responsive testé, multi-navigateurs
- [ ] Livrables : ZIP `KHADIR_SAAD_JS_Projet.zip`, rapport PDF 8-12p, PowerPoint 10-12 slides
- [ ] **Je sais expliquer chaque fonction de mon code** (soutenance)

---

## 🚀 Prochaine action

**Commence par l'ÉTAPE 0** :
1. Crée l'arborescence du projet
2. Crée `initial-data.json` avec des données réalistes de pharmacie marocaine
3. Crée `storage.js` avec les fonctions de base
4. Crée `style.css` avec la charte graphique (voir DESIGN.md section 10)
5. Teste que `fetch()` charge bien le JSON
6. Écris `docs/etape-0-structure.md`

**Quand c'est fait et testé, passe à l'ÉTAPE 1.**

Bon courage ! 💪🏥