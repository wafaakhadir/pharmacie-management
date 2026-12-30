/**
 * ============================================================
 * translations-fournisseurs.js — Textes propres aux Fournisseurs
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Ajouter les clés propres aux fournisseurs dans les dictionnaires
 *   FR / AR / EN (raison sociale, contact, messages de succès...).
 * - Les textes communs (téléphone, email, ville, adresse, filtres)
 *   sont dans translations-commun.js.
 *
 * Ce fichier doit être chargé APRÈS translations.js et
 * translations-commun.js, et AVANT i18n.js.
 */

Object.assign(TRADUCTIONS.fr, {
  sous_titre_fournisseurs: 'Gérer les fournisseurs de la pharmacie',
  nouveau_fournisseur: 'Nouveau fournisseur',
  col_raison_sociale: 'Raison sociale',
  col_contact: 'Contact',
  aucun_fournisseur: 'Aucun fournisseur trouvé.',
  titre_ajouter_fournisseur: 'Ajouter un fournisseur',
  titre_modifier_fournisseur: 'Modifier le fournisseur',
  details_fournisseur: 'Détails du fournisseur',
  champ_raison_sociale: 'Raison sociale',
  champ_contact: 'Personne de contact',
  placeholder_raison_sociale: 'Ex : Pharma Atlas Distribution',
  placeholder_contact: 'Ex : Yassine El Fassi',
  erreur_raison_sociale_obligatoire: 'La raison sociale est obligatoire.',
  erreur_raison_sociale_courte: 'La raison sociale doit contenir au moins 3 caractères.',
  erreur_contact_obligatoire: 'Le contact est obligatoire.',
  erreur_contact_court: 'Le contact doit contenir au moins 3 caractères.',
  fournisseur_ajoute: 'Fournisseur ajouté avec succès.',
  fournisseur_modifie: 'Fournisseur modifié avec succès.',
  fournisseur_supprime: 'Fournisseur supprimé avec succès.',
  confirmer_suppression_fournisseur: 'Supprimer ce fournisseur ?',
  fournisseur_utilise: 'Ce fournisseur est utilisé par {nombre} médicament(s). '
    + 'Modifiez ces médicaments avant de le supprimer.',
  titre_onglet_fournisseurs: 'Fournisseurs — PharmaCare'
});

Object.assign(TRADUCTIONS.ar, {
  sous_titre_fournisseurs: 'إدارة موردي الصيدلية',
  nouveau_fournisseur: 'مورد جديد',
  col_raison_sociale: 'اسم الشركة',
  col_contact: 'جهة الاتصال',
  aucun_fournisseur: 'لا يوجد موردون مطابقون.',
  titre_ajouter_fournisseur: 'إضافة مورد',
  titre_modifier_fournisseur: 'تعديل المورد',
  details_fournisseur: 'تفاصيل المورد',
  champ_raison_sociale: 'اسم الشركة',
  champ_contact: 'الشخص المسؤول',
  placeholder_raison_sociale: 'مثال: فارما أطلس للتوزيع',
  placeholder_contact: 'مثال: ياسين الفاسي',
  erreur_raison_sociale_obligatoire: 'اسم الشركة مطلوب.',
  erreur_raison_sociale_courte: 'يجب أن يحتوي اسم الشركة على 3 أحرف على الأقل.',
  erreur_contact_obligatoire: 'جهة الاتصال مطلوبة.',
  erreur_contact_court: 'يجب أن تحتوي جهة الاتصال على 3 أحرف على الأقل.',
  fournisseur_ajoute: 'تمت إضافة المورد بنجاح.',
  fournisseur_modifie: 'تم تعديل المورد بنجاح.',
  fournisseur_supprime: 'تم حذف المورد بنجاح.',
  confirmer_suppression_fournisseur: 'حذف هذا المورد؟',
  fournisseur_utilise: 'هذا المورد مستعمل من طرف {nombre} دواء. '
    + 'عدّل هذه الأدوية قبل حذفه.',
  titre_onglet_fournisseurs: 'الموردون — PharmaCare'
});

Object.assign(TRADUCTIONS.en, {
  sous_titre_fournisseurs: 'Manage the pharmacy suppliers',
  nouveau_fournisseur: 'New supplier',
  col_raison_sociale: 'Company name',
  col_contact: 'Contact',
  aucun_fournisseur: 'No suppliers found.',
  titre_ajouter_fournisseur: 'Add a supplier',
  titre_modifier_fournisseur: 'Edit supplier',
  details_fournisseur: 'Supplier details',
  champ_raison_sociale: 'Company name',
  champ_contact: 'Contact person',
  placeholder_raison_sociale: 'e.g. Pharma Atlas Distribution',
  placeholder_contact: 'e.g. Yassine El Fassi',
  erreur_raison_sociale_obligatoire: 'Company name is required.',
  erreur_raison_sociale_courte: 'Company name must contain at least 3 characters.',
  erreur_contact_obligatoire: 'Contact is required.',
  erreur_contact_court: 'Contact must contain at least 3 characters.',
  fournisseur_ajoute: 'Supplier added successfully.',
  fournisseur_modifie: 'Supplier updated successfully.',
  fournisseur_supprime: 'Supplier deleted successfully.',
  confirmer_suppression_fournisseur: 'Delete this supplier?',
  fournisseur_utilise: 'This supplier is used by {nombre} medicine(s). '
    + 'Edit these medicines before deleting it.',
  titre_onglet_fournisseurs: 'Suppliers — PharmaCare'
});
