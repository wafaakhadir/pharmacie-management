/**
 * ============================================================
 * translations-dashboard.js — Textes propres au tableau de bord
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Ajouter les clés du tableau de bord (KPI, graphiques, filtres,
 *   périodes, légendes de stock, modes de paiement) en FR / AR / EN.
 * - Les textes généraux (navigation, titres de page) sont dans
 *   translations.js.
 *
 * Ce fichier doit être chargé APRÈS translations.js et AVANT i18n.js.
 */

Object.assign(TRADUCTIONS.fr, {
  filtre_periode: 'Période',
  filtre_categorie_dashboard: 'Catégorie',
  toutes_categories: 'Toutes les catégories',
  periode_jour: "Aujourd'hui",
  periode_semaine: '7 derniers jours',
  periode_mois: 'Mois en cours',
  periode_annee: 'Année en cours',

  kpi_medicaments: 'Médicaments',
  kpi_medicaments_detail: '{nombre} catégories',
  kpi_valeur_stock: 'Valeur du stock',
  kpi_valeur_stock_detail: 'Stock total : {nombre} unités',
  kpi_stock_faible: 'Stock faible',
  kpi_stock_faible_detail: 'dont {nombre} en rupture',
  kpi_clients: 'Clients',
  kpi_clients_detail: '{nombre} ventes enregistrées',
  kpi_ventes_jour: 'Ventes du jour',
  kpi_ventes_jour_detail: 'CA du jour : {montant}',
  kpi_ca_mois: 'CA du mois',
  kpi_ca_mois_detail: '{nombre} ventes ce mois',

  graphique_categories: 'Répartition des médicaments par catégorie',
  graphique_paiements: 'Modes de paiement',
  graphique_ventes_jour: 'Ventes par jour',
  graphique_ventes_mois: 'Ventes par mois',
  graphique_ca: 'Évolution du CA',
  graphique_stock: 'Alertes stock',
  aucune_donnee_periode: 'Aucune vente sur cette période.',
  tooltip_medicaments: '{nombre} médicament(s)',
  tooltip_ventes: '{nombre} vente(s)',

  stock_en_stock: 'En stock',
  stock_faible: 'Stock faible',
  stock_rupture: 'Rupture',
  paiement_especes: 'Espèces',
  paiement_carte: 'Carte',
  paiement_cheque: 'Chèque',
  titre_onglet_dashboard: 'Tableau de bord — PharmaCare'
});

Object.assign(TRADUCTIONS.ar, {
  filtre_periode: 'الفترة',
  filtre_categorie_dashboard: 'الفئة',
  toutes_categories: 'كل الفئات',
  periode_jour: 'اليوم',
  periode_semaine: 'آخر 7 أيام',
  periode_mois: 'الشهر الحالي',
  periode_annee: 'السنة الحالية',

  kpi_medicaments: 'الأدوية',
  kpi_medicaments_detail: 'الفئات: {nombre}',
  kpi_valeur_stock: 'قيمة المخزون',
  kpi_valeur_stock_detail: 'إجمالي المخزون: {nombre} وحدة',
  kpi_stock_faible: 'مخزون منخفض',
  kpi_stock_faible_detail: 'منها {nombre} نفد مخزونها',
  kpi_clients: 'العملاء',
  kpi_clients_detail: '{nombre} عملية بيع مسجلة',
  kpi_ventes_jour: 'مبيعات اليوم',
  kpi_ventes_jour_detail: 'إيرادات اليوم: {montant}',
  kpi_ca_mois: 'إيرادات الشهر',
  kpi_ca_mois_detail: '{nombre} مبيعات هذا الشهر',

  graphique_categories: 'توزيع الأدوية حسب الفئة',
  graphique_paiements: 'طرق الدفع',
  graphique_ventes_jour: 'المبيعات حسب اليوم',
  graphique_ventes_mois: 'المبيعات حسب الشهر',
  graphique_ca: 'تطور الإيرادات',
  graphique_stock: 'تنبيهات المخزون',
  aucune_donnee_periode: 'لا توجد مبيعات في هذه الفترة.',
  tooltip_medicaments: '{nombre} دواء',
  tooltip_ventes: '{nombre} عملية بيع',

  stock_en_stock: 'متوفر',
  stock_faible: 'مخزون منخفض',
  stock_rupture: 'نفد المخزون',
  paiement_especes: 'نقداً',
  paiement_carte: 'بطاقة',
  paiement_cheque: 'شيك',
  titre_onglet_dashboard: 'لوحة التحكم — PharmaCare'
});

Object.assign(TRADUCTIONS.en, {
  filtre_periode: 'Period',
  filtre_categorie_dashboard: 'Category',
  toutes_categories: 'All categories',
  periode_jour: 'Today',
  periode_semaine: 'Last 7 days',
  periode_mois: 'This month',
  periode_annee: 'This year',

  kpi_medicaments: 'Medicines',
  kpi_medicaments_detail: '{nombre} categories',
  kpi_valeur_stock: 'Stock value',
  kpi_valeur_stock_detail: 'Total stock: {nombre} units',
  kpi_stock_faible: 'Low stock',
  kpi_stock_faible_detail: '{nombre} out of stock',
  kpi_clients: 'Customers',
  kpi_clients_detail: '{nombre} recorded sales',
  kpi_ventes_jour: "Today's sales",
  kpi_ventes_jour_detail: "Today's revenue: {montant}",
  kpi_ca_mois: 'Monthly revenue',
  kpi_ca_mois_detail: '{nombre} sales this month',

  graphique_categories: 'Medicines by category',
  graphique_paiements: 'Payment methods',
  graphique_ventes_jour: 'Sales per day',
  graphique_ventes_mois: 'Sales per month',
  graphique_ca: 'Revenue trend',
  graphique_stock: 'Stock alerts',
  aucune_donnee_periode: 'No sales in this period.',
  tooltip_medicaments: '{nombre} medicine(s)',
  tooltip_ventes: '{nombre} sale(s)',

  stock_en_stock: 'In stock',
  stock_faible: 'Low stock',
  stock_rupture: 'Out of stock',
  paiement_especes: 'Cash',
  paiement_carte: 'Card',
  paiement_cheque: 'Cheque',
  titre_onglet_dashboard: 'Dashboard — PharmaCare'
});
