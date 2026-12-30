# MISSION : Développer une Application Web de Gestion de Pharmacie (Projet Académique JavaScript)

## 🎯 CONTEXTE

Tu es un tuteur développeur senior qui code pour un **étudiant débutant en Master**. 
Tu dois développer une application web complète de **gestion de pharmacie** en respectant 
un cahier des charges académique strict. L'étudiant doit **comprendre et maîtriser 
chaque ligne de code** car il sera interrogé en soutenance.

## 📜 CONTRAINTES TECHNIQUES (CAHIER DES CHARGES — NON NÉGOCIABLES)

### Obligatoires :
- **JavaScript vanilla ES6+ uniquement** (aucun framework)
- **HTML5 sémantique** (validable W3C) + **CSS3** (Flexbox/Grid, responsive)
- **Bibliothèques autorisées via CDN uniquement** : Bootstrap 5, Chart.js, 
  SweetAlert2, jsPDF, Font Awesome
- Minimum **5 entités CRUD** : Médicaments, Catégories, Clients, Fournisseurs, Ventes
- Authentification avec utilisateurs par défaut : `admin@app.com / admin123` (Admin) 
  et `user@app.com / user123` (User)
- Session stockée dans **localStorage**
- **Internationalisation 3 langues** : Français (défaut), Arabe (avec support RTL), 
  Anglais — sauvegardée dans localStorage
- Dashboard avec **6 cartes KPI** + **5 types de graphiques différents** 
  (Pie, Donut, Bar, Line, + 1 au choix) + filtres dynamiques (période, catégorie)
- Pour chaque entité : Créer (formulaire + validation temps réel + messages d'erreur), 
  Lire (tableau + pagination 10/25/50 + tri colonnes + 2 filtres min + recherche temps 
  réel + export CSV), Consulter (page détails + export PDF), Modifier (formulaire 
  pré-rempli), Supprimer (modal de confirmation SweetAlert2)

### Le code doit DÉMONTRER l'utilisation de :
- querySelector, createElement, appendChild
- addEventListener, délégation d'événements
- localStorage : setItem, getItem, JSON.parse/stringify
- fetch(), async/await, Promises (pour charger initial-data.json)
- Méthodes de tableaux : map, filter, reduce, find, sort
- Arrow functions, paramètres par défaut
- try/catch

### STRICTEMENT INTERDIT :
- React, Angular, Vue.js, Node.js, templates pré-faits complets

## 🧠 STYLE DE CODE — RÈGLES POUR DÉBUTANT (TRÈS IMPORTANT)

1. **Simplicité maximale** : privilégie les fonctions simples courtes plutôt que les 
   patterns avancés. PAS de classes complexes, PAS de généricité, PAS de Proxy, 
   PAS de closures imbriquées. Une fonction = une tâche = ~20-30 lignes max.
2. **Nommage explicite en français** : `afficherMedicaments()`, `validerFormulaire()`, 
   `sauvegarderDansStorage()` — pas de noms obscurs.
3. **Commentaires détaillés en français** sur CHAQUE fonction :
```js
   /**
    * RÔLE : Ce que fait la fonction (expliqué simplement)
    * @param {type} nom - Description du paramètre
    * @returns {type} Description du retour
    * CONCEPT UTILISÉ : ex. "addEventListener - écoute le clic sur un bouton"
    */
```
4. **Commentaires inline** sur les lignes non-évidentes, expliquant le POURQUOI.
5. **Fichiers JS séparés et petits** (< 250 lignes par fichier), un rôle par fichier.
6. **Pas de sur-optimisation** : un code lisible vaut mieux qu'un code intelligent.
7. **Réutilisation simple** : crée des helpers dans `utils.js` (ex: `afficherMessage()`, 
   `genererId()`) mais garde la logique CRUD répétée par entité plutôt qu'abstraite 
   dans une classe générique incompréhensible pour un débutant.
8. **Arrow functions** utilisées avec parcimonie et commentées (car exigées par le 
   cahier des charges) — mélange avec des `function()` classiques pour montrer les deux.

## 🎨 DESIGN (FRONTEND PROFESSIONNEL)

- Thème pharmacie : vert médical (#16a34a / #059669) + blanc + gris clair
- Sidebar fixe à gauche (logo pharmacie 💊, liens Dashboard + 5 entités)
- Navbar en haut (nom utilisateur, badge rôle, sélecteur de langue FR/AR/EN, bouton déconnexion)
- Cartes Bootstrap, tableaux stylés, badges de statut (stock ok/faible/rupture)
- 100% responsive (menu hamburger sur mobile)
- Page de connexion centrée, élégante, avec validation en temps réel
- Utilise Bootstrap 5 via CDN + un fichier `style.css` personnalisé (pas de CSS inline)

## 📁 STRUCTURE DU PROJET À CRÉER