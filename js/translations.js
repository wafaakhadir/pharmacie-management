/**
 * ============================================================
 * translations.js — Dictionnaires des 3 langues
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Stocker tous les textes de l'interface en français, arabe et anglais.
 * - Chaque langue est un objet : la clé est identique dans les 3 objets.
 *
 * EXEMPLE D'UTILISATION DANS LE HTML :
 *   <h1 data-i18n="tableau_de_bord">Tableau de bord</h1>
 *   i18n.js remplace le texte par TRADUCTIONS[langue]['tableau_de_bord'].
 *
 * CONCEPT UTILISÉ : objet JavaScript (dictionnaire clé → valeur).
 */

const TRADUCTIONS = {
  // ----------------------------------------------------------
  // FRANÇAIS (langue par défaut)
  // ----------------------------------------------------------
  fr: {
    menu_principal: 'Menu principal',
    tableau_de_bord: 'Tableau de bord',
    medicaments: 'Médicaments',
    categories: 'Catégories',
    clients: 'Clients',
    fournisseurs: 'Fournisseurs',
    ventes: 'Ventes',
    deconnexion: 'Déconnexion',
    langue: 'Langue',
    ouvrir_menu: 'Ouvrir le menu',
    fermer_menu: 'Fermer le menu',
    sous_titre_dashboard: "Vue d'ensemble de votre pharmacie",
    carte_bienvenue_titre: 'Bienvenue dans PharmaCare',
    carte_bienvenue_texte:
      'Utilisez le menu pour gérer les médicaments, les catégories, les clients, les fournisseurs et les ventes.',
    carte_etape_texte:
      "Les cartes KPI et les graphiques seront ajoutés à l'étape 8.",
    acces_rapide: 'Accès rapide',

    // Page Catégories
    sous_titre_categories: 'Gérer les catégories de médicaments',
    nouvelle_categorie: 'Nouvelle catégorie',
    rechercher: 'Rechercher',
    filtrer_couleur: 'Filtrer par couleur',
    toutes_couleurs: 'Toutes les couleurs',
    exporter_csv: 'Exporter CSV',
    par_page: 'Par page',
    col_id: 'ID',
    col_nom: 'Nom',
    col_description: 'Description',
    col_couleur: 'Couleur',
    col_actions: 'Actions',
    aucune_categorie: 'Aucune catégorie trouvée.',
    total: 'Total',
    page_precedente: 'Page précédente',
    page_suivante: 'Page suivante',
    titre_ajouter_categorie: 'Ajouter une catégorie',
    titre_modifier_categorie: 'Modifier la catégorie',
    placeholder_nom: 'Ex : Antibiotiques',
    placeholder_description: 'Rôle de cette catégorie',
    enregistrer: 'Enregistrer',
    annuler: 'Annuler',
    fermer: 'Fermer',
    details_categorie: 'Détails de la catégorie',
    voir: 'Voir les détails',
    modifier: 'Modifier',
    supprimer: 'Supprimer',
    erreur_nom_obligatoire: 'Le nom est obligatoire.',
    erreur_nom_court: 'Le nom doit contenir au moins 3 caractères.',
    erreur_description_obligatoire: 'La description est obligatoire.',
    categorie_ajoutee: 'Catégorie ajoutée avec succès.',
    categorie_modifiee: 'Catégorie modifiée avec succès.',
    categorie_supprimee: 'Catégorie supprimée avec succès.',
    confirmer_suppression_titre: 'Supprimer cette catégorie ?',
    confirmer_suppression_texte: 'Cette action est irréversible.',
    oui_supprimer: 'Oui, supprimer',
    csv_exporte: 'Fichier CSV exporté.',

    // Finitions (étape 9) : réinitialisation + titre de l'onglet Catégories
    reinitialiser_donnees: 'Réinitialiser les données',
    reinitialiser_titre: 'Réinitialiser les données ?',
    reinitialiser_texte: 'Toutes les modifications (catégories, fournisseurs, médicaments, clients, ventes) seront remplacées par les données d’origine.',
    reinitialiser_oui: 'Oui, réinitialiser',
    reinitialiser_succes: 'Données réinitialisées avec succès.',
    reinitialiser_echec: 'Impossible de charger les données initiales (vérifiez le serveur).',
    titre_onglet_categories: 'Catégories — PharmaCare'
  },

  // ----------------------------------------------------------
  // ARABE (la page passe automatiquement en RTL)
  // ----------------------------------------------------------
  ar: {
    menu_principal: 'القائمة الرئيسية',
    tableau_de_bord: 'لوحة التحكم',
    medicaments: 'الأدوية',
    categories: 'الفئات',
    clients: 'العملاء',
    fournisseurs: 'الموردون',
    ventes: 'المبيعات',
    deconnexion: 'تسجيل الخروج',
    langue: 'اللغة',
    ouvrir_menu: 'فتح القائمة',
    fermer_menu: 'إغلاق القائمة',
    sous_titre_dashboard: 'نظرة عامة على صيدليتك',
    carte_bienvenue_titre: 'مرحباً بك في فارما كير',
    carte_bienvenue_texte:
      'استخدم القائمة لإدارة الأدوية والفئات والعملاء والموردين والمبيعات.',
    carte_etape_texte:
      'ستُضاف بطاقات المؤشرات والرسوم البيانية في المرحلة الثامنة.',
    acces_rapide: 'وصول سريع',

    // Page Catégories
    sous_titre_categories: 'إدارة فئات الأدوية',
    nouvelle_categorie: 'فئة جديدة',
    rechercher: 'بحث',
    filtrer_couleur: 'تصفية حسب اللون',
    toutes_couleurs: 'كل الألوان',
    exporter_csv: 'تصدير CSV',
    par_page: 'لكل صفحة',
    col_id: 'المعرف',
    col_nom: 'الاسم',
    col_description: 'الوصف',
    col_couleur: 'اللون',
    col_actions: 'الإجراءات',
    aucune_categorie: 'لا توجد فئات مطابقة.',
    total: 'الإجمالي',
    page_precedente: 'الصفحة السابقة',
    page_suivante: 'الصفحة التالية',
    titre_ajouter_categorie: 'إضافة فئة',
    titre_modifier_categorie: 'تعديل الفئة',
    placeholder_nom: 'مثال: مضادات حيوية',
    placeholder_description: 'دور هذه الفئة',
    enregistrer: 'حفظ',
    annuler: 'إلغاء',
    fermer: 'إغلاق',
    details_categorie: 'تفاصيل الفئة',
    voir: 'عرض التفاصيل',
    modifier: 'تعديل',
    supprimer: 'حذف',
    erreur_nom_obligatoire: 'الاسم مطلوب.',
    erreur_nom_court: 'يجب أن يحتوي الاسم على 3 أحرف على الأقل.',
    erreur_description_obligatoire: 'الوصف مطلوب.',
    categorie_ajoutee: 'تمت إضافة الفئة بنجاح.',
    categorie_modifiee: 'تم تعديل الفئة بنجاح.',
    categorie_supprimee: 'تم حذف الفئة بنجاح.',
    confirmer_suppression_titre: 'حذف هذه الفئة؟',
    confirmer_suppression_texte: 'لا يمكن التراجع عن هذا الإجراء.',
    oui_supprimer: 'نعم، احذف',
    csv_exporte: 'تم تصدير ملف CSV.',

    reinitialiser_donnees: 'إعادة تعيين البيانات',
    reinitialiser_titre: 'إعادة تعيين البيانات؟',
    reinitialiser_texte: 'سيتم استبدال جميع التعديلات (الفئات، الموردون، الأدوية، العملاء، المبيعات) بالبيانات الأصلية.',
    reinitialiser_oui: 'نعم، إعادة التعيين',
    reinitialiser_succes: 'تمت إعادة تعيين البيانات بنجاح.',
    reinitialiser_echec: 'تعذر تحميل البيانات الأولية (تحقق من الخادم).',
    titre_onglet_categories: 'الفئات — PharmaCare'
  },

  // ----------------------------------------------------------
  // ANGLAIS
  // ----------------------------------------------------------
  en: {
    menu_principal: 'Main menu',
    tableau_de_bord: 'Dashboard',
    medicaments: 'Medicines',
    categories: 'Categories',
    clients: 'Customers',
    fournisseurs: 'Suppliers',
    ventes: 'Sales',
    deconnexion: 'Log out',
    langue: 'Language',
    ouvrir_menu: 'Open menu',
    fermer_menu: 'Close menu',
    sous_titre_dashboard: 'Overview of your pharmacy',
    carte_bienvenue_titre: 'Welcome to PharmaCare',
    carte_bienvenue_texte:
      'Use the menu to manage medicines, categories, customers, suppliers and sales.',
    carte_etape_texte: 'KPI cards and charts will be added in step 8.',
    acces_rapide: 'Quick access',

    // Page Catégories
    sous_titre_categories: 'Manage medicine categories',
    nouvelle_categorie: 'New category',
    rechercher: 'Search',
    filtrer_couleur: 'Filter by color',
    toutes_couleurs: 'All colors',
    exporter_csv: 'Export CSV',
    par_page: 'Per page',
    col_id: 'ID',
    col_nom: 'Name',
    col_description: 'Description',
    col_couleur: 'Color',
    col_actions: 'Actions',
    aucune_categorie: 'No categories found.',
    total: 'Total',
    page_precedente: 'Previous page',
    page_suivante: 'Next page',
    titre_ajouter_categorie: 'Add a category',
    titre_modifier_categorie: 'Edit category',
    placeholder_nom: 'e.g. Antibiotics',
    placeholder_description: 'Purpose of this category',
    enregistrer: 'Save',
    annuler: 'Cancel',
    fermer: 'Close',
    details_categorie: 'Category details',
    voir: 'View details',
    modifier: 'Edit',
    supprimer: 'Delete',
    erreur_nom_obligatoire: 'Name is required.',
    erreur_nom_court: 'Name must contain at least 3 characters.',
    erreur_description_obligatoire: 'Description is required.',
    categorie_ajoutee: 'Category added successfully.',
    categorie_modifiee: 'Category updated successfully.',
    categorie_supprimee: 'Category deleted successfully.',
    confirmer_suppression_titre: 'Delete this category?',
    confirmer_suppression_texte: 'This action cannot be undone.',
    oui_supprimer: 'Yes, delete',
    csv_exporte: 'CSV file exported.',

    reinitialiser_donnees: 'Reset data',
    reinitialiser_titre: 'Reset data?',
    reinitialiser_texte: 'All changes (categories, suppliers, medicines, customers, sales) will be replaced by the original data.',
    reinitialiser_oui: 'Yes, reset',
    reinitialiser_succes: 'Data reset successfully.',
    reinitialiser_echec: 'Unable to load the initial data (check the server).',
    titre_onglet_categories: 'Categories — PharmaCare'
  }
};
