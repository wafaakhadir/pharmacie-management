# Étape 8 — Tableau de bord complet (KPI + Chart.js)

> **Projet** : Application Web de Gestion de Pharmacie (Vanilla JS)
> **Statut** : terminée et testée
> **Date** : 16/12/2026
> **Fichiers créés/modifiés** : `dashboard.html`, `js/dashboard.js`, `js/dashboard-donnees.js`, `js/dashboard-graphiques.js`, `js/translations-dashboard.js`, `css/style.css`, `docs/structure.md`
> **Documentation** : ce fichier

---

## 1. Objectifs de l'étape

1. Remplacer le contenu provisoire du tableau de bord par le tableau de bord complet.
2. Afficher **6 cartes KPI** :
   - total médicaments (`medicaments.length`) ;
   - valeur totale du stock (`reduce` : prix × stock) ;
   - médicaments en stock faible (`filter`) ;
   - total clients (`clients.length`) ;
   - ventes du jour (`filter` : date = aujourd'hui) ;
   - CA du mois (`filter` + `reduce` : ventes du mois).
3. Afficher **5 graphiques Chart.js** :
   - **Pie** : répartition des médicaments par catégorie ;
   - **Doughnut** : modes de paiement (CA par mode) ;
   - **Bar** : ventes par jour (par mois pour la période « Année ») ;
   - **Line** : évolution du CA ;
   - **Doughnut** : alertes stock (en stock / faible / rupture).
4. Ajouter des **filtres dynamiques** : période (jour, semaine, mois, année) et catégorie.
5. Mettre à jour automatiquement KPI et graphiques au changement de filtre ou de langue.
6. Rester responsive (grille Bootstrap, graphiques adaptatifs) et compatible **FR / AR (RTL) / EN**.

---

## 2. Fichiers de l'étape

| Fichier | Rôle | Taille |
|---------|------|--------|
| `dashboard.html` | Page : filtres, 6 cartes KPI, 5 cartes de graphiques | 362 lignes |
| `js/dashboard.js` | État, chargement, KPI, filtres, initialisation | 142 lignes de code |
| `js/dashboard-donnees.js` | Calculs des séries (périodes, buckets, montants, catégories...) | 213 lignes de code |
| `js/dashboard-graphiques.js` | Création / destruction des 5 graphiques Chart.js | 241 lignes de code |
| `js/translations-dashboard.js` | 34 clés FR / AR / EN ajoutées par `Object.assign` | 121 lignes |
| `css/style.css` | Section 17 : icônes KPI, valeurs adaptatives, zones de graphiques | section 17 |

> **Pourquoi trois fichiers JavaScript ?**
> La règle du projet limite chaque fichier à 250 lignes de code et à un rôle :
> `dashboard.js` gère la page et les KPI, `dashboard-donnees.js` prépare les
> données (aucun accès au DOM), `dashboard-graphiques.js` ne fait que du Chart.js.

---

## 3. Fonctionnement général

```text
1. L'utilisateur ouvre dashboard.html (session obligatoire).
2. Ordre des scripts :
   chart.umd.min.js (CDN) → storage → translations → translations-dashboard
   → validation → utils → i18n → auth
   → dashboard-donnees → dashboard-graphiques → dashboard
3. initialiserPageDashboard() :
   - chargerDonnees() : médicaments, catégories, clients, ventes ;
   - remplirSelectPeriodes() : jour / semaine / mois / année (défaut : année) ;
   - remplirSelectCategories() : « Toutes les catégories » + catégories réelles ;
   - rafraichirDashboard() : afficherKpis() + afficherGraphiques() ;
   - brancherEvenementsDashboard() : filtres et événement langue-changee.
4. Changement de période ou de catégorie → rafraichirDashboard() recalcule
   les KPI (toujours globaux) et recrée les 5 graphiques avec les filtres.
```

### 3.1 Ce que pilotent les filtres

| Filtre | Effet |
|--------|-------|
| **Période** | Fenêtre de dates des ventes pour les 3 graphiques « ventes » : `jour` = aujourd'hui, `semaine` = 7 derniers jours, `mois` = mois en cours, `année` = année en cours. |
| **Catégorie** | Limite le **Pie** et les **alertes stock** aux médicaments de la catégorie ; pour les graphiques « ventes », ne compte que les articles de cette catégorie (montants) et les ventes qui en contiennent (barres). |

Les **6 cartes KPI** sont des totaux globaux : elles ne dépendent pas des filtres.

### 3.2 Périodes et graduations

| Période | Début (`debutPeriode`) | Bar / Line : graduations |
|---------|------------------------|--------------------------|
| `jour` | aujourd'hui | 1 point (« 16/12 ») |
| `semaine` | aujourd'hui − 6 jours | 7 jours (« 10/12 » ... « 16/12 ») |
| `mois` | 1er du mois courant | chaque jour du mois jusqu'à aujourd'hui (« 1 » ... « 16 ») |
| `année` | 1er janvier | 12 mois (« 01 » ... « 12 ») |

Les dates ISO `AAAA-MM-JJ` se comparent comme du texte :
`vente.date >= debut && vente.date <= fin`. Pour regrouper par mois,
`vente.date.slice(0, 7)` (`'2026-12'`) est comparé à la clé du bucket.

### 3.3 Comportement quand il n'y a aucune vente

Si la période ne contient aucune vente (par exemple « Aujourd'hui » avec les
données initiales, le 16/12/2026), les 3 graphiques « ventes » sont détruits et
remplacés par le message **« Aucune vente sur cette période. »**
(`zoneGraphiqueDisponible()`). Le Pie et les alertes stock restent affichés.

---

## 4. Les 6 cartes KPI

Markup d'une carte (`.card.carte-kpi`) :

```html
<div class="card carte-kpi h-100">
  <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
    <div class="libelle" data-i18n="kpi_medicaments">Médicaments</div>
    <span class="icone-kpi icone-kpi-verte" aria-hidden="true">
      <i class="fa-solid fa-pills"></i>
    </span>
  </div>
  <div class="valeur mb-1" id="kpi-medicaments">0</div>
  <div class="texte-secondaire small" id="kpi-medicaments-detail"></div>
</div>
```

| # | KPI | Id valeur | Calcul | Détail affiché |
|---|-----|-----------|--------|----------------|
| 1 | Médicaments | `kpi-medicaments` | `medicaments.length` | `5 catégories` |
| 2 | Valeur du stock | `kpi-valeur-stock` | `reduce` : Σ `prix × stock` | `Stock total : 753 unités` |
| 3 | Stock faible | `kpi-stock-faible` | `filter` : `0 < stock <= seuilAlerte` | `dont 1 en rupture` |
| 4 | Clients | `kpi-clients` | `clients.length` | `10 ventes enregistrées` |
| 5 | Ventes du jour | `kpi-ventes-jour` | `filter` : `date === aujourd'hui` | `CA du jour : 0,00 MAD` |
| 6 | CA du mois | `kpi-ca-mois` | `filter` (mois courant) + `reduce` | `2 ventes ce mois` |

> **Stock faible** : pour rester cohérent avec les badges de l'étape 4,
> « faible » signifie `0 < stock <= seuilAlerte` (3 médicaments) ; les ruptures
> (`stock === 0`, 1 médicament) sont comptées à part et affichées dans le détail.

### 4.1 Valeurs attendues avec les données initiales (16/12/2026)

| KPI | Valeur | Détail |
|-----|--------|--------|
| Médicaments | **15** | 5 catégories |
| Valeur du stock | **25 415,00 MAD** | Stock total : 753 unités |
| Stock faible | **3** | dont 1 en rupture |
| Clients | **8** | 10 ventes enregistrées |
| Ventes du jour | **0** | CA du jour : 0,00 MAD |
| CA du mois | **354,00 MAD** | 2 ventes ce mois |

> « Ventes du jour » vaut 0 avec les données initiales car la dernière vente
> date du 15/12/2026 (la veille) ; dès qu'une vente est enregistrée le jour
> même (page Ventes), le KPI passe à 1 et affiche son montant.

### 4.2 Calculs (`calculerIndicateurs()`)

```js
const ventesJour = ventes.filter(function (vente) { return vente.date === aujourdHui; });
const ventesMois = ventes.filter(function (vente) { return vente.date.slice(0, 7) === mois; });

valeurStock: arrondirMontant(medicaments.reduce(function (total, medicament) {
  return total + medicament.prix * medicament.stock;
}, 0)),
```

`arrondirMontant()` (`Math.round(valeur * 100) / 100`) évite les artefacts de
virgule flottante.

---

## 5. `js/dashboard-donnees.js` — les calculs des graphiques

| Fonction | Rôle | Concepts |
|----------|------|----------|
| `debutPeriode(periode)` | Date de début de la période choisie | `slice`, `dateAuFormatIso()` |
| `ventesDeLaPeriode()` | Ventes entre le début de la période et aujourd'hui | `filter`, dates ISO |
| `medicamentsFiltres()` | Médicaments de la catégorie active (ou tous) | `filter` |
| `statutStockMedicament(medicament)` | `'rupture'`, `'faible'` ou `'ok'` | conditions |
| `montantVente(vente)` | Total de la vente, ou seulement ses articles de la catégorie | **`reduce`**, `find` |
| `venteConcerneCategorie(vente)` | La vente contient-elle un article de la catégorie ? | **`some`**, `find` |
| `construireBuckets()` | Graduations de la période (clé + libellé) | boucles `for`, `padStart` |
| `donneesParBucket()` | Séries `nombres` (ventes) et `montants` (CA) par graduation | `filter`, `reduce`, `slice` |
| `donneesPaiements()` | CA de la période par mode de paiement | `map`, `filter`, `reduce` |
| `donneesCategories()` | Nombre de médicaments par catégorie + couleurs | `map`, `filter` |
| `donneesStock()` | Répartition en stock / faible / rupture | `filter`, `length` |

### 5.1 Montant d'une vente selon le filtre de catégorie

```js
function montantVente(vente) {
  if (categorieActive === '') return vente.total;

  const montant = vente.articles.reduce(function (somme, article) {
    const medicament = medicaments.find(function (element) {
      return element.id === article.medicamentId;
    });
    const correspond = medicament !== undefined && medicament.categorieId === categorieActive;
    return correspond ? somme + article.sousTotal : somme;
  }, 0);

  return Math.round(montant * 100) / 100;
}
```

Exemple (catégorie *Antalgiques & Antipyrétiques*, année 2026) : seuls les
articles de cette catégorie sont additionnés → VEN-001 (49,00) + VEN-004
(32,00) + VEN-008 (54,00) + VEN-009 (24,50) = **159,50 MAD** sur 4 ventes.

### 5.2 Regroupement par bucket

```js
buckets.forEach(function (bucket) {
  // cle fait 10 caractères pour un jour (AAAA-MM-JJ) ou 7 pour un mois (AAAA-MM).
  const duBucket = liste.filter(function (vente) {
    return vente.date.slice(0, bucket.cle.length) === bucket.cle;
  });
  nombres.push(duBucket.length);
  ...
});
```

Une seule fonction sert donc au graphique en barres (nombre de ventes) et au
graphique en ligne (CA), pour les 4 périodes.

---

## 6. `js/dashboard-graphiques.js` — les 5 graphiques Chart.js

| Fonction | Rôle |
|----------|------|
| `configurerChartJs()` | Police et couleur de texte par défaut de Chart.js |
| `viderGraphique(cle)` | Détruit l'instance Chart.js existante (`destroy()`) |
| `creerGraphique(cle, idCanvas, configuration)` | Détruit puis crée (`new Chart(...)`) |
| `zoneGraphiqueDisponible(...)` | Affiche le canvas ou le message « Aucune vente sur cette période. » |
| `optionsCommunes(afficherLegende)` | `responsive`, `maintainAspectRatio: false`, légende en bas, `rtl` |
| `optionsAxe(estMonnaie)` | Axes, axe X inversé en RTL, tooltip MAD ou nombre de ventes |
| `creerGraphiqueCategories()` | **Pie** : 5 catégories, couleurs = `categorie.couleur` |
| `creerGraphiquePaiements()` | **Doughnut** : CA par mode de paiement |
| `creerGraphiqueVentes()` | **Bar** : nombre de ventes par graduation |
| `creerGraphiqueCa()` | **Line** : CA par graduation (aire bleue translucide) |
| `creerGraphiqueStock()` | **Doughnut** : en stock / faible / rupture |
| `afficherGraphiques()` | (Re)construit les 5 graphiques (garde-fou si Chart.js absent) |

### 6.1 Instances et destruction

```js
const graphiques = {};   // instances Chart.js par clé

function creerGraphique(cle, idCanvas, configuration) {
  viderGraphique(cle);   // destroy() de l'ancien graphique
  graphiques[cle] = new Chart(document.getElementById(idCanvas), configuration);
}
```

À chaque changement de filtre ou de langue, les graphiques sont détruits puis
recréés avec les nouvelles données et les nouveaux libellés traduits. Cela
évite les instances fantômes et les options périmées.

### 6.2 Contenu et couleurs

| Graphique | Type | Libellés | Données | Couleurs |
|-----------|------|----------|---------|----------|
| 1. Catégories | `pie` | Noms des catégories | Nb de médicaments | `categorie.couleur` (rouge, bleu, orange, vert, gris) |
| 2. Paiements | `doughnut` | Espèces / Carte / Chèque (traduits) | CA par mode sur la période | `#16a34a`, `#0ea5e9`, `#f59e0b` |
| 3. Ventes | `bar` | Jours ou mois de la période | Nb de ventes | `#16a34a` |
| 4. CA | `line` (aire) | Jours ou mois de la période | CA par graduation | `#0ea5e9` + fond `rgba(14,165,233,0.15)` |
| 5. Alertes stock | `doughnut` | En stock / Stock faible / Rupture | Nb de médicaments | `#22c55e`, `#f59e0b`, `#dc2626` |

Le titre du graphique 3 change selon la période : « Ventes par jour » (jour,
semaine, mois) ou « Ventes par mois » (année).

### 6.3 Tooltips

```js
options.plugins.tooltip = {
  callbacks: {
    label: function (contexte) {
      if (estMonnaie) return formaterPrix(contexte.parsed.y);
      return t('tooltip_ventes').replace('{nombre}', contexte.parsed.y);
    }
  }
};
```

- Bar : « 1 vente(s) » ;
- Line : montant formaté (« 219,50 MAD ») ;
- Paiements : « Espèces : 571,00 MAD » ;
- Pie / Stock : « 5 médicament(s) ».

### 6.4 RTL et arabe

- `plugins.legend.rtl = true` quand `document.documentElement.dir === 'rtl'` ;
- axe X inversé (`reverse: true`) pour lire les mois de droite à gauche ;
- légendes, titres, tooltips et libellés de modes de paiement sont traduits ;
- dans les cartes KPI, les montants sont isolés dans
  `<span class="valeur-ltr">` pour que « 25 415,00 MAD » reste lisible de
  gauche à droite et aligné au début de la ligne (à droite en arabe).

---

## 7. `js/dashboard.js` — KPI, filtres et initialisation

| Fonction | Rôle |
|----------|------|
| `chargerDonnees()` | Charge médicaments, catégories, clients, ventes |
| `arrondirMontant(valeur)` | Arrondit à 2 décimales |
| `calculerIndicateurs()` | Calcule les 6 KPI (`filter`, `reduce`, dates ISO) |
| `afficherKpis()` | Remplit valeurs et détails des 6 cartes |
| `remplirSelectPeriodes()` | Remplit le select Période (4 options traduites) |
| `remplirSelectCategories()` | Remplit le select Catégorie |
| `rafraichirDashboard()` | `afficherKpis()` + `afficherGraphiques()` |
| `brancherEvenementsDashboard()` | `change` sur les 2 filtres + `langue-changee` |
| `initialiserPageDashboard()` | Point d'entrée (`DOMContentLoaded`) |

État global partagé avec les deux autres fichiers :

```js
let medicaments = [];
let categories = [];
let clients = [];
let ventes = [];
let periodeActive = 'annee';
let categorieActive = '';
```

---

## 8. La page `dashboard.html`

- Même layout que les autres pages (navbar + sidebar + lien actif) ;
- **carte de filtres** : `filtre-periode` (Aujourd'hui / 7 derniers jours /
  Mois en cours / Année en cours) et `filtre-categorie` ;
- **6 cartes KPI** : `col-12 col-md-6 col-lg-4` (1 colonne mobile, 2 tablette,
  3 desktop) ; icône colorée à droite du libellé, valeur, détail ;
- **5 cartes de graphiques** : `col-12 col-lg-6` (2 colonnes desktop) ; la 5e
  carte est centrée avec `mx-lg-auto` ;
- chaque canvas possède `role="img"` et un `aria-label` traduit
  (`data-i18n-aria-label`) ;
- les 3 cartes « ventes » contiennent le paragraphe caché
  `.message-vide-graphique` (`data-i18n="aucune_donnee_periode"`).

### Scripts

```html
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
<script src="js/storage.js"></script>
<script src="js/translations.js"></script>
<script src="js/translations-dashboard.js"></script>
<script src="js/validation.js"></script>
<script src="js/utils.js"></script>
<script src="js/i18n.js"></script>
<script src="js/auth.js"></script>
<script src="js/dashboard-donnees.js"></script>
<script src="js/dashboard-graphiques.js"></script>
<script src="js/dashboard.js"></script>
```

`validation.js` est chargé pour `dateAuFormatIso()` et `utils.js` pour
`formaterPrix()`, `formaterDate()` et `echapperHtml()`.

---

## 9. Internationalisation

### 9.1 Nouvelles clés (34)

- **filtres / périodes** : `filtre_periode`, `filtre_categorie_dashboard`,
  `toutes_categories`, `periode_jour`, `periode_semaine`, `periode_mois`,
  `periode_annee` ;
- **KPI** : `kpi_medicaments` (+ `_detail`), `kpi_valeur_stock` (+ `_detail`),
  `kpi_stock_faible` (+ `_detail`), `kpi_clients` (+ `_detail`),
  `kpi_ventes_jour` (+ `_detail`), `kpi_ca_mois` (+ `_detail`) ;
- **graphiques** : `graphique_categories`, `graphique_paiements`,
  `graphique_ventes_jour`, `graphique_ventes_mois`, `graphique_ca`,
  `graphique_stock`, `aucune_donnee_periode`, `tooltip_medicaments`,
  `tooltip_ventes` ;
- **légendes** : `stock_en_stock`, `stock_faible`, `stock_rupture`,
  `paiement_especes`, `paiement_carte`, `paiement_cheque`.

> Certaines clés (`stock_*`, `paiement_*`, `toutes_categories`) existent aussi
> dans les dictionnaires d'autres pages (medicaments, ventes) : chaque page ne
> charge que son propre fichier `translations-*.js`, il n'y a donc pas de conflit.

### 9.2 Changement de langue

L'événement `langue-changee` déclenche dans `dashboard.js` :
`remplirSelectPeriodes()`, `remplirSelectCategories()`, `rafraichirDashboard()`.
Les filtres sélectionnés sont **conservés** ; seuls les textes changent
(libellés des KPI, options, titres, légendes, tooltips, axe X inversé en arabe).

Exemples :

| Élément | Français | Arabe | Anglais |
|---------|----------|-------|---------|
| KPI 3 | Stock faible | مخزون منخفض | Low stock |
| KPI 6 | CA du mois | إيرادات الشهر | Monthly revenue |
| Titre bar (année) | Ventes par mois | المبيعات حسب الشهر | Sales per month |
| Légende stock | En stock / Stock faible / Rupture | متوفر / مخزون منخفض / نفد المخزون | In stock / Low stock / Out of stock |
| Paiements | Espèces / Carte / Chèque | نقداً / بطاقة / شيك | Cash / Card / Cheque |

---

## 10. Styles ajoutés (`css/style.css`, section 17)

| Sélecteur | Rôle |
|-----------|------|
| `.carte-kpi .icone-kpi` | Cercle de 42 px pour l'icône Font Awesome |
| `.icone-kpi-verte` / `-bleue` / `-orange` | Fonds pastel + couleur d'icône de la charte |
| `.carte-kpi .valeur` | `font-size: clamp(1.35rem, 1.8vw, 1.75rem)` pour que « 25 415,00 MAD » tienne sur une ligne |
| `.carte-kpi .libelle` | `font-weight: 600` |
| `.zone-graphique` | `position: relative; height: 280px` (canvas responsive) |
| `.message-vide-graphique` | Message centré sur 280 px quand aucune vente |

La disposition des cartes utilise uniquement la grille Bootstrap
(`col-12 col-md-6 col-lg-4` pour les KPI, `col-12 col-lg-6` pour les graphiques).

---

## 11. Concepts JavaScript utilisés

| Concept | Où | Explication |
|---------|----|-------------|
| Chart.js (initialisation) | `creerGraphique` | `new Chart(canvas, configuration)` |
| Chart.js (destruction) | `viderGraphique` | `graphiques[cle].destroy()` avant de recréer |
| Chart.js (mise à jour) | `rafraichirDashboard` | recréation complète avec les nouvelles données |
| `filter()` / `reduce()` pour les statistiques | `calculerIndicateurs`, `donneesParBucket`, `donneesPaiements` | KPI, séries, CA |
| `map()` | `construireBuckets`, `donneesCategories` | Libellés et valeurs des séries |
| `some()` + `find()` | `venteConcerneCategorie`, `montantVente` | Ventes liées à une catégorie |
| Manipulation de dates | `debutPeriode`, `construireBuckets`, `dateAuFormatIso(-6)` | Fenêtres de période, graduations |
| Comparaison de dates ISO | `ventesDeLaPeriode` | `AAAA-MM-JJ` comparé comme texte |
| Événements `change` | `brancherEvenementsDashboard` | Recalcul immédiat au changement de filtre |
| État | `periodeActive`, `categorieActive` | Filtres mémorisés entre les rendus |
| Callbacks Chart.js | tooltips | Formatage MAD / « vente(s) » / « médicament(s) » |
| `classList.toggle()` | `zoneGraphiqueDisponible`, `creerGraphiqueVentes` | Graphique ou message vide |
| RTL | `estRtl()` | Légendes `rtl`, axe X inversé |
| `innerHTML` avec `.valeur-ltr` | `afficherKpis` | Montants lisibles en arabe |

---

## 12. Tests effectués

Tests dans le navigateur sur `http://localhost:5501/dashboard.html`,
connecté avec `admin@app.com`.

| # | Test | Résultat |
|---|------|----------|
| 1 | Chargement | Chart.js 4.4.3 chargé, 5 graphiques créés, 0 erreur console |
| 2 | KPI 1 Médicaments | 15 — détail « 5 catégories » |
| 3 | KPI 2 Valeur du stock | 25 415,00 MAD — détail « Stock total : 753 unités » |
| 4 | KPI 3 Stock faible | 3 — détail « dont 1 en rupture » |
| 5 | KPI 4 Clients | 8 — détail « 10 ventes enregistrées » |
| 6 | KPI 5 Ventes du jour | 0 — détail « CA du jour : 0,00 MAD » |
| 7 | KPI 6 CA du mois | 354,00 MAD — détail « 2 ventes ce mois » |
| 8 | Filtres | Période : Aujourd'hui, 7 derniers jours, Mois en cours, Année en cours (défaut) ; Catégorie : Toutes + 5 catégories |
| 9 | Pie (année, toutes catégories) | [3, 3, 2, 4, 3] avec les 5 couleurs des catégories |
| 10 | Alertes stock | [11, 3, 1] : En stock, Stock faible, Rupture |
| 11 | Bar (année) | 12 mois, ventes [0,0,0,0,0,0,2,1,2,2,1,2], titre « Ventes par mois » |
| 12 | Line (année) | CA [0,0,0,0,0,0,205.5,89,166,384,93,354], total 1 291,50 MAD |
| 13 | Doughnut paiements | Espèces 571,00 ; Carte 353,50 ; Chèque 367,00 |
| 14 | Période « 7 derniers jours » | 7 buckets 10/12 → 16/12 ; VEN-010 le 15/12 : 1 vente, 219,50 MAD ; paiements Espèces 219,50 ; titre « Ventes par jour » |
| 15 | Période « Mois en cours » | 16 buckets (1 → 16) ; 02/12 : 1 vente / 134,50 (Carte) ; 15/12 : 1 vente / 219,50 (Espèces) |
| 16 | Période « Aujourd'hui » | Aucune vente : 3 messages « Aucune vente sur cette période. », graphiques ventes détruits (Pie et stock conservés) |
| 17 | Retour « Année en cours » | Titre « Ventes par mois », 10 ventes, 1 291,50 MAD |
| 18 | Catégorie *Antalgiques* (année) | Pie : 1 part [3] (#dc2626) ; stock [2, 1, 0] ; 4 ventes (07, 09, 11, 12) ; CA [49, 32, 54, 24,5] = 159,50 MAD ; paiements Espèces 135, Carte 24,50 |
| 19 | Catégorie *Antalgiques* + mois | 02/12 : 1 vente / 24,50 (Carte 24,50) |
| 20 | Catégorie *Antalgiques* + jour | Messages « aucune vente » affichés |
| 21 | Catégorie *Antibiotiques* (année) | Pie [3] (#0ea5e9) ; stock [2, 0, 1] ; CA 137,00 (07) + 156,00 (12) ; Espèces 156, Carte 137 |
| 22 | Retour « Toutes les catégories » | Séries revenues aux valeurs globales (10 ventes) |
| 23 | Langue arabe | `dir="rtl"`, KPI, filtres et options traduits ; légendes « متوفر / مخزون منخفض / نفد المخزون » ; paiements « نقداً / بطاقة / شيك » ; titre « المبيعات حسب الشهر » ; légende `rtl: true` ; axe X inversé (`reverse: true`) |
| 24 | Montants en arabe | « 25 415,00 MAD » isolé en LTR (`.valeur-ltr`), aligné à droite dans la carte |
| 25 | Langue anglaise | « Dashboard », « Period », « Category », KPI « Medicines / Stock value / Low stock / Customers / Today's sales / Monthly revenue », « Sales per month », « In stock / Low stock / Out of stock », « Cash / Card / Cheque » |
| 26 | Retour au français | Titres, KPI et légendes en français, filtres conservés |
| 27 | KPI « Ventes du jour » avec une vente du jour | Vente temporaire de 50,00 MAD injectée : KPI = 1, « CA du jour : 50,00 MAD », CA du mois 404,00 MAD / 3 ventes, décembre 404,00 MAD, Espèces 621,00 MAD |
| 28 | Restauration | Vente temporaire retirée : KPI revenus à 0, données identiques à `data/initial-data.json` |
| 29 | Console et réseau | 0 erreur, 0 requête en échec (CDN Chart.js inclus) |

Les données n'ont pas été modifiées par le tableau de bord (lecture seule) :
5 catégories, 15 médicaments, 5 fournisseurs, 8 clients, 10 ventes,
langue `fr`, session admin.

---

## 13. Checklist de validation

- [x] 6 cartes KPI avec les bonnes valeurs (`medicaments.length`, `reduce` prix × stock,
      `filter` stock faible, `clients.length`, ventes du jour, CA du mois).
- [x] 5 graphiques Chart.js avec des données réelles : Pie, Doughnut paiements,
      Bar ventes par jour, Line évolution du CA, Doughnut alertes stock.
- [x] Filtre par période (jour / semaine / mois / année) met à jour les graphiques.
- [x] Filtre par catégorie met à jour les graphiques.
- [x] Graphiques responsives (`responsive: true`, `maintainAspectRatio: false`,
      zone de 280 px, grille Bootstrap).
- [x] KPI en grille 3 colonnes desktop / 2 tablette / 1 mobile.
- [x] Graphiques en grille 2 colonnes desktop.
- [x] Traduction FR / AR / EN, RTL (légendes, axe inversé, montants LTR).
- [x] Aucun fichier JavaScript au-delà de 250 lignes de code.
- [x] Aucune erreur console.

---

## 14. Limites actuelles

1. **KPI globaux** : les 6 cartes ne dépendent pas des filtres (choix assumé :
   ce sont des totaux de référence).
2. **Pie à une seule part** quand une catégorie est sélectionnée (le filtre
   limite volontairement les données à cette catégorie).
3. **Période « Aujourd'hui »** : sans vente du jour, les 3 graphiques ventes
   affichent un message au lieu d'un graphique vide.
4. **Libellés des mois** : numéros `01` à `12` pour rester indépendants de la
   langue et éviter les chiffres arabes orientaux.
5. **Chart.js par CDN** : sans connexion Internet, les graphiques ne s'affichent
   pas (les KPI restent calculés) ; le reste de l'application dépend déjà des CDN.
6. **« 6 derniers mois » du plan** : la période « Année en cours » affiche les
   12 mois de l'année (6 mois avec du CA pour les données initiales) ; les
   autres périodes affichent un point par jour.
7. **Données locales** : tout est stocké dans le `localStorage`.

---

## 15. Tester soi-même

1. Démarrer le serveur : `python -m http.server 5501`.
2. Se connecter avec `admin@app.com` / `admin123` : le tableau de bord s'affiche.
3. Vérifier les 6 KPI : 15 · 25 415,00 MAD · 3 · 8 · 0 · 354,00 MAD.
4. Observer les 5 graphiques avec la période par défaut **Année en cours**.
5. Choisir **7 derniers jours** : le bar et la ligne passent à 7 jours, la vente
   du 15/12 (219,50 MAD) apparaît, le donut ne montre que les Espèces.
6. Choisir **Mois en cours**, puis **Aujourd'hui** : message « Aucune vente sur
   cette période. » sur les 3 graphiques ventes.
7. Revenir sur **Année en cours** et choisir **Antalgiques & Antipyrétiques** :
   le Pie n'a qu'une part, les alertes stock passent à 2 / 1 / 0 et le CA de la
   catégorie à 159,50 MAD.
8. Aller sur **Ventes**, créer une vente aujourd'hui, revenir au tableau de bord :
   « Ventes du jour » passe à 1 et « CA du mois » augmente.
9. Passer en **العربية** puis en **English**, revenir en **Français**.
10. Réduire la fenêtre : 1 colonne de KPI sur mobile, 2 sur tablette, 3 sur
    desktop ; les graphiques s'adaptent en largeur.

---

## 16. Prochaine étape

**Étape 9 — Finitions + Livrables** :

- **bouton « Réinitialiser les données »** (navbar ou paramètres) qui recharge
  `data/initial-data.json` (la fonction `reinitialiserDonnees()` existe déjà
  dans `storage.js`) ;
- **traduction complète** : vérifier tous les textes d'interface, messages
  d'erreur, libellés et placeholders (FR / AR RTL / EN) ;
- **responsive** : tests mobile (320 px), tablette (768 px), desktop (1920 px) ;
- **validation W3C** des pages HTML, tests multi-navigateurs (Chrome, Firefox, Edge) ;
- **livrables** : `README.md`, relecture des `.js` et `.html`, `rapport.pdf`
  (8-12 pages), `presentation.pptx` (10-12 slides), archive
  `KHADIR_SAAD_JS_Projet.zip`.

> ⏸️ **En attente de validation de l'étape 8 avant de commencer l'étape 9.**
