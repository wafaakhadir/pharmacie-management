/**
 * ============================================================
 * dashboard-donnees.js — Calculs pour les graphiques du tableau de bord
 * ============================================================
 * RÔLE : préparer les données des 5 graphiques à partir des ventes et
 * des médicaments, en tenant compte des filtres actifs (périodeActive
 * et categorieActive définis dans dashboard.js).
 *
 * CONCEPTS : filter, map, reduce, some, find, dates ISO, regroupement.
 */

// Modes de paiement d'une vente (valeur enregistrée + clé de traduction).
const MODES_PAIEMENT_DASHBOARD = [
  { valeur: 'Espèces', cle: 'paiement_especes' },
  { valeur: 'Carte', cle: 'paiement_carte' },
  { valeur: 'Chèque', cle: 'paiement_cheque' }
];

/**
 * RÔLE : Date de début (AAAA-MM-JJ) de la période choisie.
 * @param {string} periode - 'jour', 'semaine', 'mois' ou 'annee'.
 * @returns {string} Date ISO de début de période.
 * CONCEPT UTILISÉ : découpage de chaîne (slice) + dateAuFormatIso()
 */
function debutPeriode(periode) {
  const aujourdHui = dateAuFormatIso(0);

  if (periode === 'jour') return aujourdHui;
  if (periode === 'semaine') return dateAuFormatIso(-6);
  // Mois : premier jour du mois courant (AAAA-MM-01).
  if (periode === 'mois') return aujourdHui.slice(0, 8) + '01';
  // Année : 1er janvier de l'année courante (AAAA-01-01).
  return aujourdHui.slice(0, 4) + '-01-01';
}

/**
 * RÔLE : Ventes comprises entre le début de la période et aujourd'hui.
 * @returns {Array} Les ventes de la période active.
 * CONCEPT UTILISÉ : filter() + comparaison de dates ISO
 */
function ventesDeLaPeriode() {
  const debut = debutPeriode(periodeActive);
  const fin = dateAuFormatIso(0);

  return ventes.filter(function (vente) {
    return vente.date >= debut && vente.date <= fin;
  });
}

/**
 * RÔLE : Médicaments filtrés par la catégorie choisie (ou tous).
 * @returns {Array} Les médicaments à prendre en compte.
 * CONCEPT UTILISÉ : filter()
 */
function medicamentsFiltres() {
  if (categorieActive === '') return medicaments;

  return medicaments.filter(function (medicament) {
    return medicament.categorieId === categorieActive;
  });
}

/**
 * RÔLE : Détermine l'état du stock d'un médicament.
 * @param {Object} medicament - Le médicament à tester.
 * @returns {string} 'rupture', 'faible' ou 'ok'.
 */
function statutStockMedicament(medicament) {
  if (medicament.stock === 0) return 'rupture';
  if (medicament.stock <= medicament.seuilAlerte) return 'faible';
  return 'ok';
}

/**
 * RÔLE : Montant d'une vente pour les graphiques.
 * Sans filtre de catégorie : total de la vente.
 * Avec filtre : uniquement les articles dont le médicament est de la catégorie.
 * @param {Object} vente - Une vente.
 * @returns {number} Montant arrondi à 2 décimales.
 * CONCEPT UTILISÉ : reduce() + find() (relation article → médicament → catégorie)
 */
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

/**
 * RÔLE : Indique si une vente contient au moins un article de la catégorie filtrée.
 * @param {Object} vente - Une vente.
 * @returns {boolean} true si la vente concerne la catégorie (ou si aucun filtre).
 * CONCEPT UTILISÉ : some() + find()
 */
function venteConcerneCategorie(vente) {
  if (categorieActive === '') return true;

  return vente.articles.some(function (article) {
    const medicament = medicaments.find(function (element) {
      return element.id === article.medicamentId;
    });
    return medicament !== undefined && medicament.categorieId === categorieActive;
  });
}

/**
 * RÔLE : Construit les graduations (clé de regroupement + libellé) de la période.
 * - jour : 1 graduation (aujourd'hui, « 16/12 ») ;
 * - semaine : 7 jours (« 10/12 » ... « 16/12 ») ;
 * - mois : chaque jour du mois jusqu'à aujourd'hui (« 1 » ... « 16 ») ;
 * - année : 12 mois (« 01 » ... « 12 »).
 * @returns {Array} Liste d'objets { cle, libelle }.
 * CONCEPT UTILISÉ : boucles for + padStart() + formaterDate()
 */
