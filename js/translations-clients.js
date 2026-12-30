/**
 * ============================================================
 * translations-clients.js — Textes propres aux Clients
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Ajouter les clés propres aux clients (CIN, inscription,
 *   historique des ventes, messages) dans les dictionnaires FR / AR / EN.
 * - Les textes communs (téléphone, email, ville, adresse, filtres)
 *   sont dans translations-commun.js.
 *
 * Ce fichier doit être chargé APRÈS translations.js et
 * translations-commun.js, et AVANT i18n.js.
 */

Object.assign(TRADUCTIONS.fr, {
  sous_titre_clients: 'Gérer les clients de la pharmacie',
  nouveau_client: 'Nouveau client',
  col_cin: 'CIN',
  col_inscription: "Date d'inscription",
  champ_nom_client: 'Nom complet',
  placeholder_nom_client: 'Ex : Youssef El Amrani',
  champ_cin: 'CIN (carte d’identité nationale)',
  placeholder_cin: 'Ex : BE12345',
  aide_inscription: "La date d'inscription est ajoutée automatiquement à la création.",
  erreur_cin_obligatoire: 'Le CIN est obligatoire.',
  erreur_cin_format: 'Le CIN doit contenir 2 lettres puis 5 chiffres (ex : AB12345).',
  titre_ajouter_client: 'Ajouter un client',
  titre_modifier_client: 'Modifier le client',
  details_client: 'Détails du client',
  historique_ventes: 'Historique des ventes',
  total_achats: 'Total des achats',
  aucune_vente: 'Aucune vente',
  client_ajoute: 'Client ajouté avec succès.',
  client_modifie: 'Client modifié avec succès.',
  client_supprime: 'Client supprimé avec succès.',
  confirmer_suppression_client: 'Supprimer ce client ?',
  client_utilise: 'Ce client a {nombre} vente(s) enregistrée(s). '
    + 'Supprimez d’abord ces ventes avant de le supprimer.',
  titre_onglet_clients: 'Clients — PharmaCare'
});

Object.assign(TRADUCTIONS.ar, {
  sous_titre_clients: 'إدارة عملاء الصيدلية',
  nouveau_client: 'عميل جديد',
  col_cin: 'البطاقة الوطنية',
  col_inscription: 'تاريخ التسجيل',
  champ_nom_client: 'الاسم الكامل',
  placeholder_nom_client: 'مثال: يوسف العمراني',
  champ_cin: 'رقم البطاقة الوطنية (CIN)',
  placeholder_cin: 'مثال: BE12345',
  aide_inscription: 'يُضاف تاريخ التسجيل تلقائياً عند الإنشاء.',
  erreur_cin_obligatoire: 'رقم البطاقة الوطنية مطلوب.',
  erreur_cin_format: 'يجب أن يتكون رقم البطاقة الوطنية من حرفين ثم 5 أرقام (مثال: AB12345).',
  titre_ajouter_client: 'إضافة عميل',
  titre_modifier_client: 'تعديل العميل',
  details_client: 'تفاصيل العميل',
  historique_ventes: 'سجل المبيعات',
  total_achats: 'مجموع المشتريات',
  aucune_vente: 'لا توجد مبيعات',
  client_ajoute: 'تمت إضافة العميل بنجاح.',
  client_modifie: 'تم تعديل العميل بنجاح.',
  client_supprime: 'تم حذف العميل بنجاح.',
  confirmer_suppression_client: 'حذف هذا العميل؟',
  client_utilise: 'لهذا العميل {nombre} عملية بيع مسجلة. '
    + 'احذف هذه المبيعات أولاً قبل حذفه.',
  titre_onglet_clients: 'العملاء — PharmaCare'
});

Object.assign(TRADUCTIONS.en, {
  sous_titre_clients: 'Manage the pharmacy customers',
  nouveau_client: 'New customer',
  col_cin: 'CIN',
  col_inscription: 'Registered on',
  champ_nom_client: 'Full name',
  placeholder_nom_client: 'e.g. Youssef El Amrani',
  champ_cin: 'National ID (CIN)',
  placeholder_cin: 'e.g. BE12345',
  aide_inscription: 'The registration date is added automatically on creation.',
  erreur_cin_obligatoire: 'CIN is required.',
  erreur_cin_format: 'CIN must contain 2 letters followed by 5 digits (e.g. AB12345).',
  titre_ajouter_client: 'Add a customer',
  titre_modifier_client: 'Edit customer',
  details_client: 'Customer details',
  historique_ventes: 'Sales history',
  total_achats: 'Total purchases',
  aucune_vente: 'No sales',
  client_ajoute: 'Customer added successfully.',
  client_modifie: 'Customer updated successfully.',
  client_supprime: 'Customer deleted successfully.',
  confirmer_suppression_client: 'Delete this customer?',
  client_utilise: 'This customer has {nombre} recorded sale(s). '
    + 'Delete these sales first before deleting the customer.',
  titre_onglet_clients: 'Customers — PharmaCare'
});
