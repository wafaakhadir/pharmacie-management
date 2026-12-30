# 📁 STRUCTURE DU PROJET — Gestion de Pharmacie

> **Projet** : Application Web JavaScript (EMSI 2026-2027)


## 🌳 Arborescence des fichiers

```text
projet-pharmacie/
│
├── index.html                  # Page de connexion (Login)
├── dashboard.html              # Tableau de bord (KPI + Graphiques)
├── medicaments.html            # CRUD Médicaments
├── categories.html             # CRUD Catégories
├── clients.html                # CRUD Clients
├── fournisseurs.html           # CRUD Fournisseurs
├── ventes.html                 # CRUD Ventes
│
├── css/
│   └── style.css               # Charte graphique, layout, responsive, RTL
│
├── js/
│   ├── auth.js                 # Authentification, session, vérification
│   ├── i18n.js                 # Fonction de traduction et gestion RTL
│   ├── translations.js         # Dictionnaires communs des 3 langues (FR/AR/EN)
│   ├── translations-medicaments.js # Textes de la page Médicaments (Object.assign)
│   ├── translations-commun.js  # Textes partagés entre entités (téléphone, ville...)
│   ├── translations-fournisseurs.js # Textes propres à la page Fournisseurs
│   ├── translations-clients.js # Textes propres à la page Clients
│   ├── translations-ventes.js  # Textes propres à la page Ventes
│   ├── translations-dashboard.js # Textes propres au tableau de bord
│   ├── translations-connexion.js # Textes de la page de connexion
│   ├── storage.js              # Gestion du localStorage et chargement JSON
│   ├── validation.js           # Règles de validation des formulaires
│   ├── utils.js                # Fonctions utilitaires (IDs, messages, CSV, tri)
│   ├── reinitialiser.js        # Bouton « Réinitialiser les données » (navbar)
│   ├── dashboard.js            # KPI, filtres et initialisation du tableau de bord
│   ├── dashboard-donnees.js    # Calculs des séries pour les graphiques
│   ├── dashboard-graphiques.js # Création des 5 graphiques Chart.js
│   ├── categories.js           # Logique CRUD de l'entité Catégories
│   ├── medicaments.js          # Liste, filtres et tri des médicaments
│   ├── medicaments-formulaire.js # Formulaire, détails et suppression
│   ├── medicaments-pdf.js      # Fiche PDF d'un médicament (jsPDF)
│   ├── clients.js              # Liste, filtres et tri des clients
│   ├── clients-historique.js   # Historique des ventes d'un client
│   ├── clients-formulaire.js   # Formulaire, détails et suppression
│   ├── fournisseurs.js         # Liste, filtres et tri des fournisseurs
│   ├── fournisseurs-formulaire.js # Formulaire, détails et suppression
│   ├── ventes.js               # Liste, filtres et tri des ventes
│   ├── ventes-panier.js        # Panier temporaire (ajout, total, stock)
│   ├── ventes-details.js       # Détails et suppression (remise en stock)
│   ├── ventes-pdf.js           # Facture PDF d'une vente (jsPDF)
│   └── ventes-formulaire.js    # Modale de vente (création / modification)
│
├── data/
│   └── initial-data.json       # Données initiales réalistes (JSON)
│
├── docs/                       # Documentation pédagogique et suivi
│   ├── DESIGN.md               # Charte graphique, wireframes, composants
│   ├── ETAPES.md               # Plan de réalisation et checklist
│   ├── STRUCTURE.md            # (Ce fichier)
│   └── etape-N-*.md            # Documentation détaillée de chaque étape
│
├── rapport.pdf                 # Rapport de projet (12 pages)
├── presentation.pptx           # Présentation de soutenance (12 diapositives)
├── KHADIR_SAAD_JS_Projet.zip   # Archive complète du projet (livrable)
└── README.md                   # Instructions d'exécution du projet