function construireBuckets() {
  const buckets = [];
  const aujourdHui = dateAuFormatIso(0);
  const annee = aujourdHui.slice(0, 4);

  if (periodeActive === 'jour') {
    buckets.push({ cle: aujourdHui, libelle: formaterDate(aujourdHui).slice(0, 5) });
  } else if (periodeActive === 'semaine') {
    for (let decalage = -6; decalage <= 0; decalage += 1) {
      const date = dateAuFormatIso(decalage);
      buckets.push({ cle: date, libelle: formaterDate(date).slice(0, 5) });
    }
  } else if (periodeActive === 'mois') {
    const jourActuel = parseInt(aujourdHui.slice(8, 10), 10);
    for (let jour = 1; jour <= jourActuel; jour += 1) {
      buckets.push({
        cle: aujourdHui.slice(0, 8) + String(jour).padStart(2, '0'),
        libelle: String(jour)
      });
    }
  } else {
    for (let mois = 1; mois <= 12; mois += 1) {
      const numero = String(mois).padStart(2, '0');
      buckets.push({ cle: annee + '-' + numero, libelle: numero });
    }
  }

  return buckets;
}

/**
 * RÔLE : Série « nombre de ventes » et « CA » groupée selon les graduations.
 * @returns {Object} { libelles, nombres, montants }.
 * CONCEPT UTILISÉ : filter() + reduce() + slice() pour regrouper par date ou par mois
 */
function donneesParBucket() {
  const buckets = construireBuckets();
  const liste = ventesDeLaPeriode().filter(venteConcerneCategorie);
  const nombres = [];
  const montants = [];

  buckets.forEach(function (bucket) {
    // cle fait 10 caractères pour un jour (AAAA-MM-JJ) ou 7 pour un mois (AAAA-MM).
    const duBucket = liste.filter(function (vente) {
      return vente.date.slice(0, bucket.cle.length) === bucket.cle;
    });

    nombres.push(duBucket.length);
    const total = duBucket.reduce(function (somme, vente) {
      return somme + montantVente(vente);
    }, 0);
    montants.push(Math.round(total * 100) / 100);
  });

  return {
    libelles: buckets.map(function (bucket) { return bucket.libelle; }),
    nombres: nombres,
    montants: montants
  };
}

/**
 * RÔLE : CA de la période par mode de paiement.
 * @returns {Array} [{ libelle, valeur }] pour Espèces, Carte et Chèque.
 * CONCEPT UTILISÉ : map() + filter() + reduce()
 */
function donneesPaiements() {
  const liste = ventesDeLaPeriode().filter(venteConcerneCategorie);

  return MODES_PAIEMENT_DASHBOARD.map(function (mode) {
    const montant = liste.filter(function (vente) {
      return vente.modePaiement === mode.valeur;
    }).reduce(function (somme, vente) {
      return somme + montantVente(vente);
    }, 0);

    return { libelle: t(mode.cle), valeur: Math.round(montant * 100) / 100 };
  });
}

/**
 * RÔLE : Nombre de médicaments par catégorie (pour le Pie Chart).
 * @returns {Object} { libelles, valeurs, couleurs }.
 * CONCEPT UTILISÉ : map() + filter() (les couleurs viennent des catégories)
 */
function donneesCategories() {
  const liste = medicamentsFiltres();
  const categoriesAffichees = categories.filter(function (categorie) {
    return categorieActive === '' || categorie.id === categorieActive;
  });

  return {
    libelles: categoriesAffichees.map(function (categorie) { return categorie.nom; }),
    valeurs: categoriesAffichees.map(function (categorie) {
      return liste.filter(function (medicament) {
        return medicament.categorieId === categorie.id;
      }).length;
    }),
    couleurs: categoriesAffichees.map(function (categorie) { return categorie.couleur; })
  };
}

/**
 * RÔLE : Répartition des médicaments selon l'état du stock.
 * @returns {Object} { libelles, valeurs } : [en stock, faible, rupture].
 * CONCEPT UTILISÉ : filter() + length
 */
function donneesStock() {
  const liste = medicamentsFiltres();

  return {
    libelles: [t('stock_en_stock'), t('stock_faible'), t('stock_rupture')],
    valeurs: [
      liste.filter(function (m) { return statutStockMedicament(m) === 'ok'; }).length,
      liste.filter(function (m) { return statutStockMedicament(m) === 'faible'; }).length,
      liste.filter(function (m) { return statutStockMedicament(m) === 'rupture'; }).length
    ]
  };
}
