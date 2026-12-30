# 🎨 DESIGN & UI/UX — Application Gestion de Pharmacie

> **Projet** : Application Web JavaScript (EMSI 2026-2027)
> **Auteur** : KHADIR Saad
> **Objectif** : Fournir une interface professionnelle, épurée et facile à coder pour un débutant.
> **Technologies UI** : Bootstrap 5 (CDN) + Font Awesome (CDN) + CSS personnalisé.

---

## 1. 🧭 Principes de Design

1. **Clarté** : Une seule action principale par écran. Pas de surcharge visuelle.
2. **Cohérence** : Mêmes couleurs, mêmes boutons et mêmes tableaux sur toutes les pages.
3. **Respiration** : Beaucoup d'espace blanc (padding/margin), cartes bien espacées.
4. **Feedback** : Chaque action (clic, erreur, succès) doit avoir une réaction visuelle (SweetAlert2, badges, couleurs).
5. **Mobile-First** : Le menu latéral se transforme en menu hamburger sur mobile.

---

## 2. 🎨 Charte Graphique

### 2.1 Palette de couleurs (Thème "Pharmacie / Santé")

| Rôle | Couleur | Code Hex | Usage |
|------|---------|----------|-------|
| **Primaire** | Vert médical | `#16a34a` | Boutons principaux, navbar, sidebar, liens actifs |
| **Primaire foncé** | Vert profond | `#059669` | Hover des boutons, en-têtes de tableau |
| **Secondaire** | Bleu doux | `#0ea5e9` | Liens secondaires, infos |
| **Avertissement** | Orange | `#f59e0b` | Stock faible, alertes |
| **Danger** | Rouge | `#dc2626` | Rupture de stock, suppression, erreurs |
| **Succès** | Vert clair | `#22c55e` | Confirmations, stock OK |
| **Fond de page** | Gris très clair | `#f1f5f9` | Background général de l'application |
| **Cartes** | Blanc | `#ffffff` | Fond des cartes, tableaux, formulaires |
| **Texte principal** | Gris foncé | `#1e293b` | Titres, corps de texte |
| **Texte secondaire** | Gris moyen | `#64748b` | Sous-titres, labels, placeholders |

### 2.2 Typographie et Espacement

- **Police** : `system-ui, "Segoe UI", Roboto, sans-serif` (propre, lisible, native).
- **Titres (h1, h2)** : 1.5rem, gras, couleur texte principal.
- **Corps de texte** : 0.95rem.
- **Arrondis** : `12px` pour les cartes, `8px` pour les boutons et les champs de formulaire.
- **Ombres** : Légères (`box-shadow: 0 2px 8px rgba(0,0,0,0.08)`) pour donner de la profondeur aux cartes.

### 2.3 Icônes (Font Awesome)

| Élément | Icône | Classe Font Awesome |
|---------|-------|---------------------|
| Logo / App | Pilule | `fa-capsules` |
| Dashboard | Jauge | `fa-tachometer-alt` |
| Médicaments | Pilules | `fa-pills` |
| Catégories | Dossier | `fa-folder` |
| Clients | Utilisateurs | `fa-users` |
| Fournisseurs | Camion | `fa-truck` |
| Ventes | Panier | `fa-shopping-cart` |
| Déconnexion | Porte | `fa-sign-out-alt` |
| Langue | Globe | `fa-globe` |
| Ajouter | Plus | `fa-plus` |
| Modifier | Crayon | `fa-edit` |
| Voir | Œil | `fa-eye` |
| Supprimer | Poubelle | `fa-trash` |

---

## 3. 🧩 Composants Réutilisables

### 3.1 Boutons
```html
<button class="btn btn-primary">Action principale</button>
<button class="btn btn-outline-secondary">Action secondaire</button>
<button class="btn btn-danger btn-sm">Supprimer</button>