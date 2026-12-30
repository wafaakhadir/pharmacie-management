/**
 * ============================================================
 * translations-commun.js — Textes partagés entre les entités
 * ============================================================
 *
 * RÔLE DU FICHIER :
 * - Regrouper les clés utilisées par plusieurs pages (fournisseurs,
 *   clients...) : téléphone, email, ville, adresse, filtres associés.
 * - Object.assign() ajoute ces clés aux dictionnaires FR / AR / EN.
 *
 * Ce fichier doit être chargé APRÈS translations.js, AVANT le fichier
 * de traductions propre à la page et AVANT i18n.js.
 */

Object.assign(TRADUCTIONS.fr, {
  col_telephone: 'Téléphone',
  col_email: 'Email',
  col_ville: 'Ville',
  col_adresse: 'Adresse',
  col_vente: 'N° vente',
  col_date: 'Date',
  col_articles: 'Articles',
  col_paiement: 'Paiement',
  col_total: 'Total',
  filtrer_ville: 'Filtrer par ville',
  toutes_villes: 'Toutes les villes',
  filtrer_initiale: 'Initiale',
  toutes_initiales: 'Toutes les initiales',
  champ_ville: 'Ville',
  champ_telephone: 'Téléphone',
  champ_email: 'Email',
  champ_adresse: 'Adresse',
  placeholder_ville: 'Ex : Casablanca',
  placeholder_telephone: 'Ex : 0612345678',
  placeholder_email: 'Ex : contact@pharma.ma',
  placeholder_adresse: 'Ex : 45, boulevard Zerktouni',
  erreur_telephone_obligatoire: 'Le téléphone est obligatoire.',
  erreur_telephone_format: 'Le téléphone doit commencer par 06 ou 07 et contenir 10 chiffres.',
  erreur_email_obligatoire: "L'email est obligatoire.",
  erreur_email_format: "L'email n'est pas valide (ex : contact@pharma.ma).",
  erreur_ville_obligatoire: 'La ville est obligatoire.',
  erreur_ville_courte: 'La ville doit contenir au moins 2 caractères.',
  erreur_adresse_obligatoire: "L'adresse est obligatoire.",
  erreur_adresse_courte: "L'adresse doit contenir au moins 5 caractères.",
  suppression_impossible: 'Suppression impossible'
});

Object.assign(TRADUCTIONS.ar, {
  col_telephone: 'الهاتف',
  col_email: 'البريد الإلكتروني',
  col_ville: 'المدينة',
  col_adresse: 'العنوان',
  col_vente: 'رقم البيع',
  col_date: 'التاريخ',
  col_articles: 'المنتجات',
  col_paiement: 'طريقة الدفع',
  col_total: 'المجموع',
  filtrer_ville: 'تصفية حسب المدينة',
  toutes_villes: 'كل المدن',
  filtrer_initiale: 'الحرف الأول',
  toutes_initiales: 'كل الحروف',
  champ_ville: 'المدينة',
  champ_telephone: 'الهاتف',
  champ_email: 'البريد الإلكتروني',
  champ_adresse: 'العنوان',
  placeholder_ville: 'مثال: الدار البيضاء',
  placeholder_telephone: 'مثال: 0612345678',
  placeholder_email: 'مثال: contact@pharma.ma',
  placeholder_adresse: 'مثال: 45 شارع الزرقطوني',
  erreur_telephone_obligatoire: 'الهاتف مطلوب.',
  erreur_telephone_format: 'يجب أن يبدأ الهاتف بـ 06 أو 07 وأن يتكون من 10 أرقام.',
  erreur_email_obligatoire: 'البريد الإلكتروني مطلوب.',
  erreur_email_format: 'البريد الإلكتروني غير صالح (مثال: contact@pharma.ma).',
  erreur_ville_obligatoire: 'المدينة مطلوبة.',
  erreur_ville_courte: 'يجب أن تحتوي المدينة على حرفين على الأقل.',
  erreur_adresse_obligatoire: 'العنوان مطلوب.',
  erreur_adresse_courte: 'يجب أن يحتوي العنوان على 5 أحرف على الأقل.',
  suppression_impossible: 'الحذف غير ممكن'
});

Object.assign(TRADUCTIONS.en, {
  col_telephone: 'Phone',
  col_email: 'Email',
  col_ville: 'City',
  col_adresse: 'Address',
  col_vente: 'Sale no.',
  col_date: 'Date',
  col_articles: 'Items',
  col_paiement: 'Payment',
  col_total: 'Total',
  filtrer_ville: 'Filter by city',
  toutes_villes: 'All cities',
  filtrer_initiale: 'Initial',
  toutes_initiales: 'All initials',
  champ_ville: 'City',
  champ_telephone: 'Phone',
  champ_email: 'Email',
  champ_adresse: 'Address',
  placeholder_ville: 'e.g. Casablanca',
  placeholder_telephone: 'e.g. 0612345678',
  placeholder_email: 'e.g. contact@pharma.ma',
  placeholder_adresse: 'e.g. 45, boulevard Zerktouni',
  erreur_telephone_obligatoire: 'Phone is required.',
  erreur_telephone_format: 'Phone must start with 06 or 07 and contain 10 digits.',
  erreur_email_obligatoire: 'Email is required.',
  erreur_email_format: 'Email is not valid (e.g. contact@pharma.ma).',
  erreur_ville_obligatoire: 'City is required.',
  erreur_ville_courte: 'City must contain at least 2 characters.',
  erreur_adresse_obligatoire: 'Address is required.',
  erreur_adresse_courte: 'Address must contain at least 5 characters.',
  suppression_impossible: 'Deletion not possible'
});
